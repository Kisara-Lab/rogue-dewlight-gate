import assert from "node:assert/strict";
import test from "node:test";
import { SKIN_PARTS } from "../src/content/skin-registry.ts";
import { CIVIC_SKIN_PARTS } from "../src/content/civic-registry.ts";
import {
  analyzePlayerDeeds,
  buildMoonDeerScript,
} from "../src/content/moon-deer-cutscene.ts";
import { TownController } from "../src/town/controller.ts";
import {
  acceptBounty,
  claimBounty,
  fenceStolenLoot,
  getFenceableLoot,
  getShopItems,
  grantStolenLoot,
  grantTownIntel,
  isBountyReady,
  purchaseTownItem,
  sellTownIntel,
  TOWN_BOUNTIES,
} from "../src/town/economy.ts";
import {
  createTownEtiquetteState,
  getNpcEtiquetteReaction,
  handleTownLeftClickDown,
  handleTownLeftHold,
  sheathSword,
  stepEtiquette,
  syncEtiquetteOnLocation,
} from "../src/town/etiquette.ts";
import {
  isValidTownPosition,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
  townBoundsForPlane,
  townPlatformsForPlane,
} from "../src/town/level.ts";
import {
  townNpcPortraitSvg,
  type TownPortraitKind,
} from "../src/town/portraits.ts";
import {
  bindClerkThroughWindow,
  createTownStealthState,
  stepClocktowerScry,
  stepTownStealth,
  triggerBellLure,
  tryDashBreakWindow,
} from "../src/town/stealth.ts";
import {
  applyHeroStrikeToCellar,
  createTownCellarState,
  stepCellarMobs,
} from "../src/town/cellar.ts";
import {
  applyHeroStrikeToEastRift,
  createEastSlopeAssistState,
  getDynamicNpcOverride,
  resolveVanguardPhase,
} from "../src/town/vanguard-schedule.ts";
import { fresh, defaultTownSave, grantBeadCoins } from "../src/state.ts";

test("action-a 主图集冻结在 222 部件且 action-a-civic 扩展至 39 部件（含执政官及 12 张情绪立绘）", () => {
  assert.equal(SKIN_PARTS.length, 222);
  assert.equal(CIVIC_SKIN_PARTS.length, 39);
  assert.ok(CIVIC_SKIN_PARTS.includes("archonHead"));
  assert.ok(CIVIC_SKIN_PARTS.includes("archonTorso"));
  const portraitKinds: TownPortraitKind[] = [
    "sivi-guard",
    "sivi-archer",
    "sivi-mage",
    "sivi-captain",
    "sivi-scout",
    "blacksmith",
    "bartender",
    "smuggler",
    "villager",
    "clerk",
    "archon",
    "serena-mirror",
  ];

  for (const kind of portraitKinds) {
    const neutral = townNpcPortraitSvg(kind, "neutral");
    const smug = townNpcPortraitSvg(kind, "smug");
    assert.ok(neutral.startsWith("<svg"));
    assert.ok(smug.startsWith("<svg"));
    if (kind !== "serena-mirror") {
      assert.notEqual(neutral, smug);
    }
  }
});

test("P1 立体跑酷台阶与街角井盖开启后的物理通行豁口", () => {
  const closed = townPlatformsForPlane("exterior", false);
  const opened = townPlatformsForPlane("exterior", true);

  assert.ok(closed.some((p) => p.x === -1850 && p.y === 1120));
  assert.ok(
    townPlatformsForPlane("manor", false).some(
      (p) => p.x === -4120 && p.y === 930,
    ),
  );
  assert.ok(closed.some((p) => p.x === -4900 && p.y === TOWN_STREET_Y && p.w === 3750));
  assert.ok(!opened.some((p) => !p.oneWay && p.x < -3350 && p.x + p.w > -3350));
  assert.ok(opened.some((p) => p.x === -4900 && p.w === 1516 && p.y === TOWN_STREET_Y));
  assert.ok(
    opened.some(
      (p) => p.x === -3384 && p.w === 68 && p.y === TOWN_STREET_Y && p.oneWay === true,
    ),
  );
  assert.ok(opened.some((p) => p.x === -3316 && p.w === 2166 && p.y === TOWN_STREET_Y));

  const manorBounds = townBoundsForPlane("manor", true);
  assert.equal(
    isValidTownPosition(manorBounds.maxX - 20, TOWN_MANOR_BASEMENT_Y, "manor"),
    true,
  );
  assert.equal(isValidTownPosition(-3350, TOWN_STREET_Y, "exterior"), true);
});

