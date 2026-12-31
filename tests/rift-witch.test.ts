import assert from "node:assert/strict";
import test from "node:test";
import {
  ActionActor,
  FloatingShieldController,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction, heroAction } from "../src/action-drivers.ts";
import {
  WITCH_AEGIS_COOLDOWN,
  WITCH_AEGIS_MAX_CHARGES,
  WITCH_BIND_DURATION,
  WITCH_STAGGER_DUR,
  emitRiftWitchWindupEvents,
  ensureRiftWitchAegis,
  resolveRiftWitchAegisHit,
  tryStartRiftWitchWindup,
} from "../src/ai/rift-witch.ts";
import type { CreatureEvent, Enemy } from "../src/ai/types.ts";
import { ACTIONS, ACTION_TRAITS } from "../src/content/actions.ts";
import { getClip } from "../src/content/clips.ts";
import { ELITES, eliteTier } from "../src/content/elites.ts";
import { applySkinVariant, createRig } from "../src/content/rigs.ts";
import {
  WITCH_COMBAT_MOTIONS,
  witchBody,
  witchCombatMask,
  witchCombatMotion,
} from "../src/content/witch-motion.ts";
import { creatureTuning, hurtCreature, stepCreature } from "../src/creature.ts";
import { encounters, GROUND_Y, wildSpawns } from "../src/level.ts";

function makeWitch(): Enemy {
  return {
    id: "rift-witch-test-0",
    x: 22660,
    y: GROUND_Y - 56,
    home: 22660,
    floor: GROUND_Y,
    type: 1,
    hp: 20,
    maxHp: 20,
    elite: "rift-witch",
    eliteName: ELITES["rift-witch"].name,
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
    minX: 22100,
    maxX: 23200,
    edgeMin: 22060,
    edgeMax: 23240,
    seenAt: 0,
    witchStep: 0,
    witchAegisCharges: WITCH_AEGIS_MAX_CHARGES,
  };
}

function makeHeadlessActor(kind: "witch" | "hero", variant?: "rift-witch") {
  const rig = variant
    ? applySkinVariant(createRig(kind), variant)
    : createRig(kind);
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, variant),
    combat:
      kind === "witch"
        ? { motion: witchCombatMotion, mask: witchCombatMask }
        : undefined,
    bodyMotion: kind === "witch" ? witchBody : undefined,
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

test("FloatingShieldController solves spring recoil, directional side, appear/flash, shatter, and reset", () => {
  const ctrl = new FloatingShieldController();
  const baseInput = {
    x: 500,
    y: 400,
    facing: -1,
    vx: 0,
    vy: 0,
    grounded: false,
    action: "witch-idle",
    age: 0.2,
    clock: 2.0,
    reduced: false,
  };

  const out1 = ctrl.update(
    {
      ...baseInput,
      floatingShield: {
        active: true,
        charges: 2,
        maxCharges: 2,
        deflectAt: 2.0,
        deflectSide: -1,
      },
    },
    0.016,
  );
  assert.equal(out1.visible, true);
  assert.equal(out1.appear, 1);
  assert.equal(out1.flash, 1);
  assert.ok(
    out1.localX > 0,
    "expected deflectSide=-1 while facing=-1 to place shield on local front",
  );
  assert.ok(out1.tilt < 0, "expected local front recoil tilt to lean back");

  const outBack = ctrl.update(
    {
      ...baseInput,
      facing: 1,
      clock: 3.5,
      floatingShield: {
        active: true,
        charges: 1,
        maxCharges: 2,
        deflectAt: 3.5,
        deflectSide: -1,
      },
    },
    0.016,
  );
  assert.ok(
    outBack.localX < 0,
    "expected deflectSide=-1 while facing=1 to flip shield to local back",
  );

  const outShatter = ctrl.update(
    {
      ...baseInput,
      clock: 2.8,
      floatingShield: {
        active: false,
        charges: 0,
        maxCharges: 2,
        rechargeProgress: 0.1,
        shatterAt: 2.7,
      },
    },
    0.016,
  );
  assert.equal(outShatter.visible, true);
  assert.ok(outShatter.shatter > 0.7 && outShatter.shatter < 0.9);
  assert.equal(outShatter.recharge, 0.1);

  ctrl.reset();
  assert.equal(ctrl.output.visible, false);
  assert.equal(ctrl.output.appear, 0);
  assert.equal(ctrl.output.flash, 0);
});

