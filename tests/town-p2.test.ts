import assert from "node:assert/strict";
import test from "node:test";
import { buildHudMarkup } from "../src/game/hud.ts";
import { collect, fresh, grantBeadCoins, parseSave, spendBeadCoins } from "../src/state.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
  pickTownRumor,
} from "../src/town/dialogue.ts";
import {
  TOWN_BOUNTIES,
  acceptBounty,
  claimBounty,
  getShopItems,
  getUnsoldIntel,
  grantTownIntel,
  isBountyReady,
  purchaseTownItem,
  sellTownIntel,
} from "../src/town/economy.ts";
import { TOWN_NPC_PLACEMENTS, TOWN_SCRY_SPOTS } from "../src/town/level.ts";
import { townNpcPortraitSvg } from "../src/town/portraits.ts";

test("双账本钱包 spendBeadCoins 只扣除 beadCoins 且永不改写 beads 收集记录", () => {
  const s = fresh();
  collect(s, "b-1");
  collect(s, "b-2");
  collect(s, "b-3");
  assert.equal(s.beads.length, 3);
  assert.equal(s.beadCoins, 3);

  assert.equal(spendBeadCoins(s, 5), false);
  assert.equal(spendBeadCoins(s, 2), true);
  assert.equal(s.beadCoins, 1);
  assert.equal(s.beads.length, 3);

  grantBeadCoins(s, 9);
  assert.equal(s.beadCoins, 10);

  const reloaded = parseSave(JSON.stringify(s));
  assert.equal(reloaded?.beadCoins, 10);
  assert.equal(reloaded?.beads.length, 3);
});

test("三间小镇商店（铁匠/酒馆/黑市）购买校验、永久器物防重购与消耗品可复购", () => {
  const s = fresh();
  s.beadCoins = 30;

  assert.ok(getShopItems("blacksmith").length >= 3);
  assert.ok(getShopItems("tavern").length >= 3);
  assert.equal(getShopItems("mage").length, 2);
  assert.equal(getShopItems("blackmarket").length, 3);

  // 永久武器配件不可重复购买
  assert.equal(purchaseTownItem(s, "sivi-pommel").ok, true);
  assert.equal(s.beadCoins, 18);
  assert.equal(purchaseTownItem(s, "sivi-pommel").ok, false);
  assert.equal(s.beadCoins, 18);

  // 消耗品可以重复购买
  assert.equal(purchaseTownItem(s, "mist-ale").ok, true);
  assert.equal(purchaseTownItem(s, "mist-ale").ok, true);
  assert.equal(s.beadCoins, 12);
});

test("双面情报交易分流（黑市高价降声望 vs 府邸升声望）与灰鼠暗印 +25% 加成", () => {
  const s = fresh();
  s.beadCoins = 0;

  assert.equal(grantTownIntel(s, "manor-tariff-ledger"), true);
  assert.equal(grantTownIntel(s, "manor-tariff-ledger"), false);
  assert.equal(getUnsoldIntel(s).length, 1);

  // Sell to Manor (+9 coins, +12 rep)
  const manorSale = sellTownIntel(s, "manor-tariff-ledger", "manor");
  assert.equal(manorSale.ok, true);
  assert.equal(manorSale.payout, 9);
  assert.equal(s.beadCoins, 9);
  assert.equal(s.town?.reputation, 12);

  // With Smuggler Pass (+25%), sell carriage whisper to Black Market (ceil(15 * 1.25) = 19, rep -5)
  s.town!.purchasedItems.push("smuggler-pass");
  grantTownIntel(s, "moon-mirror-carriage-whisper");
  const bmSale = sellTownIntel(s, "moon-mirror-carriage-whisper", "blackmarket");
  assert.equal(bmSale.ok, true);
  assert.equal(bmSale.payout, 19);
  assert.equal(s.beadCoins, 28);
  assert.equal(s.town?.reputation, 7);
});

test("全部 5 份悬赏委托接取、达成检验与领赏发放珠币正常工作", () => {
  const s = fresh();
  assert.equal(TOWN_BOUNTIES.length, 5);
  for (const b of TOWN_BOUNTIES) {
    assert.equal(acceptBounty(s, b.id), true);
    assert.equal(isBountyReady(s, b.id), false);
  }
  s.town!.bellRung = true;
  assert.equal(isBountyReady(s, "bounty-bell-echo"), true);
  const claim = claimBounty(s, "bounty-bell-echo");
  assert.equal(claim.ok, true);
  assert.equal(claim.rewardCoins, 6);
  assert.equal(s.beadCoins, 6);
  assert.equal(claimBounty(s, "bounty-bell-echo").ok, false);
});

