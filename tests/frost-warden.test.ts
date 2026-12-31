import assert from "node:assert/strict";
import test from "node:test";
import {
  ActionActor,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction, heroAction } from "../src/action-drivers.ts";
import {
  FROST_IMPACT_STAGGER,
  FROST_PILLAR_MAX,
  FROST_SLIDE_SPEED,
  emitFrostWardenWindupEvents,
  tryStartFrostWardenWindup,
} from "../src/ai/frost-warden.ts";
import type { CreatureEvent, Enemy } from "../src/ai/types.ts";
import { ACTIONS, ACTION_TRAITS } from "../src/content/actions.ts";
import { getClip } from "../src/content/clips.ts";
import { ELITES, eliteTier } from "../src/content/elites.ts";
import {
  FROST_COMBAT_MOTIONS,
  frostBody,
  frostCombatMask,
  frostCombatMotion,
} from "../src/content/frost-motion.ts";
import { applySkinVariant, createRig } from "../src/content/rigs.ts";
import { hurtCreature, staggerCreature } from "../src/creature.ts";
import {
  hitFrostPillar,
  spawnFrostPillars,
  stepFrostPillars,
  type FrostPillar,
} from "../src/game/frost-pillars.ts";
import { encounters, GROUND_Y, wildSpawns } from "../src/level.ts";

function makeFrostWarden(): Enemy {
  return {
    id: "frost-warden-test-0",
    x: 7590,
    y: GROUND_Y,
    home: 7590,
    floor: GROUND_Y,
    type: 3,
    hp: 22,
    maxHp: 22,
    elite: "frost-warden",
    eliteName: ELITES["frost-warden"].name,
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
    minX: 7100,
    maxX: 8000,
    edgeMin: 7060,
    edgeMax: 8040,
    seenAt: 0,
  };
}

