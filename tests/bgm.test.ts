import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BGM_TRACKS,
  CODEX_BGM_DUCK_GAIN,
  MOON_DEER_BGM_DUCK_GAIN,
  PAUSE_BGM_DUCK_GAIN,
  resolveBgmCue,
  type BgmTrackId,
} from "../src/bgm.ts";
import { defaultPreferences, parsePreferences } from "../src/preferences.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("BGM 清单包含全部 20 首曲目且路径、实体音频与增益合法", () => {
  const expected: BgmTrackId[] = [
    "theme",
    "s1",
    "s2",
    "s3",
    "s4",
    "b1",
    "b2",
    "b3",
    "b4",
    "p1",
    "p2",
    "e00",
    "d1",
    "d2",
    "db1",
    "t1",
    "t2",
    "t3",
    "t4",
    "m1",
  ];
  assert.deepEqual(Object.keys(BGM_TRACKS).sort(), [...expected].sort());
  for (const id of expected) {
    const meta = BGM_TRACKS[id];
    assert.equal(meta.id, id);
    assert.ok(meta.title.length > 0);
    assert.ok(
      !meta.title.includes("占位"),
      `${id} title should not contain placeholder marker`,
    );
    assert.match(meta.src, /^\.\/audio\/bgm\/[a-z0-9-]+\.mp3$/);
    const filePath = resolve(ROOT, "public", meta.src.replace(/^\.\//, ""));
    assert.ok(
      statSync(filePath).size > 100_000,
      `${id} mp3 file should be non-placeholder audio`,
    );
    assert.ok(meta.baseGain > 0 && meta.baseGain <= 1);
    if (meta.enragedGain !== undefined) {
      assert.ok(meta.enragedGain >= meta.baseGain && meta.enragedGain <= 1);
    }
    assert.ok(meta.fadeIn > 0 && meta.fadeOut > 0);
    assert.equal(meta.loop, true);
  }
  assert.ok(BGM_TRACKS.m1.baseGain <= 0.45, "月之鹿专属过场曲 m1 基础增益应保持轻柔免喧宾夺主");
});

test("标题页、探索分幕与遭遇战曲目裁决正确", () => {
  assert.deepEqual(
    resolveBgmCue({
      mode: "title",
      started: false,
      region: 2,
      inEncounter: true,
      bossId: "final",
      bossPhase: "stalk",
      bossEnraged: true,
    }),
    { track: "theme", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "pause",
      started: false,
      region: 0,
      inEncounter: false,
    }),
    { track: "theme", intensity: "normal", ducked: true },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: false,
    }),
    { track: "s1", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 1,
      inEncounter: false,
    }),
    { track: "s2", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: false,
    }),
    { track: "s3", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 1,
      inEncounter: true,
    }),
    { track: "s4", intensity: "normal", ducked: false },
  );
});

test("Boss 战唤醒、狂怒、未唤醒回落与结局曲目裁决正确", () => {
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: false,
      bossId: "dew-crown",
      bossPhase: "sleep",
      bossEnraged: false,
    }),
    { track: "s1", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: true,
      bossId: "dew-crown",
      bossPhase: "intro",
      bossEnraged: false,
    }),
    { track: "b1", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 1,
      inEncounter: false,
      bossId: "twin",
      bossPhase: "stalk",
      bossEnraged: true,
    }),
    { track: "b2", intensity: "enraged", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: false,
      bossId: "mirror",
      bossPhase: "charge",
      bossEnraged: false,
    }),
    { track: "b3", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: false,
      bossId: "final",
      bossPhase: "intro",
      bossEnraged: false,
    }),
    { track: "b4", intensity: "enraged", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "pause",
      started: true,
      region: 2,
      inEncounter: false,
      bossId: "mirror",
      bossPhase: "stalk",
      bossEnraged: true,
    }),
    { track: "b3", intensity: "enraged", ducked: true },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: false,
      bossId: "final",
      bossPhase: "defeated",
      bossEnraged: true,
    }),
    { track: "s3", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "end",
      started: true,
      region: 2,
      inEncounter: true,
      bossId: "final",
      bossPhase: "defeated",
      bossEnraged: true,
    }),
    { track: "e00", intensity: "normal", ducked: false },
  );
});

