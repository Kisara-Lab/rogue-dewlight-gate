import assert from "node:assert/strict";
import test from "node:test";
import { roomVisualTheme } from "../src/canopy-theme.ts";
import { greenhousePlatformKind } from "../src/early-gardens-theme.ts";
import { GROUND_Y, platforms } from "../src/level.ts";

test("六座花园分别拥有互不重复的独立 VisualTheme (0..5)", () => {
  const themes = [0, 1, 2, 3, 4, 5].map((room) => roomVisualTheme(room));
  assert.equal(new Set(themes).size, 6);
  assert.deepEqual(themes, [0, 4, 1, 5, 3, 2]);
});

test("第 4 关停驻温室正确区分地面石廊、移动滑动叶台与铁艺玻璃栈道", () => {
  const room3 = platforms.filter((p) => p.room === 3);
  assert.ok(room3.length > 30);

  const ground = room3.filter((p) => p.y === GROUND_Y);
  assert.equal(ground.length, 4);
  for (const g of ground) {
    assert.equal(greenhousePlatformKind(g), "greenhouse-floor");
  }

  const moving = room3.filter((p) => Boolean(p.moving));
  assert.ok(moving.length >= 1);
  for (const m of moving) {
    assert.equal(greenhousePlatformKind(m), "leaf-cradle");
  }

  const staticFloating = room3.filter((p) => p.y < GROUND_Y && !p.moving);
  assert.ok(staticFloating.length > 20);
  for (const s of staticFloating) {
    assert.equal(greenhousePlatformKind(s), "glass-catwalk");
  }
});
