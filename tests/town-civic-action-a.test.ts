import assert from "node:assert/strict";
import test from "node:test";
import { ActionActor, RigPart } from "@kisara-lab/action-a";
import {
  ARCHER_MOTIONS,
  civicActorDefinition,
  civicActionClip,
} from "../src/content/civic-motion.ts";
import {
  CIVIC_SKIN_PARTS,
  type CivicActorKind,
} from "../src/content/civic-registry.ts";
import { SKIN_PARTS } from "../src/content/skin-registry.ts";
import { fresh } from "../src/state.ts";
import { TOWN_MIN_X, TOWN_STREET_Y } from "../src/town/level.ts";
import {
  applyHeroStrikeToTown,
  bindTownCombatant,
  createTownWantedState,
  parryTownUnit,
  setWantedLevel,
  stepTownCombat,
  townGroundYAt,
} from "../src/town/wanted.ts";

const ALL_KINDS: CivicActorKind[] = [
  "sivi-guard",
  "sivi-archer",
  "sivi-captain",
  "sivi-mage",
  "sivi-scout",
  "blacksmith",
  "bartender",
  "smuggler",
  "clerk",
  "archon",
  "villager",
];

function createHeadlessCivicActor(kind: CivicActorKind) {
  const def = civicActorDefinition(kind);
  let worldSnapshot: Record<string, { x: number; y: number; rotation: number }> = {};
  let feetSnapshot: Array<{ x: number; y: number }> = [];
  const actor = new ActionActor(def, (state) => {
    for (const s of def.skin) {
      state.parts.set(s.bone, new RigPart({ cutWidth: s.width, cutHeight: s.height }));
    }
    for (let i = 0; i < 2; i++) {
      for (const prefix of ["thigh", "shin", "knee", "ankle", "foot"]) {
        state.parts.set(`${prefix}${i}`, new RigPart({ cutWidth: 16, cutHeight: 16 }));
      }
    }
    return {
      showBones: false,
      setVisible() {},
      reset() {},
      submit() {
        const snap: Record<string, { x: number; y: number; rotation: number }> = {};
        for (const [k, v] of Object.entries(state.world)) {
          snap[k] = { x: v.x, y: v.y, rotation: v.rotation };
        }
        worldSnapshot = snap;
        feetSnapshot = state.feet.map((f) => ({ x: f.x, y: f.y }));
      },
      render() {},
    };
  });
  return { actor, getWorld: () => worldSnapshot, getFeet: () => feetSnapshot };
}

test("全 11 种城镇/西维骨骼完整接入 Action-A 武器风味、crown 骨骼与核心钩子", () => {
  assert.equal(SKIN_PARTS.length, 222);
  assert.equal(CIVIC_SKIN_PARTS.length, 39);

  for (const kind of ALL_KINDS) {
    const def = civicActorDefinition(kind);
    assert.ok(
      def.bones.some((b) => b.name === "crown"),
      `${kind} 应包含 crown 骨骼`,
    );
    assert.equal(def.motion.trustVelocity, true, `${kind} 应开启 trustVelocity`);
    assert.equal(typeof def.bodyMotion, "function", `${kind} 应接入 bodyMotion`);
  }

  const cap = civicActorDefinition("sivi-captain");
  assert.equal(cap.armed, true);
  assert.equal(cap.weaponStyle, "greatsword");
  assert.equal(cap.twoHanded, true);
  assert.equal(typeof cap.combat?.motion, "function");
  assert.equal(typeof cap.combat?.mask, "function");
  assert.equal(typeof cap.footOffset, "function");

  const guard = civicActorDefinition("sivi-guard");
  assert.equal(guard.weaponStyle, "shield");
  assert.ok(guard.shieldCenter);

  const archer = civicActorDefinition("sivi-archer");
  assert.equal(archer.weaponStyle, "bow");
  assert.ok((archer.bowSpan ?? 0) > 20);

  const mage = civicActorDefinition("sivi-mage");
  assert.equal(mage.weaponStyle, "staff");

  const smith = civicActorDefinition("blacksmith");
  assert.equal(smith.weaponStyle, "blade");
  assert.equal(civicActionClip("sivi-captain", "windup").name, "windup");
  assert.ok(civicActionClip("sivi-captain", "civic-captain-slam").tracks.length >= 3);
});