test("P2 收剑礼仪：进镇收剑、双击或长按拔剑、NPC 分化反应与收剑复原", () => {
  const st = createTownEtiquetteState();
  const enter = syncEtiquetteOnLocation(st, true, "exterior", 0, false, false);
  assert.equal(enter.autoSheathed, true);
  assert.equal(st.swordDrawn, false);

  const single = handleTownLeftClickDown(st, 10.0);
  assert.equal(single.allowAttack, false);
  assert.equal(single.justDrew, false);

  const dbl = handleTownLeftClickDown(st, 10.22);
  assert.equal(dbl.allowAttack, false);
  assert.equal(dbl.justDrew, true);
  assert.equal(st.swordDrawn, true);

  const followSwing = handleTownLeftClickDown(st, 10.45);
  assert.equal(followSwing.allowAttack, true);
  assert.equal(followSwing.justDrew, false);

  assert.equal(
    getNpcEtiquetteReaction("guard-east-1", -1420, -1450, st, 0),
    "alert",
  );
  assert.equal(
    getNpcEtiquetteReaction("villager-mira", -1900, -1850, st, 0),
    "retreat",
  );
  assert.equal(
    getNpcEtiquetteReaction("villager-mira", -1900, -3200, st, 0),
    "calm",
  );

  const idleSheath = stepEtiquette(st, 19.0, 10.22, 0, false, false);
  assert.equal(idleSheath.sheathedNow, true);
  assert.equal(st.swordDrawn, false);

  const holdEarly = handleTownLeftHold(st, 0.2, true, 20.0);
  assert.equal(holdEarly.justDrew, false);
  const holdDraw = handleTownLeftHold(st, 0.25, true, 20.25);
  assert.equal(holdDraw.justDrew, true);
  assert.equal(st.swordDrawn, true);

  sheathSword(st);
  assert.equal(st.swordDrawn, false);
});

test("P2 四店经济闭环：铁匠淬火/祝福引信/披风剑光染色 + 法师第四店 + 黑市销赃 + 第五号酒窖悬赏", () => {
  const s = fresh();
  grantBeadCoins(s, 80);

  assert.equal(getShopItems("mage").length, 2);
  assert.ok(purchaseTownItem(s, "forge-temper").ok);
  assert.equal(s.town?.pendingTemper, true);
  assert.ok(purchaseTownItem(s, "boon-fuse").ok);
  assert.equal(s.town?.boonFuse, true);
  assert.ok(purchaseTownItem(s, "dye-crimson").ok);
  assert.equal(s.town?.cloakDye, "crimson");
  assert.equal(s.town?.bladeDye, "amber-flame");
  assert.ok(purchaseTownItem(s, "ale-flask").ok);
  assert.equal(s.town?.portableAleFlask, 1);
  assert.ok(purchaseTownItem(s, "star-tincture").ok);
  assert.ok(purchaseTownItem(s, "arcane-lens-polish").ok);

  assert.equal(grantTownIntel(s, "manor-tariff-ledger"), true);
  const mageSale = sellTownIntel(s, "manor-tariff-ledger", "mage");
  assert.equal(mageSale.ok, true);
  assert.ok(mageSale.payout >= 15);
  assert.equal(mageSale.repDelta, 2);

  assert.equal(grantStolenLoot(s, "royal-silverware"), true);
  assert.equal(getFenceableLoot(s).length, 1);
  const fence = fenceStolenLoot(s, "royal-silverware");
  assert.equal(fence.ok, true);
  assert.equal(fence.payout, 8);
  assert.equal(getFenceableLoot(s).length, 0);

  assert.equal(TOWN_BOUNTIES.length, 5);
  assert.equal(acceptBounty(s, "bounty-cellar-rats"), true);
  assert.equal(isBountyReady(s, "bounty-cellar-rats"), false);

  const cellar = createTownCellarState(false);
  assert.equal(cellar.mobs.length, 3);
  const stepEvs = stepCellarMobs(cellar, 0.1, 1.0, -2920, TOWN_SEWER_Y, "sewer");
  assert.ok(Array.isArray(stepEvs));

  const strike = applyHeroStrikeToCellar(
    cellar,
    { left: -3000, right: -2600, top: TOWN_SEWER_Y - 120, bottom: TOWN_SEWER_Y + 40 },
    10,
    1,
    "sewer",
    2.0,
    s,
  );
  assert.equal(strike.hits, 3);
  assert.equal(s.town?.cellarCleared, true);
  assert.equal(isBountyReady(s, "bounty-cellar-rats"), true);
  const claimed = claimBounty(s, "bounty-cellar-rats");
  assert.equal(claimed.ok, true);
  assert.equal(claimed.rewardCoins, 6);
});

