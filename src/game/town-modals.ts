import { BOON_IDS } from "../boons.ts";
import {
  advanceDialogue,
  createDialogueState,
  isLineFullyRevealed,
  selectDialogueChoice,
} from "../dialogue.ts";
import { t, tTownBounty, tTownIntel, tTownLoot, tShopItem } from "../i18n/index.ts";
import { defaultTownSave, spendBeadCoins } from "../state.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
} from "../town/dialogue.ts";
import {
  ensureTownState,
  getFenceableLoot,
  getShopItems,
  getUnsoldIntel,
  grantTownIntel,
  isBountyReady,
  isTownDyeActive,
  TOWN_BOUNTIES,
  townCoins,
  type TownShopId,
} from "../town/economy.ts";
import type { TownScrySpot } from "../town/level.ts";
import {
  effectiveIntelPayout,
  effectiveShopPrice,
  grantSiviStarSignetIfEligible,
  townReputationMeta,
} from "../town/reputation.ts";
import { app, persist, render, syncBgm, toast } from "./app-state.ts";
import type { TownPanelView } from "./hud.ts";

export function openTownNpcDialog(npcId: string) {
  const bundle = buildTownNpcDialogue(npcId, app.save, app.scene?.town?.wantedLevel ?? 0);
  app.townPanel = null;
  app.townDialog = {
    state: createDialogueState(bundle.nodes),
    portrait: bundle.portrait,
  };
  app.scene?.clearInput();
  render();
}

export function openTownScryDialog(spot: TownScrySpot, intelAdded: boolean) {
  const bundle = buildMoonMirrorScryDialogue(spot.id, app.save, intelAdded);
  app.townPanel = null;
  app.townDialog = {
    state: createDialogueState(bundle.nodes),
    portrait: "serena-mirror",
    scryIntelId: intelAdded ? bundle.intelId : undefined,
  };
  app.sfx.play("moonScan");
  app.scene?.clearInput();
  render();
}

export function closeTownDialog() {
  if (!app.townDialog) return;
  const gainedIntel = app.townDialog.scryIntelId;
  app.townDialog = null;
  app.scene?.clearInput();
  if (gainedIntel) {
    toast(t("town.toast.scryDone"));
    persist();
  }
  render();
}

export function advanceTownDialog() {
  if (!app.townDialog) return;
  const prevId = app.townDialog.state.currentId;
  const wasRevealed = isLineFullyRevealed(app.townDialog.state);
  const next = advanceDialogue(app.townDialog.state);
  if (next.finished) {
    closeTownDialog();
    return;
  }
  app.townDialog = { ...app.townDialog, state: next };
  if (!wasRevealed || next.currentId !== prevId) {
    render();
  }
}

export function openTownShop(shopId: TownShopId) {
  if (app.scene?.town && app.scene.town.wantedLevel >= 2 && shopId !== "blackmarket") {
    app.townDialog = null;
    app.sfx.play("ui", 240);
    toast(t("town.toast.shopCurfew"));
    render();
    return;
  }
  app.townDialog = null;
  app.townPanel = { kind: "shop", shopId };
  app.scene?.clearInput();
  render();
}

export function openTownBounties() {
  app.townDialog = null;
  app.townPanel = { kind: "bounties" };
  app.scene?.clearInput();
  render();
}

export function openTownIntel(buyer: "blackmarket" | "manor" | "mage") {
  app.townDialog = null;
  app.townPanel = { kind: "intel", buyer };
  app.scene?.clearInput();
  render();
}

export function openTownFence() {
  app.townDialog = null;
  app.townPanel = { kind: "fence" };
  app.scene?.clearInput();
  render();
}

export function handlePayTownFine(res: { ok: boolean; paid: number; reason?: string }) {
  if (res.ok) {
    app.sfx.play("bead");
    toast(
      res.paid === 0
        ? t("town.toast.fineWaived")
        : t("town.toast.finePaid", { paid: res.paid }),
    );
    persist();
    syncBgm(0);
  } else {
    app.sfx.play("ui", 260);
    toast(res.reason ?? t("town.wanted.noCase"));
  }
  render();
}

