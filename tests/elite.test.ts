import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creatureTuning,
  hurtCreature,
  type Enemy,
} from "../src/creature.ts";
import { CREATURES } from "../src/content/creatures.ts";

const spawn = (id: string): Enemy => ({
  x: 1000,
  y: 1100,
  home: 1000,
  floor: 1100,
  type: 0,
  hp: 4,
  maxHp: 4,
  dir: -1,
  bound: 0,
  warn: 0,
  cool: 0,
  id,
  phase: "engage",
  phaseAt: 0,
  hurtAt: -999,
  diedAt: -999,
  attackDir: 1,
  attackHit: false,
  gait: 0,
  minX: 900,
  maxX: 1100,
  edgeMin: 700,
  edgeMax: 1300,
});

test("thorn shell turns a frontal normal hit but opens from behind or heavy blows", () => {
  const thorn = spawn("thorn");
  thorn.elite = "thorn";
  assert.equal(hurtCreature(thorn, 1, 1), "blocked");
  assert.equal(thorn.hp, 4);
  assert.equal(hurtCreature(thorn, 2, -1), "hit");
  assert.equal(thorn.hp, 3);
  assert.equal(hurtCreature(thorn, 3, 1, 12, true), "hit");
  assert.equal(thorn.hp, 2);
});

test("a warden shield absorbs one hit before health is lost", () => {
  const e = spawn("shielded");
  e.wardShield = 1;
  e.wardedBy = "warden";
  assert.equal(hurtCreature(e, 1, 1), "blocked");
  assert.equal(e.hp, 4);
  assert.equal(e.wardShield, 0);
  assert.equal(hurtCreature(e, 2, 1), "hit");
  assert.equal(e.hp, 3);
});

test("gale elites trade health for speed and attack frequency", () => {
  const gale = spawn("gale");
  gale.elite = "gale";
  const tuning = creatureTuning(gale);
  assert.ok(tuning.walk > CREATURES.moss.walk);
  assert.ok(tuning.chase > CREATURES.moss.chase);
  assert.ok(tuning.cooldown < CREATURES.moss.cooldown);
});
