import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BGM_TRACKS } from "../src/bgm.ts";
import { BOONS, pickBoonChoices } from "../src/boons.ts";
import { encounters } from "../src/level.ts";
import {
  buildHudMarkup,
  continueLocationName,
  type HudRenderInput,
} from "../src/game/hud.ts";
import { SfxEngine } from "../src/sfx.ts";
import { fresh, type Save } from "../src/state.ts";
import { readRuntimeSources } from "./_runtime-sources.ts";

function makeHudInput(overrides: Partial<HudRenderInput> = {}): HudRenderInput {
  const save = fresh();
  return {
    mode: "title",
    tab: "旅程",
    save,
    stored: null,
    storageOK: true,
    saveCorrupted: false,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.35,
    bgmVolume: 0.45,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "s1", trackLabel: BGM_TRACKS.s1.title, intense: false, intensity: 0 },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 1000,
    ...overrides,
  };
}

function makeSceneSnapshot(
  overrides: Partial<NonNullable<HudRenderInput["scene"]>> = {},
): NonNullable<HudRenderInput["scene"]> {
  return {
    started: true,
    x: 240,
    y: 1100,
    region: 0,
    hp: 3,
    maxHp: 5,
    energy: 30,
    clock: 12,
    dashAt: -999,
    healAt: -999,
    healBlocked: false,
    riposteUntil: -999,
    dewShield: 0,
    snared: false,
    snareRemaining: 0,
    chilled: false,
    chillRemaining: 0,
    dollActive: false,
    dollRecoverReady: false,
    killStreak: 0,
    lastKillAt: -999,
    pickupAt: -999,
    pickupCount: 0,
    roomBannerAt: -999,
    roomBannerIndex: 0,
    arena: false,
    inEncounter: false,
    bosses: [],
    bossTrailPct: () => 100,
    princess: null,
    encounterStatus: null,
    encounterCleared: new Set<string>(),
    guideEnabled: true,
    guideChangedAt: 0,
    guideObjective: {
      id: "dew-crown",
      room: 0,
      title: "露冠守卫 · 守关",
      detail: "测试目标",
    },
    nextGuideStep: { action: "向右前行" },
    lensObjective: "露冠守卫 · 守关",
    training: false,
    totalBeads: 120,
    stats: {
      dashCooldown: 0.7,
      maxAirJumps: 1,
      bindCost: 25,
      streakDuration: 10,
    },
    skillSlots: [],
    ...overrides,
  };
}

test("continueLocationName 准确识别地表花园、极渊 B1/B2 与晨雾驿镇街区 (#22)", () => {
  const outlandB1: Save = { ...fresh(), position: { x: 40240, y: 1100 } };
  assert.equal(continueLocationName(outlandB1), "极渊外域 · 渊铁前哨");

  const outlandB2: Save = { ...fresh(), position: { x: 43200, y: 2300 } };
  assert.equal(continueLocationName(outlandB2), "极渊外域 · 极渊铸心殿");

  const townSave: Save = { ...fresh(), position: { x: -2900, y: 1460 } };
  assert.match(continueLocationName(townSave), /^晨雾驿镇 · /);

  const surfaceSave: Save = { ...fresh(), position: { x: 13200, y: 1100 } };
  assert.equal(continueLocationName(surfaceSave), "碎镜长桥");

  const titleMarkup = buildHudMarkup(
    makeHudInput({ mode: "title", stored: outlandB1 }),
  ).markup;
  assert.match(titleMarkup, /继续位置：极渊外域 · 渊铁前哨/);
});

