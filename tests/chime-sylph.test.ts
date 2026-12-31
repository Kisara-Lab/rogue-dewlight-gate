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
  CHIME_BELL_MAX,
  CHIME_CRASH_PARRY_STAGGER,
  CHIME_CRASH_RESONANCE_STAGGER,
  CHIME_DIVE_DURATION,
  CHIME_HOVER_HEIGHT,
  CHIME_UPDRAFT_LIFT,
  crashChimeSylph,
  emitChimeSylphWindupEvents,
  stepChimeSylphStrike,
  tryStartChimeSylphWindup,
} from "../src/ai/chime-sylph.ts";
import {
  creatureTuning,
  type CreatureEvent,
  type Enemy,
} from "../src/ai/types.ts";
import { ACTIONS, ACTION_TRAITS } from "../src/content/actions.ts";
import { getClip } from "../src/content/clips.ts";
import {
  CHIME_COMBAT_MOTIONS,
  chimeBody,
  chimeCombatMask,
  chimeCombatMotion,
} from "../src/content/chime-motion.ts";
import { ELITES, eliteTier } from "../src/content/elites.ts";
import { applySkinVariant, createRig } from "../src/content/rigs.ts";
import { hurtCreature, staggerCreature } from "../src/creature.ts";
import {
  detonateHostileChimeBells,
  ringChimeBell,
  sampleChimeUpdrafts,
  spawnChimeBells,
  spawnChimeUpdraft,
  type ChimeBell,
  type ChimeUpdraft,
} from "../src/game/chime-bells.ts";
import { encounters, GROUND_Y, wildSpawns } from "../src/level.ts";

function makeChimeSylph(): Enemy {
  return {
    id: "chime-sylph-test-0",
    x: 25110,
    y: GROUND_Y - CHIME_HOVER_HEIGHT,
    home: 25110,
    floor: GROUND_Y,
    type: 1,
    hp: 20,
    maxHp: 20,
    elite: "chime-sylph",
    eliteName: ELITES["chime-sylph"].name,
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
    minX: 24482,
    maxX: 25318,
    edgeMin: 24482,
    edgeMax: 25318,
    seenAt: 0,
  };
}

function makeHeadlessActor() {
  const rig = applySkinVariant(createRig("chime"), "chime-sylph");
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, "chime-sylph"),
    combat: { motion: chimeCombatMotion, mask: chimeCombatMask },
    bodyMotion: chimeBody,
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

test("chime-sylph is a major elite deployed in Room 4 wildPlan and room-4-ambush-1", () => {
  assert.equal(eliteTier("chime-sylph"), "major");
  assert.ok(
    wildSpawns.some((s) => s.room === 4 && s.elite === "chime-sylph"),
    "expected chime-sylph in Room 4 wildSpawns",
  );
  const ambush1 = encounters.find((a) => a.id === "room-4-ambush-1");
  assert.ok(ambush1, "expected room-4-ambush-1");
  assert.ok(
    ambush1.wave2.some((w) => w.elite === "chime-sylph"),
    "expected chime-sylph in room-4-ambush-1 wave2",
  );
});

test("chime-sylph executes 3-move cycle: chime-drop -> dive (updraft) -> chord", () => {
  const s = makeChimeSylph();
  const t = creatureTuning(s);
  const events: CreatureEvent[] = [];
  const player = { x: 24860, y: GROUND_Y, vx: 0 };
  const enter = (p: Enemy["phase"]) => {
    s.phase = p;
  };

  // Step 0: chime-drop summons bells + 3 fan notes
  assert.equal(
    tryStartChimeSylphWindup(s, 1.0, s.minX, s.maxX, -1, player, enter),
    true,
  );
  assert.equal(s.chimeSkill, "chime-drop");
  emitChimeSylphWindupEvents(s, 1.56, s.minX, s.maxX, player, events);
  assert.ok(events.some((ev) => ev.kind === "chime-bell-summon"));
  assert.equal(events.filter((ev) => ev.kind === "chime-wind-fan").length, 3);
  s.phase = "strike";
  s.phaseAt = 1.56;
  stepChimeSylphStrike(
    s,
    t,
    1.9,
    0.34,
    s.minX,
    s.maxX,
    false,
    player,
    enter,
    events,
  );
  assert.equal(s.chimeLastSkill, "chime-drop");

  // Step 1: dive emits updraft midway
  assert.equal(
    tryStartChimeSylphWindup(s, 2.5, s.minX, s.maxX, -1, player, enter),
    true,
  );
  assert.equal(s.chimeSkill, "dive");
  emitChimeSylphWindupEvents(s, 3.12, s.minX, s.maxX, player, events);
  s.phase = "strike";
  s.phaseAt = 3.12;
  stepChimeSylphStrike(
    s,
    t,
    3.34,
    CHIME_DIVE_DURATION * 0.5,
    s.minX,
    s.maxX,
    false,
    player,
    enter,
    events,
  );
  assert.ok(events.some((ev) => ev.kind === "chime-updraft"));
  stepChimeSylphStrike(
    s,
    t,
    3.6,
    CHIME_DIVE_DURATION + 0.02,
    s.minX,
    s.maxX,
    false,
    player,
    enter,
    events,
  );
  assert.equal(s.chimeLastSkill, "dive");

  // Step 2: chord burst
  assert.equal(
    tryStartChimeSylphWindup(s, 4.2, s.minX, s.maxX, -1, player, enter),
    true,
  );
  assert.equal(s.chimeSkill, "chord");
  emitChimeSylphWindupEvents(s, 4.98, s.minX, s.maxX, player, events);
  assert.ok(events.some((ev) => ev.kind === "chime-chord-burst"));
});

