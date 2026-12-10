import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  parseSave,
  collect,
  recordBestiary,
  recordGrade,
  formatTime,
} from "../src/state.ts";
test("存档校验与损坏恢复", () => {
  assert.equal(parseSave("{"), null);
  assert.equal(parseSave('{"version":1}'), null);
  assert.deepEqual(parseSave(JSON.stringify(fresh())), fresh());
  const s = fresh();
  s.checkpoint = 8;
  assert.equal(parseSave(JSON.stringify(s)), null);
});
test("旧存档把石碑进度迁移为已击败守关者", () => {
  const old: any = fresh();
  delete old.clearedBosses;
  delete old.checkpointAt;
  old.stones = [0, 1, 2];
  old.beads = ["boss-dew-crown"];
  const parsed = parseSave(JSON.stringify(old));
  assert.deepEqual(parsed?.clearedBosses, ["dew-crown", "twin", "mirror"]);
  assert.equal(parsed?.checkpointAt, null);
});

test("重复收集不增加资源，恢复存档保持去重", () => {
  const s = fresh();
  assert.equal(collect(s, "bead-1"), true);
  assert.equal(collect(s, "bead-1"), false);
  s.beads.push("bead-1");
  assert.equal(parseSave(JSON.stringify(s))?.beads.length, 1);
  assert.equal(formatTime(125000), "02:05");
});
test("旧存档补齐棱镜进度，非法棱镜数据拒绝加载", () => {
  const old: any = fresh();
  delete old.lenses;
  assert.deepEqual(parseSave(JSON.stringify(old))?.lenses, []);
  old.lenses = [42];
  assert.equal(parseSave(JSON.stringify(old)), null);
  old.lenses = ["lens-0-0", "lens-0-0"];
  assert.deepEqual(parseSave(JSON.stringify(old))?.lenses, ["lens-0-0"]);
});

test("旧存档补齐祝福构筑并去重，非法祝福 ID 拒绝加载", () => {
  const old: any = fresh();
  delete old.boons;
  assert.deepEqual(parseSave(JSON.stringify(old))?.boons, []);
  old.boons = ["wind-feather", "wind-feather", "light-dance"];
  assert.deepEqual(parseSave(JSON.stringify(old))?.boons, [
    "wind-feather",
    "light-dance",
  ]);
  old.boons = ["unknown-boon"];
  assert.equal(parseSave(JSON.stringify(old)), null);
});

test("图鉴击杀与遭遇战最佳评级持久化校验并兼容旧档", () => {
  const old: any = fresh();
  delete old.bestiary;
  delete old.bestGrades;
  const migrated = parseSave(JSON.stringify(old));
  assert.deepEqual(migrated?.bestiary, {});
  assert.deepEqual(migrated?.bestGrades, {});

  const s = fresh();
  assert.equal(recordBestiary(s, "spitter"), 1);
  assert.equal(recordBestiary(s, "spitter"), 2);
  assert.equal(recordGrade(s, "room-0-ambush-1", "A"), true);
  assert.equal(recordGrade(s, "room-0-ambush-1", "B"), false);
  assert.equal(recordGrade(s, "room-0-ambush-1", "S"), true);
  assert.equal(
    parseSave(JSON.stringify(s))?.bestGrades["room-0-ambush-1"],
    "S",
  );

  const bad: any = fresh();
  bad.bestGrades = { "room-0-ambush-1": "Z" };
  assert.equal(parseSave(JSON.stringify(bad)), null);
});

test("月之鹿相遇与月之镜字段持久化且兼容未含字段的旧存档", () => {
  const old: any = fresh();
  delete old.moonDeerMet;
  delete old.moonMirror;
  const migrated = parseSave(JSON.stringify(old));
  assert.equal(migrated?.moonDeerMet, false);
  assert.equal(migrated?.moonMirror, false);

  const s = fresh();
  s.moonDeerMet = true;
  s.moonMirror = true;
  const loaded = parseSave(JSON.stringify(s));
  assert.equal(loaded?.moonDeerMet, true);
  assert.equal(loaded?.moonMirror, true);
});

test("晨雾驿镇存档与珠币双账本兼容旧档迁移", () => {
  const old: any = fresh();
  old.beads = ["b-1", "b-2", "b-3"];
  delete old.beadCoins;
  delete old.town;
  const migrated = parseSave(JSON.stringify(old));
  assert.equal(migrated?.beadCoins, 3);
  assert.equal(migrated?.town?.gateOpened, false);
  assert.equal(migrated?.town?.reputation, 0);
});