test("buildHudMarkup 覆盖损坏存档提示、生命上限准确文案、回春状态、遭遇战难度锁、读屏 live 与路线进度 (#23/#24/#25)", () => {
  // #24.10 损坏存档在标题页给出可见提示
  const corruptedTitle = buildHudMarkup(
    makeHudInput({ mode: "title", stored: null, saveCorrupted: true }),
  ).markup;
  assert.match(corruptedTitle, /检测到损坏的本地存档/);

  // #25.2 旅程手记准确说明棱镜、石碑与生命上限来源
  const save = fresh();
  save.bestGrades[encounters[0].id] = "S";
  const pauseJourney = buildHudMarkup(
    makeHudInput({
      mode: "pause",
      tab: "旅程",
      save,
      scene: makeSceneSnapshot({ inEncounter: true }),
    }),
  ).markup;
  assert.match(pauseJourney, /石碑负责存档与满状态休整/);
  assert.doesNotMatch(pauseJourney, /棱镜、石碑和风语玻璃签会直接强化你的光能与生命上限/);
  // #23.3 遭遇战期间锁定难度切换
  assert.match(pauseJourney, /<select id="difficulty"[^>]*disabled/);

  // #23.4 路线条按 bestGrades 保留已完成遭遇战点亮状态
  const playRail = buildHudMarkup(
    makeHudInput({
      mode: "play",
      save,
      scene: makeSceneSnapshot(),
    }),
  ).markup;
  assert.match(playRail, /class="rail-enc done"/);

  // #24.3 回春槽：受控状态禁用、门内麦酒壶可用态准确显示
  const blockedHeal = buildHudMarkup(
    makeHudInput({
      mode: "play",
      scene: makeSceneSnapshot({ energy: 80, healBlocked: true }),
    }),
  ).markup;
  assert.match(blockedHeal, /heal-slot unavailable[\s\S]*受控中/);

  const flaskHeal = buildHudMarkup(
    makeHudInput({
      mode: "play",
      scene: makeSceneSnapshot({
        x: 500,
        energy: 10,
        healBlocked: false,
        townEtiquette: {
          swordDrawn: false,
          portableAleFlask: 1,
          pendingTemper: false,
          boonFuse: false,
          bellRepairPass: false,
        },
      }),
    }),
  ).markup;
  assert.match(flaskHeal, /heal-slot ready[\s\S]*麦酒壶 · 回 1 心/);

  // #24.6 电影对白框具备 aria-live="polite"
  const dialogHud = buildHudMarkup(
    makeHudInput({
      mode: "play",
      scene: makeSceneSnapshot(),
      cinematicDialog: {
        speaker: "塞蕾娜",
        title: "月之王女",
        mood: "smug",
        text: "月镜映出你的剑路了。",
        fullyRevealed: true,
        showMirrorBanner: false,
      },
    }),
  ).markup;
  assert.match(dialogHud, /<p class="cinema-text" role="status" aria-live="polite" aria-atomic="true">/);
});

test("SfxEngine 在 AudioContext.resume() 异步拒绝时吞掉拒绝且不触发 unhandledRejection (#24.7)", async () => {
  const origAudioContext = (globalThis as { AudioContext?: unknown }).AudioContext;
  let unhandled = false;
  const onUnhandled = () => {
    unhandled = true;
  };
  process.on("unhandledRejection", onUnhandled);
  try {
    (globalThis as { AudioContext?: unknown }).AudioContext = class FakeAudioContext {
      sampleRate = 44100;
      currentTime = 0;
      resume() {
        return Promise.reject(new Error("autoplay blocked"));
      }
      createOscillator() {
        return {
          type: "sine",
          frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {},
          start() {},
          stop() {},
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {},
        };
      }
      get destination() {
        return {};
      }
    };
    const sfx = new SfxEngine();
    sfx.play("ui", 520);
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(unhandled, false);
  } finally {
    process.off("unhandledRejection", onUnhandled);
    (globalThis as { AudioContext?: unknown }).AudioContext = origAudioContext;
  }
});

