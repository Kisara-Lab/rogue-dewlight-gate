import { BOON_IDS } from "../boons.ts";
import { t } from "../i18n/index.ts";
import {
  defaultTownSave,
  grantBeadCoins,
  spendBeadCoins,
  type Save,
  type TownSaveState,
} from "../state.ts";
import {
  effectiveIntelPayout,
  effectiveShopPrice,
  grantSiviStarSignetIfEligible,
} from "./reputation.ts";

export type TownShopId = "blacksmith" | "tavern" | "mage" | "blackmarket";

export interface TownLootDef {
  id: string;
  title: string;
  desc: string;
  fenceCoins: number;
  repDelta: number;
}

export interface TownShopItemDef {
  id: string;
  shop: TownShopId;
  name: string;
  price: number;
  kind: "consumable" | "permanent";
  desc: string;
  effectSummary: string;
}

export interface TownIntelDef {
  id: string;
  title: string;
  summary: string;
  blackmarketPay: number;
  manorPay: number;
  blackmarketRep: number;
  manorRep: number;
}

export interface TownBountyDef {
  id: string;
  title: string;
  issuer: string;
  rewardCoins: number;
  rewardRep: number;
  desc: string;
  objectiveHint: string;
  secretNote?: boolean;
}

export const TOWN_SHOP_ITEMS: readonly TownShopItemDef[] = [
  {
    id: "whetstone-oil",
    shop: "blacksmith",
    name: "西维磨剑油",
    price: 4,
    kind: "consumable",
    desc: "山麓铁匠铺调制的淬火灯剑油，抹在刃背可迅速安定露灵与脉息。",
    effectSummary: "立刻回满生命与光能，并附赠 1 层晨露护盾",
  },
  {
    id: "iron-grate-crowbar",
    shop: "blacksmith",
    name: "锻钢撬锁铁梃",
    price: 8,
    kind: "permanent",
    desc: "乌尔夫私下锻造的扁头撬棍，可无声撬开巷口铸铁井盖与暗渠锈铁栅。",
    effectSummary: "永久解锁 · 无声撬开巷口井盖与府邸地下锈栅",
  },
  {
    id: "sivi-pommel",
    shop: "blacksmith",
    name: "蓝银剑首配重",
    price: 12,
    kind: "permanent",
    desc: "依照西维王室制式锻打的平衡剑首配重，令收放剑舞更加省力轻盈。",
    effectSummary: "永久被动 · 全剑舞技能光能消耗降低 10%",
  },
  {
    id: "forge-temper",
    shop: "blacksmith",
    name: "北境精钢炉火淬剑",
    price: 6,
    kind: "consumable",
    desc: "乌尔夫以北境矿炭为灯剑临阵开锋一次，入城/进园挥剑威力陡增。",
    effectSummary: "临战增益 · 门内攻击与剑舞伤害 +1（战败回碑重置）",
  },
  {
    id: "boon-fuse",
    shop: "blacksmith",
    name: "露灵祝福引信",
    price: 8,
    kind: "consumable",
    desc: "嵌着风露结晶的锻造火折，能在门内庭院祭坛引出更契合的祝福共鸣。",
    effectSummary: "临战增益 · 下次门内祝福抉择优先出现双祝福羁绊",
  },
  {
    id: "dye-crimson",
    shop: "blacksmith",
    name: "红枫绯披风 · 琥珀剑光染剂",
    price: 5,
    kind: "consumable",
    desc: "取拉法瑞尔秋枫汁与琥珀矿粉调成的染剂，令旅者披风与剑光如秋焰摇曳。",
    effectSummary: "即时外观 · 披风与灯剑辉光染成炽焰绯红（镇内外生效）",
  },
  {
    id: "dye-sivi",
    shop: "blacksmith",
    name: "西维蓝银披风 · 霜青剑光染剂",
    price: 5,
    kind: "consumable",
    desc: "西维王室军旗同款冷冽蓝银釉彩，兼具夜行隐蔽与剑气霜芒质感。",
    effectSummary: "即时外观 · 披风与灯剑辉光染成西维蓝银（镇内外生效）",
  },
  {
    id: "dye-default",
    shop: "blacksmith",
    name: "晨露清泉洗染布",
    price: 1,
    kind: "consumable",
    desc: "清水浸泡的亚麻拭巾，可随时洗去染剂恢复原本的晨露翡翠辉光。",
    effectSummary: "即时外观 · 恢复默认翡翠披风与晨露剑光",
  },
  {
    id: "mist-ale",
    shop: "tavern",
    name: "晨雾麦芽蜜酒",
    price: 3,
    kind: "consumable",
    desc: "酒馆招牌蜂蜜麦酒，微醺之际也能听见先遣士兵醉后漏出的只言片语。",
    effectSummary: "回复全满生命与光能 + 打听一条镇内近况传闻",
  },
  {
    id: "black-stout",
    shop: "tavern",
    name: "北境烈性黑麦啤",
    price: 4,
    kind: "consumable",
    desc: "酒精浓烈的桶装黑啤。自己喝能添一层露盾，更适合用来灌醉年轻游侠托比。",
    effectSummary: "生命光能回满 +1 护盾，并可请托比痛饮套取路线与暗号",
  },
  {
    id: "traveler-stew",
    shop: "tavern",
    name: "山麓炖肉浓汤",
    price: 5,
    kind: "consumable",
    desc: "铁锅慢炖的北境鹿肉汤，热腾腾下肚后筋骨顿感坚韧。",
    effectSummary: "立刻回满生命与光能，并获得 1 层晨露护盾",
  },
  {
    id: "ale-flask",
    shop: "tavern",
    name: "外带麦酒暖身皮壶",
    price: 7,
    kind: "consumable",
    desc: "灌满浓缩麦蜜的旅用铜口皮壶，可带入门内庭院随时应急饮用。",
    effectSummary: "携带上限 2 壶 · 门内光能不足时按 V 零消耗急救回复 1 点生命与满额光能",
  },
  {
    id: "inn-key",
    shop: "tavern",
    name: "二楼客栈备用铜钥",
    price: 10,
    kind: "permanent",
    desc: "晨雾酒馆二楼南窗房间的黄铜钥匙，可随时在二楼免费整备，并留意窗台风声。",
    effectSummary: "永久解锁 · 酒馆二楼免费整备回满（可无限使用）",
  },
  {
    id: "star-tincture",
    shop: "mage",
    name: "维娜 · 星咏回响魔药",
    price: 5,
    kind: "consumable",
    desc: "宫廷法师维娜按星穹古方调制的浓缩以太露，令魔链与光能瞬间澄明。",
    effectSummary: "立刻注满 100 点光能与全部生命，并附赠 1 层护盾",
  },
  {
    id: "arcane-lens-polish",
    shop: "mage",
    name: "折光星尘擦镜粉",
    price: 9,
    kind: "permanent",
    desc: "维娜秘藏的浮空晶镜拭粉，既能加速月之镜刺探，也能令法师高价收买你的情报。",
    effectSummary: "永久被动 · 向维娜兜售情报额外 +2 珠币，钟楼刺探提速",
  },
  {
    id: "smuggled-crystal",
    shop: "blackmarket",
    name: "走私云晶微粒瓶",
    price: 6,
    kind: "consumable",
    desc: "装满北方浮空航道溢散晶粉的暗封药瓶，黑市里论瓶算价。",
    effectSummary: "立刻注满 100 点光能，并附加 1 层晨露护盾",
  },
  {
    id: "shadow-lockpick",
    shop: "blackmarket",
    name: "暗渠细丝万能匙",
    price: 9,
    kind: "permanent",
    desc: "灰鼠从高庭商队顺来的钢丝套具，足够悄无声息撬开执政官二楼的红木密档柜。",
    effectSummary: "永久解锁 · 可潜入窃取执政官府邸二楼关税密档",
  },
  {
    id: "smuggler-pass",
    shop: "blackmarket",
    name: "灰鼠黑市暗印",
    price: 11,
    kind: "permanent",
    desc: "刻着水纹与旧铜秤的木质凭证，拿着它向黑市出货可省去两成半中介抽水。",
    effectSummary: "永久被动 · 黑市出售情报收益永久提升 25%",
  },
] as const;

