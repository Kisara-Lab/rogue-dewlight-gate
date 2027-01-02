import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  parseSave,
  KEY,
  writeSaveSnapshot,
  collect,
  recordBestiary,
  recordGrade,
  formatTime,
} from "../src/state.ts";
import { app, persist } from "../src/game/app-state.ts";
import { bindAppEvents } from "../src/game/ui-events.ts";

test("存档校验与损坏恢复", () => {
  assert.equal(parseSave("{"), null);
  assert.equal(parseSave('{"version":1}'), null);
  assert.deepEqual(parseSave(JSON.stringify(fresh())), fresh());
  const s = fresh();
  s.checkpoint = 8;
  assert.equal(parseSave(JSON.stringify(s)), null);
});

function failWrite() {
  throw new Error("quota exceeded");
}

test("#106 旧标签页写入失败后退出，不能覆盖另一页成功保存的进度", (t) => {
  const previous = { ...app };
  t.after(() => Object.assign(app, previous));
  const tab = new EventTarget();
  const a = { ...fresh(), revision: 4 };
  const b = structuredClone(a);
  let disk = JSON.stringify(a);
  let writes = 0;
  const storage = {
    getItem: (key: string) => (key === KEY ? disk : null),
    setItem(key: string, value: string) {
      assert.equal(key, KEY);
      if (++writes === 1) failWrite();
      disk = value;
    },
  };
  for (const [name, value] of Object.entries({
    window: tab,
    document: new EventTarget(),
    localStorage: storage,
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  app.ui = new EventTarget() as HTMLDivElement;
  app.scene = { started: true, safe: { x: 100, y: 200 } } as typeof app.scene;
  bindAppEvents();

  app.save = a;
  persist();
  assert.equal(app.storageOK, false);
  assert.equal(a.revision, 4);
  assert.equal(parseSave(disk)?.revision, 4);

  // #29.1 成功写入恢复存储状态，并保存独立的快照。
  app.save = b;
  app.saveCorrupted = true;
  b.elapsed = 12345;
  persist();
  assert.equal(app.storageOK, true);
  assert.equal(app.saveCorrupted, false);
  assert.notEqual(app.stored, b);
  assert.deepEqual(app.stored, b);
  assert.equal(b.revision, 5);
  assert.equal(parseSave(disk)?.revision, 5);
  assert.equal(parseSave(disk)?.elapsed, b.elapsed);

  // 即使 storage 事件尚未送达，退出入口也必须重新检查磁盘版本。
  const newer = disk;
  app.save = a;
  app.saveStale = false;
  tab.dispatchEvent(new Event("beforeunload"));
  assert.equal(app.saveStale, true);
  assert.equal(a.revision, 4);
  assert.equal(writes, 2);
  assert.equal(disk, newer);
});

test("旧存档失败后重试只递增一次，强制覆盖仍以较高版本为准", () => {
  const save = fresh();
  delete save.revision;
  assert.throws(
    () => writeSaveSnapshot(save, null, failWrite),
    /quota exceeded/,
  );
  assert.equal(save.revision, undefined);
  writeSaveSnapshot(save, null, (raw) => {
    assert.equal(parseSave(raw)?.revision, 1);
  });
  assert.equal(save.revision, 1);
  const newer = JSON.stringify({ ...fresh(), revision: 9 });
  writeSaveSnapshot(save, newer, (raw) => {
    assert.equal(parseSave(raw)?.revision, 10);
  });
  assert.equal(save.revision, 10);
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

test("#89/#119 title saves and interleaved writers leave the winning snapshot intact", (t) => {
  const previous = { ...app };
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    Object.assign(app, previous);
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  const a = { ...fresh(), revision: 40, beads: ["only-A"] };
  const b = { ...fresh(), revision: 40, beads: ["only-B"] };
  let disk = JSON.stringify(fresh());
  let writes = 0;
  let interleave = false;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem() {
        const before = disk;
        if (interleave) {
          interleave = false;
          app.save = b;
          persist();
          app.save = a;
        }
        return before;
      },
      setItem(key: string, raw: string) {
        assert.equal(key, KEY);
        writes++;
        disk = raw;
      },
    },
  });
  app.scene = { started: false, safe: { x: 100, y: 1100 } } as typeof app.scene;
  app.save = a;
  persist();
  assert.equal(writes, 0);
  app.scene.started = true;
  disk = JSON.stringify({ ...fresh(), revision: 40 });
  interleave = true;
  persist();
  assert.equal(app.saveStale, true);
  assert.equal(writes, 1);
  assert.equal(a.revision, 40);
  assert.equal(b.revision, 41);
  assert.deepEqual(parseSave(disk)?.beads, ["only-B"]);
  app.save = b;
  app.saveStale = false;
  persist();
  assert.equal(b.revision, 42);
});

test("#119 an exit snapshot cannot replace different progress at the same revision", async (t) => {
  const { readSaveRaw, stageExitSave } = await import("../src/game/save-lock.ts");
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  const base = JSON.stringify({ ...fresh(), revision: 9 });
  const store = new Map([[KEY, base]]);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, raw: string) => store.set(key, raw),
    },
  });
  const final = { ...fresh(), revision: 9, beads: ["latest"] };
  stageExitSave(base, final);
  assert.equal(store.get(KEY), base);
  assert.deepEqual(parseSave(readSaveRaw())?.beads, ["latest"]);
  const other = JSON.stringify({ ...fresh(), revision: 9, beads: ["other"] });
  store.set(KEY, other);
  assert.equal(stageExitSave(base, final), null);
  assert.equal(readSaveRaw(), other);
  store.delete(KEY);
  assert.equal(readSaveRaw(), null);
});
