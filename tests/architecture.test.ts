import assert from "node:assert/strict";
import test from "node:test";
import * as aiCorpse from "../src/ai/corpse.ts";
import * as aiElfLegion from "../src/ai/elf-legion.ts";
import * as aiElites from "../src/ai/elites.ts";
import * as aiFrostWarden from "../src/ai/frost-warden.ts";
import * as aiChimeSylph from "../src/ai/chime-sylph.ts";
import * as aiPrismWeaver from "../src/ai/prism-weaver.ts";
import * as aiRiftWitch from "../src/ai/rift-witch.ts";
import * as aiSquad from "../src/ai/squad.ts";
import * as aiTypes from "../src/ai/types.ts";
import * as clips from "../src/content/clips.ts";
import * as frostMotion from "../src/content/frost-motion.ts";
import * as chimeMotion from "../src/content/chime-motion.ts";
import * as prismMotion from "../src/content/prism-motion.ts";
import * as witchMotion from "../src/content/witch-motion.ts";
import { SKIN_PARTS } from "../src/content/skin-registry.ts";
import { PART_PAINTERS } from "../src/content/skins/index.ts";
import * as elfVfx from "../src/game/elf-vfx.ts";
import * as frostPillars from "../src/game/frost-pillars.ts";
import * as chimeBells from "../src/game/chime-bells.ts";
import * as prismMirrors from "../src/game/prism-mirrors.ts";
import * as hazards from "../src/game/hazards.ts";

test("SKIN_PARTS 与 PART_PAINTERS 保持 1:1 完整覆盖且无遗漏或冗余", () => {
  const registryKeys = new Set<string>(SKIN_PARTS);
  const painterKeys = new Set(Object.keys(PART_PAINTERS));
  const missing = [...registryKeys].filter((k) => !painterKeys.has(k));
  const extra = [...painterKeys].filter((k) => !registryKeys.has(k));

  assert.equal(registryKeys.size, 183);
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
  assert.equal(typeof aiFrostWarden.tryStartFrostWardenWindup, "function");
  assert.equal(typeof aiChimeSylph.tryStartChimeSylphWindup, "function");
  assert.equal(typeof aiPrismWeaver.tryStartPrismWeaverWindup, "function");
  assert.equal(typeof aiRiftWitch.resolveRiftWitchAegisHit, "function");
  assert.equal(typeof clips.getClip, "function");
  assert.equal(typeof frostMotion.FROST_COMBAT_MOTIONS, "object");
  assert.equal(typeof chimeMotion.CHIME_COMBAT_MOTIONS, "object");
  assert.equal(typeof prismMotion.PRISM_COMBAT_MOTIONS, "object");
  assert.equal(typeof witchMotion.witchCombatMotion, "function");
  assert.equal(typeof elfVfx.drawElfUnitVfx, "function");
  assert.equal(typeof frostPillars.spawnFrostPillars, "function");
  assert.equal(typeof chimeBells.spawnChimeBells, "function");
  assert.equal(typeof prismMirrors.spawnPrismMirrors, "function");
  assert.equal(typeof hazards.drawCombatHazards, "function");
});