test("无头 ActionActor 管线推演：重剑/盾戟/弓/法杖与镇民日常动作全骨骼无 NaN", () => {
  const captain = createHeadlessCivicActor("sivi-captain");
  for (const [idx, act] of [
    "idle",
    "walk",
    "run",
    "civic-captain-combo1-warn",
    "civic-captain-combo1",
    "civic-captain-combo2",
    "civic-captain-lunge",
    "civic-captain-slam",
  ].entries()) {
    captain.actor.draw({
      x: -2000 + idx * 14,
      y: 1260,
      vx: act === "run" ? 260 : 80,
      vy: 0,
      facing: -1,
      grounded: true,
      clock: 1 + idx * 0.16,
      action: act,
      age: 0.12,
      instance: `${act}-${idx}`,
      twoHandBlend: 1,
      intentTarget: { id: "hero", x: -2120, y: 1220, threat: true },
      status: idx === 7 ? { kind: "snared", intensity: 1, struggle: 0.4 } : undefined,
      trailColor: 0x6cb8ff,
      weaponGlow: 0.8,
    });
    for (const [bone, t] of Object.entries(captain.getWorld())) {
      assert.ok(Number.isFinite(t.x) && Number.isFinite(t.y) && Number.isFinite(t.rotation), `${bone} should be finite`);
    }
  }

  const guard = createHeadlessCivicActor("sivi-guard");
  guard.actor.draw({
    x: -1800,
    y: 1260,
    vx: 40,
    facing: 1,
    grounded: true,
    clock: 2.0,
    action: "civic-guard-brace",
    age: 0.2,
    guardBrace: 0.9,
    guardImpact: 0.5,
  });
  guard.actor.draw({
    x: -1800,
    y: 1260,
    vx: 0,
    facing: 1,
    grounded: true,
    clock: 2.1,
    action: "civic-guard-break",
    age: 0.15,
    guardBroken: true,
  });
  assert.ok(Number.isFinite(guard.getWorld().weapon.rotation));

  const archer = createHeadlessCivicActor("sivi-archer");
  archer.actor.draw({
    x: -2400,
    y: 1090,
    vx: 0,
    facing: -1,
    grounded: true,
    clock: 3.0,
    action: "civic-archer-draw",
    age: 0.3,
    bowDraw: 0.85,
    aimPitch: -0.35,
  });
  assert.ok(Number.isFinite(archer.getWorld().armBack.rotation));

  const mage = createHeadlessCivicActor("sivi-mage");
  mage.actor.draw({
    x: -2300,
    y: 1248,
    vx: -90,
    facing: 1,
    grounded: true,
    clock: 4.0,
    action: "civic-mage-chant",
    age: 0.25,
    castCharge: 0.8,
    teleport: true,
  });
  assert.ok(Number.isFinite(mage.getWorld().hip.y));

  for (const [kind, act] of [
    ["blacksmith", "civic-smith-work"],
    ["clerk", "civic-clerk-doze"],
    ["bartender", "civic-bartender-pour"],
    ["smuggler", "civic-smuggler-lantern"],
    ["villager", "civic-flee"],
  ] as const) {
    const npc = createHeadlessCivicActor(kind);
    npc.actor.draw({
      x: -1600,
      y: 1260,
      vx: act === "civic-flee" ? 120 : 0,
      facing: 1,
      grounded: true,
      clock: 5.0,
      action: act,
      age: 1.1,
      intentTarget: { id: "hero", x: -1520, y: 1220, threat: false },
    });
    assert.ok(Number.isFinite(npc.getWorld().head.rotation));
  }
});