export const TOWN_INTEL_CATALOG: readonly TownIntelDef[] = [
  {
    id: "manor-tariff-ledger",
    title: "《北境封山关税暗账》",
    summary: "记载晨雾驿镇暗中向未报备商队抽成云晶矿砂的实录，执政官与黑市都在争相回收。",
    blackmarketPay: 14,
    manorPay: 9,
    blackmarketRep: -5,
    manorRep: 12,
  },
  {
    id: "vanguard-route-memo",
    title: "《西维先遣三人行动密笺》",
    summary: "酒馆二楼凭月之镜窃听到的先遣队暗语：主部队尚在西维大公路徐行，三人奉密令先行探看铁门动静。",
    blackmarketPay: 12,
    manorPay: 8,
    blackmarketRep: -5,
    manorRep: 12,
  },
  {
    id: "moon-mirror-carriage-whisper",
    title: "《王室双马车驾隔空秘闻》",
    summary: "由望风崖以月之镜隔窗映照马车帘幕得来的密谈片段，提及龙蛋古门与王庭暗棋。",
    blackmarketPay: 15,
    manorPay: 10,
    blackmarketRep: -5,
    manorRep: 12,
  },
  {
    id: "archon-smuggling-seal",
    title: "《钟楼屋檐暗渡火漆印》",
    summary: "立于执政官屋檐高处借月之镜窥见的地下放行口令，能直接敲开暗渠栈台的隐秘买卖。",
    blackmarketPay: 10,
    manorPay: 7,
    blackmarketRep: -5,
    manorRep: 12,
  },
  {
    id: "sivi-dragon-edict",
    title: "《失龙三十五年王庭密诏副本》",
    summary: "锁在执政官府邸地下密库铁箱中的高密王令抄本，记录西维向星穹精灵国借道寻卵的暗约。",
    blackmarketPay: 18,
    manorPay: 12,
    blackmarketRep: -8,
    manorRep: 15,
  },
] as const;

