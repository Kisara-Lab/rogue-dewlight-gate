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
import {
  coordinateCreatures,
  hurtCreature,
  staggerCreature,
  stepCreature,
  type CreatureEvent,
  type Enemy,
  type PlayerView,
} from "../src/creature.ts";
import { ELITES, eliteTier } from "../src/content/elites.ts";
import { ACTIONS, ACTION_TRAITS } from "../src/content/actions.ts";
import { elfWarriorBody } from "../src/content/body-motion.ts";
import {
  applySkinVariant,
  createRig,
  getClip,
  type SkinVariant,
} from "../src/content/rigs.ts";
import {
  RIFT_SCOUT_COMBAT_MOTIONS,
  riftScoutCombatMask,
  riftScoutCombatMotion,
  riftScoutFootOffset,
} from "../src/content/rift-scout-motion.ts";
import { GROUND_Y, encounters } from "../src/level.ts";

function makeScout(
  elite: "rift-sword" | "rift-saber",
  overrides: Partial<Enemy> = {},
): Enemy {
  return {
    id: `${elite}-test`,
    x: 5200,
    y: GROUND_Y,
    home: 5200,
    floor: GROUND_Y,
    type: 4,
    hp: 16,
    maxHp: 16,
    elite,
    eliteName: ELITES[elite].name,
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
    minX: 4860,
    maxX: 5720,
    edgeMin: 4840,
    edgeMax: 5760,
    seenAt: 0,
    ...overrides,
  };
}

function makePlayer(x = 5050, y = GROUND_Y): PlayerView {
  return {
    x,
    y,
    vx: 0,
    stealth: false,
    cloakUntil: -999,
    seen: true,
    snared: false,
  };
}

function makeHeadlessRiftActor(variant: SkinVariant) {
  const rig = applySkinVariant(createRig("rift-scout"), variant);
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, variant),
    combat: { motion: riftScoutCombatMotion, mask: riftScoutCombatMask },
    bodyMotion: elfWarriorBody,
    footOffset: (move, side, weight, out) =>
      riftScoutFootOffset(move, side, weight, out),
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

test("rift-sword & rift-saber are major elites spawning as a pure duo in room-2-ambush-2 wave2", () => {
  assert.equal(eliteTier("rift-sword"), "major");
  assert.equal(eliteTier("rift-saber"), "major");
  assert.match(ELITES["rift-sword"].name, /维尔/);
  assert.match(ELITES["rift-saber"].name, /鸦影/);

  const ambush2 = encounters.find((e) => e.id === "room-2-ambush-2");
  assert.ok(ambush2);
  assert.equal(ambush2.room, 2);
  assert.deepEqual(ambush2.wave2.map((w) => w.elite).sort(), [
    "rift-saber",
    "rift-sword",
  ]);
});

test("squad coordinator keeps rift duo flanking on opposite sides with staggered tokens", () => {
  const sword = makeScout("rift-sword", { x: 5140 });
  const saber = makeScout("rift-saber", { x: 5210 });
  const p = makePlayer(5050);
  coordinateCreatures([sword, saber], 1.0, p);
  assert.ok(
    sword.token || saber.token,
    "expected at least one melee token granted",
  );
  assert.equal(
    saber.flankSide ?? sword.flankSide,
    -1,
    "expected one crowded right-side scout to receive left flankSide=-1",
  );
  // Staggered WARN_GAP means only one enters windup initially when both try at same time
  const evS: CreatureEvent[] = [];
  const evB: CreatureEvent[] = [];
  stepCreature(sword, 1.05, 1 / 60, p, evS);
  stepCreature(saber, 1.05, 1 / 60, p, evB);
  assert.ok(
    !(sword.phase === "windup" && saber.phase === "windup"),
    "expected staggered windup initiation under squad coordinator",
  );
});

