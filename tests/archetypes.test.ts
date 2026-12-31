import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ActionActor,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction } from "../src/action-drivers.ts";
import type { Enemy } from "../src/ai/types.ts";
import { ACTION_TRAITS, ACTIONS } from "../src/content/actions.ts";
import {
  archetypeFootOffset,
  CHANTER_COMBAT_MOTIONS,
  chanterCombatMask,
  chanterCombatMotion,
  KNIGHT_COMBAT_MOTIONS,
  knightCombatMask,
  knightCombatMotion,
  SHIELD_COMBAT_MOTIONS,
  shieldCombatMask,
  shieldCombatMotion,
} from "../src/content/archetype-motion.ts";
import {
  chanterBody,
  knightBody,
  shieldBody,
} from "../src/content/body-motion.ts";
import {
  applySkinVariant,
  createRig,
  getClip,
  type ActorKind,
  type SkinVariant,
} from "../src/content/rigs.ts";
import { GROUND_Y } from "../src/level.ts";

function makeEnemy(
  elite: Enemy["elite"],
  overrides: Partial<Enemy> = {},
): Enemy {
  return {
    id: `${elite}-test`,
    x: 900,
    y: GROUND_Y,
    home: 900,
    floor: GROUND_Y,
    type: elite === "elf-chanter" ? 1 : elite === "knight" ? 3 : 0,
    hp: 20,
    maxHp: 20,
    elite,
    dir: -1,
    bound: 0,
    warn: 0,
    cool: 0,
    phase: "engage",
    phaseAt: 0,
    hurtAt: -999,
    diedAt: -999,
    attackDir: -1,
    attackHit: false,
    gait: 0,
    minX: 700,
    maxX: 1100,
    edgeMin: 650,
    edgeMax: 1150,
    seenAt: 0,
    ...overrides,
  };
}

function makeHeadlessActor(kind: ActorKind, variant: SkinVariant) {
  const rig = applySkinVariant(createRig(kind), variant);
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, variant),
    combat:
      kind === "elf-float"
        ? { motion: chanterCombatMotion, mask: chanterCombatMask }
        : kind === "knight"
          ? { motion: knightCombatMotion, mask: knightCombatMask }
          : { motion: shieldCombatMotion, mask: shieldCombatMask },
    bodyMotion:
      kind === "elf-float"
        ? chanterBody
        : kind === "knight"
          ? knightBody
          : shieldBody,
    footOffset: (move, side, weight, out) =>
      archetypeFootOffset(move, side, weight, out),
  };
  let stateRef!: ActorState;
  const actor = new ActionActor(definition, (state) => {
    stateRef = state;
    for (const s of rig.skin)
      state.parts.set(s.bone, new RigPart({ cutWidth: 16, cutHeight: 16 }));
    for (let i = 0; i < 2; i++) {
      for (const prefix of ["thigh", "shin", "knee", "ankle", "foot"])
        state.parts.set(
          `${prefix}${i}`,
          new RigPart({ cutWidth: 16, cutHeight: 16 }),
        );
    }
    const view: ActorView = {
      showBones: false,
      reset() {},
      setVisible() {},
      submit() {},
      render() {},
    };
    return view;
  });
  return { actor, rig, definition, getState: () => stateRef };
}

test("All 22 chanter/knight/shield bespoke actions register in ACTIONS and build valid clips", () => {
  const actionSet = new Set<string>(ACTIONS);
  const chanterActions = [
    ...Object.keys(CHANTER_COMBAT_MOTIONS),
    "chanter-hurt",
  ];
  const knightActions = Object.keys(KNIGHT_COMBAT_MOTIONS);
  const shieldActions = Object.keys(SHIELD_COMBAT_MOTIONS);
  assert.equal(chanterActions.length, 7);
  assert.equal(knightActions.length, 8);
  assert.equal(shieldActions.length, 7);

  const chanterRig = applySkinVariant(createRig("elf-float"), "elf-chanter");
  for (const a of chanterActions) {
    assert.ok(actionSet.has(a), `missing action ${a}`);
    assert.ok(getClip(chanterRig, a, "elf-chanter").tracks.length > 0);
  }
  const knightRig = applySkinVariant(createRig("knight"), "knight");
  for (const a of knightActions) {
    assert.ok(actionSet.has(a), `missing action ${a}`);
    assert.ok(getClip(knightRig, a, "knight").tracks.length > 0);
  }
  const shieldRig = applySkinVariant(createRig("elf-shield"), "elf-shield");
  for (const a of shieldActions) {
    assert.ok(actionSet.has(a), `missing action ${a}`);
    assert.ok(getClip(shieldRig, a, "elf-shield").tracks.length > 0);
  }
});

