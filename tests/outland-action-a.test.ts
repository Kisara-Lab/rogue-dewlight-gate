import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ActionActor,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction, morgaAction } from "../src/action-drivers.ts";
import type { OutlandVanguardKind } from "../src/ai/outland-vanguard.ts";
import type { Enemy } from "../src/ai/types.ts";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { getClip } from "../src/content/clips.ts";
import {
  frostCombatMotion,
} from "../src/content/frost-motion.ts";
import { lotusCombatMotion } from "../src/content/lotus-motion.ts";
import { chimeCombatMotion } from "../src/content/chime-motion.ts";
import {
  chanterCombatMotion,
  knightCombatMotion,
} from "../src/content/archetype-motion.ts";
import {
  morgaBody,
  morgaCombatMask,
  morgaCombatMotion,
  morgaFootOffset,
} from "../src/content/morga-motion.ts";
import {
  outlandBody,
  outlandCombatMask,
  outlandCombatMotion,
  outlandFootOffset,
} from "../src/content/outland-motion.ts";
import {
  applySkinVariant,
  createRig,
  type ActorKind,
  type SkinVariant,
} from "../src/content/rigs.ts";
import { createMorgaBoss, type MorgaPhase } from "../src/morga-boss.ts";
import { OUTLAND_B1_Y } from "../src/outland-level.ts";

function makeHeadlessActor(kind: ActorKind, variant?: SkinVariant) {
  const baseRig = createRig(kind);
  const rig = variant ? applySkinVariant(baseRig, variant) : baseRig;
  const isMorga = rig.kind === "morga";
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, variant),
    combat: isMorga
      ? { motion: morgaCombatMotion, mask: morgaCombatMask }
      : { motion: outlandCombatMotion, mask: outlandCombatMask },
    bodyMotion: isMorga ? morgaBody : outlandBody,
    footOffset: isMorga
      ? (move, side, weight, out) => morgaFootOffset(move, side, weight, out)
      : (move, side, weight, out) => outlandFootOffset(move, side, weight, out),
  };
  let stateRef!: ActorState;
  const actor = new ActionActor(definition, (state) => {
    stateRef = state;
    for (const s of definition.skin) {
      state.parts.set(s.bone, new RigPart({ cutWidth: 16, cutHeight: 16 }));
    }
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
    };
    return view;
  });
  return { actor, definition, getState: () => stateRef };
}

function assertFiniteWorld(state: ActorState, label: string) {
  const names = Object.keys(state.world);
  assert.ok(names.length > 0, `${label}: empty solved world`);
  for (const name of names) {
    const b = state.world[name];
    assert.ok(
      Number.isFinite(b.x) &&
        Number.isFinite(b.y) &&
        Number.isFinite(b.a) &&
        Number.isFinite(b.d),
      `${label}: non-finite bone "${name}"`,
    );
  }
}

const VANGUARD_SPECS: Array<{
  elite: OutlandVanguardKind;
  baseKind: ActorKind;
  type: number;
  skill: "thrust" | "firebolt" | "snipe" | "slam" | "prism";
  scaleX: number;
}> = [
  { elite: "abyss-halberdier", baseKind: "frost", type: 4, skill: "thrust", scaleX: 1.02 },
  { elite: "abyss-imp", baseKind: "chime", type: 1, skill: "firebolt", scaleX: 0.96 },
  { elite: "abyss-arbalest", baseKind: "lotus", type: 2, skill: "snipe", scaleX: 0.98 },
  { elite: "abyss-brute", baseKind: "knight", type: 3, skill: "slam", scaleX: 1.12 },
  { elite: "abyss-forgemaster", baseKind: "prism", type: 4, skill: "prism", scaleX: 1.04 },
];

function makeVanguardEnemy(
  spec: (typeof VANGUARD_SPECS)[number],
  clock: number,
): Enemy {
  const flying =
    spec.elite === "abyss-imp" || spec.elite === "abyss-forgemaster";
  return {
    id: `test-${spec.elite}`,
    x: 42400,
    y: flying ? OUTLAND_B1_Y - 70 : OUTLAND_B1_Y,
    home: 42400,
    floor: OUTLAND_B1_Y,
    type: spec.type,
    hp: 16,
    maxHp: 16,
    dir: -1,
    bound: 0,
    warn: 0.3,
    cool: 1,
    phase: "patrol",
    phaseAt: clock,
    hurtAt: -999,
    diedAt: -999,
    attackDir: -1,
    attackHit: false,
    gait: 0,
    minX: 42200,
    maxX: 42600,
    edgeMin: 42100,
    edgeMax: 42700,
    elite: spec.elite,
    outlandAimX: 42140,
    outlandAimY: OUTLAND_B1_Y - 36,
  };
}