test("rift-sword guard blocks frontal light hits, queues counter lunge, breaks on armorBreak, and emits wave", () => {
  const sword = makeScout("rift-sword", {
    x: 5200,
    dir: -1,
    cool: 10,
    phase: "windup",
    phaseAt: 1.9,
    warn: 0.65,
    windupDur: 0.65,
    riftSkill: "guard",
  });
  sword.riftGuardUntil = 5.0;

  // Frontal hit (attack going +1 into dir -1 facing right-to-left) blocks
  assert.equal(hurtCreature(sword, 2.0, 1, 14, false), "blocked");
  assert.equal(sword.hp, 16);
  assert.equal(sword.riftGuardCounterPending, true);

  // Guard counter triggers when guard windup resolves (1.9 + 0.65 = 2.55)
  const ev: CreatureEvent[] = [];
  stepCreature(sword, 2.6, 0.02, makePlayer(5120), ev);
  assert.equal(sword.phase, "windup");
  assert.equal(sword.riftSkill, "lunge");
  assert.ok(ev.some((e) => e.kind === "rift-guard-counter"));

  // Armor-break breaks active guard cleanly
  sword.phase = "engage";
  sword.riftGuardUntil = 8.0;
  assert.equal(hurtCreature(sword, 3.0, 1, 20, true), "hit");
  assert.equal(sword.hp, 15);
  assert.equal(sword.riftGuardUntil, undefined);

  // Mid-range wave skill emits rift-wave
  const waveSword = makeScout("rift-sword", {
    x: 5300,
    dir: -1,
    riftLastSkill: "lunge",
  });
  const ev2: CreatureEvent[] = [];
  const pMid = makePlayer(5040);
  stepCreature(waveSword, 4.0, 1 / 60, pMid, ev2);
  assert.equal(waveSword.phase, "windup");
  assert.equal(waveSword.riftSkill, "wave");
  const endWarn = 4.0 + waveSword.warn + 0.02;
  stepCreature(waveSword, endWarn, 1 / 60, pMid, ev2);
  const wEv = ev2.find((e) => e.kind === "rift-wave");
  assert.ok(wEv && wEv.kind === "rift-wave");
  assert.equal(wEv.fast, true);
  assert.equal(Math.sign(wEv.vx), -1);
});

test("rift-sword lunge chains reversal unless interrupted by staggerCreature (parry)", () => {
  const sword = makeScout("rift-sword", {
    x: 5180,
    dir: -1,
    riftLastSkill: "guard",
  });
  const ev: CreatureEvent[] = [];
  const p = makePlayer(5080);
  stepCreature(sword, 1.0, 1 / 60, p, ev);
  assert.equal(sword.phase, "windup");
  assert.equal(sword.riftSkill, "lunge");

  const tStrike = 1.0 + sword.warn + 0.02;
  stepCreature(sword, tStrike, 1 / 60, p, ev);
  assert.equal(sword.phase, "strike");
  assert.equal(sword.riftChain, 0);

  // Finish first lunge -> queues chain=1 reversal windup
  stepCreature(sword, tStrike + 0.35, 1 / 60, p, ev);
  assert.equal(sword.phase, "windup");
  assert.equal(sword.riftChain, 1);

  // Parry staggers sword -> clears chain and grants 1.9s stagger window
  staggerCreature(sword, tStrike + 0.4, 1);
  assert.equal(sword.riftChain, 0);
  assert.ok((sword.riftStaggerUntil ?? 0) >= tStrike + 2.2);
});

test("rift-saber iai emits rift-iai, leap emits rift-leap-wave, and close fade emits rift-wave", () => {
  // 1. Iai dash cut
  const saber = makeScout("rift-saber", {
    x: 5260,
    dir: -1,
    riftLastSkill: "leap",
  });
  const ev: CreatureEvent[] = [];
  const p = makePlayer(5080);
  stepCreature(saber, 1.0, 1 / 60, p, ev);
  assert.equal(saber.phase, "windup");
  assert.equal(saber.riftSkill, "iai");
  stepCreature(saber, 1.62, 1 / 60, p, ev);
  assert.ok(ev.some((e) => e.kind === "rift-iai"));
  staggerCreature(saber, 1.7, 1);
  assert.ok((saber.riftStaggerUntil ?? 0) >= 3.6);

  // 2. Leap slam emits rift-leap-wave
  const leaper = makeScout("rift-saber", {
    x: 5280,
    dir: -1,
    riftLastSkill: "iai",
  });
  const evLeap: CreatureEvent[] = [];
  stepCreature(leaper, 1.0, 1 / 60, makePlayer(5060), evLeap);
  assert.equal(leaper.riftSkill, "leap");
  const startStrike = 1.0 + leaper.warn + 0.02;
  stepCreature(leaper, startStrike, 1 / 60, makePlayer(5060), evLeap);
  assert.equal(leaper.phase, "strike");
  for (let i = 1; i <= 45; i++) {
    stepCreature(
      leaper,
      startStrike + i * 0.02,
      0.02,
      makePlayer(5060),
      evLeap,
    );
  }
  assert.ok(evLeap.some((e) => e.kind === "rift-leap-wave"));

  // 3. Close range (<95px) fade backstep emits saber crescent
  const fader = makeScout("rift-saber", {
    x: 5110,
    dir: -1,
    riftLastSkill: "iai",
  });
  const evFade: CreatureEvent[] = [];
  const pClose = makePlayer(5040);
  stepCreature(fader, 1.0, 1 / 60, pClose, evFade);
  assert.equal(fader.riftSkill, "fade");
  stepCreature(fader, 1.45, 1 / 60, pClose, evFade);
  const fw = evFade.find((e) => e.kind === "rift-wave");
  assert.ok(fw && fw.kind === "rift-wave");
  assert.equal(fw.fast, false);
  assert.ok(fader.x > 5110, "expected saber fade to step away from close hero");
});