export const TOWN_BOUNTIES: readonly TownBountyDef[] = [
  {
    id: "bounty-bell-echo",
    title: "【钟塔巡检】撞响望风大铜钟",
    issuer: "执政官府邸",
    rewardCoins: 6,
    rewardRep: 8,
    desc: "秋雾渐浓，钟塔久未试音。请登顶撞响望风大铜钟一次，以校准全镇晨昏示警。",
    objectiveHint: "登上钟楼顶层按 F 或挥剑撞响青铜大钟",
  },
  {
    id: "bounty-manor-ledger",
    title: "【暗线悬红】查验府邸红木密档",
    issuer: "酒馆布伦 · 匿名寄单",
    rewardCoins: 10,
    rewardRep: -2,
    desc: "有人怀疑近月关税账目平白少了两箱晶粉。若你能摸到那本《北境封山关税暗账》……",
    objectiveHint: "备好万能匙，前往执政官府邸二楼密档书桌取档",
  },
  {
    id: "bounty-outland-echo",
    title: "【失龙三十五年招贤榜 · 地渊余震】",
    issuer: "西维北境兵站",
    rewardCoins: 12,
    rewardRep: 10,
    desc: "近日拉法瑞尔山底屡传金属与熔核震动，凡曾在门内镇压过一位守关者或裂隙首领者皆可领赏登记。",
    objectiveHint: "击败门内任意守关者或极渊铸主莫尔加后回榜核验",
  },
  {
    id: "bounty-serena-roof",
    title: "【星月火漆私活】「别老蹲地上走」",
    issuer: "未知署名（银蓝蜡封）",
    rewardCoins: 8,
    rewardRep: 4,
    desc: "「踩市集遮阳棚弹上钟楼顶看一眼吧？顺便拿那面镜子往车驾方向瞄一瞄，有赏。」",
    objectiveHint: "踩市集弹跳棚登顶钟楼，或借月之镜窥探望风崖马车",
    secretNote: true,
  },
  {
    id: "bounty-cellar-rats",
    title: "【酒馆除害】清理地下酒窖蚀苔鼠群",
    issuer: "酒馆老板 · 布伦",
    rewardCoins: 6,
    rewardRep: 6,
    desc: "后厨活板门底下近来钻进几只噬酒啃桶的蚀苔巨鼠，替我下暗渠清干净它们，记你一份人情！",
    objectiveHint: "从酒馆后厨活板门或街角井盖进入暗渠，清除酒窖蚀苔鼠群",
  },
] as const;

