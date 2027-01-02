import type { BgmTrackId } from "../bgm.ts";
import type { BoonId } from "../boons.ts";
import type { CodexCategoryId } from "../codex-data.ts";
import { filterCodexEntries } from "../codex-data.ts";
import type { BossId } from "../content/bosses.ts";
import {
  displaySkillCost,
  SECOND_STAGE,
  SKILL_IDS,
  SKILLS,
  skillBlockText,
} from "../content/skills.ts";
import { currentDialogueNode, isLineFullyRevealed } from "../dialogue.ts";
import {
  getLocale,
  normalizeLocale,
  t,
  tShopItem,
  tTownBounty,
  tTownIntel,
  tTownLoot,
} from "../i18n/index.ts";
import { rooms } from "../level.ts";
import { KEY, parseSave } from "../state.ts";
import { pickTownRumorEntry } from "../town/dialogue.ts";
import {
  acceptBounty,
  claimBounty,
  fenceStolenLoot,
  purchaseTownItem,
  sellTownIntel,
  TOWN_BOUNTIES,
} from "../town/economy.ts";
import { isInTown } from "../town/level.ts";
import { townNpcPortraitSvg } from "../town/portraits.ts";
import {
  app,
  applyGraphics,
  applyLocale,
  currentBgmCue,
  markSaveStale,
  pause,
  persist,
  resume,
  restoreTitleSave,
  start,
  storePreferences,
  syncBgm,
  toast,
  travelCombatState,
  type Quality,
} from "./app-state.ts";
import { chooseBoon, offerBoon } from "./boon-flow.ts";
import {
  closeCodex,
  codexDataSource,
  codexState,
  currentCodexEntries,
  openCodex,
  refreshCodexBody,
  stepCodexSelection,
} from "./codex-controller.ts";
import {
  advanceMoonDeerCutscene,
  chooseMoonDeerOption,
  choosePrincessOption,
  skipMoonDeerCutscene,
} from "./cutscene-flow.ts";
import { buildHudMarkup, gateOpenForSave, travelBlocked } from "./hud.ts";
import { canCoordinateSaves, readSaveRaw, watchExitSaves } from "./save-lock.ts";
import {
  advanceTownDialog,
  buildCurrentTownPanel,
  chooseTownOption,
  closeTownDialog,
  handlePayTownFine,
  restoreTownPanelFocus,
} from "./town-modals.ts";