test("Runeblade Knight two-handed greatsword IK converges back hand onto pommel and releases on stagger", () => {
  const { actor, rig, definition, getState } = makeHeadlessActor(
    "knight",
    "knight",
  );
  assert.equal(rig.weaponStyle, "greatsword");
  assert.equal(rig.twoHanded, true);

  let t = 0;
  const k = makeEnemy("knight", {
    phase: "windup",
    knightSkill: "cleave",
    phaseAt: 0,
  });
  for (let i = 1; i <= 10; i++) {
    t = i * 0.05;
    actor.draw(
      creatureAction(k, t, false, { id: "hero", x: 700, y: GROUND_Y }),
    );
  }
  assert.equal(actor.snapshot().action, "knight-cleave-windup");
  const w = getState().world[definition.slots.front.end];
  const backHand = getState().world[definition.slots.back.end];
  const pommel = rig.pommelOffset ?? 14;
  const px = w.x + w.c * pommel;
  const py = w.y + w.d * pommel;
  assert.ok(
    Math.hypot(backHand.x - px, backHand.y - py) < 6,
    `expected back hand near pommel (${px}, ${py}), got (${backHand.x}, ${backHand.y})`,
  );

  k.phase = "strike";
  k.phaseAt = t;
  actor.draw(creatureAction(k, (t += 0.08)));
  assert.equal(actor.snapshot().action, "knight-cleave-slam");

  k.phase = "recover";
  k.knightStaggerUntil = t + 1.5;
  k.hurtAt = t - 0.3;
  const stagInput = creatureAction(k, (t += 0.05));
  assert.equal(stagInput.action, "knight-stagger");
  assert.equal(stagInput.twoHandBlend, 0);
  actor.draw(stagInput);
  assert.equal(actor.snapshot().action, "knight-stagger");
});

test("Starlight Chanter staff style drives castCharge, distinct buff/orbs sigil colors, and backlash", () => {
  const { actor, rig } = makeHeadlessActor("elf-float", "elf-chanter");
  assert.equal(rig.weaponStyle, "staff");

  let t = 0.2;
  const ch = makeEnemy("elf-chanter", {
    y: GROUND_Y - 58,
    phase: "windup",
    elfChantMode: "orbs",
    phaseAt: 0,
  });
  const orbIn = creatureAction(ch, t);
  assert.equal(orbIn.action, "chanter-chant-orbs");
  assert.ok((orbIn.castCharge ?? 0) >= 0.5);
  assert.equal(orbIn.castColor, 0x9ef7ff);
  actor.draw(orbIn);

  ch.elfChantMode = "buff";
  const buffIn = creatureAction(ch, (t += 0.1));
  assert.equal(buffIn.action, "chanter-chant-buff");
  assert.equal(buffIn.castColor, 0xffe488);
  actor.draw(buffIn);

  ch.phase = "strike";
  ch.phaseAt = t;
  actor.draw(creatureAction(ch, (t += 0.06)));
  assert.equal(actor.snapshot().action, "chanter-cast-release");

  ch.phase = "recover";
  ch.elfChantInterruptedUntil = t + 1.2;
  ch.hurtAt = t - 0.3;
  actor.draw(creatureAction(ch, (t += 0.05)));
  assert.equal(actor.snapshot().action, "chanter-backlash");
});

test("Silverwall Shieldbearer tower shield drives brace IK, damped impact spring recoil, and guard break", () => {
  const { actor, rig, getState } = makeHeadlessActor(
    "elf-shield",
    "elf-shield",
  );
  assert.equal(rig.weaponStyle, "shield");

  let t = 0.2;
  const sh = makeEnemy("elf-shield", { phase: "engage" });
  const braceIn = creatureAction(sh, t);
  assert.equal(braceIn.action, "shield-brace");
  assert.equal(braceIn.guardBrace, 1);
  actor.draw(braceIn);

  sh.blockedAt = t;
  t += 0.04;
  const impIn = creatureAction(sh, t);
  assert.equal(impIn.action, "shield-impact");
  assert.ok((impIn.guardImpact ?? 0) > 0.7);
  actor.draw(impIn);
  assert.ok(
    getState().guardRecoil > 0.3,
    `expected guardRecoil spring > 0.3, got ${getState().guardRecoil}`,
  );

  sh.elfShieldBrokenUntil = t + 1.5;
  const breakIn = creatureAction(sh, (t += 0.05));
  assert.equal(breakIn.action, "shield-guard-break");
  assert.equal(breakIn.guardBroken, true);
  assert.equal(breakIn.guardBrace, 0);
  actor.draw(breakIn);
  assert.equal(actor.snapshot().action, "shield-guard-break");
});