test("all 12 rift-scout actions solve cleanly on ActionActor with distinct sword and saber poses", () => {
  const actionSet = new Set<string>(ACTIONS);
  for (const name of Object.keys(RIFT_SCOUT_COMBAT_MOTIONS)) {
    assert.ok(actionSet.has(name), `missing ${name} in ACTIONS`);
  }

  const swordH = makeHeadlessRiftActor("rift-sword");
  const saberH = makeHeadlessRiftActor("rift-saber");
  assert.equal(swordH.rig.bladeLength, 48);
  assert.equal(saberH.rig.bladeLength, 58);

  const sword = makeScout("rift-sword");
  let ck = 1.0;
  sword.riftGuardUntil = 999;
  swordH.actor.draw(creatureAction(sword, ck));
  swordH.actor.draw(creatureAction(sword, (ck += 0.2)));
  assert.equal(swordH.actor.snapshot().action, "rift-sword-guard");
  const guardWeapon = swordH.getState().world.weapon;
  assert.ok(Number.isFinite(guardWeapon.x) && Number.isFinite(guardWeapon.y));

  sword.riftGuardUntil = -999;
  for (const [skill, phase, expected] of [
    ["lunge", "windup", "rift-sword-lunge-warn"],
    ["lunge", "strike", "rift-sword-lunge"],
    ["wave", "windup", "rift-sword-wave-warn"],
    ["wave", "strike", "rift-sword-wave"],
  ] as const) {
    sword.phase = phase;
    sword.riftSkill = skill;
    sword.riftLastSkill = skill;
    sword.phaseAt = ck;
    swordH.actor.draw(creatureAction(sword, (ck += 0.08)));
    swordH.actor.draw(creatureAction(sword, (ck += 0.08)));
    assert.equal(swordH.actor.snapshot().action, expected);
    const w = swordH.getState().world.weapon;
    assert.ok(Number.isFinite(w.x) && Number.isFinite(w.y));
  }

  let sk = 1.0;
  const saber = makeScout("rift-saber");
  for (const [skill, phase, expected] of [
    ["iai", "windup", "rift-saber-iai-warn"],
    ["iai", "strike", "rift-saber-iai"],
    ["leap", "windup", "rift-saber-leap-warn"],
    ["leap", "strike", "rift-saber-leap"],
    ["fade", "strike", "rift-saber-fade"],
  ] as const) {
    saber.phase = phase;
    saber.riftSkill = skill;
    saber.riftLastSkill = skill;
    saber.phaseAt = sk;
    saberH.actor.draw(creatureAction(saber, (sk += 0.08)));
    saberH.actor.draw(creatureAction(saber, (sk += 0.08)));
    assert.equal(saberH.actor.snapshot().action, expected);
    const w = saberH.getState().world.weapon;
    assert.ok(Number.isFinite(w.x) && Number.isFinite(w.y));
  }

  // Distinct crouch silhouette on iai-warn vs upright guard
  saber.phase = "windup";
  saber.riftSkill = "iai";
  saber.phaseAt = sk;
  saberH.actor.draw(creatureAction(saber, (sk += 0.25)));
  saberH.actor.draw(creatureAction(saber, (sk += 0.1)));
  const iaiHipY = saberH.getState().world.hip.y;

  sword.phase = "engage";
  sword.riftGuardUntil = 999;
  swordH.actor.draw(creatureAction(sword, (ck += 0.25)));
  swordH.actor.draw(creatureAction(sword, (ck += 0.1)));
  const guardHipY = swordH.getState().world.hip.y;
  assert.ok(
    iaiHipY > guardHipY + 2,
    `expected iai crouch hip lower than guard (${iaiHipY} vs ${guardHipY})`,
  );

  // Stagger and bound
  saber.phase = "recover";
  saber.riftStaggerUntil = sk + 10;
  saberH.actor.draw(creatureAction(saber, (sk += 0.2)));
  saberH.actor.draw(creatureAction(saber, (sk += 0.1)));
  assert.equal(saberH.actor.snapshot().action, "rift-stagger");

  saber.bound = sk + 10;
  saberH.actor.draw(creatureAction(saber, (sk += 0.2)));
  saberH.actor.draw(creatureAction(saber, (sk += 0.1)));
  assert.equal(saberH.actor.snapshot().action, "rift-bound");
});
