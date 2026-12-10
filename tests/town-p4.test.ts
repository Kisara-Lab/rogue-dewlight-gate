import assert from "node:assert/strict";
import test from "node:test";
import { resolveBgmCue } from "../src/bgm.ts";
import { analyzePlayerDeeds } from "../src/content/moon-deer-cutscene.ts";
import { buildHudMarkup } from "../src/game/hud.ts";
import { defaultTownSave, fresh, parseSave } from "../src/state.ts";
import { buildTownNpcDialogue } from "../src/town/dialogue.ts";
import { TOWN_PLATFORMS, TOWN_STREET_Y } from "../src/town/level.ts";
import {
  applyHeroStrikeToTown,
  createTownWantedState,
  payWantedFine,
  registerStreetAggression,
  resolveTownDefeat,
  setWantedLevel,
  startLookoutDuel,
  stepTownCombat,
} from "../src/town/wanted.ts";

test("P4 TownSaveState 扩展字段默认初始化与 parseSave 兼容序列化", () => {
  const s = fresh();
  assert.equal(s.town?.wantedPeak, 0);
  assert.equal(s.town?.rolandDuelWon, false);
  assert.equal(s.town?.captainRepelled, false);
  assert.equal(s.town?.intelStance, "none");

  s.town!.wantedPeak = 3;
  s.town!.rolandDuelWon = true;
  s.town!.gateSlams = 2;
  s.town!.intelStance = "honest";

  const parsed = parseSave(JSON.stringify(s));
  assert.equal(parsed?.town?.wantedPeak, 3);
  assert.equal(parsed?.town?.rolandDuelWon, true);
  assert.equal(parsed?.town?.gateSlams, 2);
  assert.equal(parsed?.town?.intelStance, "honest");
});

test("P4 ★0→★1→★2→★3 阶梯通缉升级、★1 交涉赔款与北境星徽免罚", () => {
  const s = fresh();
  s.beadCoins = 15;
  const w = createTownWantedState();

  // 在镇东哨所盾兵附近挥剑触发 ★1
  const e1 = registerStreetAggression(w, -1300, TOWN_STREET_Y, "exterior", 1.0, s);
  assert.equal(w.level, 1);
  assert.equal(s.town?.wantedPeak, 1);
  assert.ok(e1.some((e) => e.type === "wantedEscalated" && e.level === 1));

  // ★1 交涉赔款扣除 4 珠币并清零
  const fineOk = payWantedFine(w, s);
  assert.equal(fineOk.ok, true);
  assert.equal(fineOk.paid, 4);
  assert.equal(w.level, 0);
  assert.equal(s.beadCoins, 11);

  // 持有北境星徽时 ★1 赔款免费
  s.town!.purchasedItems.push("sivi-star-signet");
  registerStreetAggression(w, -1300, TOWN_STREET_Y, "exterior", 2.0, s);
  const freeFine = payWantedFine(w, s);
  assert.equal(freeFine.ok, true);
  assert.equal(freeFine.paid, 0);

  // 触发 ★1 后继续挥剑升级至 ★2，击倒 2 名守卫后升级至 ★3 并唤出罗兰与维娜
  registerStreetAggression(w, -1300, TOWN_STREET_Y, "exterior", 3.0, s);
  registerStreetAggression(w, -1300, TOWN_STREET_Y, "exterior", 4.0, s);
  assert.equal(w.level, 2);
  assert.equal(w.units.some((u) => u.role === "sivi-archer"), true);

  for (const g of w.units.filter((u) => u.role === "sivi-guard")) {
    g.hp = 1;
    applyHeroStrikeToTown(
      w,
      { left: g.x - 40, right: g.x + 40, top: g.y - 80, bottom: g.y + 10 },
      2,
      1,
      "exterior",
      5.0,
      s,
      true,
    );
  }
  assert.equal(w.level, 3);
  assert.equal(s.town?.wantedPeak, 3);
  assert.equal(w.units.some((u) => u.isCaptain), true);
  assert.equal(w.units.some((u) => u.role === "sivi-mage"), true);
});

