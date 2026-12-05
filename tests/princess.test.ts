import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ActionActor,
  ActorState,
  RigPart,
  type ActorView,
  type RigDefinition,
} from "@dewlight/action-a";
import { princessAction } from "../src/action-drivers.ts";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { princessBody } from "../src/content/body-motion.ts";
import {
  PRINCESS_COMBAT_MOTIONS,
  princessCombatMask,
  princessCombatMotion,
  princessFootOffset,
} from "../src/content/princess-motion.ts";
import { createRig, getClip } from "../src/content/rigs.ts";
import {
  bindElvenPrincess,
  createElvenPrincess,
  getPrincessHaste,
  hasPrincessEnchant,
  hitElvenPrincess,
  parryElvenPrincess,
  shouldTriggerPrincess,
  startPrincessDuel,
  stepElvenPrincess,
} from "../src/princess.ts";

const ARENA = { left: 33560, right: 34680 };

function makePrincess(startInDialog = false) {
  return createElvenPrincess({
    id: "princess-test",
    encounterId: "room-5-ambush-1",
    x: 34220,
    y: 1040,
    arena: ARENA,
    difficulty: "normal",
    clock: 0,
    startInDialog,
  });
}

test("shouldTriggerPrincess enforces exact 50% spawn probability", () => {
  assert.equal(
    shouldTriggerPrincess(() => 0),
    true,
  );
  assert.equal(
    shouldTriggerPrincess(() => 0.499),
    true,
  );
  assert.equal(
    shouldTriggerPrincess(() => 0.5),
    false,
  );
  assert.equal(
    shouldTriggerPrincess(() => 0.99),
    false,
  );
});

test("Twin-Chant cycles all 3 dual-slot modes (dual-enchant, hybrid, dual-spell) and applies Storm haste & Starlight heal once", () => {
  const p = makePrincess(true);
  assert.equal(p.phase, "dialog");
  startPrincessDuel(p, 1.0);
  assert.equal(p.phase, "stalk");

  // Hurt her slightly so Starlight one-time heal triggers when dual-enchant chooses frost+starlight
  p.hp = 60;

  // Cycle 1: dual-enchant (rng < 0.55 selects frost + starlight when hp < 72%)
  let events = stepElvenPrincess(
    p,
    { x: 34020, y: 1040 },
    0.016,
    1.3,
    () => 0.2,
  );
  assert.equal(p.phase, "chant");
  assert.equal(events[0]?.kind, "chant-start");
  if (events[0]?.kind === "chant-start") {
    assert.equal(events[0].mode, "dual-enchant");
    assert.equal(events[0].slots[0].mode, "enchant");
    assert.equal(events[0].slots[1].mode, "enchant");
  }
  events = stepElvenPrincess(p, { x: 34020, y: 1040 }, 0.016, 2.3, () => 0.2);
  assert.ok(events.some((e) => e.kind === "chant-complete"));
  assert.ok(events.some((e) => e.kind === "shield-up"));
  assert.ok(events.some((e) => e.kind === "heal"));
  assert.equal(p.starlightHealed, true);

  // Cycle 2: hybrid (rng = 0.2 -> storm enchant + blade-wave spell at dist > 190)
  p.chantCooldownAt = 2.4;
  events = stepElvenPrincess(p, { x: 33900, y: 1040 }, 0.016, 2.5, () => 0.2);
  assert.equal(p.phase, "chant");
  assert.equal(p.pendingChant?.mode, "hybrid");
  events = stepElvenPrincess(p, { x: 33900, y: 1040 }, 0.016, 3.6, () => 0.2);
  assert.equal(hasPrincessEnchant(p, "storm", 3.6), true);
  assert.equal(getPrincessHaste(p, 3.6), 1.28);
  assert.ok(events.some((e) => e.kind === "blade-wave"));

  // Cycle 3: dual-spell (close range -> star-prison + storm-bolt)
  p.chantCooldownAt = 3.7;
  events = stepElvenPrincess(
    p,
    { x: p.x - 120, y: 1040 },
    0.016,
    3.8,
    () => 0.2,
  );
  assert.equal(p.pendingChant?.mode, "dual-spell");
  events = stepElvenPrincess(
    p,
    { x: p.x - 120, y: 1040 },
    0.016,
    4.9,
    () => 0.2,
  );
  assert.ok(events.some((e) => e.kind === "star-prison"));
  assert.ok(events.some((e) => e.kind === "storm-bolt"));
});

