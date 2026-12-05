import assert from "node:assert/strict";
import test from "node:test";
import * as aiCorpse from "../src/ai/corpse.ts";
import * as aiElfLegion from "../src/ai/elf-legion.ts";
import * as aiElites from "../src/ai/elites.ts";
import * as aiSquad from "../src/ai/squad.ts";
import * as aiTypes from "../src/ai/types.ts";
import * as clips from "../src/content/clips.ts";
import { SKIN_PARTS } from "../src/content/skin-registry.ts";
import { PART_PAINTERS } from "../src/content/skins/index.ts";
import * as elfVfx from "../src/game/elf-vfx.ts";
import * as hazards from "../src/game/hazards.ts";

test("SKIN_PARTS 与 PART_PAINTERS 保持 1:1 完整覆盖且无遗漏或冗余", () => {
  const registryKeys = new Set<string>(SKIN_PARTS);
  const painterKeys = new Set(Object.keys(PART_PAINTERS));
  const missing = [...registryKeys].filter((k) => !painterKeys.has(k));
  const extra = [...painterKeys].filter((k) => !registryKeys.has(k));

  assert.equal(registryKeys.size, 130);
  assert.deepEqual(missing, []);
  assert.deepEqual(extra, []);
});

test("拆分后的 AI、动作片段与纯数据模块可在纯 Node 环境零 Phaser 副作用导入", () => {
  assert.equal(typeof aiTypes.creatureTuning, "function");
  assert.equal(typeof aiCorpse.juggleCorpse, "function");
  assert.equal(typeof aiCorpse.stepCorpseCollisionsWith, "function");
  assert.equal(typeof aiElfLegion.tryStartElfWindup, "function");
  assert.equal(typeof aiSquad.coordinateCreatures, "function");
  assert.equal(typeof aiElites.tryStartEliteWindup, "function");
  assert.equal(typeof aiElites.stepThunderStrike, "function");
  assert.equal(typeof clips.getClip, "function");
  assert.equal(typeof elfVfx.drawElfUnitVfx, "function");
  assert.equal(typeof hazards.drawCombatHazards, "function");
});
