import assert from "node:assert/strict";
import test from "node:test";
import {
  ActionActor,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction } from "../src/action-drivers.ts";
import {
  emitPrismWeaverWindupEvents,
  overheatPrismWeaver,
  PRISM_HOVER_HEIGHT,
  PRISM_MIRROR_MAX,
  PRISM_OVERHEAT_DOUBLE,
  PRISM_OVERHEAT_SINGLE,
  PRISM_PARRY_STAGGER,
  stepPrismWeaverStrike,
  tryPrismCloseBlink,
  tryStartPrismWeaverWindup,
} from "../src/ai/prism-weaver.ts";
import {
  creatureTuning,
  type CreatureEvent,
  type Enemy,
} from "../src/ai/types.ts";
import { ACTIONS, ACTION_TRAITS } from "../src/content/actions.ts";
import { getClip } from "../src/content/clips.ts";
import { ELITES, eliteTier } from "../src/content/elites.ts";
import {
  PRISM_COMBAT_MOTIONS,
  prismBody,
  prismCombatMask,
  prismCombatMotion,
} from "../src/content/prism-motion.ts";
import { applySkinVariant, createRig } from "../src/content/rigs.ts";
import { hurtCreature, staggerCreature } from "../src/creature.ts";
import {
  beamHitsPoint,
  computePrismBeamPath,
  flipPrismMirror,
  spawnPrismMirrors,
  type PrismMirror,
} from "../src/game/prism-mirrors.ts";
import { encounters, GROUND_Y, wildSpawns } from "../src/level.ts";

function makePrismWeaver(): Enemy {
  return {
    id: "prism-weaver-test-0",
    x: 14680,
    y: GROUND_Y - PRISM_HOVER_HEIGHT,
    home: 14680,
    floor: GROUND_Y,
    type: 1,
    hp: 16,
    maxHp: 16,
    elite: "prism-weaver",
    eliteName: ELITES["prism-weaver"].name,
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
    minX: 14080,
    maxX: 15220,
    edgeMin: 14080,
    edgeMax: 15220,
    seenAt: 0,
  };
}

function makeHeadlessActor() {
  const rig = applySkinVariant(createRig("prism"), "prism-weaver");
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, "prism-weaver"),
    combat: { motion: prismCombatMotion, mask: prismCombatMask },
    bodyMotion: prismBody,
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

test("prism-weaver is a major elite deployed in Room 2 wildPlan and room-2-ambush-1", () => {
  assert.equal(eliteTier("prism-weaver"), "major");
  assert.ok(
    wildSpawns.some((s) => s.room === 2 && s.elite === "prism-weaver"),
    "expected prism-weaver in Room 2 wildSpawns",
  );
  const ambush1 = encounters.find((a) => a.id === "room-2-ambush-1");
  assert.ok(ambush1, "expected room-2-ambush-1");
  assert.ok(
    ambush1.wave2.some((w) => w.elite === "prism-weaver"),
    "expected prism-weaver in room-2-ambush-1 wave2",
  );
});

test("prism-weaver deploys mirrors, fires refracted beam, and blinks when pressed close", () => {
  const w = makePrismWeaver();
  const t = creatureTuning(w);
  const events: CreatureEvent[] = [];
  const player = { x: 14380, y: GROUND_Y, vx: 0 };
  const enter = (p: Enemy["phase"]) => {
    w.phase = p;
  };

  // Step 0: deploy 2 mirrors + 2 needles
  assert.equal(
    tryStartPrismWeaverWindup(w, 1.0, w.minX, w.maxX, 300, -1, player, enter),
    true,
  );
  assert.equal(w.prismSkill, "deploy");
  emitPrismWeaverWindupEvents(w, 1.54, w.minX, w.maxX, player, events);
  assert.ok(events.some((ev) => ev.kind === "prism-mirror-deploy"));
  assert.equal(events.filter((ev) => ev.kind === "prism-needle").length, 2);
  w.phase = "strike";
  stepPrismWeaverStrike(w, t, 1.85, 0.3, false, enter);
  assert.equal(w.prismLastSkill, "deploy");

  // Step 1: fire beam
  assert.equal(
    tryStartPrismWeaverWindup(w, 2.5, w.minX, w.maxX, 300, -1, player, enter),
    true,
  );
  assert.equal(w.prismSkill, "beam");
  emitPrismWeaverWindupEvents(w, 3.38, w.minX, w.maxX, player, events);
  assert.ok(events.some((ev) => ev.kind === "prism-beam-fire"));
  w.phase = "strike";
  stepPrismWeaverStrike(w, t, 3.7, 0.3, false, enter);

  // Close range triggers blink escape and drops 1 mirror
  w.phase = "engage";
  assert.equal(tryPrismCloseBlink(w, 4.0, w.minX, w.maxX, 90, -1, enter), true);
  assert.equal(w.prismSkill, "blink");
  const prevX = w.x;
  emitPrismWeaverWindupEvents(w, 4.24, w.minX, w.maxX, player, events);
  const blinkEv = events.find((ev) => ev.kind === "prism-blink");
  assert.ok(blinkEv && blinkEv.kind === "prism-blink");
  assert.ok(Math.abs(w.x - prevX) > 100);
});

