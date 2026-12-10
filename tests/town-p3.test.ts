import assert from "node:assert/strict";
import test from "node:test";
import { analyzePlayerDeeds } from "../src/content/moon-deer-cutscene.ts";
import { buildHudMarkup } from "../src/game/hud.ts";
import { defaultTownSave, fresh } from "../src/state.ts";
import { buildTownNpcDialogue } from "../src/town/dialogue.ts";
import {
  TOWN_INTEL_CATALOG,
  TOWN_SHOP_ITEMS,
  acceptBounty,
  claimBounty,
  grantTownIntel,
  purchaseTownItem,
  sellTownIntel,
} from "../src/town/economy.ts";
import {
  TOWN_DISCOVERY_KEYS,
  TOWN_LANDMARKS,
} from "../src/town/level.ts";
import {
  effectiveIntelPayout,
  effectiveShopPrice,
  grantSiviStarSignetIfEligible,
  hasSiviStarSignet,
  townReputationMeta,
  townReputationTier,
} from "../src/town/reputation.ts";

test("P3 西维声望 4 阶判定与动态商店定价", () => {
  assert.equal(townReputationTier(-15), "notorious");
  assert.equal(townReputationMeta(-10).label, "暗影恶名");
  assert.equal(townReputationTier(0), "neutral");
  assert.equal(townReputationMeta(0).label, "寻常行旅");
  assert.equal(townReputationTier(10), "trusted");
  assert.equal(townReputationMeta(15).label, "驿镇贵客");
  assert.equal(townReputationTier(25), "honored");
  assert.equal(townReputationMeta(30).label, "北境星勋");

  const pommel = TOWN_SHOP_ITEMS.find((i) => i.id === "sivi-pommel")!;
  const ale = TOWN_SHOP_ITEMS.find((i) => i.id === "mist-ale")!;
  const lockpick = TOWN_SHOP_ITEMS.find((i) => i.id === "shadow-lockpick")!;

  const s = fresh();
  s.town = { ...defaultTownSave(), reputation: 25 };
  assert.deepEqual(effectiveShopPrice(pommel, s), {
    price: 9,
    note: "星勋优待 -25%",
  });
  assert.deepEqual(effectiveShopPrice(ale, s), {
    price: 0,
    note: "星勋礼敬 · 免费",
  });

  s.beadCoins = 9;
  const boughtPommel = purchaseTownItem(s, "sivi-pommel");
  assert.equal(boughtPommel.ok, true);
  assert.equal(boughtPommel.paid, 9);
  assert.equal(s.beadCoins, 0);

  // 星勋档麦酒即使 0 珠币也可免费畅饮
  const freeAle = purchaseTownItem(s, "mist-ale");
  assert.equal(freeAle.ok, true);
  assert.equal(freeAle.paid, 0);

  // 贵客档 (-15%)
  s.town.reputation = 10;
  assert.deepEqual(effectiveShopPrice(pommel, s), {
    price: 10,
    note: "贵客礼遇 -15%",
  });

  // 暗影恶名档：正店 +20%，黑市 -20%
  s.town.reputation = -15;
  assert.deepEqual(effectiveShopPrice(pommel, s), {
    price: 15,
    note: "戒备加价 +20%",
  });
  assert.deepEqual(effectiveShopPrice(lockpick, s), {
    price: 7,
    note: "黑市暗誉 -20%",
  });
});

test("P3 第 5 条密报《失龙三十五年王庭密诏副本》、声望溢价与北境星徽自动授勋", () => {
  const edict = TOWN_INTEL_CATALOG.find((e) => e.id === "sivi-dragon-edict");
  assert.ok(edict);
  assert.equal(TOWN_INTEL_CATALOG.length, 5);

  const s = fresh();
  s.town = { ...defaultTownSave(), reputation: 12 };
  grantTownIntel(s, "sivi-dragon-edict");

  // trusted 呈交官府额外 +2 珠币，并使声望跨过 25 门槛触发星徽授勋
  assert.equal(effectiveIntelPayout(edict, "manor", s), edict.manorPay + 2);
  const sold = sellTownIntel(s, "sivi-dragon-edict", "manor");
  assert.equal(sold.ok, true);
  assert.equal(sold.payout, edict.manorPay + 2);
  assert.equal(sold.signetGranted, true);
  assert.equal(hasSiviStarSignet(s), true);

  // 幂等性：再次判定不会重复授勋
  assert.equal(grantSiviStarSignetIfEligible(s), false);

  // 通过悬赏跨过 25 门槛同样可授勋
  const sb = fresh();
  sb.town = { ...defaultTownSave(), reputation: 18, bellRung: true };
  acceptBounty(sb, "bounty-bell-echo");
  const claimed = claimBounty(sb, "bounty-bell-echo");
  assert.equal(claimed.ok, true);
  assert.equal(claimed.signetGranted, true);
  assert.equal(hasSiviStarSignet(sb), true);
});

test("P3 深度室内地标、6 区探索里程碑、多阶 NPC 对话与月之鹿塞蕾娜跨界吐槽", () => {
  const landmarkIds = new Set(TOWN_LANDMARKS.map((l) => l.id));
  assert.ok(landmarkIds.has("manor-basement-vault"));
  assert.ok(landmarkIds.has("tavern-inn-desk"));
  assert.ok(landmarkIds.has("sewer-stash"));
  assert.equal(TOWN_DISCOVERY_KEYS.length, 6);

  // NPC 4 阶声望对话分支可用
  const honoredSave = fresh();
  honoredSave.town = { ...defaultTownSave(), reputation: 28 };
  const dlg = buildTownNpcDialogue("guard-east-1", honoredSave);
  assert.ok(dlg.nodes[0]?.text.includes("西维北境星徽"));

  // 月之鹿塞蕾娜在低优先习惯分支中能感知主角先偷逛过晨雾驿镇
  const deerSave = fresh();
  deerSave.town = { ...defaultTownSave(), gateOpened: true, bellRung: true };
  const insight = analyzePlayerDeeds(deerSave);
  assert.equal(insight.habitId, "town-wanderer");
  assert.ok(insight.habitText.includes("西维边镇"));
});

test("P3 HUD 渲染西维声望阶层徽章、动态折扣标签与北境星徽心数栏位", () => {
  const s = fresh();
  s.town = {
    ...defaultTownSave(),
    gateOpened: true,
    reputation: 25,
    purchasedItems: ["sivi-star-signet"],
  };
  const { markup } = buildHudMarkup({
    scene: {
      started: true,
      clock: 5,
      healAt: -10,
      pickupAt: -10,
      pickupCount: 0,
      x: -1800,
      y: 1260,
      hp: 6,
      maxHp: 6,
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
      townDistrict: "山麓露天市集",
      townPlane: "exterior",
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
    townPanel: {
      kind: "shop",
      shopId: "blacksmith",
      title: "山麓铁匠铺 · 乌尔夫",
      subtitle: "锻钢军备",
      coins: 20,
      reputation: 25,
      reputationTierLabel: "北境星勋",
      reputationTone: "honored",
      items: [
        {
          ...TOWN_SHOP_ITEMS.find((i) => i.id === "sivi-pommel")!,
          owned: false,
          affordable: true,
          effectivePrice: 9,
          priceNote: "星勋优待 -25%",
        },
      ],
    },
  });

  assert.ok(markup.includes("sivi-signet-badge"));
  assert.ok(markup.includes("北境星勋"));
  assert.ok(markup.includes("星勋优待 -25%"));
  assert.ok(markup.includes("购置 · 9 珠币"));
});
