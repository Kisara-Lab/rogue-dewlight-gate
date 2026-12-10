import type { Save } from "../state.ts";
import type { TownIntelDef, TownShopItemDef } from "./economy.ts";

export type TownReputationTier =
  | "notorious"
  | "neutral"
  | "trusted"
  | "honored";

export interface TownReputationMeta {
  tier: TownReputationTier;
  label: string;
  summary: string;
  tone: "shadow" | "neutral" | "trusted" | "honored";
}

export function townReputationTier(rep: number): TownReputationTier {
  if (rep <= -10) return "notorious";
  if (rep >= 25) return "honored";
  if (rep >= 10) return "trusted";
  return "neutral";
}

export function townReputationMeta(rep: number): TownReputationMeta {
  const tier = townReputationTier(rep);
  switch (tier) {
    case "notorious":
      return {
        tier,
        label: "暗影恶名",
        summary: "地上正店加价 20% 戒备，暗渠黑市享 8 折熟客优待与额外情报溢价",
        tone: "shadow",
      };
    case "trusted":
      return {
        tier,
        label: "驿镇贵客",
        summary: "铁匠铺与酒馆全货品 85 折，呈交府邸情报额外加酬，免匙借阅密档室",
        tone: "trusted",
      };
    case "honored":
      return {
        tier,
        label: "北境星勋",
        summary: "正店全货 75 折且晨雾麦酒免费畅饮，获授「西维北境星徽」(+1 生命上限)",
        tone: "honored",
      };
    case "neutral":
    default:
      return {
        tier: "neutral",
        label: "寻常行旅",
        summary: "北境驿镇正店与暗渠黑市均按市价公平往来",
        tone: "neutral",
      };
  }
}

export function effectiveShopPrice(
  item: TownShopItemDef,
  save: Save,
): { price: number; note?: string } {
  const rep = save.town?.reputation ?? 0;
  const tier = townReputationTier(rep);
  if (item.shop === "blackmarket") {
    if (tier === "notorious") {
      return {
        price: Math.max(1, Math.floor(item.price * 0.8)),
        note: "黑市暗誉 -20%",
      };
    }
    return { price: item.price };
  }
  if (tier === "notorious") {
    return {
      price: Math.ceil(item.price * 1.2),
      note: "戒备加价 +20%",
    };
  }
  if (tier === "honored") {
    if (item.id === "mist-ale") {
      return { price: 0, note: "星勋礼敬 · 免费" };
    }
    return {
      price: Math.max(1, Math.floor(item.price * 0.75)),
      note: "星勋优待 -25%",
    };
  }
  if (tier === "trusted") {
    return {
      price: Math.max(1, Math.floor(item.price * 0.85)),
      note: "贵客礼遇 -15%",
    };
  }
  return { price: item.price };
}

export function effectiveIntelPayout(
  intel: TownIntelDef,
  buyer: "blackmarket" | "manor" | "mage",
  save: Save,
): number {
  const rep = save.town?.reputation ?? 0;
  const tier = townReputationTier(rep);
  if (buyer === "blackmarket") {
    const hasPass = !!save.town?.purchasedItems.includes("smuggler-pass");
    const base = hasPass
      ? Math.ceil(intel.blackmarketPay * 1.25)
      : intel.blackmarketPay;
    return base + (tier === "notorious" ? 2 : 0);
  }
  if (buyer === "mage") {
    const polish = save.town?.purchasedItems.includes("arcane-lens-polish") ? 2 : 0;
    return Math.ceil(intel.manorPay * 1.35) + 2 + polish;
  }
  const repBonus = tier === "honored" ? 3 : tier === "trusted" ? 2 : 0;
  return intel.manorPay + repBonus;
}

export function hasSiviStarSignet(save: Save): boolean {
  return !!save.town?.purchasedItems.includes("sivi-star-signet");
}

export function grantSiviStarSignetIfEligible(save: Save): boolean {
  if (!save.town) return false;
  if (townReputationTier(save.town.reputation) !== "honored") return false;
  if (save.town.purchasedItems.includes("sivi-star-signet")) return false;
  save.town.purchasedItems.push("sivi-star-signet");
  return true;
}