test("Heavy hit and Bind cleanly interrupt Twin-Chant with 1.8s stagger & shield break", () => {
  const p = makePrincess(false);
  stepElvenPrincess(p, { x: 34020, y: 1040 }, 0.016, 0.5);
  assert.equal(p.phase, "chant");

  const res = hitElvenPrincess(p, 2, 1, 0.7, { heavy: true });
  assert.equal(res.chantInterrupted, true);
  assert.equal(res.shieldBroken, true);
  assert.equal(p.phase, "recover");
  assert.equal(p.shieldLayers, 0);
  assert.ok(Math.abs(p.until - 2.5) < 0.01);

  // Also test Bind interrupting chant
  const p2 = makePrincess(false);
  stepElvenPrincess(p2, { x: 34020, y: 1040 }, 0.016, 0.5);
  assert.equal(p2.phase, "chant");
  const be = bindElvenPrincess(p2, 0.8, 1.8);
  assert.ok(be.some((e) => e.kind === "chant-interrupted"));
  assert.equal(p2.phase, "bound");
});

test("Flurry maintains >= 0.52s parry window, Parry staggers 2.2s, and 3 light hits outside stagger trigger Blink", () => {
  const p = makePrincess(false);
  p.chantCooldownAt = 99;
  p.chantCount = 1;
  p.actionCooldownAt = 0;

  stepElvenPrincess(p, { x: p.x - 75, y: 1040 }, 0.016, 1.0);
  assert.equal(p.phase, "flurry-warn");
  assert.equal(p.parryOpen, true);
  assert.ok(p.until - p.phaseAt >= 0.52);

  // Parry breaks shield & triggers 2.2s stagger without blink triggering on light hits
  const pe = parryElvenPrincess(p, 1.2);
  assert.ok(pe?.some((e) => e.kind === "parried"));
  assert.equal(p.phase, "recover");
  assert.equal(p.parryStagger, true);
  assert.ok(Math.abs(p.until - 3.4) < 0.01);

  for (let i = 0; i < 4; i++) {
    const r = hitElvenPrincess(p, 1, 1, 1.4 + i * 0.1, { lightCombo: true });
    assert.equal(r.blinked, false);
  }

  // Exit stagger into stalk -> 3 light hits trigger Blink evasion + counter wave!
  stepElvenPrincess(p, { x: p.x - 75, y: 1040 }, 0.016, 3.5);
  assert.equal(p.phase, "stalk");

  const r1 = hitElvenPrincess(p, 1, 1, 3.6, { lightCombo: true });
  const r2 = hitElvenPrincess(p, 1, 1, 3.7, { lightCombo: true });
  const r3 = hitElvenPrincess(p, 1, 1, 3.8, { lightCombo: true });
  assert.equal(r1.blinked, false);
  assert.equal(r2.blinked, false);
  assert.equal(r3.blinked, true);
  assert.equal(p.phase, "blink");
  const be = stepElvenPrincess(p, { x: 34020, y: 1040 }, 0.016, 4.1);
  assert.ok(be.some((e) => e.kind === "blade-wave"));
});

