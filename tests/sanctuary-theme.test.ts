import assert from "node:assert/strict";
import test from "node:test";
import { roomVisualTheme, worldXVisualTheme } from "../src/canopy-theme.ts";
import { sanctuaryPlatformKind } from "../src/sanctuary-theme.ts";
import { GROUND_Y, platforms, ROOM_WIDTH } from "../src/level.ts";

test("第 6 关彼此生长的花庭独享 theme = 2 且不影响第 5 关 theme = 3", () => {
  assert.equal(roomVisualTheme(4), 3);
  assert.equal(roomVisualTheme(5), 2);
  assert.equal(worldXVisualTheme(29999, ROOM_WIDTH), 3);
  assert.equal(worldXVisualTheme(30000, ROOM_WIDTH), 2);
  assert.equal(worldXVisualTheme(35999, ROOM_WIDTH), 2);
});

test("第 6 关彼此生长的花庭真实平台满足底层花石走廊与 7:3 交织花枝/象牙台分型", () => {
  const sanctuaryPlatforms = platforms.filter((p) => p.room === 5);
  assert.ok(sanctuaryPlatforms.length > 30);

  const ground = sanctuaryPlatforms.filter((p) => p.y === GROUND_Y);
  assert.equal(ground.length, 4);
  for (const g of ground) {
    assert.equal(sanctuaryPlatformKind(g), "garden-walkway");
  }

  const floating = sanctuaryPlatforms.filter((p) => p.y < GROUND_Y);
  const ivory = floating.filter(
    (p) => sanctuaryPlatformKind(p) === "ivory-terrace",
  );
  const boughs = floating.filter(
    (p) => sanctuaryPlatformKind(p) === "intertwined-bough",
  );
  assert.equal(ivory.length + boughs.length, floating.length);

  const ivoryRatio = ivory.length / floating.length;
  assert.ok(
    ivoryRatio >= 0.2 && ivoryRatio <= 0.4,
    `Expected ~30% ivory terraces in Room 5, got ${(ivoryRatio * 100).toFixed(1)}% (${ivory.length}/${floating.length})`,
  );
});
