import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chooseMove,
  coordinateTwins,
  createGuardian,
  stepGuardian,
  hitGuardian,
  bindGuardian,
  parryGuardian,
  WARN_FLOOR,
  GUARDIAN,
} from "../src/boss.ts";
test("guardian preserves safe opening, warns before a locked-direction charge, then recovers", () => {
  const b = createGuardian();
  stepGuardian(b, 10, 0.01, { x: 200, y: 1100 });
  assert.equal(b.phase, "sleep");
  assert.equal(stepGuardian(b, 11, 0.01, { x: 2500, y: 1100 }).started, true);
  stepGuardian(b, 13, 0.01, { x: 2500, y: 1100 });
  stepGuardian(b, 14, 0.01, { x: 2500, y: 1100 });
  assert.equal(b.phase, "warn");
  stepGuardian(b, 14.5, 0.01, { x: 3100, y: 1100 });
  assert.equal(b.facing, -1);
  stepGuardian(b, 15.1, 0.01, { x: 3100, y: 1100 });
  assert.equal(b.phase, "charge");
  stepGuardian(b, 16.3, 0.01, { x: 3100, y: 1100 });
  assert.equal(b.phase, "recover");
});
test("ordinary hits work, openings reward damage, and roots can be jumped or interrupted", () => {
  const b = createGuardian();
  b.phase = "stalk";
  assert.equal(hitGuardian(b, 1), true);
  assert.equal(b.hp, GUARDIAN.hp - 1);
  b.phase = "recover";
  hitGuardian(b, 2);
  assert.equal(b.hp, GUARDIAN.hp - 3);
  b.phase = "stalk";
  b.attacks = 1;
  b.plan = "slam";
  b.until = 3;
  stepGuardian(b, 3, 1 / 120, { x: 2600, y: 1100 });
  assert.equal(b.phase, "slam-warn");
  stepGuardian(b, 4.1, 1 / 120, { x: 2600, y: 1100 });
  assert.equal(b.wave.length, 2);
  const before = b.hp;
  assert.equal(bindGuardian(b, 4.2), true);
  assert.equal(b.wave.length, 0);
  assert.equal(bindGuardian(b, 6.5), false);
  assert.equal(b.hp, before);
  b.phase = "recover";
  b.until = 99;
  b.wave = [{ x: 2600, dir: 1, hit: false }];
  assert.equal(stepGuardian(b, 5, 0.05, { x: 2610, y: 1040 }).damage, false);
  assert.equal(stepGuardian(b, 5.1, 0.05, { x: 2620, y: 1100 }).damage, true);
  assert.equal(stepGuardian(b, 5.2, 0.05, { x: 2630, y: 1100 }).damage, false);
});
test("guardian binding interrupts charge and repeat hits cannot duplicate defeat", () => {
  const b = createGuardian();
  b.phase = "charge";
  assert.equal(hitGuardian(b, 0), true);
  assert.equal(bindGuardian(b, 1), true);
  assert.equal(b.phase, "bound");
  assert.equal(bindGuardian(b, 1.1), false);
  const x = b.x;
  stepGuardian(b, 1.2, 0.2, { x: 2500, y: 1100 });
  assert.equal(b.x, x);
  for (let n = 0; n < Math.ceil((GUARDIAN.hp - 1) / 2); n++)
    assert.equal(hitGuardian(b, 2 + n), true);
  assert.equal(b.phase, "defeated");
  assert.equal(hitGuardian(b, 20), false);
  assert.equal(createGuardian(true).phase, "defeated");
});
test("act bosses use their own arenas, health, shields and final rage", () => {
  const twin = createGuardian(false, "normal", "twin", -150);
  assert.equal(twin.name, "双影守卫");
  assert.equal(twin.arena.right, 15100);
  assert.equal(twin.hp, 30);
  const mirror = createGuardian(false, "normal", "mirror");
  mirror.phase = "stalk";
  assert.equal(mirror.shield, 2);
  assert.equal(hitGuardian(mirror, 1), true);
  assert.equal(mirror.hp, mirror.maxHp);
  assert.equal(hitGuardian(mirror, 2, true, true), true);
  assert.equal(mirror.shield, 1);
  assert.equal(mirror.hp, mirror.maxHp - 1);
  mirror.phase = "stalk";
  assert.equal(bindGuardian(mirror, 3), true);
  assert.equal(mirror.shield, 0);
  const final = createGuardian(false, "normal", "final");
  assert.equal(final.enraged, true);
  assert.equal(final.hp, 120);
  assert.equal(final.arena.left, 32300);
});