export function render() {
  const scene = app.scene;
  const ui = app.ui;
  if (!ui) return;
  const mode = app.mode;
  const locale = getLocale();
  const maxHp = scene?.maxHp ?? 5;
  const hp = Math.min(maxHp, scene?.hp ?? maxHp);
  const activeArenaBoss = scene?.arenaBoss;
  const nowReal = performance.now();
  const activeDialogNode =
    mode === "play" && app.moonDeerDialog
      ? currentDialogueNode(app.moonDeerDialog)
      : mode === "play" && app.townDialog
        ? currentDialogueNode(app.townDialog.state)
        : null;
  const cinematicDialog =
    activeDialogNode && app.moonDeerDialog
      ? {
          speaker: activeDialogNode.speaker,
          title: activeDialogNode.title,
          mood: activeDialogNode.mood,
          text: activeDialogNode.text.slice(0, app.moonDeerDialog.revealedChars),
          fullyRevealed: isLineFullyRevealed(app.moonDeerDialog),
          choices: activeDialogNode.choices,
          showMirrorBanner:
            app.moonDeerMirrorBannerUntil >= 0,
        }
      : activeDialogNode && app.townDialog
        ? {
            speaker: activeDialogNode.speaker,
            title: activeDialogNode.title,
            mood: activeDialogNode.mood,
            text: activeDialogNode.text.slice(
              0,
              app.townDialog.state.revealedChars,
            ),
            fullyRevealed: isLineFullyRevealed(app.townDialog.state),
            choices: activeDialogNode.choices,
            showMirrorBanner: false,
            portraitSvg: townNpcPortraitSvg(
              app.townDialog.portrait,
              activeDialogNode.mood,
            ),
            skipLabel: t("cinema.skipDialog"),
          }
        : null;
  const townPanelView = buildCurrentTownPanel();
  const { panel, markup } = buildHudMarkup({
    mode,
    tab: app.tab,
    save: scene?.started ? app.save : (app.stored ?? app.save),
    stored: app.stored,
    storageOK: app.storageOK,
    saveCorrupted: app.saveCorrupted,
    saveStale: app.saveStale,
    selectedDifficulty: app.selectedDifficulty,
    preferences: app.preferences,
    muted: app.muted,
    volume: app.volume,
    bgmVolume: app.bgmVolume,
    quality: app.quality,
    graphicsBusy: app.graphicsBusy,
    reduced: app.reduced,
    locale,
    bgmCue: currentBgmCue(),
    boonChoices: app.boonChoices,
    princessChoice: app.princessChoice,
    cinematicDialog,
    townPanel: townPanelView,
    toastText: app.toastText,
    toastVisible: nowReal < app.toastUntil,
    gradeBanner: app.gradeBanner,
    nowReal,
    codex:
      mode === "codex"
        ? {
            dataSource: codexDataSource(),
            entries: currentCodexEntries(),
            state: codexState(),
          }
        : undefined,
    scene: scene
      ? {
          started: scene.started,
          x: scene.x,
          y: scene.y,
          region: scene.region,
          townDistrict:
            scene.started && isInTown(scene.x)
              ? scene.town?.getDistrict(scene.x).name
              : undefined,
          townPlane:
            scene.started && isInTown(scene.x) ? scene.town?.plane : undefined,
          townWanted:
            scene.started && isInTown(scene.x)
              ? scene.town?.getWantedHud(app.save)
              : null,
          townDuel:
            scene.started && isInTown(scene.x) ? scene.town?.getDuelHud() : null,
          townStealth:
            scene.started && isInTown(scene.x)
              ? scene.town?.getStealthHud()
              : null,
          townEtiquette: scene.started
            ? scene.town?.getEtiquetteHud(app.save)
            : null,
          westAssassin:
            scene.started && isInTown(scene.x)
              ? scene.town?.getWestAssassinHud()
              : null,
          hp: scene.hp,
          maxHp: scene.maxHp,
          energy: scene.energy,
          clock: scene.clock,
          dashAt: scene.dashAt,
          healAt: scene.healAt,
          healBlocked:
            scene.doll.state.active ||
            scene.clock < scene.stunnedUntil ||
            scene.clock < scene.frozenUntil ||
            !!scene.skillPose ||
            !!scene.town?.isWestAssassinActive(),
          riposteUntil: scene.riposteUntil,
          dewShield: scene.dewShield,
          snared: scene.snared,
          snareRemaining: scene.snareRemaining,
          chilled: scene.chilled,
          chillRemaining: scene.chillRemaining,
          dollActive: scene.doll.state.active,
          dollRecoverReady: !!scene.doll.state.recoverReady,
          killStreak: scene.killStreak,
          lastKillAt: scene.lastKillAt,
          pickupAt: scene.pickupAt,
          pickupCount: scene.pickupCount,
          roomBannerAt: scene.roomBannerAt,
          roomBannerIndex: scene.roomBannerIndex,
          ...travelCombatState(scene),
          arenaBoss: activeArenaBoss,
          bosses: scene.bosses,
          bossTrailPct: (b) => scene.bossTrailPct(b),
          princess: scene.princess,
          princessTrailPct: scene.princessTrailPct(),
          encounterStatus: scene.encounterStatus,
          encounterCleared: scene.encounterCleared,
          guideEnabled: scene.guideEnabled,
          guideChangedAt: scene.guideChangedAt,
          guideObjective: scene.guideObjective,
          nextGuideStep: scene.nextGuideStep,
          lensObjective: scene.lensObjective,
          training: scene.training,
          totalBeads: scene.totalBeads,
          stats: scene.stats,
          skillSlots: scene.started
            ? SKILL_IDS.map((id) => {
                const d = SKILLS[id];
                const actualCost = displaySkillCost(
                  d.cost,
                  scene.skillCostScaleNow(),
                );
                const snaredSkill =
                  scene.snared && (id === "branch" || id === "rise");
                const reason = snaredSkill
                  ? t("skill.block.snared")
                  : skillBlockText(
                      scene.skills.reason(id, scene.skillInput()),
                      scene.skills.cooldowns[id],
                    );
                const second = SECOND_STAGE[id];
                const again =
                  !snaredSkill &&
                  !!second &&
                  scene.skills.reason(second, scene.skillInput()) === null;
                return {
                  id,
                  key: d.key,
                  name: d.name,
                  actualCost,
                  reason,
                  again,
                  cooldownPct: (100 * scene.skills.cooldowns[id]) / d.cooldown,
                };
              })
            : [],
        }
      : undefined,
  });
  // Partial HUD updates deliberately retain the brand and focused button.
  // A language change must refresh those, including their accessible labels.
  const sameLocale = ui.dataset.locale === locale;
  ui.dataset.locale = locale;
  const sameMode = ui.dataset.mode === mode;
  ui.dataset.mode = mode;
  ui.dataset.cutscene = cinematicDialog ? "1" : "0";
  ui.dataset.motion = app.reduced ? "reduced" : "full";
  ui.dataset.contrast = app.preferences.contrast ? "high" : "normal";
  ui.dataset.combat =
    scene?.started && mode === "play" && (scene.arena || scene.inEncounter)
      ? "1"
      : "0";
  ui.dataset.lowhp = scene?.started && mode === "play" && hp <= 2 ? "1" : "0";
  ui.dataset.riposte =
    scene?.started && mode === "play" && scene.clock < scene.riposteUntil
      ? "1"
      : "0";
  ui.dataset.enraged =
    scene?.started &&
    mode === "play" &&
    !!activeArenaBoss &&
    scene.bosses.some(
      (b) => b.bossId === activeArenaBoss.bossId && b.hp > 0 && b.enraged,
    )
      ? "1"
      : "0";
  ui.dataset.hurt =
    scene?.started && mode === "play" && scene.clock - scene.hurtAt < 0.35
      ? "1"
      : "0";
  if (
    sameLocale &&
    mode === "play" &&
    app.boonChoices &&
    ui.querySelector(".boon-cards")?.getAttribute("data-ids") ===
      app.boonChoices.map((b) => b.id).join(",")
  )
    return;
  if (
    sameLocale &&
    mode === "play" &&
    app.princessChoice &&
    ui
      .querySelector(".princess-choices")
      ?.getAttribute("data-princess-dialog") === "1"
  )
    return;
  if (
    sameLocale &&
    !panel &&
    !cinematicDialog &&
    !townPanelView &&
    mode === "play" &&
    ui.querySelector(".topbar") &&
    !ui.querySelector(".overlay") &&
    !ui.querySelector(".cinema-overlay") &&
    !ui.querySelector(".town-modal-overlay")
  ) {
    // Keep the focused pause button alive while updating resource counters.
    const template = document.createElement("template");
    template.innerHTML = markup;
    const next = template.content;
    const hud = ui.querySelector<HTMLElement>(".hud")!;
    const pauseButton = hud.querySelector(".iconbtn");
    const currentSpans = Array.from(
      hud.querySelectorAll<HTMLElement>(":scope > span"),
    );
    const nextSpans = Array.from(
      next.querySelectorAll<HTMLElement>(".hud > span"),
    );
    nextSpans.forEach((span, i) => {
      const current = currentSpans[i];
      if (!current) {
        // A streak badge can appear after the first render.
        hud.insertBefore(span, pauseButton ?? null);
      } else if (current.outerHTML !== span.outerHTML)
        current.replaceWith(span);
    });
    for (let i = nextSpans.length; i < currentSpans.length; i++)
      currentSpans[i].remove();
    for (const selector of [
      ".skillbar",
      ".boss-hud",
      ".town-wanted-hud",
      ".town-duel-hud",
      ".town-assassin-hud",
      ".town-suspicion-hud",
      ".town-scry-bar",
      ".encounter-hud",
      ".room-banner",
      ".grade-banner",
      ".save-stale-banner",
      ".progress-rail",
      ".location",
      ".keys",
      ".chapter",
      ".toast",
      ".quest-banner",
      ".pickup-note",
      ".resource-status",
    ]) {
      const old = ui.querySelector(selector);
      const replacement = next.querySelector(selector);
      if (old && replacement) {
        if (
          old.innerHTML !== replacement.innerHTML ||
          old.className !== replacement.className
        )
          old.replaceWith(replacement);
      } else if (old) old.remove();
      else if (replacement) ui.append(replacement);
    }
  } else {
    const wasExpanded =
      sameMode && ui.querySelector<HTMLDetailsElement>(".lang-more")?.open;
    ui.innerHTML = markup;
    if (wasExpanded) {
      const disclosure = ui.querySelector<HTMLDetailsElement>(".lang-more");
      if (disclosure) disclosure.open = true;
    }
  }
  const modalBlocking =
    mode !== "play" ||
    !!app.boonChoices ||
    !!app.princessChoice ||
    !!cinematicDialog ||
    !!townPanelView;
  for (const sel of [".topbar", ".bottom", ".skillbar", ".town-wanted-hud"]) {
    const el = ui.querySelector<HTMLElement>(sel);
    if (el) el.inert = modalBlocking;
  }
}

