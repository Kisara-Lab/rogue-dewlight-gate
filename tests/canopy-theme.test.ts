import assert from "node:assert/strict";
import test from "node:test";
import {
  canopyPlatformKind,
  roomVisualTheme,
  worldXVisualTheme,
} from "../src/canopy-theme.ts";
import { GROUND_Y, platforms, ROOM_WIDTH } from "../src/level.ts";

test("roomVisualTheme 为六座花园各自映射唯一主题且完整保留第 5、6 关设定", () => {
  assert.equal(roomVisualTheme(0), 0);
  assert.equal(roomVisualTheme(1), 4);
  assert.equal(roomVisualTheme(2), 1);
  assert.equal(roomVisualTheme(3), 5);
  assert.equal(roomVisualTheme(4), 3);
  assert.equal(roomVisualTheme(5), 2);

  assert.equal(worldXVisualTheme(500, ROOM_WIDTH), 0);
  assert.equal(worldXVisualTheme(7500, ROOM_WIDTH), 4);
  assert.equal(worldXVisualTheme(14500, ROOM_WIDTH), 1);
  assert.equal(worldXVisualTheme(20500, ROOM_WIDTH), 5);
  assert.equal(worldXVisualTheme(24000, ROOM_WIDTH), 3);
  assert.equal(worldXVisualTheme(29999, ROOM_WIDTH), 3);
  assert.equal(worldXVisualTheme(30000, ROOM_WIDTH), 2);
});

test("第 5 关风铃树冠所有真实平台满足底层巨枝归类与 7:3 古木/精灵银台融合比例", () => {
  const canopyPlatforms = platforms.filter((p) => p.room === 4);
  assert.ok(canopyPlatforms.length > 30);

  const ground = canopyPlatforms.filter((p) => p.y === GROUND_Y);
  assert.equal(ground.length, 4);
  for (const g of ground) {
    assert.equal(canopyPlatformKind(g), "bough-ground");
  }

  const floating = canopyPlatforms.filter((p) => p.y < GROUND_Y);
  const elven = floating.filter(
    (p) => canopyPlatformKind(p) === "elven-terrace",
  );
  const bough = floating.filter(
    (p) => canopyPlatformKind(p) === "bough-branch",
  );
  assert.equal(elven.length + bough.length, floating.length);

  const elvenRatio = elven.length / floating.length;
  assert.ok(
    elvenRatio >= 0.2 && elvenRatio <= 0.4,
    `Expected ~30% Elven terraces in Room 4, got ${(elvenRatio * 100).toFixed(1)}% (${elven.length}/${floating.length})`,
  );
});