test("P4 零废档 3+1 收场：铁门落锁、暗渠潜遁 5 秒、保释扣币与击退锁血罗兰", () => {
  // 1. 铁门物理落锁逃回 x >= 0
  const sGate = fresh();
  const wGate = createTownWantedState();
  setWantedLevel(wGate, 2, -300, 1.0, sGate);
  const gateEvents = stepTownCombat(wGate, 0.016, 1.1, 10, 1100, "exterior", sGate);
  assert.equal(wGate.level, 0);
  assert.equal(sGate.town?.gateSlams, 1);
  assert.ok(gateEvents.some((e) => e.type === "gateSlam"));

  // 2. 暗渠潜遁 5 秒自动消星
  const sSewer = fresh();
  const wSewer = createTownWantedState();
  setWantedLevel(wSewer, 2, -2600, 1.0, sSewer);
  stepTownCombat(wSewer, 3.0, 4.0, -2600, 1640, "sewer", sSewer);
  assert.equal(wSewer.level, 2);
  const sewerEvents = stepTownCombat(wSewer, 2.2, 6.2, -2600, 1640, "sewer", sSewer);
  assert.equal(wSewer.level, 0);
  assert.ok(sewerEvents.some((e) => e.type === "wantedCleared" && e.reason === "sewer"));

  // 3. 战败镇口保释恢复
  const sBail = fresh();
  sBail.beadCoins = 20;
  const wBail = createTownWantedState();
  setWantedLevel(wBail, 2, -1600, 1.0, sBail);
  const defeatRes = resolveTownDefeat(wBail, sBail);
  assert.equal(defeatRes.kind, "bailout");
  assert.equal(defeatRes.bailPaid, 6);
  assert.equal(sBail.beadCoins, 14);
  assert.equal(wBail.level, 0);

  // 4. ★3 正面击败锁血罗兰触发认输罢兵
  const sRepel = fresh();
  sRepel.beadCoins = 5;
  const wRepel = createTownWantedState();
  setWantedLevel(wRepel, 3, -2800, 1.0, sRepel);
  const cap = wRepel.units.find((u) => u.isCaptain)!;
  cap.hp = 2;
  const repelStrike = applyHeroStrikeToTown(
    wRepel,
    { left: cap.x - 45, right: cap.x + 45, top: cap.y - 80, bottom: cap.y + 10 },
    2,
    1,
    "exterior",
    2.0,
    sRepel,
  );
  assert.equal(wRepel.level, 0);
  assert.equal(sRepel.town?.captainRepelled, true);
  assert.equal(sRepel.beadCoins, 13);
  assert.ok(repelStrike.events.some((e) => e.type === "captainRepelled"));
});

test("P4 望风崖 1v1 切磋胜出奖励、BGM 切换、塞蕾娜大闹吐槽与 HUD 渲染", () => {
  const s = fresh();
  s.beadCoins = 4;
  s.town = { ...defaultTownSave(), gateOpened: true, reputation: 18 };
  const w = createTownWantedState();
  const spawn = startLookoutDuel(w, 1.0, s);
  assert.equal(w.duelActive, true);
  assert.ok(spawn.x < -4500);

  const duelBoss = w.units.find((u) => u.isDuel)!;
  duelBoss.hp = 2;
  const win = applyHeroStrikeToTown(
    w,
    {
      left: duelBoss.x - 45,
      right: duelBoss.x + 45,
      top: duelBoss.y - 80,
      bottom: duelBoss.y + 10,
    },
    2,
    1,
    "exterior",
    3.0,
    s,
  );
  assert.equal(w.duelActive, false);
  assert.equal(s.town.rolandDuelWon, true);
  assert.equal(s.beadCoins, 16);
  assert.equal(s.town.reputation, 26);
  assert.ok(win.events.some((e) => e.type === "duelWon" && e.signetGranted));

  // BGM 裁决：和平 t1 vs 酒馆 t2 vs 潜行暗渠 t3 vs 通缉/切磋 t4
  assert.equal(
    resolveBgmCue({ mode: "play", started: true, region: 0, inEncounter: false, townZone: "peaceful" }).track,
    "t1",
  );
  assert.equal(
    resolveBgmCue({ mode: "play", started: true, region: 0, inEncounter: false, townZone: "tavern" }).track,
    "t2",
  );
  assert.equal(
    resolveBgmCue({ mode: "play", started: true, region: 0, inEncounter: false, townZone: "stealth" }).track,
    "t3",
  );
  assert.equal(
    resolveBgmCue({ mode: "play", started: true, region: 0, inEncounter: false, townZone: "wanted" }).track,
    "t4",
  );

  // 月之鹿塞蕾娜感知到街面大闹/罗兰切磋时的专属台词 + 罗兰/书记官三向立场分支
  s.town.wantedPeak = 3;
  const insight = analyzePlayerDeeds(s);
  assert.equal(insight.habitId, "town-wanderer");
  assert.ok(insight.habitText.includes("满城戒严"));
  const captainDlg = buildTownNpcDialogue("hero-captain", s);
  assert.ok(captainDlg.nodes.some((n) => n.id === "stance-pick"));

  // HUD 正确渲染 .town-wanted-hud 与 .town-duel-hud
  const hudWanted = buildHudMarkup({
    scene: {
      started: true,
      clock: 5,
      healAt: -10,
      pickupAt: -10,
      pickupCount: 0,
      x: -1400,
      y: 1260,
      hp: 5,
      maxHp: 5,
      energy: 100,
      dewShield: 0,
      snared: false,
      snareRemaining: 0,
      chilled: false,
      chillRemaining: 0,
      dollActive: false,
      dollRecoverReady: false,
      riposteUntil: -1,
      stats: { maxAirJumps: 1, streakDuration: 4 },
      region: 0,
      bosses: [],
      enemies: [],
      killStreak: 0,
      lastKillAt: -10,
      guideEnabled: false,
      training: false,
      skillSlots: [],
      townWanted: { level: 1, fineCost: 4, sewerEscapePct: 0, shopClosed: false },
      townDuel: null,
    },
    save: s,
    mode: "play",
    selectedDifficulty: "normal",
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    preferences: { shake: true, contrast: false },
    storageOK: true,
    nowReal: 0,
    bgmCue: { track: "theme" },
    toastVisible: false,
    toastText: "",
    boonChoices: null,
    princessChoice: null,
  });
  assert.ok(hudWanted.markup.includes("town-wanted-hud"));
  assert.ok(hudWanted.markup.includes("交涉赔款 · 4 珠币"));
});

