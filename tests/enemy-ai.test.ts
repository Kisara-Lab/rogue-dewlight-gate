import { test } from "node:test";
import assert from "node:assert/strict";
import {
  coordinateCreatures,
  hurtCreature,
  reviveCreature,
  staggerCreature,
  stepCreature,
  type CreatureEvent,
  type Enemy,
  type PlayerView,
} from "../src/creature.ts";
import { CREATURES } from "../src/content/creatures.ts";
import { chooseMove, createGuardian, type BossMove } from "../src/boss.ts";

const DT = 1 / 60;
const spawn = (x: number, id: string, type = 0): Enemy => ({
  x,
  y: 1100,
  home: x,
  floor: 1100,
  type,
  hp: 2,
  dir: 1,
  bound: 0,
  warn: 0,
  cool: 0,
  id,
  phase: "patrol",
  phaseAt: 0,
  hurtAt: -999,
  diedAt: -999,
  attackDir: 1,
  attackHit: false,
  gait: 0,
  minX: x - 90,
  maxX: x + 90,
  edgeMin: x - 400,
  edgeMax: x + 400,
});
/** Run a fight; `watch` sees every creature after every step. */
function run(
  enemies: Enemy[],
  player: PlayerView,
  seconds: number,
  watch: (time: number) => void,
  from = 0,
) {
  for (let time = from + DT; time < from + seconds; time += DT) {
    coordinateCreatures(enemies, time, player);
    for (const e of enemies) stepCreature(e, time, DT, player);
    watch(time);
  }
}

test("a creature notices, closes in, stays on its leash, and goes home when the player leaves", () => {
  const e = spawn(1000, "a");
  const player = { x: 1320, y: 1100, hp: 5 };
  const seen: string[] = [];
  run([e], player, 6, () => {
    if (seen.at(-1) !== e.phase) seen.push(e.phase);
    assert.ok(e.x <= 1000 + CREATURES.moss.leash + 1e-6);
  });
  assert.deepEqual(seen.slice(0, 2), ["alert", "engage"]);
  assert.ok(e.x > 1150, "it chased");
  player.x = 3000;
  run([e], player, 14, () => {}, 6);
  assert.equal(e.phase, "patrol");
  assert.ok(Math.abs(e.x - 1000) <= 90);
});

test("a waiting walker lunges through the player to flank", () => {
  const e = spawn(1000, "flank");
  // No turn yet: the walker should not just stand at its comfort band.
  e.token = false;
  e.go = false;
  e.phase = "engage";
  e.phaseAt = 0;
  const player: PlayerView = { x: 1080, y: 1100, hp: 5 };
  let passed = false;
  for (let time = DT; time < 2.4; time += DT) {
    stepCreature(e, time, DT, player);
    if (e.phase === "pass") passed = true;
  }
  assert.ok(passed, "the waiting walker chose the pass");
  assert.ok(e.x > player.x, "it ended on the other side of the player");
});

test("a squad takes turns: limited attackers, spaced telegraphs, fewer on a hurt player", () => {
  for (const hp of [5, 2]) {
    const enemies = [spawn(900, "a"), spawn(1100, "b"), spawn(1040, "c", 1)];
    const player = { x: 1000, y: 1100, hp };
    const warnings: number[] = [];
    const previous = new Map<Enemy, string>();
    let most = 0;
    run(enemies, player, 14, (time) => {
      let attacking = 0;
      for (const e of enemies) {
        if (e.phase === "windup" && previous.get(e) !== "windup")
          warnings.push(time);
        if (e.phase === "windup" || e.phase === "strike") attacking++;
        previous.set(e, e.phase);
      }
      most = Math.max(most, attacking);
    });
    assert.ok(warnings.length >= 4, "they do attack");
    assert.ok(most <= (hp <= 2 ? 3 : 4));
    for (let i = 1; i < warnings.length; i++)
      assert.ok(warnings[i] - warnings[i - 1] >= 0.3 - DT - 1e-9);
  }
});