test("rift-witch is a major flying caster in Act 3 Greenhouse & Act 4 room-4-ambush-2", () => {
  assert.equal(eliteTier("rift-witch"), "major");
  assert.equal(WITCH_BIND_DURATION, 3.0);
  assert.match(ELITES["rift-witch"].name, /莎慕/);

  const w = makeWitch();
  const t = creatureTuning(w);
  assert.equal(t.flying, true);
  assert.equal(t.attackMode, "ranged");

  assert.ok(
    wildSpawns.some((s) => s.room === 3 && s.elite === "rift-witch"),
    "expected Act 3 Greenhouse wild spawn for rift-witch",
  );
  const ambush42 = encounters.find((a) => a.id === "room-4-ambush-2");
  assert.ok(ambush42);
  assert.ok(
    ambush42.wave2.some((w2) => w2.elite === "rift-witch"),
    "expected Act 4 room-4-ambush-2 wave2 to spawn rift-witch",
  );
});

test("rift-witch casts strictly in order: fireball -> 3s bind (r=68) -> explosion (r=118) -> fireball", () => {
  const w = makeWitch();
  const events: CreatureEvent[] = [];
  const player = { x: 22480, y: GROUND_Y, vx: 0 };

  const sequence: Array<string> = [];
  for (let i = 0; i < 4; i++) {
    const t = 1 + i * 3;
    const started = tryStartRiftWitchWindup(
      w,
      t,
      w.minX,
      w.maxX,
      -1,
      player,
      (p) => {
        w.phase = p;
        w.phaseAt = t;
      },
    );
    assert.equal(started, true);
    assert.equal(w.phase, "windup");
    const castTime = t + (w.windupDur ?? 0.6);
    const emitted = emitRiftWitchWindupEvents(
      w,
      castTime,
      w.minX,
      w.maxX,
      player,
      events,
    );
    assert.equal(emitted, true);
    const ev = events[events.length - 1];
    sequence.push(ev.kind);
    if (ev.kind === "witch-bind") assert.equal(ev.radius, 68);
    if (ev.kind === "witch-explosion") assert.equal(ev.radius, 118);
  }

  assert.deepEqual(sequence, [
    "witch-fireball",
    "witch-bind",
    "witch-explosion",
    "witch-fireball",
  ]);
  assert.equal(w.witchStep, 1);
});

test("Aegis deflects light hits infinitely, cracks on 1st skill, shatters & staggers on 2nd skill, and recharges after 8s", () => {
  const w = makeWitch();
  w.phase = "windup";
  w.witchSpell = "explosion";
  w.warn = 1.1;

  // Light attacks are deflected endlessly with charges intact
  for (let i = 0; i < 4; i++) {
    const res = hurtCreature(w, 2 + i * 0.2, 1, 20, false);
    assert.equal(res, "deflected");
    assert.equal(w.witchAegisCharges, 2);
    assert.equal(w.hp, 20);
  }
  assert.equal(w.phase, "windup", "light hits must not break spell windup");

  // 1st skill / armorBreak hit: still deflects hero, consumes 1 charge (2 -> 1)
  const hit1 = hurtCreature(w, 3.0, 1, 40, true);
  assert.equal(hit1, "deflected");
  assert.equal(w.witchAegisCharges, 1);
  assert.equal(w.hp, 20);

  // 2nd skill / armorBreak hit: shatters Aegis, interrupts cast, staggers 2.2s, deals 1 dmg
  const hit2 = hurtCreature(w, 3.4, 1, 40, true);
  assert.equal(hit2, "hit");
  assert.equal(w.witchAegisCharges, 0);
  assert.equal(w.hp, 19);
  assert.equal(w.witchSpell, undefined);
  assert.equal(w.witchStaggerUntil, 3.4 + WITCH_STAGGER_DUR);
  assert.ok(w.cool >= 3.4 + WITCH_STAGGER_DUR);
  assert.equal(w.witchAegisCooldownUntil, 3.4 + WITCH_AEGIS_COOLDOWN);

  // Subsequent light hits during stagger deal normal HP damage
  const staggerHit = hurtCreature(w, 3.8, 1, 15, false);
  assert.equal(staggerHit, "hit");
  assert.equal(w.hp, 18);
  assert.ok(w.cool >= 3.4 + WITCH_STAGGER_DUR);

  // Before 8s cooldown completes, shield remains offline
  ensureRiftWitchAegis(w, 3.4 + WITCH_AEGIS_COOLDOWN - 0.1);
  assert.equal(w.witchAegisCharges, 0);

  // At >= 8.0s after shatter, Aegis regenerates back to 2 charges
  stepCreature(w, 3.4 + WITCH_AEGIS_COOLDOWN + 0.05, 0.016, {
    x: 22480,
    y: GROUND_Y,
    vx: 0,
  });
  assert.equal(w.witchAegisCharges, 2);

  // Direct resolveRiftWitchAegisHit resets deflectSide opposite hitDirection
  const w2 = makeWitch();
  assert.equal(resolveRiftWitchAegisHit(w2, 5.0, 1, true), "deflected");
  assert.equal(w2.witchAegisDeflectSide, -1);
});