test("a parried charge leaves the guardian open and a parried crystal flies back", () => {
  const b = createGuardian();
  b.phase = "charge";
  parryGuardian(b, 5, {
    kind: "charge",
    sourceX: b.x,
    sourceY: b.y,
    direction: -1,
    instance: "guardian:charge:1",
  });
  assert.equal(b.phase, "recover");
  hitGuardian(b, 5.1);
  assert.equal(b.hp, GUARDIAN.hp - 2);
  b.phase = "stalk";
  b.until = 6;
  b.attacks = 2;
  b.plan = "crystal";
  const hero = { x: b.x - 200, y: 1100 };
  stepGuardian(b, 6, 1 / 120, hero);
  const shard = b.hazards[1];
  let now = shard.at,
    struck;
  while (!struck && now < shard.at + 2)
    struck = stepGuardian(b, (now += 1 / 120), 1 / 120, hero).impact;
  assert.ok(struck);
  parryGuardian(b, now, struck);
  const hp = b.hp;
  let returned = 0;
  for (let i = 0; i < 120 && !returned; i++)
    returned = stepGuardian(b, (now += 1 / 120), 1 / 120, hero).returned ?? 0;
  assert.equal(returned, 1);
  assert.equal(b.hp, hp - 1);
});
test("half health enrages once; new moves warn fairly and the garden keeps standing room", () => {
  const b = createGuardian();
  b.phase = "stalk";
  b.until = 99;
  b.hp = b.maxHp / 2;
  const hero = { x: b.x - 300, y: 1100 };
  assert.equal(stepGuardian(b, 1, 1 / 120, hero).enraged, true);
  assert.equal(b.phase, "rage");
  assert.equal(stepGuardian(b, 1.1, 1 / 120, hero).enraged, false);
  for (const plan of ["leap", "sweep", "garden"] as const) {
    b.phase = "stalk";
    b.until = 3;
    b.attacks = 2;
    b.plan = plan;
    b.hazards.length = 0;
    stepGuardian(b, 3, 1 / 120, hero);
    assert.ok(b.phase.endsWith("-warn"), plan);
    assert.ok(b.until - 3 >= WARN_FLOOR - 1e-9, plan);
  }
  const xs = b.hazards.map((h) => h.x);
  assert.equal(xs.length, 4);
  for (let i = 1; i < 4; i++)
    assert.ok(xs[i] - xs[i - 1] - 2 * b.hazards[0].radius >= 120);
});

test("twin guardians stagger telegraphs, take opposite flanks, and survivor enrages on ally fall", () => {
  const left = createGuardian(false, "normal", "twin", -150);
  const right = createGuardian(false, "normal", "twin", 150);
  left.phase = right.phase = "stalk";
  left.phaseAt = right.phaseAt = 1;
  left.until = right.until = 1.4;
  const hero = { x: 14700, y: 1100, onGround: true };
  const warns: { who: string; at: number }[] = [];
  let prevL = "",
    prevR = "";
  for (let now = 1.05; now < 6.5; now += 1 / 60) {
    coordinateTwins([left, right], now, hero);
    stepGuardian(left, now, 1 / 60, hero);
    stepGuardian(right, now, 1 / 60, hero);
    if (left.phase.endsWith("warn") && !prevL.endsWith("warn"))
      warns.push({ who: "left", at: now });
    if (right.phase.endsWith("warn") && !prevR.endsWith("warn"))
      warns.push({ who: "right", at: now });
    prevL = left.phase;
    prevR = right.phase;
  }
  assert.ok(warns.length >= 2, "twins should launch attacks");
  for (let i = 1; i < warns.length; i++) {
    if (warns[i].who !== warns[i - 1].who) {
      assert.ok(
        warns[i].at - warns[i - 1].at >= 0.7 - 0.05,
        `twin warns too close: ${warns[i].at - warns[i - 1].at}`,
      );
    }
  }
  // Defeating left twin enrages the surviving right twin.
  left.phase = "defeated";
  left.hp = 0;
  right.phase = "stalk";
  right.enraged = false;
  const sync = coordinateTwins([left, right], 8, hero);
  assert.equal(sync.survivorEnraged, right);
  assert.equal(right.enraged, true);
  assert.equal(right.phase, "rage");
});