test("a read skill makes a walker hop back, harmlessly and not again before its cooldown", () => {
  const hops: number[] = [];
  // Different creatures roll differently; some of them must react.
  for (let n = 0; n < 12; n++) {
    const e = spawn(1000 + n * 7, `m${n}`);
    const player: PlayerView = { x: e.x + 90, y: 1100, hp: 5, attacking: true };
    let last = "";
    run([e], player, 1.2, () => {});
    player.casting = 1;
    run(
      [e],
      player,
      1,
      (time) => {
        if (e.phase === "hop" && last !== "hop") hops.push(time);
        // A hop is an escape, never the start of an attack.
        assert.ok(e.phase !== "strike" || last !== "hop");
        last = e.phase;
      },
      1.2,
    );
    // One that hopped cannot hop again before its cooldown, however tempting.
    if (e.hopAt !== undefined) {
      const landed = e.hopAt;
      player.casting = 2;
      run(
        [e],
        player,
        1.5,
        (time) => {
          if (e.phase === "hop" && last !== "hop")
            assert.ok(time - landed >= CREATURES.moss.hop!.cooldown - DT);
          last = e.phase;
        },
        2.2,
      );
    }
  }
  assert.ok(hops.length >= 3 && hops.length < 12);
});

test("a wound rallies nearby patrols without calling creatures across the garden", () => {
  const victim = spawn(1000, "victim");
  const nearby = spawn(1300, "nearby");
  const distant = spawn(3000, "distant");
  const view: PlayerView = { x: 1000, y: 1100, hp: 5 };
  coordinateCreatures([victim, nearby, distant], 5, view);
  hurtCreature(victim, 5.05, 1);
  coordinateCreatures([victim, nearby, distant], 5.1, view);
  assert.equal(nearby.phase, "alert");
  assert.equal(distant.phase, "patrol");
});

test("an ambient creature comes back at full health after a rest", () => {
  const e = spawn(1000, "ambient");
  e.ambient = true;
  e.maxHp = 3;
  e.hp = 3;
  hurtCreature(e, 2, 1);
  assert.equal(e.hp, 2);
  hurtCreature(e, 2.1, 1);
  assert.equal(e.hp, 1);
  hurtCreature(e, 2.2, 1);
  assert.equal(e.hp, 0);
  assert.ok(e.corpse, "a defeated body is left behind");
  reviveCreature(e, 50);
  assert.equal(e.hp, 3);
  assert.equal(e.phase, "patrol");
  assert.equal(e.x, e.home);
  assert.equal(e.corpse, undefined);
  assert.equal(e.respawnAt, undefined);
});

test("a dormant wave waits for its encounter", () => {
  const e = spawn(1000, "wave");
  e.dormant = true;
  const view: PlayerView = { x: 1000, y: 1100, hp: 5 };
  for (let time = 0.02; time < 3; time += DT) {
    coordinateCreatures([e], time, view);
    assert.equal(stepCreature(e, time, DT, view), false);
  }
  assert.equal(e.phase, "patrol");
  assert.equal(e.warn, 0);
});

test("the guardian never repeats a move, saves radiance for the second half, and answers the situation", () => {
  const tally = (setup: (b: ReturnType<typeof createGuardian>) => void) => {
    return (player: { x: number; y: number; onGround?: boolean }) => {
      const count: Partial<Record<BossMove, number>> = {};
      for (let attacks = 1; attacks < 60; attacks++) {
        const b = createGuardian();
        b.attacks = attacks;
        setup(b);
        const move = chooseMove(b, player);
        assert.notEqual(move, b.recent.at(-1));
        count[move] = (count[move] ?? 0) + 1;
        b.recent.push(move);
        assert.notEqual(chooseMove(b, player), move);
      }
      return count;
    };
  };
  const b0 = createGuardian();
  assert.equal(chooseMove(b0, { x: 2500, y: 1100 }), "charge");
  const early = tally(() => {});
  const near = early({ x: 2940 - 90, y: 1100 }),
    far = early({ x: 2940 - 420, y: 1100 });
  assert.equal(near.radiance, undefined);
  assert.equal(far.radiance, undefined);
  assert.ok((near.slam ?? 0) > (far.slam ?? 0));
  assert.ok((far.crystal ?? 0) + (far.charge ?? 0) > (far.slam ?? 0));
  const late = tally((b) => (b.hp = b.maxHp / 2));
  const grounded = late({ x: 2700, y: 1100, onGround: true }),
    airborne = late({ x: 2700, y: 1000, onGround: false });
  assert.ok((airborne.radiance ?? 0) > (grounded.radiance ?? 0));
});