export function chooseTownOption(choiceId: string) {
  if (!app.townDialog) return;
  const save = app.save;
  const scene = app.scene;
  if (choiceId.startsWith("action:open-shop:")) {
    openTownShop(choiceId.slice("action:open-shop:".length) as TownShopId);
    return;
  }
  if (choiceId.startsWith("action:open-intel:")) {
    openTownIntel(
      choiceId.slice("action:open-intel:".length) as "blackmarket" | "manor" | "mage",
    );
    return;
  }
  if (choiceId === "action:open-fence") {
    openTownFence();
    return;
  }
  if (choiceId === "action:bribe-scout-beer") {
    const townState = ensureTownState(save);
    if (townState.tobyDrunk) return;
    const stoutIdx = townState.purchasedItems.indexOf("black-stout");
    if (stoutIdx >= 0) {
      townState.purchasedItems.splice(stoutIdx, 1);
    } else if (!spendBeadCoins(save, 4)) {
      app.sfx.play("ui", 260);
      toast(t("town.toast.beerNeedCoins", { have: townCoins(save) }));
      return;
    }
    townState.tobyDrunk = true;
    grantTownIntel(save, "vanguard-route-memo");
    app.sfx.play("bead");
    toast(t("town.toast.tobyBribed"));
    persist();
  }
  if (choiceId === "action:grant-bell-pass") {
    ensureTownState(save).bellRepairPass = true;
    app.sfx.play("boon");
    toast(t("town.toast.bellPass"));
    persist();
  }
  if (choiceId === "action:inn-rest" && scene) {
    scene.hp = scene.maxHp;
    scene.energy = 100;
    app.sfx.play("heal");
  }
  if (choiceId === "action:start-duel" && scene) {
    if (scene.town.wantedLevel > 0) {
      app.sfx.play("ui", 260);
      toast(t("town.toast.duelWantedBlocked"));
      return;
    }
    const spawn = scene.town.startDuel(save);
    if (!spawn) {
      app.sfx.play("ui", 260);
      toast(t("town.toast.duelWantedBlocked"));
      return;
    }
    closeTownDialog();
    save.town = { ...(save.town ?? defaultTownSave()), plane: scene.town.plane };
    scene.x = spawn.x;
    scene.y = spawn.y;
    scene.facing = spawn.facing;
    scene.vx = 0;
    scene.vy = 0;
    scene.onGround = true;
    scene.safe = { x: spawn.x, y: spawn.y };
    scene.framing.reset();
    scene.applyOutlandBounds(true);
    app.sfx.play("bossWarn");
    toast(t("town.toast.duelStart"));
    syncBgm(0);
    render();
    return;
  }
  if (choiceId.startsWith("action:stance:")) {
    const stance = choiceId.slice("action:stance:".length);
    const town = (save.town ??= defaultTownSave());
    if (stance === "honest" && town.intelStance !== "honest") {
      town.intelStance = "honest";
      town.reputation += 6;
      const signetGranted = grantSiviStarSignetIfEligible(save);
      if (signetGranted && scene) {
        scene.hp = Math.min(scene.maxHp, scene.hp + 1);
      }
      app.sfx.play("boon");
      toast(
        signetGranted
          ? t("town.toast.stanceHonestSignet")
          : t("town.toast.stanceHonest"),
      );
      persist();
    } else if (stance === "conceal") {
      town.intelStance = "conceal";
      app.sfx.play("ui", 480);
      toast(t("town.toast.stanceConceal"));
      persist();
    } else if (stance === "misdirect") {
      town.intelStance = "misdirect";
      town.reputation -= 4;
      app.sfx.play("ui", 320);
      toast(t("town.toast.stanceMisdirect"));
      persist();
    }
  }
  const next = selectDialogueChoice(app.townDialog.state, choiceId);
  if (next.finished) {
    closeTownDialog();
    return;
  }
  app.townDialog = { ...app.townDialog, state: next };
  render();
}