test("P3 潜入侦察全路径：打盹循环、金色疑心报警、藤蔓隔窗束缚、冲刺破彩窗、钟声调虎离山、钟楼月镜与无前置四解法", () => {
  const stealth = createTownStealthState();
  const s = fresh();
  s.town = { ...defaultTownSave(), gateOpened: true, reputation: -15 };

  // Notorious front-door entry escalates suspicion rapidly to alarm
  let alarmed = false;
  for (let i = 0; i < 40; i++) {
    const evs = stepTownStealth(stealth, 0.1, 7 + i * 0.1, -3950, TOWN_SECOND_Y, "manor", s, 0);
    if (evs.some((e) => e.type === "suspicionAlarm")) {
      alarmed = true;
      break;
    }
  }
  assert.equal(alarmed, true);

  // Bell lure clears suspicion and keeps clerk lured for 22s
  stealth.suspicion = 70;
  triggerBellLure(stealth, 20);
  stepTownStealth(stealth, 0.1, 25, -3950, TOWN_SECOND_Y, "manor", s, 0);
  assert.equal(stealth.clerkState, "lured");

  // Bind clerk cleanly through window without alert
  const bound = bindClerkThroughWindow(stealth, -3650, TOWN_SECOND_Y, "exterior", 50);
  assert.equal(bound, true);
  assert.equal(stealth.clerkState, "bound");

  // Dash break stained glass window switches exterior <-> manor
  const glassEv = tryDashBreakWindow(stealth, -3640, TOWN_SECOND_Y, "exterior", 52, s);
  assert.equal(glassEv?.type, "windowShatter");
  assert.equal(s.town.windowBroken, true);

  // Clocktower overlook without Moon Mirror emits foreshadow hint
  const noMirrorHint = stepClocktowerScry(stealth, 0.2, 60, -4220, 560, "exterior", true, s);
  assert.equal(noMirrorHint?.type, "missingMirrorHint");

  // With Moon Mirror, channeling completes clocktower-overlook scry and grants intel
  s.moonMirror = true;
  let completed = false;
  for (let i = 0; i < 20; i++) {
    const ev = stepClocktowerScry(stealth, 0.15, 65 + i * 0.15, -4220, 560, "exterior", true, s);
    if (ev?.type === "scryComplete") {
      completed = true;
      assert.equal(ev.spot.id, "clocktower-overlook");
      assert.equal(ev.intelAdded, true);
      break;
    }
  }
  assert.equal(completed, true);

  // 4-way unordered access works without Moon Mirror
  const ctrl = new TownController();
  for (const setup of [
    (sv: ReturnType<typeof fresh>) => {
      sv.town = { ...defaultTownSave(), purchasedItems: ["shadow-lockpick"] };
    },
    (sv: ReturnType<typeof fresh>) => {
      sv.town = { ...defaultTownSave(), bellRepairPass: true };
    },
    (sv: ReturnType<typeof fresh>) => {
      sv.town = { ...defaultTownSave(), tobyDrunk: true };
    },
    (sv: ReturnType<typeof fresh>) => {
      sv.town = { ...defaultTownSave(), bellRung: true };
    },
  ]) {
    const sv = fresh();
    setup(sv);
    assert.equal(sv.moonMirror, false);
    assert.equal(ctrl.hasManorAccess(sv, true), true);
  }
});

test("P4 勇者三人组进度换位（望风崖 / 东坡助阵）与塞蕾娜边镇高优先级毒舌（无阿拉伯数字）", () => {
  const s = fresh();
  assert.equal(resolveVanguardPhase(s), "tavern");

  s.clearedBosses.push("dew-crown");
  assert.equal(resolveVanguardPhase(s), "waystone");
  assert.equal(getDynamicNpcOverride("hero-captain", s)?.x, -5320);

  s.outlandGateUnlocked = true;
  assert.equal(resolveVanguardPhase(s), "east-assist");
  assert.equal(getDynamicNpcOverride("hero-captain", s)?.x, -860);

  const assist = createEastSlopeAssistState(s);
  assert.equal(assist.mobs.length, 2);
  const hit = applyHeroStrikeToEastRift(
    assist,
    { left: -620, right: -380, top: 1020, bottom: 1240 },
    10,
    1,
    "exterior",
    5,
    s,
  );
  assert.equal(hit.hits, 2);
  assert.equal(s.town?.eastSlopeDefended, true);

  // Seren's moon-deer script should surface town-wanderer early & avoid Arabic digits
  s.beads = Array.from({ length: 65 }, (_, i) => `b-${i}`);
  s.town = {
    ...defaultTownSave(),
    gateOpened: true,
    wantedPeak: 3,
    captainRepelled: true,
    tobyDrunk: true,
    eastSlopeDefended: true,
    stolenLoot: ["royal-silverware"],
  };
  const insight = analyzePlayerDeeds(s);
  assert.equal(insight.habitId, "town-wanderer");
  const script = buildMoonDeerScript(s);
  assert.ok(script.length > 0);
  for (const node of script) {
    assert.equal(/\d/.test(node.text), false, `Arabic digit found in ${node.id}: ${node.text}`);
  }
});