test("12 名镇内 NPC 对话脚本、SVG 肖像与 3 处月之镜刺探台词生成完整有效", () => {
  const s = fresh();
  s.moonMirror = true;
  s.outlandSeal = true;
  s.clearedBosses = ["dew-crown"];
  for (const npc of TOWN_NPC_PLACEMENTS) {
    const bundle = buildTownNpcDialogue(npc.id, s);
    assert.ok(bundle.nodes.length >= 1);
    const svg = townNpcPortraitSvg(bundle.portrait, "neutral");
    assert.ok(svg.includes("<svg"));
  }
  for (const spot of TOWN_SCRY_SPOTS) {
    const scry = buildMoonMirrorScryDialogue(spot.id, s);
    assert.equal(scry.nodes.length, 2);
    assert.equal(scry.intelId, spot.intelId);
  }
});

test("buildHudMarkup 正确渲染商店弹窗与小镇 NPC 对话遮罩", () => {
  const s = fresh();
  s.beadCoins = 20;
  const { markup } = buildHudMarkup({
    mode: "play",
    tab: "map",
    save: s,
    stored: s,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: {
      kind: "shop",
      shopId: "blacksmith",
      title: "山麓铁匠铺 · 乌尔夫",
      subtitle: "测试",
      coins: 20,
      reputation: 0,
      items: getShopItems("blacksmith").map((item) => ({
        ...item,
        owned: false,
        affordable: true,
      })),
    },
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
  });
  assert.ok(markup.includes("town-modal-overlay"));
  assert.ok(markup.includes("蓝银剑首配重"));
  assert.ok(markup.includes("data-town-buy=\"sivi-pommel\""));
});

test("M1/M3 回归：未揭榜悬赏不可直接领赏、HUD 仅在已接取且就绪时渲染领赏按钮、麦酒传闻随局势变化", () => {
  // 1. 条件已满足但未揭榜接取 -> claimBounty 必须拒绝
  const s = fresh();
  s.town!.bellRung = true;
  assert.equal(isBountyReady(s, "bounty-bell-echo"), true);
  const rejected = claimBounty(s, "bounty-bell-echo");
  assert.equal(rejected.ok, false);
  assert.equal(rejected.rewardCoins, 0);
  assert.equal(s.beadCoins, 0);
  assert.ok(rejected.reason?.includes("揭榜接取"));

  // 2. HUD 悬赏弹窗：ready 但 !active 时应显示接取按钮，而非 data-bounty-claim
  const hudUnclaimed = buildHudMarkup({
    mode: "play",
    tab: "map",
    save: s,
    stored: s,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: {
      kind: "bounties",
      title: "招贤悬赏告示板",
      subtitle: "未接取不得直接领赏",
      coins: 0,
      reputation: 0,
      bounties: [
        {
          ...TOWN_BOUNTIES[0],
          active: false,
          completed: false,
          ready: true,
        },
        {
          ...TOWN_BOUNTIES[1],
          active: true,
          completed: false,
          ready: true,
        },
      ],
    },
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
  });
  assert.ok(hudUnclaimed.markup.includes('data-bounty-accept="bounty-bell-echo"'));
  assert.ok(!hudUnclaimed.markup.includes('data-bounty-claim="bounty-bell-echo"'));
  assert.ok(hudUnclaimed.markup.includes('data-bounty-claim="bounty-manor-ledger"'));

  // 3. pickTownRumor 返回非空上下文传闻并优先避开已记录旧传闻
  const rSave = fresh();
  rSave.town!.bellRung = true;
  rSave.moonMirror = true;
  const rumor1 = pickTownRumor(rSave);
  assert.ok(rumor1.length > 0);
  assert.ok(rumor1.includes("铜钟"));
  rSave.logs.push(rumor1);
  const rumor2 = pickTownRumor(rSave);
  assert.ok(rumor2.length > 0);
  assert.notEqual(rumor2, rumor1);
  assert.ok(rumor2.includes("月影"));
});
