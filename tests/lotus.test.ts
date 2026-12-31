import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ActionActor,
  RigPart,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction } from "../src/action-drivers.ts";
import { emitEliteWindupEvents } from "../src/ai/elites.ts";
import type { Enemy } from "../src/ai/types.ts";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { lotusBody } from "../src/content/body-motion.ts";
import { creatureTuning } from "../src/creature.ts";
import {
  LOTUS_COMBAT_MOTIONS,
  lotusCombatMask,
  lotusCombatMotion,
  lotusFootOffset,
} from "../src/content/lotus-motion.ts";
import { applySkinVariant, createRig, getClip } from "../src/content/rigs.ts";
import { GROUND_Y } from "../src/level.ts";

function makeLotus(overrides: Partial<Enemy> = {}): Enemy {
  return {
    id: "lotus-test-0",
    x: 1390,
    y: GROUND_Y,
    home: 1390,
    floor: GROUND_Y,
    type: 2,
    hp: 18,
    maxHp: 18,
    elite: "lotus",
    eliteName: "红莲魔弓",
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
    minX: 1200,
    maxX: 1580,
    edgeMin: 900,
    edgeMax: 1780,
    seenAt: 0,
    ...overrides,
  };
}

function makeHeadlessLotusActor() {
  const rig = applySkinVariant(createRig("lotus"), "lotus");
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, "lotus"),
    combat: { motion: lotusCombatMotion, mask: lotusCombatMask },
    bodyMotion: lotusBody,
    footOffset: (move, side, weight, out) =>
      lotusFootOffset(move, side, weight, out),
  };
  let worldRef: Record<
    string,
    {
      x: number;
      y: number;
      a: number;
      b: number;
      c: number;
      d: number;
      rotation: number;
    }
  > = {};
  const actor = new ActionActor(definition, (state) => {
    worldRef = state.world;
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
  return { actor, definition, getWorld: () => worldRef };
}

test("ActionActor runs all 11 lotus differential poses, real aimPitch elevation, draw IK, and release trails", () => {
  const { actor, definition, getWorld } = makeHeadlessLotusActor();

  for (const name of [...Object.keys(LOTUS_COMBAT_MOTIONS), "walk", "run"]) {
    const clip = definition.clip(name);
    assert.ok(clip.tracks.length > 0, `missing tracks on clip "${name}"`);
  }

  let t = 0;
  const e = makeLotus();

  // 1. Idle -> walk -> run locomotion
  e.phase = "engage";
  e.vx = 0;
  actor.draw(
    creatureAction(e, (t += 0.05), false, { id: "hero", x: 1120, y: GROUND_Y }),
  );
  assert.equal(actor.snapshot().action, "lotus-idle");

  e.vx = -220;
  actor.draw(
    creatureAction(e, (t += 0.05), false, { id: "hero", x: 1120, y: GROUND_Y }),
  );
  assert.equal(actor.snapshot().action, "run");

  // 2. Volley windup + release produces bow arc trail and clears lotusMode -> lotusLastMode
  e.vx = 0;
  e.phase = "windup";
  e.phaseAt = t;
  e.lotusMode = "volley";
  e.lotusAimX = 1120;
  e.lotusAimY = GROUND_Y - 34;
  actor.draw(
    creatureAction(e, (t += 0.5), false, { id: "hero", x: 1120, y: GROUND_Y }),
  );
  assert.equal(actor.snapshot().action, "lotus-volley-warn");

  const emittedVolley = emitEliteWindupEvents(
    e,
    creatureTuning(e),
    t,
    900,
    1780,
    { x: 1120, y: GROUND_Y },
  );
  assert.equal(emittedVolley, true);
  assert.equal(e.lotusLastMode, "volley");
  assert.equal(e.lotusMode, undefined);

  e.phase = "strike";
  e.phaseAt = t;
  actor.draw(
    creatureAction(e, (t += 0.02), false, { id: "hero", x: 1120, y: GROUND_Y }),
  );
  actor.draw(
    creatureAction(e, (t += 0.08), false, { id: "hero", x: 1120, y: GROUND_Y }),
  );
  assert.equal(actor.snapshot().action, "lotus-volley");
  assert.ok(
    actor.snapshot().trailSamples > 0,
    "lotus-volley should emit release trail",
  );

  // 3. Snipe aimPitch upward tilt genuinely raises the bow tip and locks draw hand near string nock
  const flatSnapActor = makeHeadlessLotusActor();
  const upSnapActor = makeHeadlessLotusActor();
  const flatLotus = makeLotus({
    phase: "windup",
    phaseAt: 0,
    lotusMode: "snipe",
    lotusAimX: 1120,
    lotusAimY: GROUND_Y - 40,
  });
  const upLotus = makeLotus({
    phase: "windup",
    phaseAt: 0,
    lotusMode: "snipe",
    lotusAimX: 1120,
    lotusAimY: GROUND_Y - 220,
  });
  for (let i = 1; i <= 15; i++) {
    const ct = i * 0.04;
    flatSnapActor.actor.draw(creatureAction(flatLotus, ct));
    upSnapActor.actor.draw(creatureAction(upLotus, ct));
  }
  const flatTipY = flatSnapActor.actor.snapshot().weaponTip.y;
  const upTipY = upSnapActor.actor.snapshot().weaponTip.y;
  assert.ok(
    upTipY < flatTipY - 8,
    `expected upward aimPitch to raise bow tip (upTipY=${upTipY}, flatTipY=${flatTipY})`,
  );

  // Check back draw hand is pulled near weapon grip nock line at full draw (t = 0.6)
  const upWorld = upSnapActor.getWorld();
  const wrist = upWorld.weapon;
  const drawHand = upWorld.lamp;
  const drawPull = 20;
  const expectedNockX = wrist.x - wrist.a * drawPull;
  const expectedNockY = wrist.y - wrist.b * drawPull;
  assert.ok(
    Math.hypot(drawHand.x - expectedNockX, drawHand.y - expectedNockY) < 6,
    `draw hand (${drawHand.x.toFixed(1)}, ${drawHand.y.toFixed(1)}) should track bow nock (${expectedNockX.toFixed(1)}, ${expectedNockY.toFixed(1)})`,
  );

  // 4. Snipe release, hop, pass, and broken-bow stagger
  e.phase = "windup";
  e.lotusMode = "snipe";
  emitEliteWindupEvents(e, creatureTuning(e), t, 900, 1780, {
    x: 1120,
    y: GROUND_Y,
  });
  assert.equal(e.lotusLastMode, "snipe");
  e.phase = "strike";
  e.phaseAt = t;
  actor.draw(creatureAction(e, (t += 0.02)));
  actor.draw(creatureAction(e, (t += 0.08)));
  assert.equal(actor.snapshot().action, "lotus-snipe");
  assert.ok(
    actor.snapshot().trailSamples > 0,
    "lotus-snipe should emit golden release trail",
  );

  e.phase = "hop";
  e.phaseAt = t;
  e.y = GROUND_Y - 30;
  e.vy = -80;
  actor.draw(creatureAction(e, (t += 0.12)));
  assert.equal(actor.snapshot().action, "lotus-hop");
  assert.ok(Math.abs(getWorld().head.rotation) < 2);

  e.phase = "pass";
  e.phaseAt = t;
  actor.draw(creatureAction(e, (t += 0.12)));
  assert.equal(actor.snapshot().action, "lotus-pass");

  e.phase = "recover";
  e.y = GROUND_Y;
  e.vy = 0;
  e.phaseAt = t;
  e.lotusStaggerUntil = t + 1.15;
  actor.draw(creatureAction(e, (t += 0.2)));
  assert.equal(actor.snapshot().action, "lotus-stagger");
});
