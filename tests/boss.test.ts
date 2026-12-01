import { test } from "node:test";
import assert from "node:assert/strict";
import {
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
