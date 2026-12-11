import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { buildCodexEntries } from "../src/codex-data.ts";
import { BgmPlayer } from "../src/bgm.ts";
import { buildHudMarkup } from "../src/game/hud.ts";
import {
  bindMorgaBoss,
  createMorgaBoss,
  parryMorgaBoss,
  stepMorgaBoss,
} from "../src/morga-boss.ts";
import {
  createElvenPrincess,
  parryElvenPrincess,
  stepElvenPrincess,
} from "../src/princess.ts";
import { fresh, grantBeadCoins, parseSave } from "../src/state.ts";
import { TownController } from "../src/town/controller.ts";
import {
  fenceStolenLoot,
  grantStolenLoot,
  purchaseTownItem,
} from "../src/town/economy.ts";
import {
  isValidTownPosition,
  TOWN_PORTALS,
  TOWN_SECOND_Y,
  TOWN_STREET_Y,
} from "../src/town/level.ts";
import { hasSiviStarSignet } from "../src/town/reputation.ts";
import {
  createTownStealthState,
  tryDashBreakWindow,
} from "../src/town/stealth.ts";
import {
  applyHeroStrikeToEastRift,
  createEastSlopeAssistState,
} from "../src/town/vanguard-schedule.ts";
import {
  consumeTownProjectile,
  createTownWantedState,
  reflectTownProjectile,
  setWantedLevel,
  stepTownCombat,
} from "../src/town/wanted.ts";

test("#41 艾蕾诺亚近战 melee 事件瞬间调用 parryElvenPrincess 可成功弹反破盾与记录挑战计数", () => {
  const p = createElvenPrincess({
    id: "princess-parry-test",
    encounterId: "room-5-ambush-1",
    x: 34220,
    y: 1040,
    arena: { left: 33560, right: 34680 },
    difficulty: "challenge",
    clock: 0,
    startInDialog: false,
  });
  p.shieldLayers = 1;
  p.phase = "flurry-warn";
  p.phaseAt = 1.0;
  p.until = 1.5;
  p.parryOpen = true;
  p.parryUntil = 1.5;

  // The exact tick flurry-warn expires, phase flips to "flurry" & parryOpen=false while emitting "melee"
  const evs = stepElvenPrincess(
    p,
    { x: p.x + 40, y: 1040, vx: 0 },
    0.016,
    1.51,
    undefined,
    () => 0.9,
  );
  assert.equal(evs.some((e) => e.kind === "melee"), true);
  assert.equal(p.phase, "flurry");

  const parryRes = parryElvenPrincess(p, 1.51);
  assert.ok(parryRes, "parryElvenPrincess should succeed on active flurry melee event");
  assert.equal(p.phase, "recover");
  assert.equal(p.shieldLayers, 0);
  assert.equal(parryRes!.some((e) => e.kind === "shield-break"), true);
  assert.equal(p.recentParryTimes.length, 1);

  // Also test dash strike window
  p.phase = "dash";
  p.phaseAt = 5.0;
  p.until = 5.28;
  const dashParry = parryElvenPrincess(p, 5.05);
  assert.ok(dashParry, "parryElvenPrincess should succeed on active dash melee event");
  assert.equal(p.parryReadReady, true);
});

test("#63 & #64 莫尔加断链破核期不被 T 覆写、裂隙射线不命中身后玩家", () => {
  const m = createMorgaBoss({ difficulty: "normal", clock: 0 });
  m.phase = "hammer-slam";
  m.parryOpen = true;
  assert.equal(parryMorgaBoss(m, 2.0), true);
  assert.equal(m.phase, "chain-broken");
  assert.equal(m.until, 4.6);

  // #63: binding while chain-broken must fail without overwriting the 2.6s 1.5x break window
  assert.equal(bindMorgaBoss(m, 2.5), false);
  assert.equal(m.phase, "chain-broken");
  assert.equal(m.until, 4.6);

  // #64: rift-beam facing +1 starts visually at x + 44, never hits player behind (-10)
  m.phase = "rift-beam";
  m.beamDir = 1;
  m.phaseAt = 6.0;
  m.until = 7.0;
  m.beamHitCooldownAt = -999;
  let hits = 0;
  stepMorgaBoss(
    m,
    { x: m.x - 10, y: m.arena.floor },
    0.016,
    6.2,
    () => {
      hits++;
    },
  );
  assert.equal(hits, 0, "rift beam must not hit player standing behind Morga");

  stepMorgaBoss(
    m,
    { x: m.x + 120, y: m.arena.floor },
    0.016,
    6.25,
    () => {
      hits++;
    },
  );
  assert.equal(hits, 1, "rift beam should hit player standing ahead in the beam");
});

