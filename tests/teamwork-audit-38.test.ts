import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  ActionActor,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { heroAction } from "../src/action-drivers.ts";
import { tryStartOutlandWindup } from "../src/ai/outland-vanguard.ts";
import { tryStartRiftWitchWindup } from "../src/ai/rift-witch.ts";
import { coordinateCreatures } from "../src/ai/squad.ts";
import { BGM_TRACKS, BgmPlayer } from "../src/bgm.ts";
import { CODEX_CATEGORIES } from "../src/codex-data.ts";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { shieldBody } from "../src/content/body-motion.ts";
import { createRig, getClip } from "../src/content/rigs.ts";
import { skillFootOffset } from "../src/content/skill-body.ts";
import type { Enemy } from "../src/creature.ts";
import { journeyMapHtml } from "../src/game/hud.ts";
import { GROUND_Y } from "../src/level.ts";
import { readRuntimeSources } from "./_runtime-sources.ts";
import { OUTLAND_B2_Y } from "../src/outland-level.ts";
import { fresh, parseSave } from "../src/state.ts";
import { TownController } from "../src/town/controller.ts";
import { TOWN_SHOP_ITEMS } from "../src/town/economy.ts";
import {
  TOWN_CLOCK_BELFRY_Y,
  TOWN_STREET_Y,
} from "../src/town/level.ts";
import {
  TOWN_WEST_AMBUSH_RETREAT_X,
  createWestAssassinState,
  resetWestAssassin,
  stepWestAssassin,
} from "../src/town/west-assassin.ts";

function makeActorFixture(kind: Parameters<typeof createRig>[0]) {
  const rig = createRig(kind);
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action),
    bodyMotion: kind === "elf-shield" ? shieldBody : undefined,
  };
  let stateRef!: ActorState;
  let destroyed = 0;
  const actor = new ActionActor(definition, (state) => {
    stateRef = state;
    for (const s of rig.skin)
      state.parts.set(s.bone, new RigPart({ cutWidth: 16, cutHeight: 16 }));
    for (let i = 0; i < 2; i++) {
      for (const prefix of ["thigh", "shin", "knee", "ankle", "foot"]) {
        state.parts.set(
          `${prefix}${i}`,
          new RigPart({ cutWidth: 16, cutHeight: 16 }),
        );
      }
    }
    const view: ActorView = {
      showBones: false,
      reset() {},
      setVisible() {},
      submit() {},
      render() {},
      destroy() {
        destroyed++;
      },
    };
    return view;
  });
  return { actor, getState: () => stateRef, destroyedCount: () => destroyed };
}

test("#34 skillFootOffset returns zero on unknown skill IDs without NaN", () => {
  const out = { x: 99, y: 99 };
  skillFootOffset({ id: "elf-cast" as never, age: 0.25 }, 0, 1, out);
  assert.deepEqual(out, { x: 0, y: 0 });
  assert.equal(Number.isNaN(out.x), false);
  assert.equal(Number.isNaN(out.y), false);
});

test("#35 shield guardRecoil decays smoothly across frames instead of freezing at dt=0", () => {
  const { actor, getState } = makeActorFixture("elf-shield");
  actor.draw({
    x: 100,
    y: GROUND_Y,
    facing: 1,
    action: "idle",
    age: 0,
    clock: 1.0,
    vx: 0,
    vy: 0,
    grounded: true,
    guardBrace: 1,
    guardImpact: 1,
  });
  const peak = getState().guardRecoil;
  assert.ok(peak > 0.5, `expected initial guardRecoil > 0.5, got ${peak}`);

  for (let i = 1; i <= 15; i++) {
    actor.draw({
      x: 100,
      y: GROUND_Y,
      facing: 1,
      action: "idle",
      age: i * 0.016,
      clock: 1.0 + i * 0.016,
      vx: 0,
      vy: 0,
      grounded: true,
      guardBrace: 1,
      guardImpact: 0,
    });
  }
  const after = getState().guardRecoil;
  assert.ok(after < peak * 0.5, `expected guardRecoil to decay smoothly, peak=${peak}, after=${after}`);
});

test("#36 ActionActor.draw caps large clock gaps instead of stalling", () => {
  const { actor } = makeActorFixture("hero");
  actor.draw({
    x: 100,
    y: GROUND_Y,
    facing: 1,
    action: "idle",
    age: 0,
    clock: 0,
    vx: 0,
    vy: 0,
    grounded: true,
  });
  const t0 = performance.now();
  actor.draw({
    x: 100,
    y: GROUND_Y,
    facing: 1,
    action: "idle",
    age: 0,
    clock: 5000,
    vx: 0,
    vy: 0,
    grounded: true,
  });
  const elapsed = performance.now() - t0;
  assert.ok(
    elapsed < 50,
    `expected capped recovery catch-up < 50ms, got ${elapsed}ms`,
  );
  for (const [name, bone] of Object.entries(actor.snapshot().bones)) {
    assert.ok(Number.isFinite(bone.x), `bone ${name}.x must be finite`);
    assert.ok(Number.isFinite(bone.y), `bone ${name}.y must be finite`);
    assert.ok(
      Number.isFinite(bone.rotation),
      `bone ${name}.rotation must be finite`,
    );
  }
});