export const TOWN_LOOT_CATALOG: readonly TownLootDef[] = [
  {
    id: "royal-silverware",
    title: "西维王室镀银茶器匣",
    desc: "从执政官府邸二楼顺手牵羊摸出的刻徽银壶组，黑市灰鼠对这类宫廷私藏极有胃口。",
    fenceCoins: 8,
    repDelta: -3,
  },
] as const;

export function ensureTownState(save: Save): TownSaveState {
  save.town ??= defaultTownSave();
  return save.town;
}

export function getShopItems(shopId: TownShopId): TownShopItemDef[] {
  return TOWN_SHOP_ITEMS.filter((item) => item.shop === shopId);
}

export function hasTownItem(save: Save, itemId: string): boolean {
  return !!save.town?.purchasedItems.includes(itemId);
}

export function townCoins(save: Save): number {
  return typeof save.beadCoins === "number" && Number.isFinite(save.beadCoins)
    ? Math.max(0, Math.floor(save.beadCoins))
    : save.beads.length;
}

export function isTownDyeActive(save: Save, itemId: string): boolean {
  const cloak = save.town?.cloakDye ?? "default";
  const blade = save.town?.bladeDye ?? "default";
  if (itemId === "dye-crimson") {
    return cloak === "crimson" && blade === "amber-flame";
  }
  if (itemId === "dye-sivi") {
    return cloak === "sivi-blue" && blade === "frost-azure";
  }
  if (itemId === "dye-default") {
    return cloak === "default" && blade === "default";
  }
  return false;
}

export function purchaseTownItem(
  save: Save,
  itemId: string,
): { ok: boolean; reason?: string; item?: TownShopItemDef; paid?: number } {
  const item = TOWN_SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: t("town.err.noItem") };
  const town = ensureTownState(save);
  if (item.kind === "permanent" && town.purchasedItems.includes(item.id)) {
    return { ok: false, reason: t("town.err.alreadyOwned"), item };
  }
  if (item.id === "forge-temper" && town.pendingTemper) {
    return { ok: false, reason: t("town.err.temperActive"), item };
  }
  if (item.id === "boon-fuse" && town.boonFuse) {
    return { ok: false, reason: t("town.err.boonFuseActive"), item };
  }
  if (item.id === "boon-fuse" && save.boons.length >= BOON_IDS.length) {
    return { ok: false, reason: t("town.err.allBoonsOwned"), item };
  }
  if (item.id === "boon-fuse" && BOON_IDS.length - save.boons.length <= 3) {
    return { ok: false, reason: t("town.err.boonFuseNoPool"), item };
  }
  if (isTownDyeActive(save, item.id)) {
    return { ok: false, reason: t("town.err.dyeAlreadyActive"), item };
  }
  if (item.id === "ale-flask" && (town.portableAleFlask ?? 0) >= 2) {
    return { ok: false, reason: t("town.err.flaskMax"), item };
  }
  const { price } = effectiveShopPrice(item, save);
  if (!spendBeadCoins(save, price)) {
    return {
      ok: false,
      reason: t("town.err.notEnoughCoins", { price, have: townCoins(save) }),
      item,
    };
  }
  if (item.kind === "permanent") {
    town.purchasedItems.push(item.id);
  }
  if (item.id === "forge-temper") town.pendingTemper = true;
  if (item.id === "boon-fuse") town.boonFuse = true;
  if (item.id === "dye-crimson") {
    town.cloakDye = "crimson";
    town.bladeDye = "amber-flame";
  } else if (item.id === "dye-sivi") {
    town.cloakDye = "sivi-blue";
    town.bladeDye = "frost-azure";
  } else if (item.id === "dye-default") {
    town.cloakDye = "default";
    town.bladeDye = "default";
  } else if (item.id === "black-stout") {
    if (!town.purchasedItems.includes("black-stout")) {
      town.purchasedItems.push("black-stout");
    }
  } else if (item.id === "ale-flask") {
    town.portableAleFlask = Math.min(2, (town.portableAleFlask ?? 0) + 1);
  }
  return { ok: true, item, paid: price };
}

