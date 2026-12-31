import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ActionActor,
  RigPart,
  type ActorState,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { creatureAction, heroAction } from "../src/action-drivers.ts";
import type { Enemy } from "../src/ai/types.ts";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { swordBody } from "../src/content/body-motion.ts";
import { combatMask, combatMotion } from "../src/content/combat-motion.ts";
import { applySkinVariant, createRig, getClip } from "../src/content/rigs.ts";
import { skillFootOffset } from "../src/content/skill-body.ts";
import type { HeroPose } from "../src/hero-aura.ts";
import { samplePlatformHeight, type Platform } from "../src/level.ts";

function makeHeadlessHeroActor() {
  const rig = applySkinVariant(createRig("hero"));
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action),
    combat: { motion: combatMotion, mask: combatMask },
    bodyMotion: swordBody,
    footOffset: (move, side, weight, out) =>
      skillFootOffset(move, side, weight, out),
  };
  let stateRef!: ActorState;
  const actor = new ActionActor(definition, (state) => {
    stateRef = state;
    for (const s of definition.skin)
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
  return { actor, definition, getState: () => stateRef };
}

function makeHeroPose(overrides: Partial<HeroPose> = {}): HeroPose {
  return {
    x: 200,
    y: 400,
    vx: 0,
    vy: 0,
    facing: 1,
    clock: 0,
    onGround: true,
    groundY: 400,
    hurtAt: -999,
    slashAt: -999,
    combo: 0,
    parryAt: -999,
    bindAt: -999,
    dashAt: -999,
    landingSpeed: 0,
    health: 5,
    maxHealth: 5,
    energy: 100,
    hitDirection: 0,
    support: {
      id: "flat-0",
      x: 200,
      left: 80,
      right: 320,
      y: 400,
      vx: 0,
      vy: 0,
    },
    ...overrides,
  } as HeroPose;
}

test("samplePlatformHeight computes flat, sloped, and stepped ground elevations", () => {
  const flat: Platform = { x: 100, y: 500, w: 200 };
  assert.equal(samplePlatformHeight(flat, 150), 500);

  const sloped: Platform = { x: 100, y: 500, w: 200, slope: -0.25 };
  assert.equal(samplePlatformHeight(sloped, 100), 500);
  assert.ok(
    Math.abs(
      samplePlatformHeight(sloped, 200) - (500 + 100 * Math.tan(-0.25)),
    ) < 1e-6,
  );
  assert.ok(
    Math.abs(
      samplePlatformHeight(sloped, 300) - (500 + 200 * Math.tan(-0.25)),
    ) < 1e-6,
  );

  const stepped: Platform = {
    x: 100,
    y: 500,
    w: 200,
    steps: [
      { x: 170, y: 486, w: 70 },
      { x: 240, y: 472, w: 60 },
    ],
  };
  assert.equal(samplePlatformHeight(stepped, 120), 500);
  assert.equal(samplePlatformHeight(stepped, 175), 486);
  assert.equal(samplePlatformHeight(stepped, 250), 472);
});

test("Action-A Phase 1: steps adjust individual feet, slopes tilt boots & torso, edge triggers single-leg balance, wall-slide braces back palm", () => {
  const { actor, definition, getState } = makeHeadlessHeroActor();

  // Baseline flat stance
  for (let i = 1; i <= 5; i++) {
    actor.draw(
      heroAction(makeHeroPose({ x: 200, y: 400, clock: i * 0.05 }), false),
    );
  }
  const flatChestRot = actor.snapshot().bones[definition.slots.chest].rotation;
  const flatFeet = actor.snapshot().feet;
  assert.ok(Math.abs(flatFeet[0].y - flatFeet[1].y) < 1.5);

  // 1. Steps / curbs: step rises -14px at x >= 200
  const stepSurface = (wx: number) => (wx >= 200 ? 386 : 400);
  for (let i = 6; i <= 14; i++) {
    actor.draw(
      heroAction(
        makeHeroPose({
          x: 200,
          y: 393,
          groundY: 393,
          clock: i * 0.05,
          support: {
            id: "steps-1",
            x: 200,
            left: 80,
            right: 320,
            y: 393,
            vx: 0,
            vy: 0,
            heightAt: stepSurface,
          },
        }),
        false,
      ),
    );
  }
  const stepFeet = actor.snapshot().feet;
  assert.ok(
    Math.abs(stepFeet[0].y - stepFeet[1].y) >= 8,
    `expected asymmetric step foot Y, got ${stepFeet[0].y} vs ${stepFeet[1].y}`,
  );

  // 2. Slope: tilted ramp rotates boots and compensates torso lean
  const slopeSurface = (wx: number) => 400 + (wx - 200) * -0.34;
  for (let i = 15; i <= 24; i++) {
    actor.draw(
      heroAction(
        makeHeroPose({
          x: 200,
          y: 400,
          groundY: 400,
          clock: i * 0.05,
          support: {
            id: "slope-1",
            x: 200,
            left: 80,
            right: 340,
            y: 400,
            vx: 0,
            vy: 0,
            slope: -0.34,
            heightAt: slopeSurface,
          },
        }),
        false,
      ),
    );
  }
  const slopeState = getState();
  const foot0 = slopeState.parts.get("foot0")!;
  assert.ok(Math.abs(slopeState.surfaceSlope - -0.34) < 0.05);
  assert.ok(
    Math.abs(foot0.rotation) > 0.12,
    `expected sloped boot angle, got ${foot0.rotation}`,
  );
  assert.notEqual(
    actor.snapshot().bones[definition.slots.chest].rotation,
    flatChestRot,
  );

  // 3. Ledge edge balance: standing close to right precipice activates single-leg balance
  for (let i = 25; i <= 34; i++) {
    actor.draw(
      heroAction(
        makeHeroPose({
          x: 204,
          y: 400,
          groundY: 400,
          facing: 1,
          clock: i * 0.05,
          support: {
            id: "edge-1",
            x: 134,
            left: 60,
            right: 208,
            y: 400,
            vx: 0,
            vy: 0,
          },
        }),
        false,
      ),
    );
  }
  const edgeState = getState();
  const edgeFeet = actor.snapshot().feet;
  assert.equal(edgeState.edgeBalance.active, true);
  assert.equal(edgeState.edgeBalance.side, 1);
  assert.ok(
    edgeFeet[1].y > edgeFeet[0].y + 2,
    `expected overhanging right foot to droop (${edgeFeet[1].y} vs safe ${edgeFeet[0].y})`,
  );

  // 4. Airborne wall-slide: places wall-slide action & braces back palm onto wall x
  const wallX = 216;
  for (let i = 35; i <= 42; i++) {
    actor.draw(
      heroAction(
        makeHeroPose({
          x: 200,
          y: 260,
          vy: 135,
          facing: 1,
          clock: i * 0.05,
          onGround: false,
          support: undefined,
          wallContact: { side: 1, x: wallX, slideSpeed: 135 },
        }),
        false,
      ),
    );
  }
  const snap = actor.snapshot();
  assert.equal(snap.action, "wall-slide");
  const backHand = getState().world[definition.slots.back.end];
  assert.ok(
    Math.abs(backHand.x - 16) < 6,
    `expected back palm braced near wallLocalX=16, got ${backHand.x}`,
  );
});

test("Action-A Phase 3: frozen locks gait, chilled scales speed, snared struggle wrenches pose, breakout expands, and drivers map status", () => {
  const { actor, definition, getState } = makeHeadlessHeroActor();
  let t = 0;

  // Normal walk baseline
  for (let i = 1; i <= 5; i++) {
    t = i * 0.05;
    actor.draw(
      heroAction(
        makeHeroPose({ x: 200 + i * 10, y: 400, vx: 200, clock: t }),
        false,
      ),
    );
  }
  const gaitBeforeChill = actor.snapshot().gait;
  actor.draw(
    heroAction(
      makeHeroPose({ x: 260, y: 400, vx: 200, clock: (t += 0.05) }),
      false,
    ),
  );
  const normalStep = actor.snapshot().gait - gaitBeforeChill;

  // Chilled walk (~68% gait advance)
  const gaitBeforeChilledStep = actor.snapshot().gait;
  actor.draw(
    heroAction(
      makeHeroPose({
        x: 270,
        y: 400,
        vx: 200,
        clock: (t += 0.05),
        chilled: true,
        chillRemaining: 2,
      }),
      false,
    ),
  );
  const chillStep = actor.snapshot().gait - gaitBeforeChilledStep;
  assert.ok(
    Math.abs(chillStep / normalStep - 0.68) < 0.05,
    `expected ~0.68 chilled speed ratio, got ${chillStep / normalStep}`,
  );

  // Frozen locks gait completely even with changing X/clock
  const gaitAtFreeze = actor.snapshot().gait;
  const ageAtFreeze = getState().frozenAge;
  assert.equal(ageAtFreeze, undefined);
  actor.draw(
    heroAction(
      makeHeroPose({
        x: 290,
        y: 400,
        vx: 200,
        clock: (t += 0.05),
        statusPreview: { kind: "frozen", intensity: 1 },
      }),
      false,
    ),
  );
  actor.draw(
    heroAction(
      makeHeroPose({
        x: 310,
        y: 400,
        vx: 200,
        clock: (t += 0.05),
        statusPreview: { kind: "frozen", intensity: 1 },
      }),
      false,
    ),
  );
  assert.equal(actor.snapshot().gait, gaitAtFreeze);
  assert.notEqual(getState().frozenAge, undefined);

  // Snared + struggle wrenches posture & breakoutAge expands outward
  const snaredInput = heroAction(
    makeHeroPose({
      x: 310,
      y: 400,
      clock: (t += 0.05),
      snared: true,
      snareRemaining: 1.5,
      snareStruggleAt: t - 0.05,
    }),
    false,
  );
  assert.equal(snaredInput.status?.kind, "snared");
  assert.ok((snaredInput.status?.struggle ?? 0) > 0.7);
  actor.draw(snaredInput);
  assert.ok(getState().status.output.torsoCrouch > 2);

  const breakInput = heroAction(
    makeHeroPose({
      x: 310,
      y: 400,
      clock: (t += 0.05),
      snared: false,
      snareBreakAt: t - 0.14,
    }),
    false,
  );
  assert.ok(
    breakInput.status?.breakoutAge !== undefined &&
      breakInput.status.breakoutAge < 0.2,
  );
  actor.draw(breakInput);
  assert.ok(getState().status.output.breakoutBurst > 0.8);
  assert.ok(actor.snapshot().bones[definition.slots.chest] !== undefined);

  // Enemy status mapping: bound -> snared, knight/shield stagger -> stunned
  const boundEnemy: Enemy = {
    id: "e-status",
    x: 500,
    y: 400,
    home: 500,
    floor: 400,
    type: 3,
    elite: "knight",
    hp: 10,
    dir: -1,
    bound: t + 2,
    warn: 0,
    cool: 0,
    phase: "recover",
    phaseAt: t,
    hurtAt: -999,
    diedAt: -999,
    attackDir: -1,
    attackHit: false,
    gait: 0,
    minX: 400,
    maxX: 600,
  };
  assert.equal(creatureAction(boundEnemy, t).status?.kind, "snared");
  boundEnemy.bound = 0;
  boundEnemy.knightStaggerUntil = t + 1.5;
  assert.equal(creatureAction(boundEnemy, t).status?.kind, "stunned");
});