test("偏好设置兼容并正确校验 bgmVolume", () => {
  assert.equal(defaultPreferences().bgmVolume, 0.55);
  assert.equal(
    parsePreferences(JSON.stringify({ volume: 0.4 })).bgmVolume,
    0.55,
  );
  assert.equal(
    parsePreferences(JSON.stringify({ bgmVolume: -0.2 })).bgmVolume,
    0,
  );
  assert.equal(
    parsePreferences(JSON.stringify({ bgmVolume: 1.8 })).bgmVolume,
    1,
  );
  assert.equal(
    parsePreferences(JSON.stringify({ bgmVolume: "bad" })).bgmVolume,
    0.55,
  );
  assert.equal(
    parsePreferences(JSON.stringify({ bgmVolume: 0.75 })).bgmVolume,
    0.75,
  );
});

test("晨星王女对峙圆舞曲 p1 与战斗双曲 p2 裁决正确", () => {
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: false,
      princessMode: "dialog",
    }),
    { track: "p1", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: true,
      princessMode: "combat",
    }),
    { track: "p2", intensity: "normal", ducked: false },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: true,
      princessMode: "phase2",
    }),
    { track: "p2", intensity: "enraged", ducked: false },
  );
});

test("打开晨露博物志时以低音量播放主题曲，且卷六试听仍全音量覆写", () => {
  assert.equal(CODEX_BGM_DUCK_GAIN, PAUSE_BGM_DUCK_GAIN);

  assert.deepEqual(
    resolveBgmCue({
      mode: "codex",
      started: true,
      region: 2,
      inEncounter: true,
      bossId: "final",
      bossPhase: "stalk",
      bossEnraged: true,
    }),
    {
      track: "theme",
      intensity: "normal",
      ducked: true,
      duckGain: CODEX_BGM_DUCK_GAIN,
    },
  );

  assert.deepEqual(
    resolveBgmCue({
      mode: "codex",
      started: true,
      region: 2,
      inEncounter: false,
      previewTrack: "p2",
    }),
    { track: "p2", intensity: "enraged", ducked: false },
  );
});

test("极渊外域三首专属音轨（d1 / d2 / db1）按区域与 Boss 正确裁决", () => {
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 1,
      inEncounter: false,
      outlandZone: "b1",
    }),
    { track: "d1", intensity: "normal", ducked: false },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 1,
      inEncounter: false,
      outlandZone: "b2",
    }),
    { track: "d2", intensity: "normal", ducked: false },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 1,
      inEncounter: true,
      outlandZone: "boss",
      bossEnraged: true,
    }),
    { track: "db1", intensity: "enraged", ducked: false },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 2,
      inEncounter: false,
      moonDeerCutscene: true,
    }),
    { track: "m1", intensity: "normal", ducked: true, duckGain: MOON_DEER_BGM_DUCK_GAIN },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "pause",
      started: true,
      region: 2,
      inEncounter: false,
      moonDeerCutscene: true,
    }),
    { track: "m1", intensity: "normal", ducked: true, duckGain: PAUSE_BGM_DUCK_GAIN },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: false,
      townZone: "peaceful",
    }),
    { track: "t1", intensity: "normal", ducked: false },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: false,
      townZone: "tavern",
    }),
    { track: "t2", intensity: "normal", ducked: false },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: false,
      townZone: "stealth",
    }),
    { track: "t3", intensity: "normal", ducked: false },
  );
  assert.deepEqual(
    resolveBgmCue({
      mode: "play",
      started: true,
      region: 0,
      inEncounter: false,
      townZone: "wanted",
    }),
    { track: "t4", intensity: "normal", ducked: false },
  );
});