function makeHeadlessActor(kind: "frost" | "hero", variant?: "frost-warden") {
  const rig = variant
    ? applySkinVariant(createRig(kind), variant)
    : createRig(kind);
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, variant),
    combat:
      kind === "frost"
        ? { motion: frostCombatMotion, mask: frostCombatMask }
        : undefined,
    bodyMotion: kind === "frost" ? frostBody : undefined,
  };
  let stateRef!: ActorState;
  const actor = new ActionActor(definition, (state) => {
    stateRef = state;
    for (const s of rig.skin) {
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
  return { actor, rig, getState: () => stateRef };
}

test("frost-warden is a major elite deployed in Act 1 room-1-ambush-2 and Act 3 Greenhouse", () => {
  assert.equal(eliteTier("frost-warden"), "major");
  assert.equal(ELITES["frost-warden"].name, "霜眠晶卫");

  const ambush12 = encounters.find((a) => a.id === "room-1-ambush-2");
  assert.ok(ambush12);
  assert.ok(ambush12.wave2.some((w) => w.elite === "frost-warden"));
  assert.ok(wildSpawns.some((w) => w.room === 3 && w.elite === "frost-warden"));
});

test("frost-warden prioritizes heavy slam on frozen targets and emits pillar summon events", () => {
  const w = makeFrostWarden();
  const events: CreatureEvent[] = [];

  // Frozen hero -> forces heavy slam punish
  const startedSlam = tryStartFrostWardenWindup(
    w,
    1.0,
    w.minX,
    w.maxX,
    150,
    -1,
    { x: 7440, y: GROUND_Y, vx: 0, frozen: true },
    (p) => {
      w.phase = p;
      w.phaseAt = 1.0;
    },
  );
  assert.equal(startedSlam, true);
  assert.equal(w.frostSkill, "slam");
  emitFrostWardenWindupEvents(
    w,
    1.82,
    w.minX,
    w.maxX,
    { x: 7440, y: GROUND_Y, vx: 0, frozen: true },
    events,
  );
  assert.equal(events.at(-1)?.kind, "frost-slam-wave");

  // Long range with pillar off cooldown -> summons pillars
  w.phase = "engage";
  w.frostLastSkill = undefined;
  const startedPillar = tryStartFrostWardenWindup(
    w,
    3.0,
    w.minX,
    w.maxX,
    220,
    -1,
    { x: 7370, y: GROUND_Y, vx: 0, frozen: false },
    (p) => {
      w.phase = p;
      w.phaseAt = 3.0;
    },
  );
  assert.equal(startedPillar, true);
  assert.equal(w.frostSkill, "pillar");
  emitFrostWardenWindupEvents(
    w,
    3.65,
    w.minX,
    w.maxX,
    { x: 7370, y: GROUND_Y, vx: 0, frozen: false },
    events,
  );
  const ev = events.at(-1);
  assert.ok(ev && ev.kind === "frost-pillar-summon");
  assert.equal(ev.count, 2);
});

test("FrostPillars cap at 2 standing, launch on 2 light hits or 1 armorBreak, and sliding collision breaks slam armor", () => {
  const list: FrostPillar[] = [];
  let seq = 0;
  spawnFrostPillars(
    list,
    7460,
    GROUND_Y,
    -1,
    2,
    1.0,
    "w",
    { left: 7100, right: 8000 },
    () => `p-${++seq}`,
  );
  assert.equal(list.length, FROST_PILLAR_MAX);

  // Summoning 1 more evicts oldest so standing count stays <= 2
  spawnFrostPillars(
    list,
    7500,
    GROUND_Y,
    -1,
    1,
    1.5,
    "w",
    { left: 7100, right: 8000 },
    () => `p-${++seq}`,
  );
  assert.equal(
    list.filter((p) => p.state === "standing").length,
    FROST_PILLAR_MAX,
  );

  // Light hits: 1st cracks (2 -> 1), 2nd launches
  assert.equal(hitFrostPillar(list[0], 1, false, 2.0), "cracked");
  assert.equal(list[0].hp, 1);
  assert.equal(hitFrostPillar(list[0], 1, false, 2.1), "launched");
  assert.equal(list[0].state, "sliding");
  assert.equal(list[0].vx, FROST_SLIDE_SPEED);

  // ArmorBreak hit launches immediately from full HP
  assert.equal(hitFrostPillar(list[1], 1, true, 2.2), "launched");

  // Slide block collides with Frost Warden even during slam windup
  const w = makeFrostWarden();
  w.phase = "windup";
  w.frostSkill = "slam";
  list[0].x = w.x - 10;
  const step = stepFrostPillars(
    list,
    0.016,
    2.25,
    { left: 7100, right: 8000 },
    [w],
    { x: 7300, y: GROUND_Y },
  );
  assert.equal(step.hits.length, 1);
  assert.equal(step.hits[0].enemy.id, w.id);

  // Parry staggers Frost Warden cleanly for FROST_IMPACT_STAGGER
  staggerCreature(w, 3.0, 1);
  assert.equal(w.frostStaggerUntil, 3.0 + FROST_IMPACT_STAGGER);
  hurtCreature(w, 3.2, 1, 12, false);
  assert.ok(w.cool >= 3.0 + FROST_IMPACT_STAGGER);
});

test("all 9 frost-warden actions + hero frozen & breakout status solve cleanly on ActionActor", () => {
  const actionSet = new Set<string>(ACTIONS);
  for (const name of Object.keys(FROST_COMBAT_MOTIONS)) {
    assert.ok(actionSet.has(name), `missing ${name} in ACTIONS`);
  }

  const fh = makeHeadlessActor("frost", "frost-warden");
  assert.equal(fh.rig.bladeLength, 76);
  assert.equal(fh.rig.twoHanded, true);
  const w = makeFrostWarden();
  let ck = 1.0;

  for (const [skill, phase, expected] of [
    ["sweep", "windup", "frost-sweep-warn"],
    ["sweep", "strike", "frost-sweep"],
    ["pillar", "windup", "frost-pillar-warn"],
    ["pillar", "strike", "frost-pillar"],
    ["slam", "windup", "frost-slam-warn"],
    ["slam", "strike", "frost-slam"],
  ] as const) {
    w.phase = phase;
    w.frostSkill = skill;
    w.frostLastSkill = skill;
    w.phaseAt = ck;
    fh.actor.draw(creatureAction(w, (ck += 0.08)));
    fh.actor.draw(creatureAction(w, (ck += 0.08)));
    assert.equal(fh.actor.snapshot().action, expected);
    const wp = fh.getState().world.weapon;
    assert.ok(Number.isFinite(wp.x) && Number.isFinite(wp.y));
  }

  w.phase = "recover";
  w.frostStaggerUntil = ck + 1.8;
  w.hurtAt = ck - 0.3;
  fh.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(fh.actor.snapshot().action, "frost-stagger");

  w.frostStaggerUntil = -999;
  w.bound = ck + 2.0;
  fh.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(fh.actor.snapshot().action, "frost-bound");

  const hh = makeHeadlessActor("hero");
  const frozenInput = heroAction(
    {
      x: 7400,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      clock: 2.05,
      dashAt: -999,
      attackAt: -999,
      bindAt: -999,
      hurtAt: -999,
      frozen: true,
      frozenRemaining: 1.9,
      freezeStruggleAt: 2.0,
    },
    false,
  );
  assert.equal(frozenInput.status?.kind, "frozen");
  hh.actor.draw(frozenInput);
  assert.equal(hh.getState().status.output.freezePose, true);
  assert.equal(hh.getState().status.output.timeScale, 0);

  const breakInput = heroAction(
    {
      x: 7400,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      clock: 2.5,
      dashAt: -999,
      attackAt: -999,
      bindAt: -999,
      hurtAt: -999,
      freezeBreakAt: 2.4,
    },
    false,
  );
  assert.equal(breakInput.status?.kind, "frozen");
  hh.actor.draw(breakInput);
  assert.ok(hh.getState().status.output.breakoutBurst > 0.5);
});
