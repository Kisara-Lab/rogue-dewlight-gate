import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { hitGuardian } from "../src/boss.ts";
import { buildCodexEntries, codexCompletion } from "../src/codex-data.ts";
import { BOSSES } from "../src/content/bosses.ts";
import { hurtCreature, stepCreature, type Enemy } from "../src/creature.ts";
import { stepFrostPillars, type FrostPillar } from "../src/game/frost-pillars.ts";
import { buildHudMarkup, journeyMapHtml } from "../src/game/hud.ts";
import { createGuardian } from "../src/boss.ts";
import { SfxEngine } from "../src/sfx.ts";
import { fresh } from "../src/state.ts";
import { readRuntimeSources } from "./_runtime-sources.ts";
import { TownController } from "../src/town/controller.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
} from "../src/town/dialogue.ts";
import {
  createTownEtiquetteState,
  forceDrawSword,
  stepEtiquette,
} from "../src/town/etiquette.ts";
import { TOWN_STREET_Y } from "../src/town/level.ts";
import {
  createTownStealthState,
  stepTownStealth,
} from "../src/town/stealth.ts";
import {
  applyHeroStrikeToEastRift,
  createEastSlopeAssistState,
  stepEastSlopeAssist,
} from "../src/town/vanguard-schedule.ts";
import {
  applyHeroStrikeToTown,
  createTownWantedState,
  setWantedLevel,
  startLookoutDuel,
} from "../src/town/wanted.ts";

test("#71.3 幻影者致死同击不再分裂活分身", () => {
  const mirage: Enemy = {
    id: "mirage-parent",
    type: "stalker",
    x: 900,
    y: 1100,
    vx: 0,
    home: 900,
    floor: 1100,
    dir: 1,
    hp: 2,
    maxHp: 4,
    phase: "chase",
    phaseAt: 0,
    cool: 0,
    warn: 0,
    seenAt: 0,
    hurtAt: -999,
    diedAt: -999,
    bound: -999,
    stun: 0,
    elite: "mirage",
  };

  assert.equal(hurtCreature(mirage, 1.0, 1, 12, true), "hit");
  assert.equal(mirage.miragePending, true);
  assert.equal(hurtCreature(mirage, 1.0, 1, 12, true), "dead");
  assert.equal(mirage.hp, 0);
  assert.equal(mirage.miragePending, false);

  const events: { kind: string }[] = [];
  stepCreature(mirage, 1.016, 0.016, { x: 800, y: 1100 }, events as never);
  assert.equal(events.some((ev) => ev.kind === "mirage-split"), false);
});

test("#71.4 滑动冰块到期或越界当步跳过敌影碰撞", () => {
  const target: Enemy = {
    id: "moss-1",
    type: "moss",
    x: 500,
    y: 1100,
    vx: 0,
    home: 500,
    floor: 1100,
    dir: -1,
    hp: 3,
    maxHp: 3,
    phase: "idle",
    phaseAt: 0,
    cool: 0,
    warn: 0,
    seenAt: 0,
    hurtAt: -999,
    diedAt: -999,
    bound: -999,
    stun: 0,
  };
  const expiredPillar: FrostPillar = {
    id: "fp-expired",
    x: 500,
    y: 1100,
    vx: 100,
    dir: 1,
    hp: 0,
    maxHp: 2,
    state: "sliding",
    born: 0,
    expiresAt: 2.0,
    sourceId: "fw-1",
    hitIds: [],
    shatterHits: 0,
  };
  const res1 = stepFrostPillars(
    [expiredPillar],
    0.016,
    2.1,
    { left: 0, right: 2000 },
    [target],
    { x: 100, y: 1100 },
  );
  assert.equal(res1.hits.length, 0);

  const oobPillar: FrostPillar = {
    ...expiredPillar,
    id: "fp-oob",
    x: 1995,
    expiresAt: 10.0,
  };
  const targetAtEdge: Enemy = { ...target, id: "moss-2", x: 1998 };
  const res2 = stepFrostPillars(
    [oobPillar],
    0.016,
    2.5,
    { left: 0, right: 2000 },
    [targetAtEdge],
    { x: 100, y: 1100 },
  );
  assert.equal(res2.hits.length, 0);
});

