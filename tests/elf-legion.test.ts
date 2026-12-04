import assert from "node:assert/strict";
import test from "node:test";
import {
  coordinateCreatures,
  hurtCreature,
  stepCreature,
  type CreatureEvent,
  type Enemy,
  type PlayerView,
} from "../src/creature.ts";
import { ELITES, computeEliteMaxHp } from "../src/content/elites.ts";
import { stepProjectiles, type EnemyProjectile } from "../src/projectiles.ts";

function makeElf(
  elite: "elf-shield" | "elf-archer" | "elf-chanter" | "elf-blade",
  x: number,
  id = `test-${elite}`,
): Enemy {
  const type =
    elite === "elf-shield"
      ? 0
      : elite === "elf-archer"
        ? 2
        : elite === "elf-chanter"
          ? 1
          : 4;
  const baseHp = type === 0 ? 3 : type === 1 || type === 2 ? 2 : 3;
  const hp = computeEliteMaxHp(baseHp, elite, "normal", 5);
  return {
    x,
    y: elite === "elf-chanter" ? 538 : 600,
    home: x,
    floor: 600,
    type,
    hp,
    maxHp: hp,
    elite,
    eliteName: ELITES[elite].name,
    dir: -1,
    bound: 0,
    warn: 0,
    cool: 0,
    id,
    phase: "engage",
    phaseAt: 0,
    hurtAt: -999,
    diedAt: -999,
    attackDir: -1,
    attackHit: false,
    gait: 0,
    minX: 400,
    maxX: 1600,
    edgeMin: 300,
    edgeMax: 1700,
    seenAt: 0,
  };
}

function advance(
  enemies: Enemy[],
  startTime: number,
  steps: number,
  dt: number,
  player: PlayerView,
): CreatureEvent[] {
  const events: CreatureEvent[] = [];
  for (let i = 0; i < steps; i++) {
    const t = startTime + i * dt;
    coordinateCreatures(enemies, t, player);
    for (const e of enemies) {
      stepCreature(e, t, dt, player, events);
    }
  }
  return events;
}

test("银壁盾士：正面轻斩触发格挡并打开反击窗，绕背或重斩破甲可击碎护盾", () => {
  const shield = makeElf("elf-shield", 1000);
  const startHp = shield.hp;
  assert.equal(startHp, 24);
  shield.dir = -1; // Facing left toward player at x=900

  // Frontal light hit (direction +1 hitting a left-facing shield) -> blocked!
  const blocked = hurtCreature(shield, 1.0, 1, 20, false);
  assert.equal(blocked, "blocked");
  assert.equal(shield.hp, startHp);
  assert.ok((shield.counterUntil ?? 0) > 1.0);

  // Backstab light hit (direction -1 from behind) -> lands cleanly!
  const backHit = hurtCreature(shield, 1.2, -1, 20, false);
  assert.equal(backHit, "hit");
  assert.equal(shield.hp, startHp - 1);

  // Heavy armorBreak frontal hit -> breaks shield for 1.8s
  const heavyBreak = hurtCreature(shield, 1.5, 1, 45, true);
  assert.equal(heavyBreak, "hit");
  assert.equal(shield.hp, startHp - 2);
  assert.ok((shield.elfShieldBrokenUntil ?? 0) >= 3.2);

  // Follow-up frontal light hit during shield break lands without blocking
  const follow = hurtCreature(shield, 2.0, 1, 20, false);
  assert.equal(follow, "hit");
  assert.equal(shield.hp, startHp - 3);
});

test("精灵箭手：交替发射带预判的二连银箭与 3 点覆盖箭雨", () => {
  const archer = makeElf("elf-archer", 1180);
  const player: PlayerView = {
    x: 900,
    y: 600,
    vx: -200,
    onGround: true,
    hp: 5,
    attacking: false,
  };
  const events = advance([archer], 0.1, 160, 0.02, player);
  const arrows = events.filter((e) => e.kind === "elf-arrow");
  const rains = events.filter((e) => e.kind === "elf-arrow-rain");
  assert.ok(
    arrows.length >= 2,
    `expected at least 2 rapid arrows, got ${arrows.length}`,
  );
  assert.ok(
    rains.length >= 1 &&
      rains[0].kind === "elf-arrow-rain" &&
      rains[0].targets.length === 3,
    "expected 3-target elf-arrow-rain in alternation cycle",
  );
});