export function grantStolenLoot(save: Save, lootId: string): boolean {
  if (!TOWN_LOOT_CATALOG.some((l) => l.id === lootId)) return false;
  const town = ensureTownState(save);
  const fenced = town.fencedLoot ?? [];
  if (town.stolenLoot.includes(lootId) || fenced.includes(lootId)) return false;
  town.stolenLoot.push(lootId);
  return true;
}

export function getFenceableLoot(save: Save): TownLootDef[] {
  const stolen = save.town?.stolenLoot ?? [];
  return TOWN_LOOT_CATALOG.filter((l) => stolen.includes(l.id));
}

export function fenceStolenLoot(
  save: Save,
  lootId: string,
): {
  ok: boolean;
  payout: number;
  repDelta: number;
  loot?: TownLootDef;
  reason?: string;
} {
  const loot = TOWN_LOOT_CATALOG.find((l) => l.id === lootId);
  if (!loot) return { ok: false, payout: 0, repDelta: 0, reason: t("town.err.noLoot") };
  const town = ensureTownState(save);
  if (!town.stolenLoot.includes(lootId)) {
    return { ok: false, payout: 0, repDelta: 0, loot, reason: t("town.err.missingLoot") };
  }
  town.stolenLoot = town.stolenLoot.filter((id) => id !== lootId);
  town.fencedLoot = [...new Set([...(town.fencedLoot ?? []), lootId])];
  const payout = town.purchasedItems.includes("smuggler-pass")
    ? Math.ceil(loot.fenceCoins * 1.25)
    : loot.fenceCoins;
  town.reputation += loot.repDelta;
  grantBeadCoins(save, payout);
  return { ok: true, payout, repDelta: loot.repDelta, loot };
}

export function grantTownIntel(save: Save, intelId: string): boolean {
  const valid = TOWN_INTEL_CATALOG.some((entry) => entry.id === intelId);
  if (!valid) return false;
  const town = ensureTownState(save);
  if (town.intelItems.includes(intelId) || town.soldIntel.includes(intelId)) {
    return false;
  }
  town.intelItems.push(intelId);
  return true;
}

export function getUnsoldIntel(save: Save): TownIntelDef[] {
  const town = save.town;
  if (!town) return [];
  return TOWN_INTEL_CATALOG.filter(
    (entry) =>
      town.intelItems.includes(entry.id) && !town.soldIntel.includes(entry.id),
  );
}