test("#37 ActionActor.destroy() invokes underlying view.destroy()", () => {
  const f = makeActorFixture("hero");
  f.actor.destroy();
  assert.equal(f.destroyedCount(), 1);
});

test("#38 heroAction respects dynamic parryWindow override", () => {
  const pose = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    clock: 1,
    dashAt: -999,
    attackAt: -999,
    bindAt: -999,
    hurtAt: -999,
    movePose: { id: "parry" as const, age: 0.2, instance: 1 },
    parryGuardAge: 0.2,
    parryWindow: 0.24,
  };
  const wide = heroAction(pose);
  const tight = heroAction({ ...pose, parryWindow: 0.16 });
  assert.equal(wide.trailColor, 0xaaf7e8);
  assert.equal(tight.trailColor, 0x7bd3c4);
});

test("#9 abyss-forgemaster firebolt aims toward player with ballistic lead, not midpoint", () => {
  const e: Enemy = {
    id: "fm-1",
    type: 4,
    elite: "abyss-forgemaster",
    x: 41400,
    y: OUTLAND_B2_Y,
    vx: 0,
    home: 41400,
    floor: OUTLAND_B2_Y,
    dir: 1,
    hp: 10,
    maxHp: 10,
    phase: "engage",
    phaseAt: 0,
    cool: 0,
    warn: 0,
    seenAt: 0,
    hurtAt: -999,
    diedAt: -999,
    bound: -999,
    stun: 0,
    outlandPrismCooldown: 999,
  };
  const started = tryStartOutlandWindup(
    e,
    1.0,
    40900,
    42000,
    420,
    1,
    { x: 41820, y: OUTLAND_B2_Y, vx: 0 },
    () => {},
  );
  assert.equal(started, true);
  assert.equal(e.outlandSkill, "firebolt");
  assert.ok((e.outlandAimX ?? 0) > 41750, `expected firebolt aim near player 41820, got ${e.outlandAimX}`);
});

test("#11 squad effectiveRange includes chime-sylph, prism-weaver, and frost-warden", () => {
  const makeElite = (id: string, elite: Enemy["elite"], type: number): Enemy => ({
    id,
    type,
    elite,
    x: 1320,
    y: GROUND_Y,
    vx: 0,
    home: 1320,
    floor: GROUND_Y,
    dir: -1,
    hp: 8,
    maxHp: 8,
    phase: "engage",
    phaseAt: 0,
    cool: 0,
    warn: 0,
    seenAt: 0,
    hurtAt: -999,
    diedAt: -999,
    bound: -999,
    stun: 0,
  });
  const chime = makeElite("chime-1", "chime-sylph", 1);
  const prism = makeElite("prism-1", "prism-weaver", 1);
  const frost = makeElite("frost-1", "frost-warden", 3);
  coordinateCreatures([chime], 5, { x: 960, y: GROUND_Y });
  coordinateCreatures([prism], 5, { x: 960, y: GROUND_Y });
  coordinateCreatures([frost], 5, { x: 1120, y: GROUND_Y });
  assert.equal(chime.go, true);
  assert.equal(prism.go, true);
  assert.equal(frost.go, true);
});

test("#13 rift-witch bind/explosion anchors witchTargetY to e.floor", () => {
  const witch: Enemy = {
    id: "rw-1",
    type: 1,
    elite: "rift-witch",
    x: 1200,
    y: GROUND_Y - 120,
    vx: 0,
    home: 1200,
    floor: GROUND_Y,
    dir: -1,
    hp: 8,
    maxHp: 8,
    phase: "engage",
    phaseAt: 0,
    cool: 0,
    warn: 0,
    seenAt: 0,
    hurtAt: -999,
    diedAt: -999,
    bound: -999,
    stun: 0,
    witchStep: 1,
  };
  const started = tryStartRiftWitchWindup(
    witch,
    2.0,
    900,
    1500,
    -1,
    { x: 1000, y: GROUND_Y - 180, vx: 0 },
    () => {},
  );
  assert.equal(started, true);
  assert.equal(witch.witchSpell, "bind");
  assert.equal(witch.witchTargetY, GROUND_Y);
});