test("all 5 Outland vanguard rigs have zero duplicate bones and solve cleanly across combat phases", () => {
  const target = { id: "hero", x: 42140, y: OUTLAND_B1_Y, threat: true };

  for (const spec of VANGUARD_SPECS) {
    const themed = applySkinVariant(createRig(spec.baseKind), spec.elite);
    const seenBones = new Set<string>();
    for (const s of themed.skin) {
      assert.equal(
        seenBones.has(s.bone),
        false,
        `${spec.elite}: duplicate skin entry for bone "${s.bone}"`,
      );
      seenBones.add(s.bone);
    }

    const { actor, getState } = makeHeadlessActor(spec.baseKind, spec.elite);
    let clock = 1.0;

    // 1. Idle
    const e = makeVanguardEnemy(spec, clock);
    const idleIn = creatureAction(e, clock, false, target);
    assert.equal(idleIn.tint, undefined, `${spec.elite}: idle tint leaked`);
    assert.equal(idleIn.scaleX, spec.scaleX, `${spec.elite}: idle scaleX`);
    actor.draw(idleIn);
    assertFiniteWorld(getState(), `${spec.elite}:idle`);

    // 2. Windup (tick two frames so inertialOffset converges)
    e.phase = "windup";
    e.outlandSkill = spec.skill;
    e.phaseAt = clock;
    clock += 0.02;
    actor.draw(creatureAction(e, clock, false, target));
    clock += 0.3;
    const warnIn = creatureAction(e, clock, false, target);
    assert.equal(warnIn.tint, undefined, `${spec.elite}: windup tint leaked`);
    actor.draw(warnIn);
    assertFiniteWorld(getState(), `${spec.elite}:windup`);
    const warnTip = actor.weaponTip();

    if (spec.elite === "abyss-arbalest") {
      assert.ok(
        warnIn.aimPitch !== undefined && Number.isFinite(warnIn.aimPitch),
        "abyss-arbalest should drive aimPitch during windup",
      );
      assert.ok((warnIn.bowDraw ?? 0) > 0.3, "abyss-arbalest bowDraw > 0.3");
    }
    if (spec.elite === "abyss-halberdier" || spec.elite === "abyss-brute") {
      assert.ok((warnIn.twoHandBlend ?? 0) > 0.8, `${spec.elite} twoHandBlend`);
    }
    if (spec.elite === "abyss-forgemaster") {
      assert.ok((warnIn.castCharge ?? 0) > 0.5, "abyss-forgemaster castCharge");
    }

    // 3. Strike (tick two frames past 0.045s retarget damping)
    e.phase = "strike";
    e.outlandLastSkill = spec.skill;
    e.phaseAt = clock;
    clock += 0.02;
    actor.draw(creatureAction(e, clock, false, target));
    clock += 0.1;
    const strikeIn = creatureAction(e, clock, false, target);
    actor.draw(strikeIn);
    assertFiniteWorld(getState(), `${spec.elite}:strike`);
    const strikeTip = actor.weaponTip();
    if (spec.elite === "abyss-halberdier" || spec.elite === "abyss-brute") {
      const tipDelta = Math.hypot(
        strikeTip.x - warnTip.x,
        strikeTip.y - warnTip.y,
      );
      assert.ok(
        tipDelta > 15,
        `${spec.elite}: expected substantial weapon travel between windup and strike, got ${tipDelta}`,
      );
    }

    // 4. Recover
    clock += 0.18;
    e.phase = "recover";
    e.phaseAt = clock - 0.1;
    actor.draw(creatureAction(e, clock, false, target));
    assertFiniteWorld(getState(), `${spec.elite}:recover`);

    // 5. Stagger
    clock += 0.3;
    e.hurtAt = clock - 0.25;
    e.outlandStaggerUntil = clock + 1.2;
    const stagIn = creatureAction(e, clock, false, target);
    assert.equal(stagIn.action, "abyss-stagger");
    actor.draw(stagIn);
    assertFiniteWorld(getState(), `${spec.elite}:stagger`);

    // 6. Bound
    clock += 0.2;
    e.bound = clock + 1.5;
    const boundIn = creatureAction(e, clock, false, target);
    assert.equal(boundIn.action, "abyss-bound");
    actor.draw(boundIn);
    assertFiniteWorld(getState(), `${spec.elite}:bound`);
  }
});

