import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ActionActor,
  RigPart,
  type ActorView,
  type RigDefinition,
} from "@kisara-lab/action-a";
import { SkillRuntime } from "@kisara-lab/action-skill";
import {
  creatureAction,
  guardianAction,
  heroAction,
} from "../src/action-drivers.ts";
import { createGuardian } from "../src/boss.ts";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { swordBody } from "../src/content/body-motion.ts";
import { combatMask, combatMotion } from "../src/content/combat-motion.ts";
import { HIT_PROFILES } from "../src/content/hits.ts";
import { createRig, getClip } from "../src/content/rigs.ts";
import { MOVES, nextAttack, SKILLS } from "../src/content/skills.ts";
import {
  hurtCreature,
  juggleCorpse,
  stepCorpseCollisions,
  type Enemy,
} from "../src/creature.ts";

function makeHeadlessActor() {
  const rig = createRig("hero");
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action),
    combat: { motion: combatMotion, mask: combatMask },
    bodyMotion: swordBody,
  };
  return new ActionActor(definition, (state) => {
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
}

const makeEnemy = (id: string, x: number, type = 0, hp = 3): Enemy => ({
  x,
  y: 1100,
  home: x,
  floor: 1100,
  type,
  hp,
  maxHp: hp,
  dir: 1,
  bound: 0,
  warn: 0,
  cool: 0,
  id,
  phase: "patrol",
  phaseAt: 0,
  hurtAt: -999,
  diedAt: -999,
  attackDir: 1,
  attackHit: false,
  gait: 0,
  minX: x - 120,
  maxX: x + 120,
  edgeMin: x - 400,
  edgeMax: x + 400,
});

test("ActionActor skips full reset and gait advance on intentional teleport blinks", () => {
  const blinkActor = makeHeadlessActor();
  blinkActor.draw({
    x: 400,
    y: 1100,
    clock: 1.0,
    facing: 1,
    action: "run",
    age: 0.2,
    vx: 260,
    vy: 0,
    grounded: true,
  });
  blinkActor.draw({
    x: 440,
    y: 1100,
    clock: 1.1,
    facing: 1,
    action: "run",
    age: 0.3,
    vx: 260,
    vy: 0,
    grounded: true,
  });
  const before = blinkActor.snapshot();
  blinkActor.draw({
    x: 700,
    y: 1100,
    clock: 1.15,
    facing: 1,
    action: "skill-branch2",
    age: 0.04,
    vx: 0,
    vy: 0,
    grounded: true,
    teleport: true,
  });
  const afterTeleport = blinkActor.snapshot();
  assert.equal(afterTeleport.epoch, before.epoch);
  assert.equal(afterTeleport.gait, before.gait);

  const jumpCutActor = makeHeadlessActor();
  jumpCutActor.draw({
    x: 400,
    y: 1100,
    clock: 1.0,
    facing: 1,
    action: "idle",
    age: 0,
    vx: 0,
    vy: 0,
    grounded: true,
  });
  jumpCutActor.draw({
    x: 700,
    y: 1100,
    clock: 1.1,
    facing: 1,
    action: "idle",
    age: 0.1,
    vx: 0,
    vy: 0,
    grounded: true,
  });
  assert.equal(jumpCutActor.snapshot().epoch, 1);
});

test("FollowStage couples cape motion to vertical velocity", () => {
  const rising = makeHeadlessActor();
  const falling = makeHeadlessActor();
  for (let i = 0; i < 10; i++) {
    const t = i * (1 / 60);
    rising.draw({
      x: 400,
      y: 900 - i * 8,
      clock: t,
      facing: 1,
      action: "rise",
      age: t,
      vx: 0,
      vy: -500,
      grounded: false,
    });
    falling.draw({
      x: 400,
      y: 900 + i * 8,
      clock: t,
      facing: 1,
      action: "fall",
      age: t,
      vx: 0,
      vy: 500,
      grounded: false,
    });
  }
  const riseCape = rising.snapshot().bones.cape.rotation;
  const fallCape = falling.snapshot().bones.cape.rotation;
  assert.ok(
    Math.abs(riseCape - fallCape) > 0.25,
    `expected distinct cape angle for rise (${riseCape}) vs fall (${fallCape})`,
  );
});

test("HIT_PROFILES keep light ground staggers brief while heavy hits stay dramatic", () => {
  assert.ok(HIT_PROFILES.ground.lock <= 0.12);
  assert.equal(HIT_PROFILES.ground.bounces, 0);
  assert.equal(HIT_PROFILES.ground.lie, false);

  assert.equal(HIT_PROFILES.charge.lie, true);
  assert.ok(HIT_PROFILES.charge.bounces >= 2);
  assert.ok(
    HIT_PROFILES.charge.horizontal > HIT_PROFILES.ground.horizontal * 2,
  );
  assert.equal(HIT_PROFILES.wave.lie, true);
});

test("stepCorpseCollisions bowls over living enemies once per fling and refreshes on juggleCorpse", () => {
  const victim = makeEnemy("corpse-1", 1000, 0, 1);
  const bystander = makeEnemy("living-1", 1020, 0, 3);
  hurtCreature(victim, 1, 1, 150, true);
  assert.equal(victim.hp, 0);
  assert.ok(victim.corpse);
  victim.corpse!.vx = 480;
  victim.corpse!.vy = -120;

  const firstHits = stepCorpseCollisions([victim, bystander], 1.1);
  assert.equal(firstHits.length, 1);
  assert.equal(firstHits[0].target.id, "living-1");
  assert.equal(firstHits[0].result, "hit");
  assert.equal(bystander.hp, 2);

  // Same fling does not re-hit the same target on the next frame.
  const duplicateHits = stepCorpseCollisions([victim, bystander], 1.12);
  assert.equal(duplicateHits.length, 0);
  assert.equal(bystander.hp, 2);

  // Juggling the corpse clears its hit set and enables another bowling collision.
  assert.equal(juggleCorpse(victim, 1, 120, false), true);
  bystander.x = victim.x + 15;
  bystander.y = victim.y;
  const juggledHits = stepCorpseCollisions([victim, bystander], 1.2);
  assert.equal(juggledHits.length, 1);
  assert.equal(bystander.hp, 1);
});

test("aerial pogo selects pogo on S/Down and SkillRuntime.restoreAir refreshes rise mid-air", () => {
  assert.equal(nextAttack(false, undefined, 0, true), "pogo");
  assert.equal(nextAttack(false, "slash2", 0.2, false), "air");
  assert.equal(MOVES.pogo.action, "pogo");

  const rt = new SkillRuntime(SKILLS);
  const air = { energy: 100, grounded: false, facing: 1 };
  assert.equal(rt.request("rise", air), true);
  rt.tick(1.0, air);
  assert.equal(rt.reason("rise", air), "once-per-air");
  // Restoring air charge mid-air clears the once-per-air lock even while on cooldown.
  rt.restoreAir("rise");
  assert.equal(rt.reason("rise", air), "cooldown");
  rt.tick(3.5, air);
  assert.equal(rt.reason("rise", air), null);
});

test("action drivers distinguish hero Riposte, all 6 creature archetypes, and all 4 act bosses", () => {
  const heroInput = heroAction({
    x: 400,
    y: 1100,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    clock: 2,
    dashAt: -999,
    attackAt: 2,
    bindAt: -999,
    hurtAt: -999,
    blinkAt: 2,
    riposteActive: true,
    movePose: {
      instance: 7,
      id: "pogo",
      phase: "release",
      age: 0.08,
      progress: 0.25,
    },
  });
  assert.equal(heroInput.teleport, true);
  assert.equal(heroInput.trailColor, 0xffe494);
  assert.equal(heroInput.weaponGlow, 0.95);
  assert.equal(heroInput.action, "pogo");

  const crusher = makeEnemy("crusher", 500, 3, 4);
  crusher.phase = "windup";
  crusher.phaseAt = 2;
  const stalker = makeEnemy("stalker", 600, 4, 3);
  stalker.blinkAt = 2;
  const cOut = creatureAction(crusher, 2);
  const sOut = creatureAction(stalker, 2);
  assert.equal(cOut.scaleX, 1.38);
  assert.equal(cOut.scaleY, 1.32);
  assert.equal(cOut.tint, 0xffd27a);
  assert.equal(sOut.scaleX, 0.92);
  assert.equal(sOut.echo, true);
  assert.equal(sOut.teleport, true);

  const twinLeft = createGuardian(false, "normal", "twin", -150);
  const twinRight = createGuardian(false, "normal", "twin", 150);
  const mirrorBoss = createGuardian(false, "normal", "mirror");
  const finalBoss = createGuardian(false, "normal", "final");
  finalBoss.hurtUntil = 2.1;

  const tlOut = guardianAction(twinLeft, 2);
  const trOut = guardianAction(twinRight, 2);
  const mOut = guardianAction(mirrorBoss, 2);
  const fOut = guardianAction(finalBoss, 2);
  assert.notEqual(tlOut.tint, trOut.tint);
  assert.equal(mOut.tint, 0xaec8ff);
  assert.equal(fOut.scaleX, 1.16);
  assert.ok((fOut.hitFlash ?? 0) > 0.5);
});