test("#71.5 东坡援防挂机不动不会自动领奖，玩家出手至少一次才可击退收尾", () => {
  const s = fresh();
  s.outlandGateUnlocked = true;
  const state = createEastSlopeAssistState(s);
  assert.equal(state.phase, "east-assist");

  for (let i = 0; i < 15; i++) {
    stepEastSlopeAssist(state, 0.1, 3 * i, -200, "exterior", s, false);
  }
  assert.equal(s.town?.eastSlopeDefended, false);
  assert.ok(state.mobs.every((m) => m.hp >= 1));

  // Player strikes once to finish
  for (const m of state.mobs) {
    applyHeroStrikeToEastRift(
      state,
      { left: m.x - 40, right: m.x + 40, top: m.y - 80, bottom: m.y + 20 },
      2,
      1,
      "exterior",
      50,
      s,
    );
  }
  assert.equal(s.town?.eastSlopeDefended, true);
});

test("#71.6, #71.7, #71.8, #71.9 封街布伦打烊、贵客免疑心、已售情报文案与布伦动态线索", () => {
  const s = fresh();
  // #71.6 Bartender dialogue omits shop button under wanted >= 2
  const martialDialog = buildTownNpcDialogue("bartender-bren", s, 2);
  assert.equal(
    martialDialog.nodes[0]?.choices?.some((c) => c.id === "action:open-shop:tavern"),
    false,
  );
  assert.ok(martialDialog.nodes[0]?.text.includes("打烊"));

  // #71.7 rep 10..24 trusted guest is immune to suspicion alarm
  s.town!.reputation = 12;
  const stealth = createTownStealthState();
  const evs = stepTownStealth(stealth, 5.0, 9.0, -3930, 1060, "manor", s, 0);
  assert.equal(stealth.suspicion, 0);
  assert.equal(evs.some((e) => e.type === "suspicionAlarm"), false);

  // #71.8 sold/already-owned scry dialogue does not falsely show 获得情报
  s.town!.soldIntel.push("moon-mirror-carriage-whisper");
  const repeatScry = buildMoonMirrorScryDialogue("carriage-scry", s, false);
  assert.equal(repeatScry.nodes[1]?.title.includes("获得情报"), false);
  assert.ok(repeatScry.nodes[1]?.text.includes("交割"));

  // #71.9 Bartender Bren updates trio hint by vanguard phase
  const tavernText = buildTownNpcDialogue("bartender-bren", fresh()).nodes[1]?.text ?? "";
  assert.ok(tavernText.includes("右边那桌"));
  const waystoneSave = fresh();
  waystoneSave.clearedBosses = ["dew-crown"];
  const waystoneText = buildTownNpcDialogue("bartender-bren", waystoneSave).nodes[1]?.text ?? "";
  assert.ok(waystoneText.includes("北境界碑"));
});

test("#71.10 & #71.11 四守关全清仍显示外域目标横幅，旅程图不误标终幕花庭", () => {
  const s = fresh();
  s.clearedBosses = ["dew-crown", "twin", "mirror", "final"];
  s.outlandSeal = false;
  const mapHtml = journeyMapHtml(s, 40240, true);
  assert.equal(mapHtml.includes('class="map-node current'), false);

  const baseInput = {
    tab: "旅程",
    save: s,
    stored: null,
    selectedDifficulty: "normal" as const,
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.35,
    bgmVolume: 0.5,
    quality: "dream" as const,
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "d1" as const, intensity: "normal" as const, ducked: false },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 1000,
    storageOK: true,
    saveCorrupted: false,
    scene: {
      started: true,
      x: 40240,
      y: 1100,
      region: 2,
      hp: 5,
      maxHp: 5,
      energy: 100,
      dewShield: 0,
      clock: 10,
      hurtAt: -999,
      healAt: -999,
      blinkAt: -999,
      riposteActive: false,
      streakActive: false,
      snared: false,
      snareRemaining: 0,
      frozen: false,
      frozenRemaining: 0,
      freezeStruggleCount: 0,
      deflected: false,
      stunned: false,
      stunRemaining: 0,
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
      bossTrailPct: () => 0,
      encounterCleared: new Set<string>(),
      guideEnabled: true,
      guideChangedAt: 0,
      guideObjective: {
        id: "outland-shaft",
        room: 6,
        title: "极渊竖井 · 下潜 B2",
        detail: "沿 B1 黑曜栈道向东至竖井口，跃入 B2 熔炉地层",
      },
      nextGuideStep: { action: "向右前进" },
      lensObjective: "极渊竖井 · 下潜 B2",
      training: false,
      totalBeads: 0,
      stats: { dashCooldown: 1, maxAirJumps: 1, bindCost: 25, streakDuration: 6 },
      skillSlots: [],
    },
  };
  const hud = buildHudMarkup({ ...baseInput, mode: "pause" });
  assert.ok(hud.markup.includes("当前所在 · 极渊外域"));
  assert.equal(hud.markup.includes("风之邀约"), false);

  const playHud = buildHudMarkup({ ...baseInput, mode: "play" });
  assert.ok(playHud.markup.includes("极渊竖井 · 下潜 B2"));
});