test("Prism mirrors cap at 2, route 1x/2x reflections back to Weaver, and parry overheat staggers", () => {
  const w = makePrismWeaver();
  const mirrors: PrismMirror[] = [];
  let seq = 0;
  spawnPrismMirrors(
    mirrors,
    14520,
    GROUND_Y,
    2,
    1.0,
    w.id,
    { left: 14080, right: 15220 },
    () => `pm-${++seq}`,
  );
  assert.equal(mirrors.length, PRISM_MIRROR_MAX);

  const source = { x: w.x - 24, y: w.y - 34 };
  const target = { x: 14380, y: GROUND_Y - 32 };

  // Hostile path targets player
  const hostile = computePrismBeamPath(source, mirrors, target);
  assert.equal(hostile.hitsWeaver, false);
  assert.equal(hostile.reflectedCount, 0);
  assert.equal(beamHitsPoint(hostile.points, target.x, target.y, 26), true);

  // Single flip routes back into Weaver
  assert.equal(flipPrismMirror(mirrors[0], 1.5), true);
  const single = computePrismBeamPath(source, mirrors, target);
  assert.equal(single.hitsWeaver, true);
  assert.equal(single.reflectedCount, 1);
  assert.deepEqual(single.points[single.points.length - 1], source);

  // Double flip chains both mirrors back into Weaver for amplified break
  assert.equal(flipPrismMirror(mirrors[1], 1.7), true);
  const dbl = computePrismBeamPath(source, mirrors, target);
  assert.equal(dbl.hitsWeaver, true);
  assert.equal(dbl.reflectedCount, 2);

  overheatPrismWeaver(w, 2.0, PRISM_OVERHEAT_DOUBLE, 1);
  assert.equal(w.prismStaggerUntil, 2.0 + PRISM_OVERHEAT_DOUBLE);

  // Right-click parry triggers staggerCreature overheat
  const w2 = makePrismWeaver();
  staggerCreature(w2, 5.0, 1);
  assert.equal(w2.prismStaggerUntil, 5.0 + PRISM_PARRY_STAGGER);
  hurtCreature(w2, 5.1, 1, 12, false);
  assert.ok(w2.cool >= 5.0 + PRISM_PARRY_STAGGER);
  assert.ok(PRISM_OVERHEAT_SINGLE < PRISM_OVERHEAT_DOUBLE);
});

test("all 9 prism-weaver actions solve cleanly on ActionActor", () => {
  const actionSet = new Set<string>(ACTIONS);
  for (const name of Object.keys(PRISM_COMBAT_MOTIONS)) {
    assert.ok(actionSet.has(name), `missing ${name} in ACTIONS`);
  }

  const ph = makeHeadlessActor();
  assert.equal(ph.rig.bladeLength, 62);
  assert.equal(ph.rig.flying, true);
  assert.equal(ph.rig.armed, true);
  const w = makePrismWeaver();
  let ck = 1.0;

  for (const [skill, phase, expected] of [
    ["deploy", "windup", "prism-deploy-warn"],
    ["deploy", "strike", "prism-deploy"],
    ["beam", "windup", "prism-beam-warn"],
    ["beam", "strike", "prism-beam"],
    ["blink", "windup", "prism-blink"],
    ["blink", "strike", "prism-blink"],
  ] as const) {
    w.phase = phase;
    w.prismSkill = skill;
    w.prismLastSkill = skill;
    w.phaseAt = ck;
    ph.actor.draw(creatureAction(w, (ck += 0.08)));
    ph.actor.draw(creatureAction(w, (ck += 0.08)));
    assert.equal(ph.actor.snapshot().action, expected);
    const wp = ph.getState().world.weapon;
    assert.ok(Number.isFinite(wp.x) && Number.isFinite(wp.y));
  }

  w.phase = "engage";
  w.vx = 0;
  w.vy = 0;
  ph.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(ph.actor.snapshot().action, "prism-idle");

  w.vx = 110;
  ph.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(ph.actor.snapshot().action, "prism-glide");

  w.vx = 0;
  w.prismStaggerUntil = ck + 1.8;
  w.hurtAt = ck - 0.3;
  ph.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(ph.actor.snapshot().action, "prism-stagger");

  w.prismStaggerUntil = -999;
  w.bound = ck + 2.0;
  ph.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(ph.actor.snapshot().action, "prism-bound");
});