test("MorgaBoss solves all 18 phases through Action-A with shoulder anchors, weaponTip arc, and P2 scaling", () => {
  const morgaRig = createRig("morga");
  const seen = new Set<string>();
  for (const s of morgaRig.skin) {
    assert.equal(seen.has(s.bone), false, `morga duplicate bone ${s.bone}`);
    seen.add(s.bone);
  }

  const { actor, getState } = makeHeadlessActor("morga", "morga");
  const boss = createMorgaBoss({ difficulty: "normal", clock: 1 });
  const target = { id: "hero", x: boss.x + 220, y: boss.arena.floor, threat: true };

  const phases: Array<{ phase: MorgaPhase; dt: number; vx?: number }> = [
    { phase: "sleep", dt: 0.2 },
    { phase: "intro", dt: 0.35 },
    { phase: "stalk", dt: 0.2, vx: 0 },
    { phase: "stalk", dt: 0.25, vx: 185 },
    { phase: "hammer-warn", dt: 0.5 },
    { phase: "hammer-slam", dt: 0.14 },
    { phase: "sweep-warn", dt: 0.45 },
    { phase: "chain-sweep", dt: 0.12 },
    { phase: "pillars-warn", dt: 0.5 },
    { phase: "furnace-pillars", dt: 0.16 },
    { phase: "meteor-warn", dt: 0.45 },
    { phase: "meteor-cleave", dt: 0.22 },
    { phase: "beam-warn", dt: 0.5 },
    { phase: "rift-beam", dt: 0.35 },
    { phase: "awaken", dt: 0.4 },
    { phase: "chain-broken", dt: 0.4 },
    { phase: "bound", dt: 0.3 },
    { phase: "recover", dt: 0.25 },
  ];

  let clock = 2.0;
  let warnTip = { x: 0, y: 0 };
  let slamTip = { x: 0, y: 0 };

  for (const step of phases) {
    boss.phase = step.phase;
    boss.phaseAt = clock;
    boss.vx = step.vx ?? 0;
    if (step.phase === "awaken") boss.phase2 = true;
    clock += 0.02;
    actor.draw(morgaAction(boss, clock, false, true, target));
    clock += step.dt;
    const input = morgaAction(boss, clock, false, true, target);
    assert.equal(input.scaleX, boss.phase2 ? 1.22 : 1.16);
    actor.draw(input);
    assertFiniteWorld(getState(), `morga:${step.phase}`);

    const arm = actor.worldBone("arm");
    const armBack = actor.worldBone("armBack");
    assert.ok(arm && Number.isFinite(arm.x) && Number.isFinite(arm.y));
    assert.ok(
      armBack && Number.isFinite(armBack.x) && Number.isFinite(armBack.y),
    );

    const tip = actor.weaponTip();
    assert.ok(Number.isFinite(tip.x) && Number.isFinite(tip.y));
    if (step.phase === "hammer-warn") warnTip = tip;
    if (step.phase === "hammer-slam") slamTip = tip;
  }

  const hammerTravel = Math.hypot(
    slamTip.x - warnTip.x,
    slamTip.y - warnTip.y,
  );
  assert.ok(
    hammerTravel > 40,
    `expected large hammer tip travel from warn to slam, got ${hammerTravel}`,
  );
});

test("surface elites and Outland vanguard motion/clip vocabularies stay cleanly isolated", () => {
  assert.ok(frostCombatMotion("frost-sweep"));
  assert.equal(frostCombatMotion("abyss-halberd-thrust"), undefined);
  assert.ok(chimeCombatMotion("chime-dive"));
  assert.equal(chimeCombatMotion("abyss-imp-bolt"), undefined);
  assert.ok(lotusCombatMotion("lotus-snipe"));
  assert.equal(lotusCombatMotion("abyss-arbalest-snipe"), undefined);
  assert.ok(knightCombatMotion("knight-cleave-slam"));
  assert.equal(knightCombatMotion("abyss-brute-slam"), undefined);
  assert.ok(chanterCombatMotion("chanter-chant-orbs"));
  assert.equal(chanterCombatMotion("abyss-forge-prism"), undefined);

  assert.equal(
    getClip(createRig("frost"), "frost-sweep", "frost-warden").name,
    "frost:frost-sweep",
  );
  assert.equal(
    getClip(createRig("frost"), "abyss-halberd-thrust", "abyss-halberdier").name,
    "outland:abyss-halberd-thrust",
  );
});