test("#72.8 & #72.10 全书收录含隐藏首领、SfxEngine 主增益静音立竿见影", () => {
  const s = fresh();
  const baseComp = codexCompletion(s);
  s.outlandSeal = true;
  s.bestiary["boss:elf-princess"] = 1;
  s.town!.westAssassinDefeated = true;
  const afterComp = codexCompletion(s);
  assert.equal(afterComp.unlocked, baseComp.unlocked + 3);
  assert.equal(afterComp.total, 81);

  let masterGainValue = 1;
  let gainCount = 0;
  const origAudioCtx = (globalThis as { AudioContext?: unknown }).AudioContext;
  (globalThis as { AudioContext?: unknown }).AudioContext = class MockCtx {
    currentTime = 0;
    sampleRate = 44100;
    destination = {};
    resume() {
      return Promise.resolve();
    }
    createGain() {
      const idx = gainCount++;
      return {
        gain: {
          setValueAtTime(v: number) {
            if (idx === 0) masterGainValue = v;
          },
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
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
    createBuffer() {
      return { getChannelData: () => new Float32Array(100) };
    }
    createBufferSource() {
      return { buffer: null, connect() {}, start() {}, stop() {} };
    }
    createBiquadFilter() {
      return {
        type: "bandpass",
        frequency: { setValueAtTime() {} },
        Q: { setValueAtTime() {} },
        connect() {},
      };
    }
  };
  try {
    const engine = new SfxEngine();
    engine.setMix({ muted: false, volume: 0.4 });
    engine.play("bellToll");
    assert.equal(masterGainValue, 0.4);
    engine.setMix({ muted: true, volume: 0.4 });
    assert.equal(masterGainValue, 0);
  } finally {
    (globalThis as { AudioContext?: unknown }).AudioContext = origAudioCtx;
  }
});

test("#73.1, #73.2, #73.4, #73.6, #73.7 城镇去重/盾挡不耗影痕/守护多伤/酒窖免收剑/钟楼蓄读", () => {
  const s = fresh();
  const w = createTownWantedState();
  startLookoutDuel(w, 1.0, s);
  const roland = w.units.find((u) => u.isDuel)!;
  const startHp = roland.hp;
  const claimed = new Set<string>();
  const claim = (id: string) => {
    if (claimed.has(id)) return false;
    claimed.add(id);
    return true;
  };
  const rect = {
    left: roland.x - 50,
    right: roland.x + 50,
    top: roland.y - 90,
    bottom: roland.y + 20,
  };
  applyHeroStrikeToTown(w, rect, 2, 1, "exterior", 1.1, s, false, claim);
  applyHeroStrikeToTown(w, rect, 2, 1, "exterior", 1.12, s, false, claim);
  assert.equal(roland.hp, startHp - 2);

  // #73.2 Shield block leaves damageHits === 0 and does not escalate ★1 -> ★2
  const wBlock = createTownWantedState();
  setWantedLevel(wBlock, 1, -1500, 1.0, s);
  const guard = wBlock.units.find((u) => u.role === "sivi-guard")!;
  guard.facing = -1;
  guard.phase = "chase";
  const blockRes = applyHeroStrikeToTown(
    wBlock,
    {
      left: guard.x - 40,
      right: guard.x + 40,
      top: guard.y - 80,
      bottom: guard.y + 20,
    },
    1,
    1,
    "exterior",
    2.0,
    s,
    false,
  );
  assert.equal(blockRes.hits, 1);
  assert.equal(blockRes.damageHits, 0);
  assert.equal(wBlock.level, 1);

  // #73.4 hitGuardian honors custom amount = 4
  const guardian = createGuardian(false, "normal", "dew-crown", 0);
  guardian.phase = "chase";
  guardian.shield = 0;
  const gStart = guardian.hp;
  assert.equal(hitGuardian(guardian, 5.0, true, false, 4), true);
  assert.equal(guardian.lastDamage, 4);
  assert.equal(guardian.hp, Math.max(0, gStart - 4));

  // #73.6 stepEtiquette preserves drawn sword when cellar/combat present
  const etq = createTownEtiquetteState();
  forceDrawSword(etq, 1.0);
  const sheathed = stepEtiquette(etq, 20.0, 1.0, 0, false, false, true);
  assert.equal(sheathed.sheathedNow, false);
  assert.equal(etq.swordDrawn, true);

  // #73.7 Clocktower overlook requires holding F/S rather than instant short tap
  const mirrorSave = fresh();
  mirrorSave.moonMirror = true;
  const ctrl = new TownController();
  const tapEv = ctrl.tryInteract(-4220, 560, mirrorSave);
  assert.equal(tapEv?.type, "landmark");
  assert.equal(mirrorSave.town?.intelItems.includes("vanguard-route-memo"), false);
});

test("源码结构回归：#70, #71.1, #71.12, #71.13, #72.1-#72.9, #73.3, #73.5, #73.8-#73.10", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const mainTs = readRuntimeSources(root);

  assert.ok(mainTs.includes("chooseTownOption(focusedChoice.dataset.dialogChoice)"));
  assert.ok(mainTs.includes("this.shoveUntil = -999;"));
  assert.ok(mainTs.includes("this.skillSpentAt = -999;"));
  assert.ok(mainTs.includes('title: t("guide.gate0Title")'));
  const runtimeZhTs = fs.readFileSync(
    path.join(root, "src/i18n/locales/zh-CN/runtime.ts"),
    "utf8",
  );
  assert.ok(mainTs.includes('t("toast.windflowerReset")'));
  assert.ok(runtimeZhTs.includes("玻璃风花已回正：花信风恢复原风向。"));
  assert.ok(mainTs.includes("for (const a of allEncounters)"));
  assert.ok(mainTs.includes('p.source === "forgemaster"'));
  assert.ok(mainTs.includes("m.mirageOf && m.hp <= 0 && now - m.diedAt > 1.25"));
  assert.ok(mainTs.includes("this.y > OUTLAND_B1_Y &&"));
  assert.ok(mainTs.includes("isInOutland(scene.x)"));
  assert.ok(mainTs.includes("nav?.querySelector<HTMLElement>(\".codex-item.selected\")?.focus"));
  assert.ok(mainTs.includes("this.town.applyHeroAttackHit"));
  assert.ok(mainTs.includes("save.outlandSeal && !attack ? 1 : 0"));
  assert.ok(mainTs.includes("this.down(\"S\") || this.down(\"DOWN\") || this.down(\"F\")"));
  assert.ok(mainTs.includes("const localFloorY = isInOutland(this.x)"));
  const townZhTs = fs.readFileSync(
    path.join(root, "src/i18n/locales/zh-CN/town.ts"),
    "utf8",
  );
  assert.ok(mainTs.includes('t("town.toast.exploreAll")'));
  assert.ok(townZhTs.includes("六区踏破 (6/6 · 含暗渠，不含西侧禁行断道)"));
  assert.ok(mainTs.includes("this.outlandMisdirectTriggered = true"));
});