test("wanted.ts 为 Action-A 实时驱动写入格挡冲击、破盾、瞬移、放箭与击败倒地遥测", () => {
  const save = fresh();
  const state = createTownWantedState();
  setWantedLevel(state, 3, -2100, 10, save);

  const guard = state.units.find((u) => u.role === "sivi-guard");
  const archer = state.units.find((u) => u.role === "sivi-archer");
  const mage = state.units.find((u) => u.role === "sivi-mage");
  assert.ok(guard && archer && mage);

  // Frontal block records lastGuardHitAt
  guard.facing = 1;
  guard.x = -2050;
  guard.y = 1260;
  applyHeroStrikeToTown(
    state,
    { left: guard.x - 40, right: guard.x + 40, top: guard.y - 80, bottom: guard.y + 10 },
    2,
    -1,
    "exterior",
    11,
    save,
    false,
  );
  assert.equal(guard.lastGuardHitAt, 11);

  // Bind breaks guard & triggers guardBrokenUntil
  const bound = bindTownCombatant(state, guard.x - 90, guard.y, 1, "exterior", 12);
  assert.ok(bound);
  assert.ok(guard.guardBrokenUntil > 12.5);

  // Parry guard also sets guardBrokenUntil
  guard.attackCycle = 3;
  const parried = parryTownUnit(state, `town-${guard.id}-3`, 13);
  assert.ok(parried?.staggered);
  assert.ok(guard.guardBrokenUntil >= 14);

  // Defeat records defeatedAt & deathDir
  guard.hp = 1;
  applyHeroStrikeToTown(
    state,
    { left: guard.x - 40, right: guard.x + 40, top: guard.y - 80, bottom: guard.y + 10 },
    3,
    1,
    "exterior",
    14.5,
    save,
    true,
  );
  assert.equal(guard.phase, "defeated");
  assert.equal(guard.defeatedAt, 14.5);
  assert.equal(guard.deathDir, 1);

  // Archer shot & Mage blink telemetry
  archer.phase = "windup";
  archer.phaseAt = 15;
  stepTownCombat(state, 0.6, 15.7, archer.x - 140, archer.y, "exterior", save);
  assert.equal(archer.lastAttackReleasedAt, 15.7);

  mage.phase = "chase";
  mage.blinkCdUntil = 0;
  stepTownCombat(state, 0.05, 16.0, mage.x + 40, mage.y, "exterior", save);
  assert.equal(mage.lastBlinkAt, 16.0);
});

test("固定锚点 SupportSurface 下卫兵步态正常交替迈步、持戟戒备不乱甩，且弓手待机抬高长弓", () => {
  const guard = createHeadlessCivicActor("sivi-guard");
  const support = {
    id: "town-exterior-ground",
    x: TOWN_MIN_X,
    y: TOWN_STREET_Y,
    left: TOWN_MIN_X,
    right: 0,
    slope: 0,
    heightAt: townGroundYAt,
  };
  const foot0Xs: number[] = [];
  const foot1Xs: number[] = [];
  for (let i = 0; i < 16; i++) {
    const x = -1500 + i * 6.5;
    const t = 1.0 + i * 0.05;
    guard.actor.draw({
      x,
      y: TOWN_STREET_Y,
      vx: 130,
      vy: 0,
      facing: 1,
      grounded: true,
      clock: t,
      action: "civic-guard-advance",
      age: t,
      support,
      guardBrace: 0.9,
    });
    const feet = guard.getFeet();
    foot0Xs.push(feet[0].x);
    foot1Xs.push(feet[1].x);
  }
  const foot0Span = Math.max(...foot0Xs) - Math.min(...foot0Xs);
  const foot1Span = Math.max(...foot1Xs) - Math.min(...foot1Xs);
  assert.ok(foot0Span > 8 && foot1Span > 8, `卫兵迈步双脚应明显交替摆动 (span=${foot0Span.toFixed(1)}, ${foot1Span.toFixed(1)})`);

  // Armed walk clip keeps halberd/shield arms disciplined without wide empty-handed flailing
  const guardWalk = civicActionClip("sivi-guard", "walk");
  const armTrack = guardWalk.tracks.find((tr) => tr.bone === "arm" && tr.channel === "rotation");
  assert.ok(armTrack && armTrack.keys.length >= 2);
  const armSwing = Math.max(...armTrack.keys.map((k) => k.value)) - Math.min(...armTrack.keys.map((k) => k.value));
  assert.ok(armSwing <= 0.25, `持戟卫兵行进臂摆幅度应克制稳重 (actual=${armSwing})`);

  // Archer chest-high bow rest & idle clip elevation
  for (const key of ARCHER_MOTIONS.idle.gripY.keys) {
    assert.ok(key.value <= 0, `弓手待机 gripY 应处于胸前高位 (${key.value})`);
  }
  const archerIdle = civicActionClip("sivi-archer", "idle");
  const archerArm = archerIdle.tracks.find((tr) => tr.bone === "arm" && tr.channel === "rotation");
  assert.ok(archerArm && archerArm.keys.every((k) => k.value <= -0.4));
});