test("encounter wave creatures stay strictly inside sealed walls and chase across the arena", () => {
  const e = spawn(2240, "encounter-foe");
  e.hp = 99;
  e.maxHp = 99;
  e.arena = "room-0-ambush-1";
  e.edgeMin = 1482;
  e.edgeMax = 2318;
  const player: PlayerView = { x: 1520, y: 1100, hp: 5 };
  for (let i = 0; i < 6; i++) {
    hurtCreature(e, 1 + i * 0.1, 1, 120, true);
    staggerCreature(e, 1.05 + i * 0.1, 1);
    for (let step = 0; step < 10; step++) {
      stepCreature(e, 1.1 + i * 0.1 + step * DT, DT, player);
      assert.ok(
        e.x <= 2318 - 16 + 1e-6 && e.x >= 1482 + 16 - 1e-6,
        `encounter foe escaped seal at x=${e.x}`,
      );
    }
  }
  e.x = 2240;
  e.shove = 0;
  e.phase = "engage";
  e.phaseAt = 2;
  e.seenAt = 2;
  run([e], player, 10, () => {}, 2);
  assert.ok(
    e.x < 2240 - CREATURES.moss.leash,
    `expected encounter foe to chase past normal leash, stayed at x=${e.x}`,
  );
});

test("刺棘射手、石壳重锤霸体、影刃瞬移与爆裂孢囊机制各自正常触发", () => {
  // Spitter emits a projectile instead of diving into melee
  const spitter = spawn(1400, "spitter-1", 2);
  spitter.hp = 2;
  const spitterEvents: CreatureEvent[] = [];
  const pSpitter: PlayerView = { x: 1080, y: 1100, hp: 5 };
  for (let time = DT; time < 3.5; time += DT) {
    coordinateCreatures([spitter], time, pSpitter);
    const hit = stepCreature(spitter, time, DT, pSpitter, spitterEvents);
    assert.equal(hit, false);
  }
  assert.ok(spitterEvents.some((ev) => ev.kind === "projectile"));

  // Late-game spitter (home >= 24000) fires a spread of two projectiles
  const lateSpitter = spawn(25000, "spitter-late", 2);
  lateSpitter.hp = 2;
  const lateEvents: CreatureEvent[] = [];
  const pLate: PlayerView = { x: 24680, y: 1100, hp: 5 };
  for (let time = DT; time < 3.5; time += DT) {
    coordinateCreatures([lateSpitter], time, pLate);
    stepCreature(lateSpitter, time, DT, pLate, lateEvents);
  }
  assert.ok(
    lateEvents.filter((ev) => ev.kind === "projectile").length >= 2,
    "expected late-game spitter to fire dual projectiles",
  );

  // Crusher keeps windup super-armor against light hits, yields to armorBreak, and emits shockwave
  const crusher = spawn(1000, "crusher-1", 3);
  crusher.hp = 5;
  crusher.phase = "windup";
  crusher.warn = 0.4;
  crusher.phaseAt = 1;
  assert.equal(hurtCreature(crusher, 1.1, 1, 40, false), "hit");
  assert.equal(crusher.hp, 4);
  assert.equal(crusher.phase, "windup");
  assert.equal(hurtCreature(crusher, 1.2, 1, 40, true), "hit");
  assert.equal(crusher.phase, "recover");

  // Stalker blinks within sealed bounds during windup
  const stalker = spawn(1200, "stalker-1", 4);
  stalker.hp = 3;
  stalker.arena = "room-3-ambush-1";
  stalker.edgeMin = 1000;
  stalker.edgeMax = 1700;
  const pStalker: PlayerView = { x: 1380, y: 1100, hp: 5 };
  let blinked = false;
  for (let time = DT; time < 3; time += DT) {
    coordinateCreatures([stalker], time, pStalker);
    stepCreature(stalker, time, DT, pStalker);
    if (stalker.blinkAt !== undefined) blinked = true;
    assert.ok(stalker.x >= 1016 - 1e-6 && stalker.x <= 1700 - 16 + 1e-6);
  }
  assert.ok(blinked, "stalker blinked to flank");

  // Spore detonates after windup fuse and Mirage triggers split flag at half HP
  const spore = spawn(1040, "spore-1", 5);
  spore.hp = 2;
  const sporeEvents: CreatureEvent[] = [];
  for (let time = DT; time < 2.2; time += DT) {
    coordinateCreatures([spore], time, { x: 1000, y: 1100, hp: 5 });
    stepCreature(spore, time, DT, { x: 1000, y: 1100, hp: 5 }, sporeEvents);
  }
  assert.ok(sporeEvents.some((ev) => ev.kind === "explode"));

  const mirage = spawn(1100, "mirage-1", 0);
  mirage.elite = "mirage";
  mirage.hp = 4;
  mirage.maxHp = 4;
  hurtCreature(mirage, 1, 1, 12, true);
  hurtCreature(mirage, 1.2, 1, 12, true);
  assert.equal(mirage.miragePending, true);
});