test("#59 城镇弹反投射物保留至 heroHit 处理后才消耗，弹反巨弩巨矢可反炸哨塔", () => {
  const s = fresh();
  const w = createTownWantedState();
  setWantedLevel(w, 3, -1550, 1.0, s);

  w.projectiles.push({
    id: "tballista-99",
    kind: "ballista-bolt",
    x: -1550,
    y: TOWN_STREET_Y - 28,
    vx: -500,
    vy: 0,
    born: 2.0,
    life: 2.0,
    reflected: false,
    damage: 2,
  });

  const evs = stepTownCombat(w, 0.01, 2.1, -1550, TOWN_STREET_Y, "exterior", s, false);
  const heroHit = evs.find((e) => e.type === "heroHit");
  assert.ok(heroHit && heroHit.type === "heroHit" && heroHit.projId === "tballista-99");

  // Main scene now has the projectile intact to call reflectTownProjectile
  assert.equal(reflectTownProjectile(w, "tballista-99", 2.1), true);
  assert.equal(w.projectiles.length, 1);
  assert.equal(w.projectiles[0].reflected, true);

  // Unparried projectile gets cleanly removed via consumeTownProjectile or on next tick
  w.projectiles.push({
    id: "tarrow-88",
    kind: "arrow",
    x: -1550,
    y: TOWN_STREET_Y - 28,
    vx: -300,
    vy: 0,
    born: 3.0,
    life: 2.0,
    reflected: false,
    damage: 1,
  });
  stepTownCombat(w, 0.01, 3.1, -1550, TOWN_STREET_Y, "exterior", s, false);
  assert.equal(consumeTownProjectile(w, "tarrow-88"), true);
  assert.equal(w.projectiles.some((p) => p.id === "tarrow-88"), false);
});

test("#40 & #51 破窗冲刺具备防抖冷却且全镇传送点落脚坐标 100% 合法", () => {
  const s = fresh();
  const stealth = createTownStealthState();

  // Rapid consecutive dash frames through manor 2F window only shatter once
  const first = tryDashBreakWindow(stealth, -3640, TOWN_SECOND_Y, "exterior", 10.0, s);
  assert.ok(first && first.type === "windowShatter" && first.targetPlane === "manor");
  assert.equal(isValidTownPosition(first.x, first.y, first.targetPlane), true);

  const immediateBounce = tryDashBreakWindow(
    stealth,
    first.x,
    first.y,
    first.targetPlane,
    10.016,
    s,
  );
  assert.equal(immediateBounce, null);

  // After cooldown, dashing back out works and lands on valid exterior sill
  const exitDash = tryDashBreakWindow(stealth, -3710, TOWN_SECOND_Y, "manor", 10.6, s);
  assert.ok(exitDash && exitDash.type === "windowShatter" && exitDash.targetPlane === "exterior");
  assert.equal(isValidTownPosition(exitDash.x, exitDash.y, exitDash.targetPlane), true);

  // Every portal endpoint across exterior / tavern / manor / sewer is strictly standable
  for (const portal of TOWN_PORTALS) {
    assert.equal(
      isValidTownPosition(portal.a.x, portal.a.y, portal.a.plane),
      true,
      `Portal ${portal.id}.a (${portal.a.x}, ${portal.a.y}, ${portal.a.plane}) must pass isValidTownPosition`,
    );
    assert.equal(
      isValidTownPosition(portal.b.x, portal.b.y, portal.b.plane),
      true,
      `Portal ${portal.id}.b (${portal.b.x}, ${portal.b.y}, ${portal.b.plane}) must pass isValidTownPosition`,
    );
  }
});