test("源码防回归断言覆盖全部关键状态机修复 (#22–#29)", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const mainSrc = readRuntimeSources(root);
  const bootSrc = fs.readFileSync(path.join(root, "src/bootstrap.ts"), "utf8");

  // #24.8 入口动态导入带降级错误处理
  assert.match(bootSrc, /loadEntry[\s\S]*catch \(err\)[\s\S]*游戏模块加载失败/);

  // #29.1 persist 成功时恢复 storageOK = true 并清除 saveCorrupted
  assert.match(
    mainSrc,
    /localStorage\.setItem\(KEY, JSON\.stringify\(save\)\);\s*(?:app\.)?stored = structuredClone\(save\);\s*(?:app\.)?storageOK = true;\s*(?:app\.)?saveCorrupted = false;/,
  );

  // #24.1 & 同源 parryAt：resetWorld 重置 blinkAt / parryAt / strikeAt 并检查 allPlatforms
  assert.match(
    mainSrc,
    /this\.hurtAt = -999;\s*this\.invulnUntil = -999;\s*this\.blinkAt = -999;\s*this\.parryAt = -999;\s*this\.strikeAt = -999;/,
  );
  assert.match(mainSrc, /isValidTownPosition\(position\.x, position\.y, savedPlane\)\s*:\s*allPlatforms\.some/);

  // #23.5 & #26.1 & #28.2：retryGuardian 支持莫尔加与原战区+祝福种子保留的王女重试
  assert.match(mainSrc, /this\.rematchPrincess\(this\.princess\.encounterId, (?:app\.)?pendingPrincessBoonSeed\)/);
  assert.match(mainSrc, /export function spawnMorga\(this: JourneySceneContext,\s*phase2 = false, force = false\)[\s\S]{0,600}!force[\s\S]*export function retryGuardian\(this: JourneySceneContext\)[\s\S]{0,1800}this\.spawnMorga\(false, true\)/);

  // #24.4 KeyB 排除 Ctrl/Meta/Alt 组合键
  assert.match(mainSrc, /e\.code === "KeyB" &&\s*!e\.ctrlKey &&\s*!e\.metaKey &&\s*!e\.altKey/);

  // #25.1 棱镜 hold 与 guard 提示均读取 this.stats.bindCost
  assert.match(
    mainSrc,
    /const bindCost = this\.stats\.bindCost;[\s\S]*t\("prism\.leafWait", \{ cost: bindCost \}\)[\s\S]*t\("prism\.guardWait", \{ cost: bindCost \}\)/,
  );

  // #29.2 主线守关者 intro 咆哮不依赖 !reduced
  assert.match(mainSrc, /if \(b\.phase === "intro"\) \{\s*(?:app\.)?sfx\.play\("bossRoar"\);/);

  // #23.9 后台标签页直接停步 update
  assert.match(mainSrc, /update\(_t: number, delta: number\) \{\s*if \(document\.hidden\) \{\s*syncBgm\(0\);\s*return;\s*\}/);

  // #27.2 首次唤醒石碑同步 this.safe
  assert.match(mainSrc, /(?:app\.)?save\.checkpointAt = \{\s*x: stones\[interact\]\.x - 65,\s*y: stones\[interact\]\.y,\s*\};\s*this\.safe = \{ \.\.\.(?:app\.)?save\.checkpointAt \};/);

  // #27.1 回标题清 scene.started 且难度回调仅在 mode === "pause" && scene?.started 写存档
  assert.match(mainSrc, /const wasStarted = scene\.started;\s*if \(wasStarted\) \{\s*scene\.statusPreview = undefined;\s*persist\(\);\s*\}\s*scene\.started = false;/);
  assert.match(mainSrc, /if \((?:app\.)?mode === "pause" && (?:app\.)?scene\?\.started\) \{\s*(?:app\.)?save\.difficulty = (?:app\.)?selectedDifficulty;/);

  // #23.6 新开局重置 boonOfferCount，保证 pickBoonChoices 同种子稳定
  assert.match(mainSrc, /if \(!load\) \{\s*(?:app\.)?boonOfferCount = 0;/);
  assert.deepEqual(
    pickBoonChoices([], 31, 3).map((b) => b.id),
    pickBoonChoices([], 31, 3).map((b) => b.id),
  );
  assert.ok(BOONS["vine-siphon"]);
});