test("Chime bells cap at 2, chain into Resonance Wing-Break crash, and updrafts provide vertical lift", () => {
  const s = makeChimeSylph();
  const bells: ChimeBell[] = [];
  let seq = 0;
  spawnChimeBells(
    bells,
    24980,
    GROUND_Y,
    1.0,
    s.id,
    { left: 24482, right: 25318 },
    () => `cb-${++seq}`,
  );
  assert.equal(bells.length, CHIME_BELL_MAX);

  // 1st bell ring deals 1 damage without wing-break
  const r1 = ringChimeBell(bells[0], s, 1.5);
  assert.deepEqual(r1, { damage: 1, wingBreak: false });

  // 2nd bell ring within window triggers 2 dmg Resonance Wing-Break + grounded crash
  const r2 = ringChimeBell(bells[1], s, 2.2);
  assert.deepEqual(r2, { damage: 2, wingBreak: true });
  crashChimeSylph(s, 2.2, CHIME_CRASH_RESONANCE_STAGGER, 1);
  assert.equal(s.y, GROUND_Y);
  assert.equal(s.chimeCrashUntil, 2.2 + CHIME_CRASH_RESONANCE_STAGGER);

  // Chord-interrupt also triggers Resonance Wing-Break on single ring
  const s2 = makeChimeSylph();
  s2.phase = "windup";
  s2.chimeSkill = "chord";
  const chordBells: ChimeBell[] = [];
  spawnChimeBells(
    chordBells,
    24980,
    GROUND_Y,
    4.0,
    s2.id,
    { left: 24482, right: 25318 },
    () => `cb-${++seq}`,
  );
  const rChord = ringChimeBell(chordBells[0], s2, 4.2);
  assert.deepEqual(rChord, { damage: 2, wingBreak: true });

  // Remaining hostile bells detonate on chord
  const bursts = detonateHostileChimeBells(chordBells, 4.4);
  assert.equal(bursts.length, 1);

  // Updraft lift active until expiry
  const updrafts: ChimeUpdraft[] = [];
  spawnChimeUpdraft(updrafts, 24980, GROUND_Y, 3.0, () => "cu-1");
  assert.ok(
    sampleChimeUpdrafts(updrafts, 24980, GROUND_Y - 80, 3.2).lift > 1000,
  );
  assert.equal(
    sampleChimeUpdrafts(updrafts, 24980, GROUND_Y - 80, 6.2).lift,
    0,
  );

  // Parry staggers & crashes Chime Sylph to ground for CHIME_CRASH_PARRY_STAGGER
  const s3 = makeChimeSylph();
  staggerCreature(s3, 5.0, -1);
  assert.equal(s3.y, GROUND_Y);
  assert.equal(s3.chimeCrashUntil, 5.0 + CHIME_CRASH_PARRY_STAGGER);
  hurtCreature(s3, 5.2, 1, 12, false);
  assert.ok(s3.cool >= 5.0 + CHIME_CRASH_PARRY_STAGGER);
});

test("all 10 chime-sylph actions solve cleanly on ActionActor", () => {
  const actionSet = new Set<string>(ACTIONS);
  for (const name of Object.keys(CHIME_COMBAT_MOTIONS)) {
    assert.ok(actionSet.has(name), `missing ${name} in ACTIONS`);
  }

  const ch = makeHeadlessActor();
  assert.equal(ch.rig.bladeLength, 64);
  assert.equal(ch.rig.flying, true);
  assert.equal(ch.rig.armed, true);
  const s = makeChimeSylph();
  let ck = 1.0;

  for (const [skill, phase, expected] of [
    ["chime-drop", "windup", "chime-drop-warn"],
    ["chime-drop", "strike", "chime-drop"],
    ["dive", "windup", "chime-dive-warn"],
    ["dive", "strike", "chime-dive"],
    ["chord", "windup", "chime-chord-warn"],
    ["chord", "strike", "chime-chord"],
  ] as const) {
    s.phase = phase;
    s.chimeSkill = skill;
    s.chimeLastSkill = skill;
    s.phaseAt = ck;
    ch.actor.draw(creatureAction(s, (ck += 0.08)));
    ch.actor.draw(creatureAction(s, (ck += 0.08)));
    assert.equal(ch.actor.snapshot().action, expected);
    const wp = ch.getState().world.weapon;
    assert.ok(Number.isFinite(wp.x) && Number.isFinite(wp.y));
  }

  s.phase = "engage";
  s.vx = 0;
  s.vy = 0;
  ch.actor.draw(creatureAction(s, (ck += 0.05)));
  assert.equal(ch.actor.snapshot().action, "chime-idle");

  s.vx = 95;
  ch.actor.draw(creatureAction(s, (ck += 0.05)));
  assert.equal(ch.actor.snapshot().action, "chime-hover");

  s.vx = 0;
  s.y = GROUND_Y;
  s.chimeCrashUntil = ck + 1.9;
  s.hurtAt = ck - 0.3;
  ch.actor.draw(creatureAction(s, (ck += 0.05)));
  assert.equal(ch.actor.snapshot().action, "chime-crash");

  s.chimeCrashUntil = -999;
  s.bound = ck + 2.0;
  ch.actor.draw(creatureAction(s, (ck += 0.05)));
  assert.equal(ch.actor.snapshot().action, "chime-bound");
});