test("Phase 2 awakening triggers at <= 50% HP and unleashes 4 arrow-rain + 3 verdict-slash Sovereign Verdict", () => {
  const p = makePrincess(false);
  p.chantCooldownAt = 99;
  p.hp = Math.floor(p.maxHp * 0.5);

  let ev = stepElvenPrincess(p, { x: 34000, y: 1040 }, 0.016, 1.0);
  assert.equal(p.phase2, true);
  assert.equal(p.phase, "awaken");
  assert.equal(p.shieldLayers, 2);
  assert.ok(ev.some((e) => e.kind === "awaken"));

  // Awaken ends -> verdict-warn with 4 arrow-rain telegraphs
  ev = stepElvenPrincess(p, { x: 34000, y: 1040 }, 0.016, 2.2);
  assert.equal(p.phase, "verdict-warn");
  assert.equal(ev.filter((e) => e.kind === "arrow-rain").length, 4);

  // Verdict sweeps 3 times across arena
  ev = stepElvenPrincess(p, { x: 34000, y: 1040 }, 0.016, 3.0);
  assert.equal(p.phase, "verdict");
  const s1 = stepElvenPrincess(p, { x: 34000, y: 1040 }, 0.016, 3.05);
  const s2 = stepElvenPrincess(p, { x: 34000, y: 1040 }, 0.016, 3.45);
  const s3 = stepElvenPrincess(p, { x: 34000, y: 1040 }, 0.016, 3.85);
  const allSlashes = [...s1, ...s2, ...s3].filter(
    (e) => e.kind === "verdict-slash",
  );
  assert.equal(allSlashes.length, 3);
});