test("星辉咏使：有友军时吟唱赐福，被打断进入硬直；独行时发射温和追踪星辉奥术弹", () => {
  const chanter = makeElf("elf-chanter", 1320);
  const shield = makeElf("elf-shield", 1120);
  const player: PlayerView = { x: 860, y: 600, vx: 0, onGround: true, hp: 5 };

  // Group fight -> chanter should cast buff chant
  const evGroup = advance([shield, chanter], 0.1, 90, 0.02, player);
  assert.ok(evGroup.some((e) => e.kind === "elf-chant-buff"));

  // Interrupting chanter mid-chant triggers 1.4s stagger recovery
  chanter.phase = "windup";
  chanter.elfChantMode = "buff";
  chanter.warn = 0.5;
  const res = hurtCreature(chanter, 3.0, 1, 20, false);
  assert.equal(res, "hit");
  assert.equal(chanter.phase, "recover");
  assert.ok(chanter.cool >= 4.35);

  // Solo -> falls back to dual arcane orbs with gentle homing in stepProjectiles
  const solo = makeElf("elf-chanter", 1250, "solo-chanter");
  solo.elfChantCooldown = -999;
  const evSolo = advance([solo], 0.1, 90, 0.02, player);
  const orbEv = evSolo.find((e) => e.kind === "elf-arcane-orb");
  assert.ok(orbEv && orbEv.kind === "elf-arcane-orb");
  const proj: EnemyProjectile = {
    id: "orb-1",
    x: orbEv.x,
    y: orbEv.y,
    vx: 200,
    vy: -120,
    radius: 9,
    born: 0,
    life: 3,
    arcaneOrb: true,
    damage: 1,
    color: 0xf3d67a,
  };
  stepProjectiles([proj], 0.25, 0.25, { left: 0, right: 2000 }, [], {
    x: 860,
    y: 600,
  });
  assert.ok(
    proj.vx < 200,
    "arcane orb should curve horizontally toward player",
  );
});

test("精灵魔剑士：三系附魔无连复轮转、附魔霸体、技能派生与 3 击霸体瞬步脱身", () => {
  const blade = makeElf("elf-blade", 1120);
  const player: PlayerView = { x: 960, y: 600, vx: 0, onGround: true, hp: 5 };

  // During enchant windup, light hit cannot stagger it
  blade.phase = "windup";
  blade.elfBladeSkill = "enchant";
  blade.warn = 0.4;
  hurtCreature(blade, 1.0, 1, 20, false);
  assert.equal(blade.phase, "windup");
  assert.equal(blade.elfBladeSkill, "enchant");

  // Run combat simulation and verify enchantments cycle without repeating identically
  const simBlade = makeElf("elf-blade", 1140, "sim-blade");
  const events = advance([simBlade], 0.1, 700, 0.025, player);
  const enchants = events
    .filter((e) => e.kind === "elf-blade-enchant")
    .map((e) => e.enchant);
  assert.ok(
    enchants.length >= 2,
    `expected >= 2 enchants, got ${enchants.length}`,
  );
  for (let i = 1; i < enchants.length; i++) {
    assert.notEqual(
      enchants[i],
      enchants[i - 1],
      "consecutive enchantments must rotate elements",
    );
  }

  // 3 rapid light hits trigger poiseEscape flag
  const poiseBlade = makeElf("elf-blade", 1100, "poise-blade");
  hurtCreature(poiseBlade, 1.0, 1, 20, false);
  hurtCreature(poiseBlade, 1.2, 1, 20, false);
  assert.ok(!poiseBlade.poiseEscape);
  hurtCreature(poiseBlade, 1.4, 1, 20, false);
  assert.equal(poiseBlade.poiseEscape, true);
});

test("精灵国军团编队协同：盾士居前护卫箭手与咏使，咏使在后排展开光环", () => {
  const shield = makeElf("elf-shield", 1180);
  const blade = makeElf("elf-blade", 1250);
  const archer = makeElf("elf-archer", 1320);
  const chanter = makeElf("elf-chanter", 1390);
  const player: PlayerView = { x: 900, y: 600, vx: 0, onGround: true, hp: 5 };

  coordinateCreatures([shield, blade, archer, chanter], 1.0, player);

  assert.equal(chanter.elfHasAllies, true);
  assert.ok(
    (shield.elfFormationX ?? 0) < (archer.elfFormationX ?? 0),
    "shield bearer should anchor closer to player than archer",
  );
  assert.ok(
    (archer.elfFormationX ?? 0) < (chanter.elfFormationX ?? 0),
    "chanter should hold furthest rear position",
  );
});

test("精灵国军团全员在普通与挑战难度下具备匹配终末区的总血池（86 / 112 HP）", () => {
  const legion: readonly [
    "elf-shield" | "elf-archer" | "elf-chanter" | "elf-blade",
    number,
  ][] = [
    ["elf-shield", 3],
    ["elf-archer", 2],
    ["elf-chanter", 2],
    ["elf-blade", 3],
  ];
  const normalTotal = legion.reduce(
    (sum, [k, base]) => sum + computeEliteMaxHp(base, k, "normal", 5),
    0,
  );
  const challengeTotal = legion.reduce(
    (sum, [k, base]) => sum + computeEliteMaxHp(base, k, "challenge", 5),
    0,
  );
  assert.equal(normalTotal, 86);
  assert.equal(challengeTotal, 112);
});