test("#50, #49, #37 王室银器销赃不重生，且淬剑/祝福引信/酒壶上限不误扣珠币", () => {
  const s = fresh();
  grantBeadCoins(s, 60);

  // #50 Royal silverware stays fenced even across save serialization
  assert.equal(grantStolenLoot(s, "royal-silverware"), true);
  assert.equal(grantStolenLoot(s, "royal-silverware"), false);
  const fenced = fenceStolenLoot(s, "royal-silverware");
  assert.equal(fenced.ok, true);
  assert.equal(grantStolenLoot(s, "royal-silverware"), false);

  const reloaded = parseSave(JSON.stringify(s))!;
  assert.ok(reloaded);
  assert.equal(grantStolenLoot(reloaded, "royal-silverware"), false);

  // #49 & #37 Active/capped consumables reject duplicate purchase without spending coins
  const temper1 = purchaseTownItem(s, "forge-temper");
  assert.equal(temper1.ok, true);
  const coinsAfterTemper = s.beadCoins!;
  const temper2 = purchaseTownItem(s, "forge-temper");
  assert.equal(temper2.ok, false);
  assert.equal(s.beadCoins, coinsAfterTemper);

  const fuse1 = purchaseTownItem(s, "boon-fuse");
  assert.equal(fuse1.ok, true);
  const coinsAfterFuse = s.beadCoins!;
  const fuse2 = purchaseTownItem(s, "boon-fuse");
  assert.equal(fuse2.ok, false);
  assert.equal(s.beadCoins, coinsAfterFuse);

  assert.equal(purchaseTownItem(s, "ale-flask").ok, true);
  assert.equal(purchaseTownItem(s, "ale-flask").ok, true);
  const coinsFullFlask = s.beadCoins!;
  assert.equal(purchaseTownItem(s, "ale-flask").ok, false);
  assert.equal(s.beadCoins, coinsFullFlask);
});

test("#66, #44, #45, #65 东坡助阵跨 25 授勋星徽、TownController reset/defeat 清零时钟与刺客", () => {
  const s = fresh();
  s.outlandGateUnlocked = true;
  s.town!.reputation = 20;
  const assist = createEastSlopeAssistState(s);
  assert.equal(assist.phase, "east-assist");
  for (const mob of assist.mobs) {
    mob.hp = 1;
  }
  let winEvent: { signetGranted?: boolean } | undefined;
  for (const mob of assist.mobs) {
    const res = applyHeroStrikeToEastRift(
      assist,
      {
        left: mob.x - 40,
        right: mob.x + 40,
        top: mob.y - 80,
        bottom: mob.y + 20,
      },
      2,
      1,
      "exterior",
      5.0,
      s,
    );
    const ev = res.events.find((e) => e.type === "eastAssistWon");
    if (ev && ev.type === "eastAssistWon") winEvent = ev;
  }
  assert.equal(s.town!.reputation, 28);
  assert.equal(hasSiviStarSignet(s), true);
  assert.equal(winEvent?.signetGranted, true);

  // #44, #45, #65: step clockSec high + activate gateSlammedUntil + activate assassin
  const ctrl = new TownController(null);
  ctrl.stepCombat(0.016, 120.0, -1400, TOWN_STREET_Y, s, true);
  ctrl.wanted.gateSlammedUntil = 124.5;
  ctrl.westAssassin.phase = "active";
  ctrl.westAssassin.cooldownUntil = 190;

  // Defeat resets westAssassin (#45)
  ctrl.handleDefeat(s);
  assert.equal(ctrl.westAssassin.phase, "idle");

  // Reset clears clockSec, gateSlammedUntil, and cooldowns (#44, #65)
  ctrl.reset("exterior", false, s);
  assert.equal(ctrl.wanted.gateSlammedUntil, -999);
  assert.equal(ctrl.westAssassin.cooldownUntil, 0);
});