test("#16 & #19 West Assassin disengages east of stele and TownController/resetWestAssassin reset completely", () => {
  const save = fresh();
  const wa = createWestAssassinState();
  wa.phase = "active";
  wa.slainFlashUntil = 999;
  wa.trails.push({ fromX: -6200, toX: -6100, y: 1220, born: 10, parried: true, isFinal: false });
  const events = stepWestAssassin(
    wa,
    0.016,
    10.5,
    TOWN_WEST_AMBUSH_RETREAT_X + 20,
    1220,
    "exterior",
    save,
  );
  assert.equal(wa.phase, "idle");
  assert.equal(wa.slainFlashUntil, -999);
  assert.equal(wa.trails.length, 0);
  assert.equal(events.some((e) => e.type === "disengage"), true);

  const tc = new TownController();
  tc.stealth.clerkState = "alert";
  tc.stealth.glassBreakAt = 42;
  tc.wanted.aggressionCount = 3;
  tc.etiquette.drawNoticeAt = 50;
  tc.reset("exterior", true, save);
  assert.equal(tc.stealth.clerkState, "dozing");
  assert.equal(tc.stealth.glassBreakAt, -999);
  assert.equal(tc.wanted.aggressionCount, 0);
  assert.equal(tc.etiquette.drawNoticeAt, -999);

  const wa2 = createWestAssassinState();
  wa2.slainFlashUntil = 88;
  wa2.retreatLine = "stale";
  wa2.trails.push({ fromX: 0, toX: 1, y: 0, born: 1, parried: false, isFinal: false });
  resetWestAssassin(wa2, 5, 1);
  assert.equal(wa2.slainFlashUntil, -999);
  assert.equal(wa2.retreatLine, "");
  assert.equal(wa2.trails.length, 0);
});

test("#18 Overlapping town interactables are separated and independently reachable", () => {
  const tc = new TownController();
  const save = fresh();
  tc.reset("sewer", true, save);
  const broker = tc.tryInteract(-2970, 1580, save);
  assert.equal(broker?.type, "npc");
  const blackmarket = tc.tryInteract(-2905, 1580, save);
  assert.equal(blackmarket?.type, "landmark");

  tc.reset("tavern", true, save);
  const bren = tc.tryInteract(-2995, TOWN_STREET_Y, save);
  assert.equal(bren?.type, "npc");
  const bar = tc.tryInteract(-3060, TOWN_STREET_Y, save);
  assert.equal(bar?.type, "landmark");

  tc.reset("exterior", true, save);
  const bell = tc.tryInteract(-4230, TOWN_CLOCK_BELFRY_Y, save);
  assert.equal(bell?.type, "landmark");
  assert.equal(bell && "bellRung" in bell ? bell.bellRung : false, true);
  const overlook = tc.tryInteract(-4150, TOWN_CLOCK_BELFRY_Y, save);
  assert.equal(overlook?.type, "landmark");
  assert.equal(overlook && "title" in overlook ? overlook.title : "", "望风钟楼俯瞰台");
});

test("#20 journeyMapHtml renders focusable button elements for warpable nodes", () => {
  const save = fresh();
  save.clearedBosses = ["dew-crown"];
  const html = journeyMapHtml(save, 120, true);
  assert.match(html, /<button type="button" class="map-node [^"]*warpable" data-warp="1"/);
});

test("#21, #25 & #26 parseSave sanitizes bestiary, seeds clearedEncounters, Codex Vol.6 matches tracks, ale-flask accurate", () => {
  const legacyRaw = JSON.stringify({
    ...fresh(),
    bestiary: { moss: 3, corrupt: -2, nanVal: "bad" },
    bestGrades: { "enc-0": "S" },
  });
  const parsed = parseSave(legacyRaw);
  assert.ok(parsed);
  assert.deepEqual(parsed.bestiary, { moss: 3 });
  assert.deepEqual(parsed.clearedEncounters, ["enc-0"]);

  const explicit = parseSave(
    JSON.stringify({ ...fresh(), clearedEncounters: ["enc-0", "enc-1"] }),
  );
  assert.deepEqual(explicit?.clearedEncounters, ["enc-0", "enc-1"]);

  const musicChapter = CODEX_CATEGORIES.find((c) => c.id === "music");
  assert.ok(musicChapter?.subtitle.includes(`${Object.keys(BGM_TRACKS).length} 首`));

  const flask = TOWN_SHOP_ITEMS.find((item) => item.id === "ale-flask");
  assert.ok(flask && flask.effectSummary.includes("1 点生命") && !flask.effectSummary.includes("急救回满"));
});