test("cooling melee blockers yield go-token to ready spitter and close allies separate", () => {
  const player: PlayerView = { x: 1000, y: 1100, vx: 0, onGround: true, hp: 5 };
  const m1 = spawn(1060, "m1", 0);
  const m2 = spawn(1062, "m2", 0);
  const spitter = spawn(1310, "s1", 2);
  m1.phase = m2.phase = spitter.phase = "engage";
  m1.phaseAt = m2.phaseAt = spitter.phaseAt = 1;
  m1.seenAt = m2.seenAt = spitter.seenAt = 1;
  m1.cool = m2.cool = 99;
  m1.token = m2.token = true;
  spitter.cool = 0;
  const events: CreatureEvent[] = [];
  for (let time = 1 + DT; time < 3.5; time += DT) {
    coordinateCreatures([m1, m2, spitter], time, player);
    stepCreature(m1, time, DT, player, events);
    stepCreature(m2, time, DT, player, events);
    stepCreature(spitter, time, DT, player, events);
  }
  assert.ok(
    events.some((ev) => ev.kind === "projectile"),
    "ready spitter should fire despite cooling melee blockers",
  );
  assert.ok(
    Math.abs(m1.x - m2.x) >= 24,
    `overlapping allies should separate, gap=${Math.abs(m1.x - m2.x)}`,
  );
});

test("live spore windup fuse survives knockback shove and detonates cleanly", () => {
  const spore = spawn(1050, "spore-live", 5);
  spore.hp = 3;
  spore.phase = "windup";
  spore.phaseAt = 1;
  spore.fuseAt = 1;
  spore.warn = CREATURES.spore.windup;
  const events: CreatureEvent[] = [];
  const res = hurtCreature(spore, 1.1, 1, 90);
  assert.equal(res, "hit");
  assert.equal(spore.phase, "windup");
  assert.ok((spore.shove ?? 0) > 0);
  const beforeX = spore.x;
  for (let time = 1.1 + DT; time < 2.2; time += DT) {
    stepCreature(spore, time, DT, { x: 1000, y: 1100, hp: 5 }, events);
  }
  assert.ok(spore.x > beforeX + 20, "shoved live spore travels across arena");
  assert.ok(events.some((ev) => ev.kind === "explode"));
});

test("stalker avoids wall-pinned face overlap and warden seeks safe backline", () => {
  const stalker = spawn(1200, "stalker-corner", 4);
  stalker.hp = 3;
  stalker.arena = "corner-test";
  stalker.edgeMin = 1000;
  stalker.edgeMax = 1420;
  stalker.phase = "engage";
  stalker.phaseAt = 0;
  stalker.seenAt = 0;
  const cornerPlayer: PlayerView = { x: 1390, y: 1100, hp: 5 };
  let blinkedAt: number | undefined;
  for (let time = DT; time < 1.5 && blinkedAt === undefined; time += DT) {
    coordinateCreatures([stalker], time, cornerPlayer);
    stepCreature(stalker, time, DT, cornerPlayer);
    if (stalker.blinkAt !== undefined) blinkedAt = stalker.x;
  }
  assert.ok(blinkedAt !== undefined);
  assert.ok(
    Math.abs(blinkedAt! - cornerPlayer.x) >= 75,
    `stalker blinked onto player face at x=${blinkedAt}`,
  );

  const tank = spawn(1120, "tank", 3);
  const warden = spawn(1060, "warden", 0);
  warden.elite = "warden";
  tank.phase = warden.phase = "engage";
  tank.phaseAt = warden.phaseAt = 0;
  tank.seenAt = warden.seenAt = 0;
  const hero: PlayerView = { x: 960, y: 1100, hp: 5 };
  for (let time = DT; time < 1.8; time += DT) {
    coordinateCreatures([tank, warden], time, hero);
    stepCreature(tank, time, DT, hero);
    stepCreature(warden, time, DT, hero);
  }
  assert.ok(
    warden.supportX !== undefined && warden.x > tank.x,
    `warden should hold backline behind ally, warden.x=${warden.x}, tank.x=${tank.x}`,
  );
});