export function sellTownIntel(
  save: Save,
  intelId: string,
  buyer: "blackmarket" | "manor" | "mage",
): {
  ok: boolean;
  payout: number;
  repDelta: number;
  intel?: TownIntelDef;
  signetGranted?: boolean;
  reason?: string;
} {
  const intel = TOWN_INTEL_CATALOG.find((entry) => entry.id === intelId);
  if (!intel) return { ok: false, payout: 0, repDelta: 0, reason: t("town.err.noIntel") };
  const town = ensureTownState(save);
  if (!town.intelItems.includes(intelId)) {
    return { ok: false, payout: 0, repDelta: 0, intel, reason: t("town.err.missingIntel") };
  }
  if (town.soldIntel.includes(intelId)) {
    return { ok: false, payout: 0, repDelta: 0, intel, reason: t("town.err.soldIntel") };
  }
  const payout = effectiveIntelPayout(intel, buyer, save);
  const repDelta =
    buyer === "blackmarket"
      ? intel.blackmarketRep
      : buyer === "mage"
        ? 2
        : intel.manorRep;
  town.intelItems = town.intelItems.filter((id) => id !== intelId);
  town.soldIntel.push(intelId);
  town.reputation += repDelta;
  grantBeadCoins(save, payout);
  const signetGranted = grantSiviStarSignetIfEligible(save);
  return { ok: true, payout, repDelta, intel, signetGranted };
}

export function acceptBounty(save: Save, bountyId: string): boolean {
  if (!TOWN_BOUNTIES.some((b) => b.id === bountyId)) return false;
  const town = ensureTownState(save);
  if (
    town.activeBounties.includes(bountyId) ||
    town.completedBounties.includes(bountyId)
  ) {
    return false;
  }
  town.activeBounties.push(bountyId);
  return true;
}

export function isBountyReady(save: Save, bountyId: string): boolean {
  const town = save.town;
  if (!town) return false;
  switch (bountyId) {
    case "bounty-bell-echo":
      return town.bellRung === true;
    case "bounty-manor-ledger":
      return (
        town.intelItems.includes("manor-tariff-ledger") ||
        town.soldIntel.includes("manor-tariff-ledger")
      );
    case "bounty-outland-echo":
      return save.outlandSeal === true || save.clearedBosses.length > 0;
    case "bounty-serena-roof":
      return (
        town.roofChallengeDone === true ||
        town.intelItems.includes("moon-mirror-carriage-whisper") ||
        town.soldIntel.includes("moon-mirror-carriage-whisper")
      );
    case "bounty-cellar-rats":
      return town.cellarCleared === true;
    default:
      return false;
  }
}

export function claimBounty(
  save: Save,
  bountyId: string,
): {
  ok: boolean;
  rewardCoins: number;
  repDelta: number;
  bounty?: TownBountyDef;
  signetGranted?: boolean;
  reason?: string;
} {
  const bounty = TOWN_BOUNTIES.find((b) => b.id === bountyId);
  if (!bounty) return { ok: false, rewardCoins: 0, repDelta: 0, reason: t("town.err.noBounty") };
  const town = ensureTownState(save);
  if (town.completedBounties.includes(bountyId)) {
    return { ok: false, rewardCoins: 0, repDelta: 0, bounty, reason: t("town.err.bountyDone") };
  }
  if (!town.activeBounties.includes(bountyId)) {
    return {
      ok: false,
      rewardCoins: 0,
      repDelta: 0,
      bounty,
      reason: t("town.err.bountyNotActive"),
    };
  }
  if (!isBountyReady(save, bountyId)) {
    return { ok: false, rewardCoins: 0, repDelta: 0, bounty, reason: t("town.err.bountyNotReady") };
  }
  town.activeBounties = town.activeBounties.filter((id) => id !== bountyId);
  town.completedBounties.push(bountyId);
  town.reputation += bounty.rewardRep;
  grantBeadCoins(save, bounty.rewardCoins);
  const signetGranted = grantSiviStarSignetIfEligible(save);
  return {
    ok: true,
    rewardCoins: bounty.rewardCoins,
    repDelta: bounty.rewardRep,
    bounty,
    signetGranted,
  };
}