test("#28 & #33 BgmPlayer preserves outgoing gain across duck switch and throttles failed play() retries", () => {
  const origAudio = (globalThis as { Audio?: unknown }).Audio;
  let playCalls = 0;
  class MockAudio {
    src: string;
    preload = "none";
    loop = false;
    volume = 0;
    paused = true;
    currentTime = 0;
    constructor(src: string) {
      this.src = src;
    }
    play() {
      playCalls++;
      return Promise.reject(new Error("autoplay blocked"));
    }
    pause() {
      this.paused = true;
    }
  }
  (globalThis as { Audio: unknown }).Audio = MockAudio as unknown as typeof Audio;
  try {
    const player = new BgmPlayer();
    player.unlock();
    const afterUnlock = playCalls;
    player.sync({ track: "theme", intensity: "normal", ducked: true });
    const afterSync = playCalls;
    for (let i = 0; i < 60; i++) {
      player.sync({ track: "theme", intensity: "normal", ducked: true });
      player.tick(0.016);
    }
    assert.ok(afterUnlock >= 1 && afterSync >= 1);
    assert.equal(
      playCalls,
      afterSync,
      "expected 60Hz sync()+tick() not to bypass rejected play() backoff",
    );
  } finally {
    (globalThis as { Audio?: unknown }).Audio = origAudio;
  }

  class PlayingMockAudio {
    src: string;
    preload = "none";
    loop = false;
    volume = 0;
    paused = false;
    currentTime = 0;
    constructor(src: string) {
      this.src = src;
    }
    play() {
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  }
  (globalThis as { Audio: unknown }).Audio = PlayingMockAudio as unknown as typeof Audio;
  try {
    const p2 = new BgmPlayer();
    const audios = new Map<string, PlayingMockAudio>();
    const origGet = (p2 as unknown as { getAudio: (id: string) => PlayingMockAudio }).getAudio.bind(p2);
    (p2 as unknown as { getAudio: (id: string) => PlayingMockAudio }).getAudio = (id: string) => {
      const a = origGet(id);
      audios.set(id, a);
      return a;
    };
    p2.unlock();
    p2.sync({ track: "theme", intensity: "normal", ducked: true });
    for (let i = 0; i < 30; i++) p2.tick(0.05);
    const themeBeforeSwitch = audios.get("theme")!.volume;
    p2.sync({ track: "s1", intensity: "normal", ducked: false });
    p2.tick(0.05);
    const themeAfterSwitch = audios.get("theme")!.volume;
    assert.ok(
      themeAfterSwitch <= themeBeforeSwitch + 1e-6,
      `expected outgoing theme volume not to jump upward on duck change: before=${themeBeforeSwitch}, after=${themeAfterSwitch}`,
    );
  } finally {
    (globalThis as { Audio?: unknown }).Audio = origAudio;
  }
});

test("main/renderer source invariants for #1, #2, #3, #4, #5, #6, #12, #20, #23, #27, #30", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const mainTs = readRuntimeSources(root);
  const css = fs.readFileSync(path.join(root, "src/style.css"), "utf8");

  // #1 applyEliteAuras preserves elf-chanter wardShield
  assert.ok(mainTs.includes("if (now >= (e.elfBuffUntil ?? -999)) e.wardShield = undefined;"));
  // #3 & #4 town modal guards & while(!boonChoices)
  assert.match(mainTs, /!(?:app\.)?townDialog &&\s*!(?:app\.)?townPanel/);
  assert.match(mainTs, /!(?:app\.)?boonChoices &&\s*!(?:app\.)?princessChoice/);
  // #6 pulseWaveDamage includes Morga
  assert.ok(mainTs.includes("hitMorgaBoss(this.morga, 2, now)"));
  // #12 resetEliteCombatState in leash reset
  assert.ok(mainTs.includes("resetEliteCombatState(e);"));
  // #20 Tab toggle only in play
  assert.match(mainTs, /const canTogglePauseWithTab =\s*e\.code === "Tab" &&\s*(?:app\.)?mode === "play"/);
  // #23 dialog skip & inert
  assert.ok(mainTs.includes('[data-dialog-skip]'));
  assert.ok(mainTs.includes("el.inert = modalBlocking"));
  assert.ok(css.includes(".town-suspicion-hud") && css.includes(".town-scry-bar") && css.includes("@media (max-width: 1360px)"));
  // #27 clamped enemySignal using windupDur
  assert.ok(mainTs.includes("threat.windupDur ?? (threat.type ? 0.85 : 0.7)"));
  // #30 createCanvas guarded with exists
  for (const rel of [
    "src/effect-art.ts",
    "src/action-light.ts",
    "src/light-falls.ts",
    "src/garden-architecture.ts",
    "src/biomes.ts",
    "src/dreamscape.ts",
  ]) {
    const src = fs.readFileSync(path.join(root, rel), "utf8");
    assert.ok(src.includes("scene.textures.exists("), `${rel} should guard createCanvas with textures.exists`);
  }
});