test("#47, #35, #53 挂起祝福种子序列化、博物志挑战咏唱时长、BGM 淡出轨道同步受音量控制", () => {
  const s = fresh();
  s.pendingBoonSeeds = [26, 52];
  const roundTrip = parseSave(JSON.stringify(s))!;
  assert.deepEqual(roundTrip.pendingBoonSeeds, [26, 52]);

  // #35 Codex entry includes Normal & Challenge chant durations
  const entries = buildCodexEntries(
    { ...fresh(), bestiary: { "boss:elf-princess": 1 } },
    { started: true, previewTrack: null, maxAirJumps: 1 },
  );
  const princessEntry = entries.find((e) => e.id === "boss:elf-princess")!;
  assert.ok(princessEntry.tactics.includes("0.95s/0.80s"));
  assert.ok(princessEntry.tactics.includes("0.85s/0.72s"));

  // #53 Outgoing crossfade channel responds dynamically to setMix bgmVolume changes
  const fakeAudios: { volume: number; paused: boolean; currentTime: number; src: string; loop: boolean; preload: string; play: () => Promise<void>; pause: () => void }[] = [];
  const origAudio = (globalThis as { Audio?: unknown }).Audio;
  (globalThis as { Audio?: unknown }).Audio = class MockAudio {
    volume = 0;
    paused = true;
    currentTime = 0;
    preload = "none";
    loop = true;
    src: string;
    constructor(src: string) {
      this.src = src;
      fakeAudios.push(this);
    }
    play() {
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  };
  try {
    const player = new BgmPlayer();
    player.unlock();
    player.setMix({ muted: false, bgmVolume: 1.0 });
    player.sync({ track: "theme", intensity: "normal", ducked: false });
    player.tick(0.1);
    const themeAudio = fakeAudios[0];
    assert.ok(themeAudio.volume > 0);
    // Crossfade to s1, putting themeAudio on outgoing channel
    player.sync({ track: "s1", intensity: "normal", ducked: false });
    player.setMix({ muted: false, bgmVolume: 0.1 });
    assert.ok(
      themeAudio.volume <= 0.15,
      `Expected faded outgoing audio <= 0.15 when bgmVolume=0.1, got ${themeAudio.volume}`,
    );
  } finally {
    (globalThis as { Audio?: unknown }).Audio = origAudio;
  }
});

test("源码结构回归：#36, #39, #42/#61, #43, #46, #48, #52, #54, #55, #56/#57, #60, #62, #67, #68", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const mainTs = fs.readFileSync(path.join(root, "src/main.ts"), "utf8");
  const auraTs = fs.readFileSync(path.join(root, "src/hero-aura.ts"), "utf8");

  // #36 manhole updates safe before persist
  assert.ok(mainTs.includes("this.safe = { x: -3350, y: TOWN_SEWER_Y };"));
  // #39 / #22 boonFuse checks synergyCandidate before marking pending and consumes only in chooseBoon
  assert.ok(mainTs.includes("if (synergyCandidate) {\r\n      pendingBoonFuse = true;") || mainTs.includes("if (synergyCandidate) {\n      pendingBoonFuse = true;"));
  assert.ok(mainTs.includes("if (pendingBoonFuse && save.town) {\r\n    save.town.boonFuse = false;") || mainTs.includes("if (pendingBoonFuse && save.town) {\n    save.town.boonFuse = false;"));
  // #42 / #61 storm-bolt & arrow-rain carry damage and pass to this.damage
  assert.ok(mainTs.includes("p.damage ?? 1"));
  assert.ok(mainTs.includes("bolt.damage ?? 1"));
  assert.ok(mainTs.includes("h.damage ?? 1"));
  // #43 frost-pulse requires this.hurtAt !== prevHurtAt
  assert.ok(mainTs.includes('h.kind === "frost-pulse" &&\r\n          this.hurtAt !== prevHurtAt') || mainTs.includes('h.kind === "frost-pulse" &&\n          this.hurtAt !== prevHurtAt'));
  // #46 shardApplied prevents breaking props from wasting assassin shadow strike
  assert.ok(mainTs.includes("if (shardApplied && shardBonus > 0)"));
  // #52 Tab only prevents default for in-game pause toggle
  assert.equal(mainTs.includes('if (["Tab", "Escape"].includes(e.code))'), false);
  // #54 KeyY rejects ctrl/meta/alt
  assert.ok(mainTs.includes('e.code === "KeyY" &&\r\n    mode === "play" &&\r\n    !e.ctrlKey') || mainTs.includes('e.code === "KeyY" &&\n    mode === "play" &&\n    !e.ctrlKey'));
  // #62 groundWaves lower bound
  assert.ok(mainTs.includes("this.y <= w.y + 36"));
  // #67 Outland guideObjective & outlandPlatforms
  assert.ok(mainTs.includes('id: "outland-shaft"'));
  assert.ok(mainTs.includes("isInOutland(this.x)\r\n        ? outlandPlatforms") || mainTs.includes("isInOutland(this.x)\n        ? outlandPlatforms"));
  // #68 parryWindow passed via HeroPose
  assert.ok(auraTs.includes("pose.parryWindow ?? PARRY_WINDOW"));
  assert.ok(mainTs.includes("get parryWindow()"));

  // #67 Outland HUD quest-banner renders cleanly with guideEnabled=true and guide.room=6
  const s = fresh();
  const hud = buildHudMarkup({
    mode: "play",
    tab: "旅程",
    save: s,
    stored: null,
    selectedDifficulty: "normal",
    prefs: { muted: false, bgmVolume: 0.5, quality: "dream", shake: true },
    clockNow: 1000,
    toastText: "",
    toastUntil: 0,
    ending: null,
    gradeBanner: null,
    boonChoices: null,
    princessChoice: null,
    moonDeerDialog: null,
    townDialog: null,
    townPanel: null,
    codexState: {
      category: "all",
      selectedId: "",
      query: "",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    codexEntries: [],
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
      encounterCleared: new Set(),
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
  });
  assert.ok(hud.markup.includes("极渊外域"));
  assert.ok(hud.markup.includes("极渊竖井 · 下潜 B2"));
});