test("ActionActor runs all 26 Princess differential poses with weapon trails and zero reset across warps", () => {
  const rig = createRig("elf-princess");
  assert.equal(rig.weaponStyle, "spellblade");
  const definition: RigDefinition = {
    ...rig,
    actions: ACTION_TRAITS,
    clip: (action) => getClip(rig, action, "elf-princess"),
    combat: { motion: princessCombatMotion, mask: princessCombatMask },
    bodyMotion: princessBody,
    footOffset: (move, side, weight, out) =>
      princessFootOffset(move, side, weight, out),
  };
  let actorState!: ActorState;
  const actor = new ActionActor(definition, (state) => {
    actorState = state;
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

  assert.equal(Object.keys(PRINCESS_COMBAT_MOTIONS).length, 26);
  for (const name of Object.keys(PRINCESS_COMBAT_MOTIONS)) {
    const clip = definition.clip(name);
    assert.ok(clip.tracks.length > 0, `missing tracks on clip "${name}"`);
  }

  const p = makePrincess(true);
  let t = 0;
  actor.draw(princessAction(p, t));
  assert.equal(actor.snapshot().action, "princess-dialog");
  assert.equal(actor.snapshot().trailSamples, 0);

  startPrincessDuel(p, (t += 0.1));
  actor.draw(princessAction(p, t));
  p.slots[0] = { element: "flame", mode: "enchant", expiresAt: 30 };

  // Combo flurry 1/2/3 differentials produce real WeaponTrail samples
  for (const [step, expectedAction] of [
    [0, "princess-flurry1"],
    [1, "princess-flurry2"],
    [2, "princess-flurry3"],
  ] as const) {
    p.phase = "flurry";
    p.comboStep = step;
    p.phaseAt = t;
    t += 0.02;
    actor.draw(princessAction(p, t));
    t += 0.08;
    actor.draw(princessAction(p, t));
    const snap = actor.snapshot();
    assert.equal(snap.action, expectedAction);
    assert.ok(
      snap.trailSamples > 0,
      `${expectedAction} should sweep blade trail`,
    );
  }

  // Long-distance blink (> 220px) sets teleport=true and preserves ActionActor epoch=0
  p.x += 260;
  p.blinkAt = t;
  p.phase = "stalk";
  t += 0.016;
  actor.draw(princessAction(p, t));
  assert.equal(actor.snapshot().epoch, 0);

  // Verdict cross-screen warp (> 300px) preserves epoch=0 and switches differential poses
  p.phase = "verdict";
  p.phase2 = true;
  p.verdictStep = 2;
  p.x -= 310;
  p.verdictStepAt = t;
  t += 0.03;
  actor.draw(princessAction(p, t));
  t += 0.1;
  actor.draw(princessAction(p, t));
  assert.equal(actor.snapshot().epoch, 0);
  assert.equal(actor.snapshot().action, "princess-verdict2");
  assert.ok(actor.snapshot().trailSamples > 0);

  // Stagger vs normal recover differentiation
  p.phase = "recover";
  p.parryStagger = true;
  t += 0.05;
  actor.draw(princessAction(p, t));
  assert.equal(actor.snapshot().action, "princess-stagger");

  // Twin-Chant Spellblade modes, release transitions, blade-trace palm IK & status mapping
  p.phase = "chant";
  p.phaseAt = t;
  p.parryStagger = false;
  p.chantInterrupted = false;
  p.until = t + 0.9;
  p.pendingChant = {
    mode: "dual-enchant",
    slots: [
      { mode: "enchant", element: "flame", expiresAt: t + 20 },
      { mode: "enchant", element: "storm", expiresAt: t + 20 },
    ],
  };
  let enchantIn = princessAction(p, t + 0.05);
  for (let i = 0; i < 3; i++) {
    t += 0.05;
    enchantIn = princessAction(p, t);
    actor.draw(enchantIn);
  }
  assert.equal(enchantIn.action, "princess-chant-enchant");
  assert.equal(enchantIn.offhandCast?.mode, "blade-trace");
  assert.equal(enchantIn.dualCast?.variant, "enchant");
  const palm = actorState.world[rig.slots.back.end];
  const w = actorState.world[rig.slots.front.end];
  const pTrace = enchantIn.offhandCast?.progress ?? 0.5;
  const traceAlong = rig.bladeLength * (0.14 + 0.24 * pTrace);
  const midBladeX = w.x - w.c * traceAlong;
  const midBladeY = w.y - w.d * traceAlong;
  assert.ok(
    Math.hypot(palm.x - midBladeX, palm.y - midBladeY) < 16,
    "blade-trace off-hand IK should converge palm onto the blade",
  );

  // Chant completion transitions into chant-release telemetry without breaking stalk
  p.until = t;
  stepElvenPrincess(p, { x: p.x - 120, y: 1040 }, 0.016, t + 0.05);
  assert.equal(p.phase, "stalk");
  const releaseIn = princessAction(p, t + 0.12);
  assert.equal(releaseIn.action, "princess-enchant-release");
  assert.equal(releaseIn.bladeEnchants?.length, 2);
  assert.ok((releaseIn.dualCast?.releaseAge ?? -1) >= 0);
  actor.draw(releaseIn);
  assert.equal(actor.snapshot().action, "princess-enchant-release");

  // Hybrid & Dual-Spell differentiate both chant and release + v2 status
  p.phase = "chant";
  p.phaseAt = t + 0.6;
  p.until = t + 1.5;
  p.pendingChant = {
    mode: "hybrid",
    slots: [
      { mode: "enchant", element: "frost", expiresAt: t + 20 },
      { mode: "spell", element: "flame", expiresAt: t + 20 },
    ],
  };
  assert.equal(princessAction(p, t + 1.0).action, "princess-chant-hybrid");
  assert.equal(princessAction(p, t + 1.0).dualCast?.variant, "hybrid");

  p.pendingChant = {
    mode: "dual-spell",
    slots: [
      { mode: "spell", element: "starlight", expiresAt: t + 20 },
      { mode: "spell", element: "storm", expiresAt: t + 20 },
    ],
  };
  assert.equal(princessAction(p, t + 1.0).action, "princess-chant-spell");
  assert.equal(princessAction(p, t + 1.0).dualCast?.variant, "spell");

  const bindEv = bindElvenPrincess(p, t + 1.1, 1.5);
  assert.ok(bindEv.some((e) => e.kind === "chant-interrupted"));
  assert.equal(princessAction(p, t + 1.2).status?.kind, "snared");
  p.phase = "recover";
  p.parryStagger = true;
  assert.equal(princessAction(p, t + 1.25).status?.kind, "stunned");
});