let eventsBound = false;

export function bindAppEvents() {
  app.onRender = render;
  app.onOfferBoon = offerBoon;
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    !app.ui ||
    eventsBound
  ) {
    return;
  }
  eventsBound = true;

  function syncExternalSave() {
    if (app.preview) return;
    // Read the latest state even for a delayed or superseded event.
    let raw: string | null;
    try {
      raw = readSaveRaw();
    } catch {
      app.storageOK = false;
      return;
    }
    if (raw === app.storedRaw) return;
    app.storedRaw = raw;
    app.stored = parseSave(raw);
    if (app.scene?.started) markSaveStale();
    else render();
  }
  window.addEventListener("storage", (ev) => {
    // A null key is localStorage.clear(), which also invalidates this save.
    if (ev.key === KEY || ev.key === null) syncExternalSave();
  });
  watchExitSaves(syncExternalSave, () => {
    app.storageOK = false;
  });

  for (const eventName of ["pointerdown", "keydown", "click"] as const) {
    window.addEventListener(
      eventName,
      () => {
        app.bgm.unlock();
        syncBgm(0);
      },
      { capture: true, passive: true },
    );
  }

  let titleSave: Promise<void> | undefined;
  function saveBeforeTitle() {
    if (app.preview) {
      app.preview = false;
      restoreTitleSave();
      return;
    }
    const pending = persist();
    titleSave = pending;
    void pending?.finally(() => {
      if (titleSave === pending) titleSave = undefined;
    });
  }

  app.ui.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(
      "button[data-lang],[data-town-close],[data-town-pay-fine],[data-town-buy],[data-town-sell],[data-town-fence],[data-bounty-accept],[data-bounty-claim],[data-dialog-skip],[data-dialog-choice],[data-dialog-advance],[data-action],[data-tab],[data-boon],[data-princess-choice],[data-warp],[data-rematch],[data-rematch-encounter],[data-codex-cat],[data-codex-id],[data-codex-toggle],[data-codex-clear],[data-codex-bgm]",
    );
    if (!el) return;
    const scene = app.scene;
    const save = app.save;
    if (el.dataset.lang) {
      const next = normalizeLocale(el.dataset.lang);
      if (next) {
        app.sfx.play("ui", 460);
        applyLocale(next, true);
        app.ui.querySelector<HTMLElement>(`[data-lang="${next}"]`)?.focus();
      }
      return;
    }
    if (el.dataset.townPayFine && scene) {
      if (app.mode !== "play" || app.townPanel || app.townDialog) return;
      handlePayTownFine(scene.town.payFine(save, scene.x, scene.y));
      return;
    }
    if (el.dataset.townClose) {
      app.sfx.play("ui", 360);
      app.townPanel = null;
      scene?.clearInput();
      render();
      return;
    }
    if (el.dataset.townBuy) {
      if (
        scene?.town &&
        scene.town.wantedLevel >= 2 &&
        app.townPanel?.shopId !== "blackmarket"
      ) {
        app.sfx.play("ui", 240);
        toast(t("town.toast.shopCurfew"));
        return;
      }
      const boughtId = el.dataset.townBuy;
      const restoreShopFocus = () => {
        if (!app.townPanel || app.townPanel.kind !== "shop") return;
        restoreTownPanelFocus(`[data-town-buy="${boughtId}"]:not([disabled])`);
      };
      const res = purchaseTownItem(save, boughtId);
      if (res.ok && res.item) {
        const locItem = tShopItem(res.item);
        let customToast: string | null = null;
        if (res.item.id === "whetstone-oil" && scene) {
          scene.hp = scene.maxHp;
          scene.energy = 100;
          scene.dewShield = Math.max(scene.dewShield, 1);
        } else if (res.item.id === "mist-ale") {
          if (scene) {
            scene.hp = scene.maxHp;
            scene.energy = 100;
          }
          const rumor = pickTownRumorEntry(save);
          const zhRumor = t(`town.rumor.${rumor.id}`, undefined, "zh-CN");
          const enRumor = t(`town.rumor.${rumor.id}`, undefined, "en-US");
          if (
            !save.logs.includes(rumor.logEntry) &&
            !save.logs.includes(zhRumor) &&
            !save.logs.includes(enRumor)
          ) {
            save.logs.push(rumor.logEntry);
          }
          customToast = `${locItem.name} · ${rumor.text}`;
        } else if (res.item.id === "black-stout") {
          if (scene) {
            scene.hp = scene.maxHp;
            scene.energy = 100;
            scene.dewShield = Math.max(scene.dewShield, 1);
          }
          const rumor = pickTownRumorEntry(save);
          const zhRumor = t(`town.rumor.${rumor.id}`, undefined, "zh-CN");
          const enRumor = t(`town.rumor.${rumor.id}`, undefined, "en-US");
          if (
            !save.logs.includes(rumor.logEntry) &&
            !save.logs.includes(zhRumor) &&
            !save.logs.includes(enRumor)
          ) {
            save.logs.push(rumor.logEntry);
          }
          customToast = `${locItem.name} · ${rumor.text}`;
        } else if (res.item.id === "star-tincture" && scene) {
          scene.hp = scene.maxHp;
          scene.energy = 100;
          scene.dewShield = Math.max(scene.dewShield, 1);
        } else if (res.item.id === "traveler-stew" && scene) {
          scene.hp = scene.maxHp;
          scene.energy = 100;
          scene.dewShield = Math.max(scene.dewShield, 1);
        } else if (res.item.id === "smuggled-crystal" && scene) {
          scene.energy = 100;
          scene.dewShield = Math.max(scene.dewShield, 1);
        }
        app.sfx.play("bead");
        toast(
          customToast ??
            `${t("town.toast.purchased", { name: locItem.name })} · ${locItem.effectSummary}`,
        );
        persist();
      } else {
        app.sfx.play("ui", 260);
        toast(res.reason ?? t("town.err.noItem"));
      }
      render();
      restoreShopFocus();
      return;
    }
    if (el.dataset.bountyAccept) {
      const bountyId = el.dataset.bountyAccept;
      if (acceptBounty(save, bountyId)) {
        app.sfx.play("ui", 560);
        const b = TOWN_BOUNTIES.find((x) => x.id === bountyId);
        toast(
          t("town.toast.bountyAccepted", {
            title: b ? tTownBounty(b).title : bountyId,
          }),
        );
        persist();
      }
      render();
      restoreTownPanelFocus(`[data-bounty-claim="${bountyId}"]`);
      return;
    }
    if (el.dataset.bountyClaim) {
      const bountyId = el.dataset.bountyClaim;
      const res = claimBounty(save, bountyId);
      if (res.ok && res.bounty) {
        const locB = tTownBounty(res.bounty);
        app.sfx.play("boon");
        if (res.signetGranted && scene) {
          scene.hp = Math.min(scene.maxHp, scene.hp + 1);
        }
        toast(
          res.signetGranted
            ? t("town.toast.bountyClaimedSignet", {
                title: locB.title,
                coins: res.rewardCoins,
              })
            : t("town.toast.bountyClaimed", {
                title: locB.title,
                coins: res.rewardCoins,
              }),
        );
        persist();
      } else {
        toast(res.reason ?? t("town.err.bountyNotReady"));
      }
      render();
      restoreTownPanelFocus(`[data-bounty-accept]`);
      return;
    }
    if (el.dataset.townFence) {
      const lootId = el.dataset.townFence;
      const res = fenceStolenLoot(save, lootId);
      if (res.ok && res.loot) {
        const locLoot = tTownLoot(res.loot);
        app.sfx.play("bead");
        toast(
          t("town.toast.lootFenced", {
            title: locLoot.title,
            payout: res.payout,
          }),
        );
        persist();
      } else {
        app.sfx.play("ui", 260);
        toast(res.reason ?? t("town.err.missingLoot"));
      }
      render();
      restoreTownPanelFocus(`[data-town-fence]:not([disabled])`);
      return;
    }
    if (el.dataset.townSell && app.townPanel?.kind === "intel") {
      const intelId = el.dataset.townSell;
      const buyer = app.townPanel.buyer ?? "blackmarket";
      const res = sellTownIntel(save, intelId, buyer);
      if (res.ok && res.intel) {
        const locIntel = tTownIntel(res.intel);
        app.sfx.play("bead");
        if (res.signetGranted && scene) {
          scene.hp = Math.min(scene.maxHp, scene.hp + 1);
        }
        const buyerLabel = t(`town.buyer.${buyer}`);
        toast(
          res.signetGranted
            ? t("town.toast.intelSoldSignet", {
                buyer: buyerLabel,
                title: locIntel.title,
                payout: res.payout,
              })
            : t("town.toast.intelSold", {
                buyer: buyerLabel,
                title: locIntel.title,
                payout: res.payout,
              }),
        );
        persist();
      }
      render();
      restoreTownPanelFocus(`[data-town-sell]:not([disabled])`);
      return;
    }
    if (el.dataset.dialogSkip) {
      app.sfx.play("ui", 360);
      if (app.moonDeerDialog) skipMoonDeerCutscene();
      else closeTownDialog();
      return;
    }
    if (el.dataset.dialogChoice) {
      app.sfx.play("ui", 480);
      if (app.moonDeerDialog) chooseMoonDeerOption(el.dataset.dialogChoice);
      else chooseTownOption(el.dataset.dialogChoice);
      return;
    }
    if (el.dataset.dialogAdvance) {
      if (app.moonDeerDialog) advanceMoonDeerCutscene();
      else advanceTownDialog();
      return;
    }
    app.sfx.play("ui", 400);
    if (el.dataset.codexCat) {
      app.codexCategory = el.dataset.codexCat as CodexCategoryId;
      app.codexQuery = "";
      const searchEl = app.ui.querySelector<HTMLInputElement>("#codex-search");
      if (searchEl) searchEl.value = "";
      const firstInCat = filterCodexEntries(currentCodexEntries(), {
        category: app.codexCategory,
        unlockedOnly: app.codexUnlockedOnly,
      })[0];
      if (firstInCat) app.codexSelectedId = firstInCat.id;
      refreshCodexBody();
      return;
    }
    if (el.dataset.codexId) {
      const entries = currentCodexEntries();
      const target = entries.find((item) => item.id === el.dataset.codexId);
      if (target) {
        app.codexCategory = target.category;
        app.codexSelectedId = target.id;
        const visibleInCategory = filterCodexEntries(entries, {
          category: target.category,
          query: app.codexQuery,
          unlockedOnly: app.codexUnlockedOnly,
        }).some((item) => item.id === target.id);
        if (!visibleInCategory) {
          if (app.codexQuery) {
            app.codexQuery = "";
            const searchEl =
              app.ui.querySelector<HTMLInputElement>("#codex-search");
            if (searchEl) searchEl.value = "";
          }
          if (
            app.codexUnlockedOnly &&
            !filterCodexEntries(entries, {
              category: target.category,
              query: app.codexQuery,
              unlockedOnly: true,
            }).some((item) => item.id === target.id)
          ) {
            app.codexUnlockedOnly = false;
          }
        }
      }
      refreshCodexBody();
      return;
    }
    if (el.dataset.codexToggle === "unlocked") {
      app.codexUnlockedOnly = !app.codexUnlockedOnly;
      refreshCodexBody();
      return;
    }
    if (el.dataset.codexClear) {
      app.codexQuery = "";
      const searchEl = app.ui.querySelector<HTMLInputElement>("#codex-search");
      if (searchEl) {
        searchEl.value = "";
        searchEl.focus();
      }
      refreshCodexBody();
      return;
    }
    if (el.dataset.codexBgm) {
      const trackId = el.dataset.codexBgm as BgmTrackId;
      app.codexPreviewTrack = app.codexPreviewTrack === trackId ? null : trackId;
      app.bgm.unlock();
      syncBgm(0);
      refreshCodexBody();
      return;
    }
    if (el.dataset.boon) {
      chooseBoon(el.dataset.boon as BoonId);
      return;
    }
    if (el.dataset.princessChoice) {
      choosePrincessOption(
        el.dataset.princessChoice === "provoke" ? "provoke" : "apologize",
      );
      return;
    }
    if (el.dataset.rematch) {
      if (!scene) return;
      if (travelBlocked(travelCombatState(scene))) {
        toast(t("toast.rematchBlocked"));
        return;
      }
      if (el.dataset.rematch === "elf-princess") {
        if ((save.bestiary["boss:elf-princess"] ?? 0) <= 0) return;
        scene.rematchPrincess();
      } else {
        const bId = el.dataset.rematch as BossId;
        if (!save.clearedBosses.includes(bId)) return;
        scene.rematchBoss(bId);
      }
      if (app.mode === "codex") closeCodex(true);
      else resume();
      return;
    }
    if (el.dataset.rematchEncounter) {
      if (!scene) return;
      if (travelBlocked(travelCombatState(scene))) {
        toast(t("toast.rematchBlocked"));
        return;
      }
      scene.rematchEncounter(el.dataset.rematchEncounter);
      if (app.mode === "codex") closeCodex(true);
      else resume();
      return;
    }
    if (el.dataset.warp) {
      if (!scene) return;
      const idx = Number(el.dataset.warp.replace(/^room:/, ""));
      if (!Number.isInteger(idx) || idx < 0 || idx >= rooms.length) return;
      if (travelBlocked(travelCombatState(scene))) {
        toast(t("toast.warpBlocked"));
        return;
      }
      if (idx > 0 && !gateOpenForSave(save, idx - 1)) {
        toast(t("toast.warpLocked"));
        return;
      }
      scene.warpToRoom(idx);
      if (app.mode === "codex") closeCodex(true);
      else resume();
      return;
    }
    if (el.dataset.tab) {
      app.tab = el.dataset.tab;
      render();
      app.ui
        .querySelector<HTMLButtonElement>(`button[data-tab="${app.tab}"]`)
        ?.focus();
      return;
    }
    switch (el.dataset.action) {
      case "codex":
        openCodex();
        break;
      case "close-codex":
        closeCodex();
        break;
      case "training":
        if (!scene) break;
        scene.training = !scene.training;
        scene.trainingHits.clear();
        if (scene.started) {
          save.trainingReopened = scene.training && !!save.skillTutorial;
          save.trainingSkipped = !scene.training;
          persist();
        } else {
          app.titleTrainingSkipped = !scene.training;
        }
        render();
        break;
      case "new":
        if (!scene) break;
        if (!canCoordinateSaves() && !confirm(t("settings.storageNotice"))) break;
        if (!app.stored || confirm(t("confirm.newJourney"))) start(false);
        break;
      case "continue":
        if (!scene) break;
        if (!canCoordinateSaves() && !confirm(t("settings.storageNotice"))) break;
        if (titleSave) {
          const pending = titleSave;
          void pending.then(() => {
            if (app.mode === "title" && !scene.started && app.stored) start(true);
          });
        } else if (app.stored) start(true);
        break;
      case "resume":
        resume();
        break;
      case "checkpoint":
        if (!scene) break;
        scene.returnToCheckpoint();
        resume();
        break;
      case "pause":
        pause();
        break;
      case "help":
        if (!scene) break;
        app.mode = "pause";
        app.tab = "操作";
        syncBgm(0);
        render();
        break;
      case "restart":
        if (!scene) break;
        if (confirm(t("confirm.resetRun"))) start(false);
        break;
      case "title":
        app.boonChoices = null;
        app.activeBoonSeed = null;
        app.princessChoice = null;
        app.townDialog = null;
        app.townPanel = null;
        app.moonDeerDialog = null;
        app.moonDeerStage = null;
        app.moonDeerMirrorBannerUntil = -999;
        app.gradeBanner = null;
        app.pendingPrincessBoonSeed = null;
        if (!scene) break;
        {
          const wasStarted = scene.started;
          if (wasStarted) {
            scene.statusPreview = undefined;
            saveBeforeTitle();
          }
          scene.started = false;
          app.saveStale = false;
          if (wasStarted) {
            app.selectedDifficulty =
              app.stored?.difficulty ?? app.selectedDifficulty;
          }
        }
        scene.training = true;
        app.titleTrainingSkipped = null;
        scene.region = 0;
        scene.clearFloats();
        scene.resetTitleVisuals();
        scene.clearInput();
        scene.effects.reset();
        scene.label.setVisible(false);
        app.mode = "title";
        syncBgm(0);
        render();
        break;
    }
  });

  app.ui.addEventListener("input", (e) => {
    const input = e.target as HTMLInputElement;
    if (input.id === "codex-search") {
      app.codexQuery = input.value;
      refreshCodexBody();
      return;
    }
    if (input.id === "mute") app.muted = input.checked;
    if (input.id === "volume") app.volume = Number(input.value);
    if (input.id === "bgm-volume") app.bgmVolume = Number(input.value);
    if (input.id === "motion") {
      app.reduced = input.checked;
      app.ui.dataset.motion = app.reduced ? "reduced" : "full";
    }
    if (input.id === "shake") app.preferences.shake = input.checked;
    if (input.id === "contrast") {
      app.preferences.contrast = input.checked;
      app.ui.dataset.contrast = input.checked ? "high" : "normal";
    }
    if (input.id === "guidance" && app.scene) app.scene.guideEnabled = input.checked;
    if (input.id === "mute" || input.id === "volume") {
      app.sfx.setMix({ muted: app.muted, volume: app.volume });
    }
    if (input.id === "mute" || input.id === "bgm-volume") {
      app.bgm.setMix({ muted: app.muted, bgmVolume: app.bgmVolume });
      syncBgm(0);
    }
    storePreferences();
  });

  app.ui.addEventListener("change", (e) => {
    const target = e.target as HTMLSelectElement;
    if (
      target.id === "difficulty" &&
      !(
        app.scene?.started &&
        app.mode === "pause" &&
        (app.scene.arena || app.scene.inEncounter)
      )
    ) {
      app.selectedDifficulty =
        target.value === "challenge" ? "challenge" : "normal";
      if (app.mode === "pause" && app.scene?.started) {
        app.save.difficulty = app.selectedDifficulty;
        app.scene.spawnBosses();
        app.scene.rescaleElitesForDifficulty();
        persist();
      }
      render();
    }
    if (target.id === "quality") void applyGraphics(target.value as Quality);
  });

  document.addEventListener("keydown", (e) => {
    if (e.code === "Escape") e.preventDefault();
    if (e.repeat) return;
    const scene = app.scene;
    const typing =
      (document.activeElement as HTMLElement | null)?.tagName === "INPUT";
    const plainDigit = !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;
    if (app.mode === "play" && app.boonChoices && plainDigit) {
      const idx =
        e.code === "Digit1"
          ? 0
          : e.code === "Digit2"
            ? 1
            : e.code === "Digit3"
              ? 2
              : -1;
      if (idx >= 0 && app.boonChoices[idx]) {
        chooseBoon(app.boonChoices[idx].id);
        return;
      }
    }
    if (app.mode === "play" && app.princessChoice && plainDigit) {
      if (e.code === "Digit1") {
        choosePrincessOption("apologize");
        return;
      }
      if (e.code === "Digit2") {
        choosePrincessOption("provoke");
        return;
      }
    }
    if (app.mode === "play" && app.moonDeerDialog) {
      const activeNode = currentDialogueNode(app.moonDeerDialog);
      if (e.code === "Escape") {
        e.preventDefault();
        skipMoonDeerCutscene();
        return;
      }
      if (
        plainDigit &&
        activeNode?.choices?.length &&
        isLineFullyRevealed(app.moonDeerDialog) &&
        (e.code === "Digit1" || e.code === "Digit2")
      ) {
        e.preventDefault();
        const chosen = activeNode.choices[e.code === "Digit1" ? 0 : 1];
        if (chosen) {
          app.sfx.play("ui", 480);
          chooseMoonDeerOption(chosen.id);
        }
        return;
      }
      if (e.code === "Space" || e.code === "Enter" || e.code === "KeyF") {
        const activeEl =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        if (
          (e.code === "Space" || e.code === "Enter") &&
          activeEl?.matches("[data-dialog-skip]")
        ) {
          e.preventDefault();
          activeEl.click();
          return;
        }
        const focusedChoice = activeEl
          ? activeEl.closest<HTMLElement>("[data-dialog-choice]")
          : null;
        if (
          focusedChoice?.dataset.dialogChoice &&
          (e.code === "Space" || e.code === "Enter") &&
          isLineFullyRevealed(app.moonDeerDialog)
        ) {
          e.preventDefault();
          app.sfx.play("ui", 480);
          chooseMoonDeerOption(focusedChoice.dataset.dialogChoice);
          return;
        }
        e.preventDefault();
        advanceMoonDeerCutscene();
        return;
      }
      return;
    }
    if (app.mode === "play" && app.townDialog) {
      const activeNode = currentDialogueNode(app.townDialog.state);
      if (e.code === "Escape") {
        e.preventDefault();
        closeTownDialog();
        return;
      }
      if (
        plainDigit &&
        activeNode?.choices?.length &&
        isLineFullyRevealed(app.townDialog.state) &&
        (e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3")
      ) {
        e.preventDefault();
        const idx = e.code === "Digit1" ? 0 : e.code === "Digit2" ? 1 : 2;
        const chosen = activeNode.choices[idx];
        if (chosen) {
          app.sfx.play("ui", 480);
          chooseTownOption(chosen.id);
        }
        return;
      }
      if (e.code === "Space" || e.code === "Enter" || e.code === "KeyF") {
        const activeEl =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        if (
          (e.code === "Space" || e.code === "Enter") &&
          activeEl?.matches("[data-dialog-skip]")
        ) {
          e.preventDefault();
          activeEl.click();
          return;
        }
        const focusedChoice = activeEl
          ? activeEl.closest<HTMLElement>("[data-dialog-choice]")
          : null;
        if (
          focusedChoice?.dataset.dialogChoice &&
          (e.code === "Space" || e.code === "Enter") &&
          isLineFullyRevealed(app.townDialog.state)
        ) {
          e.preventDefault();
          app.sfx.play("ui", 480);
          chooseTownOption(focusedChoice.dataset.dialogChoice);
          return;
        }
        e.preventDefault();
        advanceTownDialog();
        return;
      }
      return;
    }
    if (app.mode === "play" && app.townPanel) {
      if (e.code === "Escape") {
        e.preventDefault();
        app.townPanel = null;
        scene?.clearInput();
        render();
        return;
      }
      return;
    }
    if (
      e.code === "KeyB" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !typing &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.moonDeerDialog &&
      !app.townDialog &&
      !app.townPanel
    ) {
      if (app.mode === "codex") closeCodex();
      else openCodex();
      return;
    }
    if (app.mode === "codex") {
      if (e.code === "Escape") {
        closeCodex();
        return;
      }
      if (!typing && (e.code === "ArrowUp" || e.code === "ArrowDown")) {
        e.preventDefault();
        stepCodexSelection(e.code === "ArrowDown" ? 1 : -1);
        return;
      }
    }
    if (
      e.code === "KeyY" &&
      app.mode === "play" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !typing &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.moonDeerDialog &&
      !app.townDialog &&
      !app.townPanel &&
      scene?.arena
    )
      scene.retryGuardian();
    if (
      e.code === "KeyH" &&
      app.mode === "play" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !typing &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.moonDeerDialog &&
      !app.townDialog &&
      !app.townPanel &&
      scene
    ) {
      scene.guideEnabled = !scene.guideEnabled;
      storePreferences();
      render();
    }
    const canTogglePauseWithTab =
      e.code === "Tab" &&
      app.mode === "play" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !typing &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.moonDeerDialog &&
      !app.townDialog &&
      !app.townPanel;
    if (
      (canTogglePauseWithTab || e.code === "Escape") &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.moonDeerDialog
    ) {
      if (e.code === "Tab") e.preventDefault();
      if (app.mode === "play") pause();
      else if (app.mode === "pause" && scene?.started) resume();
      else if (app.mode === "pause") {
        app.townDialog = null;
        app.townPanel = null;
        app.princessChoice = null;
        scene?.clearInput();
        scene?.effects.reset();
        scene?.label.setVisible(false);
        app.mode = "title";
        syncBgm(0);
        render();
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    app.bgm.setHidden(document.hidden);
    if (document.hidden) {
      const wasPlaying = app.mode === "play";
      pause();
      // pause() saves ordinary play. Also flush modal and already paused runs.
      if (app.scene?.started && !(wasPlaying && app.mode === "pause")) persist();
    }
    syncBgm(0);
  });
  window.addEventListener("blur", pause);
  window.addEventListener("beforeunload", () => {
    if (app.scene?.started || titleSave) persist({ fromUnload: true });
  });
}