test("all 10 witch actions, floatingShield output, and hero deflected pose solve cleanly on ActionActor", () => {
  const actionSet = new Set<string>(ACTIONS);
  for (const name of Object.keys(WITCH_COMBAT_MOTIONS)) {
    assert.ok(actionSet.has(name), `missing ${name} in ACTIONS`);
  }
  assert.ok(actionSet.has("deflected"), "missing deflected hero action");

  const wh = makeHeadlessActor("witch", "rift-witch");
  assert.equal(wh.rig.bladeLength, 56);
  const w = makeWitch();
  let ck = 1.0;

  // Idle -> deflect flash -> windup/cast across all 3 spells -> stagger -> bound
  w.witchAegisDeflectAt = ck;
  w.witchAegisDeflectSide = -1;
  wh.actor.draw(creatureAction(w, ck));
  wh.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(wh.actor.snapshot().action, "witch-idle");
  assert.equal(wh.getState().floatingShield.output.visible, true);

  for (const [spell, phase, expected] of [
    ["fireball", "windup", "witch-fireball-warn"],
    ["fireball", "strike", "witch-fireball-cast"],
    ["bind", "windup", "witch-bind-warn"],
    ["bind", "strike", "witch-bind-cast"],
    ["explosion", "windup", "witch-explosion-warn"],
    ["explosion", "strike", "witch-explosion-cast"],
  ] as const) {
    w.phase = phase;
    w.witchSpell = spell;
    w.witchLastSpell = spell;
    w.phaseAt = ck;
    wh.actor.draw(creatureAction(w, (ck += 0.08)));
    wh.actor.draw(creatureAction(w, (ck += 0.08)));
    assert.equal(wh.actor.snapshot().action, expected);
    const wp = wh.getState().world.weapon;
    assert.ok(Number.isFinite(wp.x) && Number.isFinite(wp.y));
  }

  w.phase = "recover";
  w.witchStaggerUntil = ck + 2.0;
  w.hurtAt = ck - 0.3;
  wh.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(wh.actor.snapshot().action, "witch-stagger");

  w.witchStaggerUntil = -999;
  w.bound = ck + 2.0;
  wh.actor.draw(creatureAction(w, (ck += 0.05)));
  assert.equal(wh.actor.snapshot().action, "witch-bound");

  const hh = makeHeadlessActor("hero");
  const deflectedInput = heroAction(
    {
      x: 500,
      y: GROUND_Y,
      vx: -380,
      vy: -145,
      facing: 1,
      onGround: false,
      clock: 2.08,
      dashAt: -999,
      attackAt: -999,
      bindAt: -999,
      hurtAt: -999,
      deflectedAt: 2.0,
      deflectedUntil: 2.34,
    },
    false,
  );
  assert.equal(deflectedInput.action, "deflected");
  hh.actor.draw(deflectedInput);
  hh.actor.draw({ ...deflectedInput, clock: 2.15, age: 0.15 });
  assert.equal(hh.actor.snapshot().action, "deflected");
  const hw = hh.getState().world.weapon;
  assert.ok(Number.isFinite(hw.x) && Number.isFinite(hw.y));
});