test("mirror boss favors crystal while shielded and rebuilds one shield layer on half-hp rage", () => {
  const mirror = createGuardian(false, "normal", "mirror");
  const crown = createGuardian(false, "normal", "dew-crown");
  let mirrorCrystals = 0,
    crownCrystals = 0;
  for (let atk = 1; atk <= 30; atk++) {
    mirror.attacks = crown.attacks = atk;
    mirror.recent = ["slam"];
    crown.recent = ["slam"];
    if (chooseMove(mirror, { x: mirror.x - 240, y: 1100 }) === "crystal")
      mirrorCrystals++;
    if (chooseMove(crown, { x: crown.x - 240, y: 1100 }) === "crystal")
      crownCrystals++;
  }
  assert.ok(
    mirrorCrystals > crownCrystals,
    `shielded mirror should pick crystal more (${mirrorCrystals} vs ${crownCrystals})`,
  );

  mirror.shield = 0;
  mirror.hp = mirror.maxHp / 2;
  mirror.phase = "stalk";
  mirror.until = 99;
  const res = stepGuardian(mirror, 2, 1 / 120, { x: mirror.x - 200, y: 1100 });
  assert.equal(res.enraged, true);
  assert.equal(mirror.shield, 1);
});

test("repeated parries raise boss parry habit while preserving WARN_FLOOR", () => {
  const b = createGuardian();
  b.phase = "charge";
  for (let i = 0; i < 3; i++) {
    b.phase = "charge";
    parryGuardian(b, 2 + i, {
      kind: "charge",
      sourceX: b.x,
      sourceY: b.y,
      direction: -1,
      instance: `c:${i}`,
    });
  }
  assert.ok((b.habit.parry ?? 0) >= 3);
  b.attacks = 3;
  const move = chooseMove(b, { x: b.x - 140, y: 1100, onGround: true });
  assert.ok(["slam", "garden", "sweep", "leap", "crystal"].includes(move));
  b.phase = "stalk";
  b.until = 6;
  b.plan = move;
  stepGuardian(b, 6, 1 / 120, { x: b.x - 140, y: 1100 });
  assert.ok(b.until - 6 >= WARN_FLOOR - 1e-9);
});

test("#124 Root Quake bypasses armor and a bind breaks only one mirror layer", () => {
  for (const layers of [2, 1, 0]) {
    const boss = createGuardian();
    boss.phase = "stalk";
    boss.shield = layers;
    const hp = boss.hp;
    assert.equal(bindGuardian(boss, 1, true), true);
    assert.equal(boss.shield, Math.max(0, layers - 1));
    assert.equal(boss.hp, hp - 1);
    assert.equal(boss.lastDamage, 1);
    assert.equal(bindGuardian(boss, 1.1, true), false);
    assert.equal(boss.hp, hp - 1);
    if (layers === 2) {
      assert.equal(hitGuardian(boss, 2, true), true);
      assert.equal(boss.lastDamage, 0);
      assert.equal(boss.hp, hp - 1);
    }
  }
  const boss = createGuardian();
  boss.phase = "stalk";
  boss.shield = 2;
  boss.hp = 1;
  assert.equal(bindGuardian(boss, 1, true), true);
  assert.equal(boss.hp, 0);
  assert.equal(boss.phase, "defeated");
  assert.equal(boss.shield, 1);
});