export function buildCurrentTownPanel(): TownPanelView | null {
  const townPanel = app.townPanel;
  const save = app.save;
  if (!townPanel) return null;
  const coins = townCoins(save);
  const reputation = save.town?.reputation ?? 0;
  const repMeta = townReputationMeta(reputation);
  if (townPanel.kind === "shop" && townPanel.shopId) {
    const shopId = townPanel.shopId;
    const title = t(`townPanel.shop.${shopId}.title`);
    const subtitle = t(`townPanel.shop.${shopId}.sub`);
    return {
      kind: "shop",
      shopId,
      title,
      subtitle,
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      items: getShopItems(shopId).map((item) => {
        const locItem = tShopItem(item);
        const eff = effectiveShopPrice(item, save);
        const alreadyFull =
          (item.id === "forge-temper" && !!save.town?.pendingTemper) ||
          (item.id === "boon-fuse" &&
            (!!save.town?.boonFuse ||
              BOON_IDS.length - save.boons.length <= 3)) ||
          (item.id === "ale-flask" && (save.town?.portableAleFlask ?? 0) >= 2) ||
          isTownDyeActive(save, item.id);
        return {
          ...item,
          name: locItem.name,
          desc: locItem.desc,
          effectSummary: locItem.effectSummary,
          owned:
            (item.kind === "permanent" &&
              !!save.town?.purchasedItems.includes(item.id)) ||
            alreadyFull,
          affordable: !alreadyFull && coins >= eff.price,
          effectivePrice: eff.price,
          priceNote: eff.note,
        };
      }),
    };
  }
  if (townPanel.kind === "bounties") {
    return {
      kind: "bounties",
      title: t("townPanel.bounties.title"),
      subtitle: t("townPanel.bounties.sub"),
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      bounties: TOWN_BOUNTIES.map((b) => {
        const locB = tTownBounty(b);
        return {
          ...b,
          title: locB.title,
          issuer: locB.issuer,
          desc: locB.desc,
          objectiveHint: locB.objectiveHint,
          active: !!save.town?.activeBounties.includes(b.id),
          completed: !!save.town?.completedBounties.includes(b.id),
          ready: isBountyReady(save, b.id),
        };
      }),
    };
  }
  if (townPanel.kind === "intel") {
    const buyer = townPanel.buyer ?? "blackmarket";
    return {
      kind: "intel",
      buyer,
      title: t(`townPanel.intel.${buyer}.title`),
      subtitle: t(`townPanel.intel.${buyer}.sub`),
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      intel: getUnsoldIntel(save).map((entry) => {
        const locIntel = tTownIntel(entry);
        return {
          ...entry,
          title: locIntel.title,
          summary: locIntel.summary,
          payout: effectiveIntelPayout(entry, buyer, save),
          repDelta:
            buyer === "blackmarket"
              ? entry.blackmarketRep
              : buyer === "mage"
                ? 2
                : entry.manorRep,
        };
      }),
    };
  }
  if (townPanel.kind === "fence") {
    const hasPass = !!save.town?.purchasedItems.includes("smuggler-pass");
    return {
      kind: "fence",
      title: t("townPanel.fence.title"),
      subtitle: t("townPanel.fence.sub"),
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      loot: getFenceableLoot(save).map((item) => {
        const locLoot = tTownLoot(item);
        return {
          ...item,
          title: locLoot.title,
          desc: locLoot.desc,
          effectiveCoins: hasPass
            ? Math.ceil(item.fenceCoins * 1.25)
            : item.fenceCoins,
        };
      }),
    };
  }
  return null;
}

export function restoreTownPanelFocus(preferredSelector?: string) {
  if (!app.townPanel || !app.ui) return;
  const nextBtn =
    (preferredSelector
      ? app.ui.querySelector<HTMLButtonElement>(preferredSelector)
      : null) ??
    app.ui.querySelector<HTMLButtonElement>(
      ".town-modal-card .town-action-btn:not([disabled]), .town-modal-card .town-close-btn",
    );
  nextBtn?.focus();
}