test("M1/M2/M3 回归：零星战败免扣保释、弓手贴合真实屋顶平台、反弹击杀升级、塞蕾娜零关门文案与 HUD 遮蔽任务横幅", () => {
  // 1. resolveTownDefeat 在 level === 0 且非切磋时不扣保释金也不增加 bailoutCount
  const sZero = fresh();
  sZero.beadCoins = 10;
  const wZero = createTownWantedState();
  const resZero = resolveTownDefeat(wZero, sZero);
  assert.equal(resZero.kind, "bailout");
  assert.equal(resZero.bailPaid, 0);
  assert.equal(sZero.beadCoins, 10);
  assert.equal(sZero.town?.bailoutCount, 0);

  // 2. ★2/★3 弓手必须精准吸附在 TOWN_PLATFORMS 屋顶/木台/遮阳棚上
  const sArch = fresh();
  const wArch = createTownWantedState();
  setWantedLevel(wArch, 2, -2100, 1.0, sArch);
  const archers = wArch.units.filter((u) => u.role === "sivi-archer");
  assert.equal(archers.length, 2);
  for (const a of archers) {
    const plat = TOWN_PLATFORMS.find(
      (p) =>
        p.plane === "exterior" &&
        (p.kind === "rooftop" || p.kind === "wood-deck" || p.kind === "canopy") &&
        p.y <= 980 &&
        p.w >= 140 &&
        p.y === a.y &&
        a.x >= p.x + 28 &&
        a.x <= p.x + p.w - 28,
    );
    assert.ok(plat, `archer ${a.id} at (${a.x}, ${a.y}) should snap onto an elevated exterior platform`);
  }

  // 3. ★2 重置 defeatedNonCaptains，且反弹箭矢/法球在 ★1 命中即升级 ★2，在 ★2 击杀 2 名守卫升级 ★3
  const sRefl = fresh();
  const wRefl = createTownWantedState();
  wRefl.defeatedNonCaptains = 5;
  setWantedLevel(wRefl, 2, -1600, 1.0, sRefl);
  assert.equal(wRefl.defeatedNonCaptains, 0);

  // ★1 非致命反弹命中（2 伤害）立即移除弹体并升至 ★2
  setWantedLevel(wRefl, 1, -1600, 2.0, sRefl);
  const target1 = wRefl.units[0]!;
  target1.hp = 5;
  wRefl.projectiles.push({
    id: "refl-1",
    kind: "bolt",
    x: target1.x,
    y: target1.y - 34,
    vx: 0,
    vy: 0,
    born: 2.0,
    life: 1.5,
    reflected: true,
    damage: 1,
  });
  const ev1 = stepTownCombat(wRefl, 0.016, 2.1, -1600, TOWN_STREET_Y, "exterior", sRefl);
  assert.equal(wRefl.level, 2);
  assert.equal(wRefl.projectiles.length, 0);
  assert.ok(ev1.some((e) => e.type === "wantedEscalated" && e.level === 2));

  // ★2 连续两发反弹致命命中升至 ★3
  const gA = wRefl.units.find((u) => u.role === "sivi-guard")!;
  const gB = wRefl.units.find((u) => u.role === "sivi-guard" && u.id !== gA.id)!;
  gA.hp = 2;
  gB.hp = 2;
  wRefl.projectiles.push({
    id: "refl-2a",
    kind: "arrow",
    x: gA.x,
    y: gA.y - 34,
    vx: 0,
    vy: 0,
    born: 3.0,
    life: 1.5,
    reflected: true,
    damage: 1,
  });
  stepTownCombat(wRefl, 0.016, 3.1, -1600, TOWN_STREET_Y, "exterior", sRefl);
  assert.equal(gA.phase, "defeated");
  assert.equal(wRefl.defeatedNonCaptains, 1);
  assert.equal(wRefl.level, 2);

  wRefl.projectiles.push({
    id: "refl-2b",
    kind: "arrow",
    x: gB.x,
    y: gB.y - 34,
    vx: 0,
    vy: 0,
    born: 3.2,
    life: 1.5,
    reflected: true,
    damage: 1,
  });
  const ev3 = stepTownCombat(wRefl, 0.016, 3.3, -1600, TOWN_STREET_Y, "exterior", sRefl);
  assert.equal(wRefl.level, 3);
  assert.ok(ev3.some((e) => e.type === "wantedEscalated" && e.level === 3));
  assert.ok(wRefl.units.some((u) => u.isCaptain));
  assert.ok(wRefl.units.some((u) => u.role === "sivi-mage"));

  // 4. 塞蕾娜 analyzePlayerDeeds 在 gateSlams === 0 时不谎称“把生锈铁门咣当一关溜回来啦”，且全文本零阿拉伯数字
  const noSlamSave = fresh();
  noSlamSave.town = {
    ...defaultTownSave(),
    gateOpened: true,
    wantedPeak: 3,
    gateSlams: 0,
  };
  const noSlamInsight = analyzePlayerDeeds(noSlamSave);
  assert.equal(noSlamInsight.habitId, "town-wanderer");
  assert.ok(noSlamInsight.habitText.includes("满城戒严"));
  assert.ok(!noSlamInsight.habitText.includes("把生锈铁门咣当一关溜回来啦"));
  assert.doesNotMatch(noSlamInsight.habitText, /\d/);

  const slamSave = fresh();
  slamSave.town = {
    ...defaultTownSave(),
    gateOpened: true,
    wantedPeak: 3,
    gateSlams: 1,
  };
  const slamInsight = analyzePlayerDeeds(slamSave);
  assert.ok(slamInsight.habitText.includes("把生锈铁门咣当一关溜回来啦"));
  assert.doesNotMatch(slamInsight.habitText, /\d/);

  // 5. HUD：驿镇通缉/望风崖切磋期间抑制 .quest-banner，和平逛镇时恢复显示
  const baseScene = {
    started: true,
    clock: 5,
    healAt: -10,
    pickupAt: -10,
    pickupCount: 0,
    x: -1400,
    y: 1260,
    hp: 5,
    maxHp: 5,
    energy: 100,
    dewShield: 0,
    snared: false,
    snareRemaining: 0,
    chilled: false,
    chillRemaining: 0,
    dollActive: false,
    dollRecoverReady: false,
    riposteUntil: -1,
    stats: { maxAirJumps: 1, streakDuration: 4 },
    region: 0,
    bosses: [],
    enemies: [],
    killStreak: 0,
    lastKillAt: -10,
    guideEnabled: true,
    guideChangedAt: 0,
    guideObjective: {
      id: "town-free",
      room: 0,
      title: "晨雾驿镇",
      detail: "自由探索",
    },
    training: false,
    skillSlots: [],
  };
  const hudDuringWanted = buildHudMarkup({
    scene: {
      ...baseScene,
      townWanted: { level: 2, fineCost: 4, sewerEscapePct: 0, shopClosed: true },
      townDuel: null,
    },
    save: noSlamSave,
    mode: "play",
    selectedDifficulty: "normal",
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    preferences: { shake: true, contrast: false },
    storageOK: true,
    nowReal: 0,
    bgmCue: { track: "s4" },
    toastVisible: false,
    toastText: "",
    boonChoices: null,
    princessChoice: null,
  });
  assert.ok(!hudDuringWanted.markup.includes("quest-banner"));

  const hudDuringDuel = buildHudMarkup({
    scene: {
      ...baseScene,
      townWanted: null,
      townDuel: { name: "西维重剑领队 · 罗兰", hp: 10, maxHp: 12, stake: 12 },
    },
    save: noSlamSave,
    mode: "play",
    selectedDifficulty: "normal",
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    preferences: { shake: true, contrast: false },
    storageOK: true,
    nowReal: 0,
    bgmCue: { track: "s4" },
    toastVisible: false,
    toastText: "",
    boonChoices: null,
    princessChoice: null,
  });
  assert.ok(!hudDuringDuel.markup.includes("quest-banner"));
  assert.ok(hudDuringDuel.markup.includes("town-duel-hud"));

  const hudPeaceful = buildHudMarkup({
    scene: {
      ...baseScene,
      townWanted: null,
      townDuel: null,
    },
    save: noSlamSave,
    mode: "play",
    selectedDifficulty: "normal",
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    preferences: { shake: true, contrast: false },
    storageOK: true,
    nowReal: 0,
    bgmCue: { track: "theme" },
    toastVisible: false,
    toastText: "",
    boonChoices: null,
    princessChoice: null,
  });
  assert.ok(hudPeaceful.markup.includes("quest-banner"));
});
