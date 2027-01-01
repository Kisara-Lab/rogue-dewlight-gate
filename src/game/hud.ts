import { localizeText } from "../i18n/localized-content.ts";
import type { BgmCue, BgmTrackId } from "../bgm.ts";
import {
  BOONS,
  activeSynergies,
  pendingSynergyFor,
  type BoonDef,
  type BoonId,
} from "../boons.ts";
import type { DewGuardian, Difficulty } from "../boss.ts";
import { serenaPortraitSvg } from "../content/moon-deer-cutscene.ts";
import type { DialogueChoice, DialogueMood } from "../dialogue.ts";
import { PRINCESS_ELEMENTS, type ElvenPrincess } from "../princess.ts";
import { princessPortraitSvg } from "../princess-portrait.ts";
import type { CodexCategoryId, CodexEntry } from "../codex-data.ts";
import { renderCodexShell } from "../codex-ui.ts";
import {
  BOSSES,
  BOSS_ORDER,
  gateOpenForSave,
  gateRequiredBoss,
  type BossId,
} from "../content/bosses.ts";
import { CREATURES, CREATURE_KINDS } from "../content/creatures.ts";
import { ELITES, ELITE_KINDS } from "../content/elites.ts";
import { SKILLS, type SkillId } from "../content/skills.ts";
import { GROUND_Y, ROOM_WIDTH, encounters, rooms, stones } from "../level.ts";
import {
  OUTLAND_ORIGIN_X,
  OUTLAND_WIDTH,
  isInOutland,
  outlandEncounters,
} from "../outland-level.ts";
import {
  TOWN_DISTRICTS,
  TOWN_MIN_X,
  isInTown,
  townDistrictAt,
} from "../town/level.ts";
import {
  formatLogEntry,
  getLocale,
  t,
  tBoonName,
  tBoonSummary,
  tBoonTag,
  tBossName,
  tCreatureName,
  tCreatureRole,
  tCreatureWeakness,
  tEliteName,
  tEliteSummary,
  tEliteWeakness,
  tRegionName,
  tRepTierLabel,
  tRoomName,
  tSkillName,
  tSynergyName,
  tSynergySummary,
  tTownDistrictName,
  term,
  languageTag,
  LOCALE_LABELS,
  KATAKANA_LOCALE,
  PINYIN_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from "../i18n/index.ts";
import { hasSiviStarSignet, townReputationMeta } from "../town/reputation.ts";
import type {
  TownBountyDef,
  TownIntelDef,
  TownLootDef,
  TownShopId,
  TownShopItemDef,
} from "../town/economy.ts";
import {
  formatTime,
  names,
  stories,
  type EncounterGrade,
  type Save,
} from "../state.ts";
import {
  boonIconSvg,
  creatureIconSvg,
  musicBarsMarkup,
  titleCrestSvg,
} from "../ui-icons.ts";

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export { gateOpenForSave, gateRequiredBoss };

/** Resolve human-readable continue location label across town, sanctuary rooms, and abyssal outland. */
export function continueLocationName(
  stored: Save,
  loc: Locale = getLocale(),
): string {
  const posX =
    stored.position?.x ??
    (stored.checkpoint ? stones[stored.checkpoint - 1].x : 130);
  const posY = stored.position?.y ?? GROUND_Y;
  if (isInTown(posX) || (stored.town?.plane && stored.town.plane !== "exterior")) {
    const plane = stored.town?.plane ?? (posY >= 1480 ? "sewer" : "exterior");
    if (plane !== "exterior") {
      return `${term("morning-mist-town", loc)} · ${t(`hud.plane.${plane}`, undefined, loc)}`;
    }
    const dist = townDistrictAt(posX);
    return `${term("morning-mist-town", loc)} · ${tTownDistrictName(dist.id, dist.name, loc)}`;
  }
  if (isInOutland(posX)) {
    return `${term("abyssal-outland", loc)} · ${term(posY >= 1520 ? "abyssal-foundry" : "abyssal-outpost", loc)}`;
  }
  return tRoomName(Math.max(0, Math.min(5, Math.floor(posX / ROOM_WIDTH))), loc);
}

export function mapIllustration(index: number) {
  const region = Math.floor(index / 2);
  const motif =
    region === 0
      ? `<path d="M24 54Q40 27 30 8M30 27Q15 30 10 19M31 22Q46 20 53 6" fill="none" stroke="#83a68d" stroke-width="3"/><ellipse cx="19" cy="18" rx="14" ry="5" fill="#698f7f"/><ellipse cx="46" cy="8" rx="17" ry="6" fill="#8aaa8c"/><path d="M77 53V25Q93 1 109 25V53M83 52V28Q93 12 103 28V52" fill="none" stroke="#bfd0a4"/>`
      : region === 1
        ? `<path d="M22 54L33 7L48 31L41 54ZM64 54L74 22L89 3L99 54Z" fill="#7eb4ba" fill-opacity=".25" stroke="#acd3d0"/><path d="M33 7L34 54M74 22L86 54L89 3M18 34H52M63 37H102" fill="none" stroke="#d5e4d0" stroke-opacity=".5"/>`
        : `<path d="M16 58Q61 20 39 3M31 34Q63 39 100 6" fill="none" stroke="#7d9a78" stroke-width="5"/><path d="M55 30V48M77 20V43M96 10V32" fill="none" stroke="#d4d6ac"/><path d="M50 48L55 40L60 48ZM72 43L77 35L82 43ZM91 32L96 24L101 32Z" fill="#d4d6ac" fill-opacity=".5"/><ellipse cx="35" cy="16" rx="13" ry="5" fill="#8ba585" transform="rotate(-35 35 16)"/>`;
  return `<svg class="map-art" viewBox="0 0 130 65" aria-hidden="true"><path d="M2 55L16 48L42 52L60 46L86 51L113 45L128 53L115 63L72 58L31 64Z" fill="#789c87" fill-opacity=".16"/>${motif}<path d="M4 56Q65 49 126 54" fill="none" stroke="#b3c9a4" stroke-opacity=".5"/><circle cx="116" cy="9" r="3" fill="#e2d6a4"/></svg>`;
}

export function journeyMapHtml(
  save: Pick<Save, "clearedBosses"> & { visitedRooms?: number[] },
  currentX: number,
  canWarp: boolean,
  loc: Locale = getLocale(),
) {
  const inSurface = currentX >= 0 && currentX < ROOM_WIDTH * rooms.length;
  const current = inSurface
    ? Math.min(rooms.length - 1, Math.floor(currentX / ROOM_WIDTH))
    : -1;
  const open = (room: number) => gateOpenForSave(save, room);
  return (
    `<div class="journey-map" aria-label="${escapeHtml(t("pause.mapAria", undefined, loc))}">` +
    rooms
      .map((_r, i) => {
        const roomLabel = tRoomName(i, loc);
        const unlocked = i === 0 || open(i - 1);
        const visited = save.visitedRooms ? save.visitedRooms.includes(i) : i === current;
        const warpable = canWarp && unlocked;
        const tag = warpable ? "button" : "div";
        return (
          `<${tag}` +
          (warpable ? ' type="button"' : "") +
          ' class="map-node ' +
          (i === current ? "current " : "") +
          (visited ? "visited " : "") +
          (warpable ? "warpable" : "") +
          '"' +
          (warpable
            ? ` data-warp="${i}" title="${escapeHtml(t("pause.mapWarpTitle", { name: roomLabel }, loc))}"`
            : "") +
          "><span>" +
          mapIllustration(i) +
          "</span><small>" +
          escapeHtml(roomLabel) +
          "</small><em>" +
          (BOSS_ORDER.filter((id) => BOSSES[id].room === i)
            .map((id) => (save.clearedBosses.includes(id) ? "●" : "○"))
            .join(" ") || "·") +
          (warpable ? escapeHtml(t("pause.mapWarpSuffix", undefined, loc)) : "") +
          `</em></${tag}>`
        );
      })
      .join("") +
    "</div>"
  );
}

export function trialCardHtml(
  roomIndex: number,
  trials: readonly string[],
  loc: Locale = getLocale(),
) {
  const room = Math.min(rooms.length - 1, Math.max(0, roomIndex));
  return `<section class="trial-card"><div><small>${escapeHtml(t("pause.trialEyebrow", undefined, loc))}</small><strong>${escapeHtml(tRoomName(room, loc))}</strong></div><p>${escapeHtml(t("pause.trialItems", { rise: trials.includes(`rise-${room}`) ? "✧" : "◇", turn: trials.includes(`turn-${room}`) ? "✧" : "◇" }, loc))}</p><small>${escapeHtml(t(trials.includes(`seal-${room}`) ? "pause.trialDone" : "pause.trialTodo", undefined, loc))}</small></section>`;
}

export interface HudSkillSlotView {
  id: SkillId;
  key: string;
  name: string;
  actualCost: number;
  reason: string;
  again: boolean;
  cooldownPct: number;
}

export interface HudSceneSnapshot {
  started: boolean;
  x: number;
  y?: number;
  region: number;
  townDistrict?: string;
  townPlane?: string;
  townWanted?: {
    level: 0 | 1 | 2 | 3;
    fineCost: number;
    sewerEscapePct: number;
    shopClosed: boolean;
  } | null;
  townDuel?: {
    name: string;
    hp: number;
    maxHp: number;
    stake: number;
  } | null;
  townStealth?: {
    suspicion: number;
    clerkState: string;
    scryProgress: number;
    scryBeamActive: boolean;
  } | null;
  townEtiquette?: {
    swordDrawn: boolean;
    portableAleFlask: number;
    pendingTemper: boolean;
    boonFuse: boolean;
    bellRepairPass: boolean;
  } | null;
  westAssassin?: {
    active: boolean;
    phase: string;
    slashIndex: number;
    total: number;
    parries: number;
    retreatLine: string;
    isFinalIncoming?: boolean;
  } | null;
  hp: number;
  maxHp: number;
  energy: number;
  clock: number;
  dashAt: number;
  healAt: number;
  healBlocked?: boolean;
  riposteUntil: number;
  dewShield: number;
  snared: boolean;
  snareRemaining: number;
  chilled: boolean;
  chillRemaining: number;
  dollActive: boolean;
  dollRecoverReady: boolean;
  killStreak: number;
  lastKillAt: number;
  pickupAt: number;
  pickupCount: number;
  roomBannerAt: number;
  roomBannerIndex: number;
  arena: boolean;
  inEncounter: boolean;
  townActiveCombat?: boolean;
  arenaBoss?: DewGuardian;
  bosses: readonly DewGuardian[];
  bossTrailPct: (b: DewGuardian) => number;
  princess?: ElvenPrincess | null;
  princessTrailPct?: number;
  encounterStatus?: { wave: number; remaining: number } | null;
  encounterCleared: ReadonlySet<string>;
  guideEnabled: boolean;
  guideChangedAt: number;
  guideObjective: { id: string; room: number; title: string; detail: string };
  nextGuideStep: { action: string };
  lensObjective: string;
  training: boolean;
  totalBeads: number;
  stats: {
    dashCooldown: number;
    maxAirJumps: number;
    bindCost: number;
    streakDuration: number;
  };
  skillSlots: readonly HudSkillSlotView[];
}

export interface CinematicDialogView {
  speaker: string;
  title: string;
  mood: DialogueMood;
  text: string;
  fullyRevealed: boolean;
  choices?: readonly DialogueChoice[];
  showMirrorBanner: boolean;
  portraitSvg?: string;
  skipLabel?: string;
}

export interface TownPanelView {
  kind: "shop" | "bounties" | "intel" | "fence";
  title: string;
  subtitle: string;
  shopId?: TownShopId;
  buyer?: "blackmarket" | "manor" | "mage";
  coins: number;
  reputation: number;
  reputationTierLabel?: string;
  reputationTone?: "shadow" | "neutral" | "trusted" | "honored";
  items?: readonly (TownShopItemDef & {
    owned: boolean;
    affordable: boolean;
    effectivePrice?: number;
    priceNote?: string;
  })[];
  bounties?: readonly (TownBountyDef & {
    active: boolean;
    completed: boolean;
    ready: boolean;
  })[];
  intel?: readonly (TownIntelDef & { payout: number; repDelta: number })[];
  loot?: readonly (TownLootDef & { effectiveCoins: number })[];
}

export interface HudRenderInput {
  mode: "title" | "play" | "pause" | "codex" | "end";
  tab: string;
  save: Save;
  stored: Save | null;
  storageOK: boolean;
  saveCorrupted?: boolean;
  saveStale?: boolean;
  selectedDifficulty: Difficulty;
  preferences: { shake: boolean; contrast: boolean };
  muted: boolean;
  volume: number;
  bgmVolume: number;
  quality: "soft" | "dream" | "webgpu";
  graphicsBusy: boolean;
  reduced: boolean;
  locale?: Locale;
  bgmCue: BgmCue;
  boonChoices: BoonDef[] | null;
  princessChoice?: {
    title: string;
    subtitle: string;
    dialogue: string;
    restored: boolean;
  } | null;
  cinematicDialog?: CinematicDialogView | null;
  townPanel?: TownPanelView | null;
  toastText: string;
  toastVisible: boolean;
  gradeBanner: {
    room: string;
    grade: EncounterGrade;
    isNewBest: boolean;
    detail: string;
    until: number;
  } | null;
  nowReal: number;
  scene?: HudSceneSnapshot;
  codex?: {
    dataSource: Save;
    entries: CodexEntry[];
    state: {
      category: CodexCategoryId;
      selectedId: string;
      query: string;
      unlockedOnly: boolean;
      previewTrack: BgmTrackId | null;
      started: boolean;
    };
  };
}

/** Build the HUD & overlay markup from pure snapshot state, keeping DOM identity stable. */
export function buildHudMarkup(input: HudRenderInput): {
  panel: string;
  markup: string;
} {
  const {
    mode,
    tab,
    save,
    stored,
    storageOK,
    boonChoices,
    princessChoice,
    scene,
  } = input;
  const maxHp = scene?.maxHp ?? 5;
  const hp = Math.min(maxHp, scene?.hp ?? maxHp);
  const energy = scene?.energy ?? 100;
  const bossCleared = (id: BossId) => save.clearedBosses.includes(id);

  const loc: Locale = input.locale ?? getLocale();
  const tr = (key: string, params?: Record<string, string | number>) =>
    t(key, params, loc);
  const languageLabel = (locale: Locale) =>
    loc === PINYIN_LOCALE || loc === KATAKANA_LOCALE ? tr(`lang.${locale}`) : LOCALE_LABELS[locale];
  const primaryLocales: readonly Locale[] = ["zh-CN", "en-US", "ja-JP", "ko-KR", "fr-FR"];
  const languageButton = (locale: Locale) =>
    `<button type="button" class="lang-btn${loc === locale ? " active" : ""}" data-lang="${locale}" lang="${languageTag(locale)}" aria-pressed="${loc === locale}">${escapeHtml(languageLabel(locale))}</button>`;
  const activeExtra = primaryLocales.includes(loc) ? "" : ` · ${languageLabel(loc)}`;
  const extraLanguages = SUPPORTED_LOCALES.filter((locale) => !primaryLocales.includes(locale));
  const langSwitchMarkup = `<div class="lang-switch" role="group" aria-label="${escapeHtml(tr("lang.ariaSwitch"))}">${primaryLocales.map(languageButton).join("")}<details class="lang-more"><summary class="lang-btn">${escapeHtml(tr("lang.more") + activeExtra)}</summary><div class="lang-more-options">${extraLanguages.map(languageButton).join("")}</div></details></div>`;
  let panel = "";
  if (mode === "title") {
    panel = `${langSwitchMarkup}${titleCrestSvg()}<div class="eyebrow">${escapeHtml(tr("title.eyebrow"))}</div><h1>${escapeHtml(tr("meta.brand"))}</h1><p>${escapeHtml(tr("title.subtitleLine1"))}<br>${escapeHtml(tr("title.subtitleLine2"))}</p><div class="actions"><button class="btn primary" data-action="new">${escapeHtml(tr("title.newJourney"))}</button>${stored ? `<button class="btn" data-action="continue">${escapeHtml(tr("title.continueJourney"))}</button>` : ""}<button class="btn" data-action="codex">${escapeHtml(tr("title.codex"))}</button><button class="btn" data-action="help">${escapeHtml(tr("title.controls"))}</button></div>${stored ? `<p class="continue-summary">${escapeHtml(tr("title.continueSummary", { location: continueLocationName(stored, loc), cleared: stored.clearedBosses?.length ?? 0, elapsed: formatTime(stored.elapsed) }))}</p>` : input.saveCorrupted ? `<p class="smallwarn">${escapeHtml(tr("title.corruptedSave"))}</p>` : ""}<div class="title-now-playing">${musicBarsMarkup()}<span>${escapeHtml(tr("title.nowPlaying", { title: tr(`bgm.title.${input.bgmCue.track}`) }))}</span></div><p class="smallwarn">${escapeHtml(tr("title.desktopHint"))}</p>`;
  }

  if (mode === "pause" && scene) {
    const unlockedSyn = activeSynergies(save.boons);
    const synergyBlock = unlockedSyn.length
      ? `<div class="synergies-block"><h4>${escapeHtml(tr("pause.synergiesHeading", { count: unlockedSyn.length }))}</h4><div class="cards">${unlockedSyn
          .map(
            (s) =>
              `<div class="card synergy-card" style="--accent:${s.accent}"><div class="eyebrow">${escapeHtml(term("synergy-resonance", loc))} · ${s.requires.map((r) => escapeHtml(tBoonName(r, BOONS[r].name, loc))).join(" + ")}</div><strong>✦ ${escapeHtml(tSynergyName(s.id, s.name, loc))}</strong><p>${escapeHtml(tSynergySummary(s.id, s.summary, loc))}</p></div>`,
          )
          .join("")}</div></div>`
      : "";
    const boonCards = save.boons
      .map((id) => BOONS[id])
      .filter(Boolean)
      .map(
        (b) =>
          `<div class="card boon-owned" style="--accent:${b.accent}"><div class="boon-owned-head"><span class="boon-mini-sigil">${boonIconSvg(b.id)}</span><div><div class="eyebrow">${escapeHtml(tBoonTag(b.id, b.tag, loc))}</div><strong>${escapeHtml(tBoonName(b.id, b.name, loc))}</strong></div></div><p>${escapeHtml(tBoonSummary(b.id, b.summary, loc))}</p></div>`,
      )
      .join("");
    const bestiaryContent = `<div class="bestiary-section"><h4>${escapeHtml(tr("pause.bestiaryCreatures", { count: CREATURE_KINDS.filter((k) => (save.bestiary[k] ?? 0) > 0).length }))}</h4><div class="bestiary-grid">${CREATURE_KINDS.map(
      (k) => {
        const spec = CREATURES[k];
        const count = save.bestiary[k] ?? 0;
        const cName = tCreatureName(k, loc);
        return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="boon-owned-head"><span class="boon-mini-sigil">${creatureIconSvg(k)}</span><div><div class="eyebrow">${escapeHtml(tCreatureRole(k, spec.role, loc))} · ${spec.baseHp} HP</div><strong>${escapeHtml(count ? cName : tr("pause.bestiaryUndefeated", { name: cName }))}</strong></div><small class="kill-count">${escapeHtml(tr("pause.bestiaryDefeated", { count }))}</small></div><p class="weakness-pill">${escapeHtml(count ? tr("pause.bestiaryWeakness", { text: tCreatureWeakness(k, spec.weakness, loc) }) : tr("pause.bestiaryWeaknessLocked"))}</p></div>`;
      },
    ).join(
      "",
    )}</div><h4>${escapeHtml(tr("pause.bestiaryElitesAndBosses", { elites: ELITE_KINDS.filter((k) => (save.bestiary[`elite:${k}`] ?? 0) > 0).length, totalElites: ELITE_KINDS.length, bosses: BOSS_ORDER.filter((id) => bossCleared(id) || (save.bestiary[`boss:${id}`] ?? 0) > 0).length }))}</h4><div class="bestiary-grid">${ELITE_KINDS.map(
      (k) => {
        const el = ELITES[k];
        const count = save.bestiary[`elite:${k}`] ?? 0;
        return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="eyebrow">${escapeHtml(tr("pause.bestiaryEliteTag"))} · ${escapeHtml(tr("pause.bestiaryDefeated", { count }))}</div><strong>${escapeHtml(tEliteName(k, loc))}</strong><p>${escapeHtml(tEliteSummary(k, el.summary, loc))}</p><p class="weakness-pill">${escapeHtml(count ? tr("pause.bestiaryCounter", { text: tEliteWeakness(k, el.weakness, loc) }) : tr("pause.bestiaryCounterLocked"))}</p></div>`;
      },
    ).join("")}${BOSS_ORDER.map((id, i) => {
      const p = BOSSES[id];
      const count = save.bestiary[`boss:${id}`] ?? (bossCleared(id) ? 1 : 0);
      return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="eyebrow">${escapeHtml(tr("pause.bestiaryBossTag", { act: i + 1 }))} · ${escapeHtml(tr("pause.bestiaryDefeated", { count }))}</div><strong>${escapeHtml(tBossName(id, loc))}</strong><p>${escapeHtml(count ? tr("pause.bestiaryBossDesc", { normal: p.normalHp, challenge: p.challengeHp }) : tr("pause.bestiaryBossLocked"))}</p></div>`;
    }).join("")}</div></div>`;
    const roomIdx = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(scene.x / ROOM_WIDTH)),
    );
    const inOutNow = isInOutland(scene.x);
    const inTownNow = isInTown(scene.x);
    const canWarp =
      scene.started &&
      !scene.arena &&
      !scene.inEncounter &&
      !scene.townActiveCombat;
    const townDistNow = inTownNow ? townDistrictAt(scene.x) : null;
    const townDistLabel = townDistNow
      ? tTownDistrictName(townDistNow.id, townDistNow.name, loc)
      : (scene.townDistrict ?? "");
    const regionCard = inOutNow
      ? `<section class="trial-card"><div><small>${escapeHtml(tr("pause.outlandCardEyebrow"))}</small><strong>${escapeHtml(tr((scene.y ?? 1100) >= 1520 ? "pause.outlandB2" : "pause.outlandB1"))}</strong></div><p>${escapeHtml(tr(save.outlandSeal ? "pause.outlandSealed" : "pause.outlandUnsealed"))}</p><small>${escapeHtml(tr("pause.warpHint"))}</small></section>`
      : inTownNow
        ? `<section class="trial-card"><div><small>${escapeHtml(tr("pause.townCardEyebrow"))}</small><strong>${escapeHtml(term("morning-mist-town", loc))} · ${escapeHtml(townDistLabel)}</strong></div><p>${escapeHtml(tr("pause.townCardBody"))}</p><small>${escapeHtml(tr("pause.townWarpHint"))}</small></section>`
        : trialCardHtml(roomIdx, save.trials, loc);
    const allEncountersList = [...encounters, ...outlandEncounters];
    const roomCounts = new Map<number, number>();
    const roomIndexMap = new Map<string, number>();
    for (const enc of allEncountersList) {
      const next = (roomCounts.get(enc.room) ?? 0) + 1;
      roomCounts.set(enc.room, next);
      roomIndexMap.set(enc.id, next);
    }
    const princessMissing =
      save.clearedEncounters?.includes("room-5-ambush-1") &&
      (save.bestiary["boss:elf-princess"] ?? 0) === 0;
    const nonSEncounters = allEncountersList.filter(
      (a) =>
        (save.bestGrades[a.id] && save.bestGrades[a.id] !== "S") ||
        (princessMissing && a.id === "room-5-ambush-1"),
    );
    const encounterRematchBlock = nonSEncounters.length
      ? `<h3>${escapeHtml(tr("pause.encounterSectionTitle"))}</h3><div class="cards">${nonSEncounters
          .map((a) => {
            const baseTitle =
              a.room === 6
                ? term("abyssal-outpost", loc)
                : a.room === 7
                  ? term("abyssal-foundry", loc)
                  : tRoomName(a.room, loc);
            const countInRoom = roomCounts.get(a.room) ?? 1;
            const partSuffix =
              countInRoom > 1
                ? tr("pause.encounterClashSuffix", {
                    n: roomIndexMap.get(a.id) ?? 1,
                  })
                : "";
            const roomTitle = `${baseTitle}${partSuffix}`;
            const needsPrincess = princessMissing && a.id === "room-5-ambush-1";
            const btnText =
              save.bestGrades[a.id] === "S" && needsPrincess
                ? tr("pause.encounterPrincessRematch")
                : tr("pause.encounterRematch");
            return `<div class="card"><div class="eyebrow">${escapeHtml(tr("pause.encounterGradeLabel", { grade: save.bestGrades[a.id] }))}</div><strong>${escapeHtml(roomTitle)}</strong><button class="btn rematch-btn" data-rematch-encounter="${a.id}" ${canWarp ? "" : "disabled"}>${escapeHtml(btnText)}</button></div>`;
          })
          .join("")}</div>`
      : "";
    const content =
      tab === "旅程"
        ? `<div class="current-quest"><small>${escapeHtml(tr("pause.currentQuest"))}</small><h3>${escapeHtml(scene.guideObjective.title)}</h3><p>${escapeHtml(scene.guideObjective.detail)} · ${escapeHtml(scene.nextGuideStep.action)}</p><small>${escapeHtml(tr("pause.questHelp"))}</small></div>${journeyMapHtml(save, scene.x, canWarp, loc)}${regionCard}<p>${escapeHtml(tr("pause.mainlineDesc"))}</p><div class="cards">${BOSS_ORDER.map((id, i) => `<div class="card"><div class="eyebrow">${escapeHtml(tr("pause.actCardTag", { act: i + 1 }))}</div><h3>${escapeHtml(tBossName(id, loc))}</h3><p>${escapeHtml(tr(`pause.actSub.${i}`))}</p><strong>${escapeHtml(tr(bossCleared(id) ? "pause.actBossCleared" : "pause.actBossWaiting"))}</strong>${bossCleared(id) ? `<button class="btn rematch-btn" data-rematch="${id}" ${canWarp ? "" : "disabled"}>${escapeHtml(tr("pause.rematch"))}</button>` : ""}</div>`).join("")}</div>${encounterRematchBlock}<p>${escapeHtml(tr("pause.summaryLine", { elapsed: formatTime(save.elapsed), bosses: save.clearedBosses.length, boons: save.boons.length, synergies: unlockedSyn.length }))}</p>`
        : tab === "图鉴"
          ? bestiaryContent
          : tab === "日志"
            ? `<ul class="logs">${save.logs.map((l) => `<li>${escapeHtml(formatLogEntry(l, loc))}</li>`).join("")}</ul>`
            : tab === "背包"
              ? `${synergyBlock}<div class="cards"><div class="card"><strong>${escapeHtml(tr("pause.bagBeads", { count: save.beads.length }))}</strong><p>${escapeHtml(tr("pause.bagBeadsDesc"))}</p></div><div class="card"><strong>${escapeHtml(tr("pause.bagSeals", { count: save.trials.filter((tItem) => tItem.startsWith("seal-")).length }))}</strong><p>${escapeHtml(tr("pause.bagSealsDesc"))}</p></div><div class="card"><strong>${escapeHtml(tr("pause.bagPrisms", { count: save.lenses.length }))}</strong><p>${escapeHtml(tr("pause.bagPrismsDesc"))}</p></div>${boonCards}${save.stones.map((i) => `<div class="card"><strong>${escapeHtml(tr("pause.bagMonumentSuffix", { name: tr(`monument.${i}.name`) || names[i] }))}</strong><p>${escapeHtml(tr(`monument.${i}.story`) || stories[i])}</p></div>`).join("")}</div>`
              : `<p>${tr("pause.controlsBody1", { dashCd: scene.stats.dashCooldown.toFixed(2), bindCost: scene.stats.bindCost })}</p><p>${escapeHtml(tr("pause.controlsBody2"))}</p>`;
    panel = `<div class="eyebrow">${escapeHtml(tr("pause.eyebrow"))}</div><h2>${escapeHtml(tr("pause.heading"))}</h2><div class="tabs">${["旅程", "图鉴", "日志", "背包", "操作"].map((tb) => `<button class="btn ${tab === tb ? "active" : ""}" data-tab="${tb}">${escapeHtml(tr(`pause.tab.${tb}`))}</button>`).join("")}</div><div class="page-content">${content}</div><div class="actions"><button class="btn primary" data-action="${scene.started ? "resume" : "title"}">${escapeHtml(tr(scene.started ? "pause.resume" : "pause.backTitle"))}</button><button class="btn" data-action="codex">${escapeHtml(tr("title.codex"))}</button>${scene.started ? `<button class="btn" data-action="checkpoint" title="${escapeHtml(tr("pause.checkpointTitle"))}">${escapeHtml(tr("pause.checkpoint"))}</button>` : ""}<button class="btn" data-action="restart">${escapeHtml(tr("pause.restart"))}</button>${scene.started ? `<button class="btn" data-action="title">${escapeHtml(tr("pause.toTitle"))}</button>` : ""}</div>`;
  }

  if (mode === "end" && scene) {
    panel = `<div class="eyebrow">${escapeHtml(tr("end.eyebrow"))}</div><h1>${escapeHtml(tr("end.heading"))}</h1><p>${escapeHtml(tr("end.bodyLine1"))}<br>${escapeHtml(tr("end.bodyLine2"))}</p><div class="cards"><div class="card"><strong>${save.clearedBosses.length} / 4</strong><p>${escapeHtml(tr("end.bossesCleared"))}</p></div><div class="card"><strong>${save.beads.length} / ${scene.totalBeads}</strong><p>${escapeHtml(tr("end.beadsCollected"))}</p></div><div class="card"><strong>${formatTime(save.elapsed)}</strong><p>${escapeHtml(tr("end.timeSpent"))}</p></div></div><div class="actions"><button class="btn primary" data-action="resume">${escapeHtml(tr("end.continueWalk"))}</button><button class="btn" data-action="restart">${escapeHtml(tr("end.playAgain"))}</button></div>`;
  }

  if (mode === "play" && boonChoices) {
    const headingKey =
      boonChoices.length === 1
        ? "boon.heading1"
        : boonChoices.length === 2
          ? "boon.heading2"
          : "boon.heading";
    const subtitleKey =
      boonChoices.length === 1
        ? "boon.subtitle1"
        : boonChoices.length === 2
          ? "boon.subtitle2"
          : "boon.subtitle";
    panel = `<div class="eyebrow">${escapeHtml(tr("boon.eyebrow"))}</div><h2>${escapeHtml(tr(headingKey))}</h2><p>${escapeHtml(tr(subtitleKey))}</p><div class="boon-cards" data-ids="${boonChoices.map((b) => b.id).join(",")}">${boonChoices
      .map((b, idx) => {
        const syn = pendingSynergyFor(save.boons, b.id);
        return `<button class="boon-card" data-boon="${b.id}" style="--accent:${b.accent};--i:${idx}"><div class="boon-head"><span class="boon-sigil-wrap">${boonIconSvg(b.id)}</span><span class="boon-tag">${escapeHtml(tBoonTag(b.id, b.tag, loc))}</span><kbd>${idx + 1}</kbd></div><strong>${escapeHtml(tBoonName(b.id, b.name, loc))}</strong><p>${escapeHtml(tBoonSummary(b.id, b.summary, loc))}</p>${syn ? `<div class="synergy-hint">${escapeHtml(tr("boon.synergyHint", { name: tSynergyName(syn.id, syn.name, loc), summary: tSynergySummary(syn.id, syn.summary, loc) }))}</div>` : ""}<span class="boon-pick">${escapeHtml(tr("boon.pickPrompt", { idx: idx + 1 }))}</span></button>`;
      })
      .join("")}</div>`;
  } else if (mode === "play" && princessChoice) {
    panel = `<div class="princess-dialog-layout"><div class="princess-portrait-frame">${princessPortraitSvg()}</div><div class="princess-dialog-main"><div class="eyebrow">${escapeHtml(tr("princess.eyebrow"))}</div><h2>${escapeHtml(princessChoice.title)}</h2><div class="princess-restore-pill">✦ ${escapeHtml(tr(princessChoice.restored ? "princess.restored" : "princess.fairDuel"))}</div><p class="princess-quote">${escapeHtml(princessChoice.dialogue)}</p><div class="princess-choices" data-princess-dialog="1"><button class="boon-card princess-card apologize" data-princess-choice="apologize"><div class="boon-head"><span class="boon-tag">${escapeHtml(tr("princess.choice1Tag"))}</span><kbd>1</kbd></div><strong>${escapeHtml(tr("princess.choice1Title"))}</strong><p>${escapeHtml(tr("princess.choice1Desc"))}</p><span class="boon-pick">${escapeHtml(tr("princess.choice1Pick"))}</span></button><button class="boon-card princess-card provoke" data-princess-choice="provoke"><div class="boon-head"><span class="boon-tag">${escapeHtml(tr("princess.choice2Tag"))}</span><kbd>2</kbd></div><strong>${escapeHtml(tr("princess.choice2Title"))}</strong><p>${escapeHtml(tr("princess.choice2Desc"))}</p><span class="boon-pick">${escapeHtml(tr("princess.choice2Pick"))}</span></button></div></div></div>`;
  }

  const dashCd = scene ? scene.stats.dashCooldown : 0.7;
  const dashReady = scene
    ? Math.min(1, (scene.clock - scene.dashAt) / dashCd)
    : 1;
  const bannerRoom = rooms[scene?.roomBannerIndex ?? 0];
  const outlandBannerMeta =
    scene?.roomBannerIndex === 6
      ? {
          eyebrow: "ABYSSAL OUTPOST",
          name: term("abyssal-outpost", loc),
          region: tr("pause.outlandB1"),
        }
      : scene?.roomBannerIndex === 7
        ? {
            eyebrow: "ABYSSAL FOUNDRY",
            name: term("abyssal-foundry", loc),
            region: tr("pause.outlandB2"),
          }
        : null;
  const isTownHere = !!scene?.started && isInTown(scene.x);
  const showRoomBanner = !!(
    scene?.started &&
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !scene.arena &&
    !scene.inEncounter &&
    !isTownHere &&
    (outlandBannerMeta || bannerRoom) &&
    scene.clock - scene.roomBannerAt < 3.2
  );
  const roomBanner =
    showRoomBanner && scene
      ? outlandBannerMeta
        ? `<div class="room-banner" aria-live="polite"><small>${escapeHtml(localizeText(outlandBannerMeta.eyebrow, loc))}</small><strong>${escapeHtml(outlandBannerMeta.name)}</strong><span>${escapeHtml(outlandBannerMeta.region)}</span></div>`
        : `<div class="room-banner" aria-live="polite"><small>${escapeHtml(localizeText(["FIRST GARDEN", "SECOND GARDEN", "GLASS TERRACE", "CONSERVATORY", "BELL CANOPY", "FINAL BLOOM"][scene.roomBannerIndex] ?? "GARDEN", loc))}</small><strong>${escapeHtml(tRoomName(scene.roomBannerIndex, loc))}</strong><span>${escapeHtml(tRegionName(bannerRoom.region, loc))}</span></div>`
      : "";
  const activeArenaBoss = scene?.arenaBoss;
  const activePrincess =
    scene?.princess && scene.princess.phase !== "dialog"
      ? scene.princess
      : null;
  const tw = isTownHere && mode === "play" ? scene?.townWanted : null;
  const wa = isTownHere && mode === "play" ? scene?.westAssassin : null;
  const td = isTownHere && mode === "play" ? scene?.townDuel : null;
  const ts = isTownHere && mode === "play" ? scene?.townStealth : null;
  const te = scene?.started && mode === "play" ? scene?.townEtiquette : null;
  const guide = scene?.guideObjective;
  const guidePlace = guide
    ? guide.id === "town-free" || isTownHere
      ? term("morning-mist-town", loc)
      : guide.room === 6 || guide.room === 7
        ? term("abyssal-outland", loc)
        : rooms[guide.room]
          ? tRoomName(guide.room, loc)
          : term("morning-mist-town", loc)
    : "";
  const guidance =
    guide &&
    scene.started &&
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !showRoomBanner &&
    scene.guideEnabled &&
    (save.clearedBosses.length < 4 || (isInOutland(scene.x) && !save.outlandSeal)) &&
    !scene.arena &&
    !scene.inEncounter &&
    !(isTownHere && ((tw && tw.level > 0) || !!td || !!wa))
      ? `<aside class="quest-banner ${scene.clock - scene.guideChangedAt < 6 ? "unfurled" : "settled"}" aria-label="${escapeHtml(tr("banner.questAria"))}"><div class="quest-wings" aria-hidden="true"><svg viewBox="0 0 300 36"><g fill="none" stroke="#dcd7ae" stroke-width=".8" opacity=".7"><path d="M20 26Q82 33 136 17M280 26Q218 33 164 17M40 27Q44 13 59 20Q49 29 40 27M70 26Q76 10 88 17Q82 27 70 26M101 22Q109 8 119 14Q114 22 101 22M260 27Q256 13 241 20Q251 29 260 27M230 26Q224 10 212 17Q218 27 230 26M199 22Q191 8 181 14Q186 22 199 22"/></g><path d="M150 4L159 16L150 29L141 16Z" fill="#bfe6d52e" stroke="#e8dfb6" stroke-width=".9"/><path d="M150 4V29M141 16H159" stroke="#d1ead4" stroke-width=".6" opacity=".7"/><circle cx="130" cy="19" r="1.5" fill="#ded9ab"/><circle cx="170" cy="19" r="1.5" fill="#ded9ab"/></svg></div><small>${escapeHtml(tr("banner.questPrefix", { place: guidePlace }))}</small><strong>${escapeHtml(guide.title)}</strong><div class="quest-detail">${escapeHtml(guide.detail)}</div><div class="quest-pips" aria-label="${escapeHtml(tr("hud.guardians"))}">${BOSS_ORDER.map((id) => `<i class="${bossCleared(id) ? "lit" : ""}"></i>`).join("")}<span>${escapeHtml(tr("banner.questHint"))}</span></div></aside>`
      : "";
  const townCombatHud = wa
    ? `<aside class="town-assassin-hud ${wa.phase}" aria-label="${escapeHtml(term("west-assassin", loc))}"><div class="town-assassin-head"><strong>${escapeHtml(tr("townHud.assassinTitle"))}</strong><span>${wa.phase === "intro" ? escapeHtml(tr("townHud.assassinIntro")) : wa.phase === "retreat" ? escapeHtml(wa.retreatLine || tr("townHud.assassinRetreat")) : wa.isFinalIncoming ? escapeHtml(tr("townHud.assassinFinal", { parries: wa.parries })) : escapeHtml(tr("townHud.assassinActive", { idx: wa.slashIndex, total: wa.total, parries: wa.parries }))}</span></div><div class="boss-hp town-assassin-hp"><i style="width:${Math.max(0, Math.min(100, (wa.slashIndex / Math.max(1, wa.total)) * 100))}%"></i></div></aside>`
    : td
      ? `<aside class="town-duel-hud" aria-label="${escapeHtml(tr("townHud.duelAria"))}"><div class="town-duel-head"><strong>⚔ ${escapeHtml(td.name)}</strong><span>${escapeHtml(tr("townHud.duelSub", { stake: td.stake, hp: td.hp, maxHp: td.maxHp }))}</span></div><div class="boss-hp town-duel-hp"><i style="width:${Math.max(0, Math.min(100, (td.hp / Math.max(1, td.maxHp)) * 100))}%"></i></div></aside>`
    : tw && tw.level > 0
      ? `<aside class="town-wanted-hud level-${tw.level}" aria-label="${escapeHtml(tr("townHud.wantedAria"))}"><div class="town-wanted-stars">${"★".repeat(tw.level)}${"☆".repeat(3 - tw.level)}</div><div class="town-wanted-meta"><strong>${escapeHtml(tr(tw.level === 1 ? "townHud.wanted1Title" : tw.level === 2 ? "townHud.wanted2Title" : "townHud.wanted3Title"))}</strong><span>${tw.sewerEscapePct > 0 ? escapeHtml(tr("townHud.wantedSewer", { pct: Math.round(tw.sewerEscapePct) })) : escapeHtml(tr(tw.level === 1 ? "townHud.wanted1Hint" : tw.level === 2 ? "townHud.wanted2Hint" : "townHud.wantedHighHint"))}</span></div>${tw.level === 1 ? `<button class="town-fine-btn" data-town-pay-fine="1" type="button">${escapeHtml(tw.fineCost === 0 ? tr("townHud.fineFree") : tr("townHud.finePay", { cost: tw.fineCost }))}</button>` : ""}</aside>`
      : ts?.scryBeamActive
        ? `<aside class="town-scry-bar" aria-label="${escapeHtml(tr("townHud.scryAria"))}"><strong>${escapeHtml(tr("townHud.scryTitle"))}</strong><div class="boss-hp"><i style="width:${ts.scryProgress}%"></i></div><span>${escapeHtml(save.moonMirror ? tr("townHud.scryActive", { pct: ts.scryProgress }) : tr("townHud.scryNoMirror"))}</span></aside>`
        : ts && (scene?.townPlane === "manor" || ts.suspicion > 1)
          ? `<aside class="town-suspicion-hud" aria-label="${escapeHtml(tr("townHud.suspicionAria"))}"><div class="town-susp-head"><strong>${escapeHtml(tr("townHud.suspTitle"))}</strong><span>${escapeHtml(tr("townHud.suspSub", { state: tr(`townHud.clerk.${ts.clerkState}`), pct: ts.suspicion }))}</span></div><div class="town-susp-fill"><i style="width:${ts.suspicion}%"></i></div></aside>`
          : "";
  const bossHud =
    scene?.started && mode === "play" && activeArenaBoss
      ? (() => {
          const group = scene.bosses.filter(
            (b) => b.bossId === activeArenaBoss.bossId,
          );
          return `<aside class="boss-hud" aria-label="${escapeHtml(tr("boss.aria"))}"><div class="boss-bars">${group
            .map((b, idx) => {
              const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
              const trailPct = scene.bossTrailPct(b);
              const bName = tBossName(b.bossId, loc);
              const label =
                group.length > 1
                  ? tr(idx === 0 ? "boss.twinLeft" : "boss.twinRight", { name: bName })
                  : bName;
              const shields =
                b.shield && b.shield > 0
                  ? `<span class="boss-shields">${"◈".repeat(b.shield)} ${escapeHtml(tr("boss.mirrorShield"))}</span>`
                  : "";
              return `<div class="boss-bar ${b.enraged ? "enraged" : ""} ${b.hp <= 0 ? "down" : ""}"><div class="boss-meta"><strong>${escapeHtml(label)}${b.enraged ? `<em class="rage-tag">${escapeHtml(tr("boss.enraged"))}</em>` : ""}</strong>${shields}<span>${b.hp} / ${b.maxHp}</span></div><div class="boss-hp"><u class="boss-trail" style="width:${trailPct}%"></u><i style="width:${pct}%"></i><b class="boss-half" title="${escapeHtml(tr("boss.halfLine"))}"></b></div></div>`;
            })
            .join("")}</div></aside>`;
        })()
      : scene?.started && mode === "play" && activePrincess
        ? (() => {
            const p = activePrincess;
            const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
            const trailPct = scene.princessTrailPct ?? pct;
            const shownSlots =
              p.phase === "chant" && p.pendingChant
                ? p.pendingChant.slots
                : p.slots;
            const shields =
              p.shieldLayers > 0
                ? `<span class="boss-shields princess-shields">${"◈".repeat(p.shieldLayers)} ${escapeHtml(tr("boss.princessShield"))}</span>`
                : "";
            const slotHtml = [0, 1]
              .map((idx) => {
                const s = shownSlots[idx];
                const slotTitle = tr(idx === 0 ? "boss.princessSlotA" : "boss.princessSlotB");
                if (!s) {
                  return `<span class="princess-slot-pill empty">${escapeHtml(tr("boss.princessSlotEmpty", { slot: slotTitle }))}</span>`;
                }
                const elMeta = PRINCESS_ELEMENTS[s.element];
                const elName = tr(`princess.el.${s.element}`) || elMeta.name;
                const tag = tr(s.mode === "enchant" ? "boss.princessEnchant" : "boss.princessSpell");
                const chanting = p.phase === "chant" ? " chanting" : "";
                return `<span class="princess-slot-pill${chanting}" style="--slot-accent:${elMeta.color}">${escapeHtml(slotTitle)} · ${escapeHtml(tag)}·${escapeHtml(elName)}</span>`;
              })
              .join("");
            const challengeTag =
              p.difficulty === "challenge"
                ? `<em class="rage-tag" style="background:rgba(194,146,255,.28);border-color:#c292ff;color:#efd6ff">${escapeHtml(tr("boss.princessChallenge"))}</em>`
                : "";
            const chantTag =
              p.phase === "chant"
                ? p.difficulty === "challenge" && p.shieldLayers > 0
                  ? `<em class="chant-tag">${escapeHtml(tr("boss.princessChantShield"))}</em>`
                  : `<em class="chant-tag">${escapeHtml(tr("boss.princessChant"))}</em>`
                : "";
            return `<aside class="boss-hud" aria-label="${escapeHtml(tr("boss.princessAria"))}"><div class="boss-bars"><div class="boss-bar princess ${p.phase2 ? "phase2" : ""} ${p.hp <= 0 ? "down" : ""}"><div class="boss-meta"><strong>${escapeHtml(term("elven-sovereign", loc))}${challengeTag}${p.phase2 ? `<em class="rage-tag princess-tag">${escapeHtml(tr("boss.princessPhase2"))}</em>` : ""}${chantTag}</strong>${shields}<span>${p.hp} / ${p.maxHp}</span></div><div class="boss-hp"><u class="boss-trail" style="width:${trailPct}%"></u><i style="width:${pct}%"></i><b class="boss-half" title="${escapeHtml(tr("boss.princessHalfLine"))}"></b></div><div class="princess-slots">${slotHtml}</div></div></div></aside>`;
          })()
        : "";
  const inOut = isInOutland(scene?.x ?? 0);
  const inTown = isInTown(scene?.x ?? 0);
  const townDistrictObj = inTown ? townDistrictAt(scene?.x ?? 0) : null;
  const townDistrictName = townDistrictObj
    ? tTownDistrictName(townDistrictObj.id, townDistrictObj.name, loc)
    : (scene?.townDistrict ?? "");
  const townPlaneLabel =
    tr(`hud.plane.${scene?.townPlane ?? "exterior"}`) ||
    term("morning-mist-town", loc);
  const encInfo = scene?.encounterStatus;
  const encounterHud =
    scene?.started &&
    mode === "play" &&
    encInfo &&
    !activeArenaBoss &&
    !activePrincess
      ? `<div class="encounter-hud" role="status">${escapeHtml(tr("banner.encounterStatus", { seal: tr(inOut ? "banner.encounterRift" : "banner.encounterVines"), wave: encInfo.wave, remaining: encInfo.remaining }))}</div>`
      : "";
  const curRoom = Math.min(
    rooms.length - 1,
    Math.max(0, Math.floor((scene?.x ?? 0) / ROOM_WIDTH)),
  );
  const progressRail =
    scene?.started && mode === "play"
      ? (() => {
          if (inTown) {
            const townSpan = Math.abs(TOWN_MIN_X);
            const townPct = (x: number) =>
              Math.max(2, Math.min(98, ((x - TOWN_MIN_X) / townSpan) * 100));
            const markers = TOWN_DISTRICTS.map(
              (d) =>
                `<i class="rail-enc done" style="left:${townPct((d.minX + d.maxX) * 0.5)}%" title="${escapeHtml(tTownDistrictName(d.id, d.name, loc))}"></i>`,
            ).join("");
            return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${townPct(scene.x)}%"></b></div>`;
          }
          if (inOut) {
            const outPct = (x: number) =>
              Math.max(
                2,
                Math.min(98, ((x - OUTLAND_ORIGIN_X) / OUTLAND_WIDTH) * 100),
              );
            const markers = outlandEncounters
              .map(
                (e) =>
                  `<i class="rail-enc ${scene.encounterCleared.has(e.id) || Boolean(save.bestGrades[e.id]) ? "done" : ""}" style="left:${outPct(e.x)}%" title="${escapeHtml(tr("rail.outlandArena"))}"></i>`,
              )
              .join("");
            return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${outPct(scene.x)}%"></b></div>`;
          }
          const rx = rooms[curRoom].x;
          const pct = (x: number) =>
            Math.max(2, Math.min(98, ((x - rx) / ROOM_WIDTH) * 100));
          const markers = [
            ...encounters
              .filter((e) => e.room === curRoom)
              .map(
                (e) =>
                  `<i class="rail-enc ${scene.encounterCleared.has(e.id) || Boolean(save.bestGrades[e.id]) ? "done" : ""}" style="left:${pct(e.x)}%" title="${escapeHtml(tr("rail.gardenArena"))}"></i>`,
              ),
            ...BOSS_ORDER.filter((id) => BOSSES[id].room === curRoom).map(
              (id) =>
                `<i class="rail-boss ${bossCleared(id) ? "done" : ""}" style="left:${pct(BOSSES[id].x)}%" title="${escapeHtml(tBossName(id, loc))}"></i>`,
            ),
          ].join("");
          return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${pct(scene.x)}%"></b></div>`;
        })()
      : "";
  const boonStrip =
    scene?.started && mode === "play" && save.boons.length > 0
      ? `<span class="boon-strip" title="${escapeHtml(save.boons.map((id) => tBoonName(id, BOONS[id]?.name ?? id, loc)).join(" · "))}">${escapeHtml(tr("hud.boonStrip"))} <strong>${save.boons.length}</strong></span>`
      : "";
  const moonMirrorBadge =
    scene?.started && mode === "play" && save.moonMirror
      ? `<span class="relic-badge moon-mirror-badge" title="${escapeHtml(tr("hud.mirrorTitle"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="11.5" rx="6.5" ry="8.5" fill="#17385a" stroke="#b6ebff" stroke-width="1.6"/><path d="M12 6A5 5 0 1 0 16 13.5A3.8 3.8 0 1 1 12 6Z" fill="#fff5ca"/></svg>${escapeHtml(tr("hud.mirrorBadge"))}<em>${escapeHtml(tr("hud.mirrorTag"))}</em></span>`
      : "";
  const siviSignetBadge =
    scene?.started && mode === "play" && hasSiviStarSignet(save)
      ? `<span class="relic-badge sivi-signet-badge" title="${escapeHtml(tr("hud.signetTitle"))}">${escapeHtml(tr("hud.signetBadge"))}<em>${escapeHtml(tr("hud.signetTag"))}</em></span>`
      : "";
  const contractShardBadge =
    scene?.started && mode === "play" && save.town?.assassinContractShard
      ? `<span class="relic-badge contract-shard-badge" title="${escapeHtml(tr("hud.shardTitle"))}">${escapeHtml(tr("hud.shardBadge"))}<em>${escapeHtml(tr("hud.shardTag"))}</em></span>`
      : "";
  const townGearBadges =
    scene?.started && mode === "play" && te
      ? `${te.portableAleFlask > 0 ? `<span class="relic-badge town-flask-badge" title="${escapeHtml(tr("hud.flaskTitle"))}">${escapeHtml(tr("hud.flaskBadge"))}<em>×${te.portableAleFlask}</em></span>` : ""}${te.pendingTemper ? `<span class="relic-badge town-temper-badge" title="${escapeHtml(tr("hud.temperTitle"))}">${escapeHtml(tr("hud.temperBadge"))}<em>${escapeHtml(tr("hud.temperTag"))}</em></span>` : ""}${isTownHere ? `<span class="relic-badge town-stance-badge ${te.swordDrawn ? "drawn" : "sheathed"}" title="${escapeHtml(tr(te.swordDrawn ? "hud.swordDrawnTitle" : "hud.swordSheathedTitle"))}">${escapeHtml(tr(te.swordDrawn ? "hud.swordDrawn" : "hud.swordSheathed"))}</span>` : ""}`
      : "";
  const skillbar = scene?.started
    ? (() => {
        const healCd = 0.7;
        const healLeft = Math.max(0, healCd - (scene.clock - scene.healAt));
        const healFull = hp >= maxHp;
        const hasFlask = !inTown && (te?.portableAleFlask ?? 0) > 0;
        const healReady =
          !healFull &&
          !scene.healBlocked &&
          healLeft <= 0 &&
          (energy >= 45 || hasFlask);
        const healUrgent = healReady && hp <= 2;
        const healStatus = healFull
          ? tr("skillbar.healFull")
          : scene.healBlocked
            ? tr("skillbar.healBlocked")
            : healLeft > 0
              ? tr("skillbar.healCd", { sec: healLeft.toFixed(1) })
              : energy >= 45
                ? tr("skillbar.healReady")
                : hasFlask
                  ? tr("skillbar.healFlask")
                  : tr("skillbar.healNeed");
        const healSlot = `<div class="skill-slot heal-slot ${healReady ? "ready" : "unavailable"} ${healUrgent ? "urgent" : ""}" data-skill="heal"><kbd>V</kbd><strong>${escapeHtml(term("boon-dew-vitality", loc))}</strong><small>${escapeHtml(healStatus)}</small><i style="--cool:${(100 * healLeft) / Math.max(0.1, healCd)}%"></i></div>`;
        return `<aside class="skillbar" aria-label="${escapeHtml(tr("skillbar.aria"))}">${scene.skillSlots
          .map(
            (s) =>
              `<div class="skill-slot ${s.again ? "again" : s.reason ? "unavailable" : "ready"}" data-skill="${s.id}"><kbd>${s.key}</kbd><strong>${escapeHtml(tSkillName(s.id, s.name, loc))}</strong><small>${escapeHtml(s.again ? tr("skillbar.again") : tr("skillbar.costState", { cost: s.actualCost, state: s.reason || tr("skillbar.ready") }))}</small><i style="--cool:${s.cooldownPct}%"></i></div>`,
          )
          .join("")}${healSlot}</aside>`;
      })()
    : "";

  if (panel && mode !== "end" && !boonChoices && !princessChoice) {
    panel += `<section class="skill-guide"><h3>${escapeHtml(tr("skillGuide.title"))}</h3><p>${escapeHtml(tr("skillGuide.body1"))}</p><p>${escapeHtml(tr("skillGuide.body2"))}</p><button class="btn" data-action="training">${escapeHtml(tr(scene?.training ? "skillGuide.skipTraining" : "skillGuide.restartTraining"))}</button></section>`;
  }

  const difficultyLocked = !!(
    scene?.started &&
    mode === "pause" &&
    (scene.arena || scene.inEncounter)
  );
  const activeDifficulty =
    scene?.started && mode !== "end" ? save.difficulty : input.selectedDifficulty;
  const difficultySettings = `<label>${escapeHtml(tr("settings.difficulty"))} <select id="difficulty" aria-label="${escapeHtml(tr("settings.difficulty"))}" ${difficultyLocked ? "disabled" : ""}><option value="normal" ${activeDifficulty !== "challenge" ? "selected" : ""}>${escapeHtml(tr("settings.diffNormal"))}</option><option value="challenge" ${activeDifficulty === "challenge" ? "selected" : ""}>${escapeHtml(tr("settings.diffChallenge"))}</option></select></label>${difficultyLocked ? `<small>${escapeHtml(tr("settings.diffLocked"))}</small>` : ""}`;
  const streakMarkup =
    scene &&
    mode === "play" &&
    scene.killStreak >= 3 &&
    scene.clock - scene.lastKillAt < scene.stats.streakDuration
      ? `<span class="streak">${escapeHtml(tr("hud.streak", { count: scene.killStreak }))}</span>`
      : "";
  const shieldBadge =
    scene?.started && scene.dewShield > 0
      ? `<span class="dew-shield-badge" title="${escapeHtml(tr("hud.shieldTitle"))}">${escapeHtml(tr("hud.shieldBadge"))}</span>`
      : "";
  const snareBadge =
    scene?.started && mode === "play" && scene.snared
      ? `<span class="streak" style="background:rgba(128,44,218,.48);border-color:#d88cff;color:#f5dbff" title="${escapeHtml(tr("hud.snareTitle"))}">${escapeHtml(tr("hud.snareBadge", { sec: scene.snareRemaining.toFixed(1) }))}</span>`
      : "";
  const chillBadge =
    scene?.started && mode === "play" && scene.chilled
      ? `<span class="streak" style="background:rgba(44,148,208,.45);border-color:#78dcff;color:#e6f9ff" title="${escapeHtml(tr("hud.chillTitle"))}">${escapeHtml(tr("hud.chillBadge", { sec: scene.chillRemaining.toFixed(1) }))}</span>`
      : "";
  const gradeBanner = input.gradeBanner;
  const gradeMarkup =
    scene?.started &&
    mode === "play" &&
    gradeBanner &&
    input.nowReal < gradeBanner.until
      ? `<aside class="grade-banner rank-${gradeBanner.grade.toLowerCase()}" aria-live="polite"><small>${escapeHtml(tr("banner.gradeSub", { room: gradeBanner.room }))}</small><strong>${escapeHtml(tr("banner.rank", { grade: gradeBanner.grade }))}${gradeBanner.isNewBest ? ` <em>${escapeHtml(tr("banner.newBest"))}</em>` : ""}</strong><span>${escapeHtml(gradeBanner.detail)}</span></aside>`
      : "";
  const codexMarkup =
    mode === "codex" && input.codex
      ? renderCodexShell(
          input.codex.dataSource,
          input.codex.entries,
          input.codex.state,
          escapeHtml,
        )
      : "";

  const cinema = mode === "play" ? input.cinematicDialog : null;
  const moodLabelMap: Record<DialogueMood, string> = {
    annoyed: tr("cinema.mood.annoyed"),
    smug: tr("cinema.mood.smug"),
    mocking: tr("cinema.mood.mocking"),
    tsundere: tr("cinema.mood.tsundere"),
    panicked: tr("cinema.mood.panicked"),
    neutral: tr("cinema.mood.neutral"),
  };
  const cinemaMarkup = cinema
    ? `<div class="cinema-overlay" data-cutscene-dialog="1" role="dialog" aria-label="${escapeHtml(cinema.speaker)}">
        <div class="cinema-bar top" aria-hidden="true"></div>
        <div class="cinema-bar bottom" aria-hidden="true"></div>
        <button class="cinema-skip-btn" data-dialog-skip="1" type="button">${escapeHtml(cinema.skipLabel ?? tr("cinema.skipDefault"))}</button>
        ${
          cinema.showMirrorBanner
            ? `<div class="relic-obtain-banner" role="status"><small>${escapeHtml(tr("cinema.mirrorEyebrow"))}</small><strong>${escapeHtml(tr("cinema.mirrorTitle"))}</strong><span>${escapeHtml(tr("cinema.mirrorSub"))}</span></div>`
            : ""
        }
        <section class="cinema-dialog-box" data-dialog-advance="1">
          <div class="cinema-portrait">
            ${cinema.portraitSvg ?? serenaPortraitSvg(cinema.mood)}
            <span class="cinema-mood-tag">${escapeHtml(moodLabelMap[cinema.mood] ?? tr("cinema.mood.neutral"))}</span>
          </div>
          <div class="cinema-body">
            <div class="cinema-head">
              <span class="cinema-eyebrow">${escapeHtml(cinema.title)}</span>
              <strong>${escapeHtml(cinema.speaker)}</strong>
            </div>
            <p class="cinema-text" role="status" aria-live="polite" aria-atomic="true">${escapeHtml(cinema.text)}</p>
            ${
              cinema.fullyRevealed && cinema.choices?.length
                ? `<div class="cinema-choices">${cinema.choices
                    .map(
                      (c, idx) =>
                        `<button class="cinema-choice-btn" data-dialog-choice="${escapeHtml(c.id)}" type="button"><kbd>${idx + 1}</kbd><span>${escapeHtml(c.label)}</span>${c.hint ? `<small>${escapeHtml(c.hint)}</small>` : ""}</button>`,
                    )
                    .join("")}</div>`
                : `<div class="cinema-hint">${escapeHtml(tr(cinema.fullyRevealed ? "cinema.hintContinue" : "cinema.hintReveal"))}</div>`
            }
          </div>
        </section>
      </div>`
    : "";

  const tp = mode === "play" ? input.townPanel : null;
  const townPanelMarkup = tp
    ? `<div class="town-modal-overlay" role="dialog" aria-label="${escapeHtml(tp.title)}">
        <section class="town-modal-card">
          <header class="town-modal-head">
            <div>
              <small>${escapeHtml(tr("townModal.eyebrow"))}</small>
              <h2>${escapeHtml(tp.title)}</h2>
              <p>${escapeHtml(tp.subtitle)}</p>
            </div>
            <div class="town-wallet-pills">
              <span class="town-pill coins">◈ ${escapeHtml(tr("townModal.coinsLabel"))} <strong>${tp.coins}</strong></span>
              <span class="town-pill rep tone-${escapeHtml(tp.reputationTone ?? "neutral")}">❖ ${escapeHtml(tp.reputationTierLabel ?? tr("townModal.repFallback"))} <strong>${tp.reputation}</strong></span>
              <button class="town-close-btn" data-town-close="1" type="button">${escapeHtml(tr("townModal.close"))}</button>
            </div>
          </header>
          <div class="town-modal-body">
            ${
              tp.kind === "shop" && tp.items
                ? tp.items
                    .map((item) => {
                      const shownPrice = item.effectivePrice ?? item.price;
                      return `<div class="town-item-row ${item.owned ? "is-owned" : ""}">
                        <div class="town-item-meta">
                          <strong>${escapeHtml(item.name)} <em class="town-tag">${escapeHtml(tr(item.kind === "permanent" ? "townModal.tagPermanent" : "townModal.tagConsumable"))}</em>${item.priceNote ? `<em class="town-price-note">${escapeHtml(item.priceNote)}</em>` : ""}</strong>
                          <p>${escapeHtml(item.desc)}</p>
                          <small>${escapeHtml(item.effectSummary)}</small>
                        </div>
                        <div class="town-item-action">
                          ${
                            item.owned
                              ? `<span class="town-owned-badge">${escapeHtml(tr("townModal.owned"))}</span>`
                              : `<button class="town-action-btn ${shownPrice === 0 ? "ready" : ""}" data-town-buy="${escapeHtml(item.id)}" type="button" ${item.affordable ? "" : "disabled"}>${escapeHtml(shownPrice === 0 ? tr("townModal.vipFree") : tr("townModal.buy", { price: shownPrice }))}</button>`
                          }
                        </div>
                      </div>`;
                    })
                    .join("")
                : ""
            }
            ${
              tp.kind === "bounties" && tp.bounties
                ? tp.bounties
                    .map(
                      (b) => `<div class="town-item-row ${b.secretNote ? "is-secret" : ""} ${b.completed ? "is-owned" : ""}">
                        <div class="town-item-meta">
                          <strong>${escapeHtml(b.title)} <em class="town-tag">${escapeHtml(b.issuer)}</em></strong>
                          <p>${escapeHtml(b.desc)}</p>
                          <small>${escapeHtml(tr("townModal.bountyCond", { hint: b.objectiveHint, coins: b.rewardCoins }))}</small>
                        </div>
                        <div class="town-item-action">
                          ${
                            b.completed
                              ? `<span class="town-owned-badge">${escapeHtml(tr("townModal.bountyDone"))}</span>`
                              : b.active && b.ready
                                ? `<button class="town-action-btn ready" data-bounty-claim="${escapeHtml(b.id)}" type="button">${escapeHtml(tr("townModal.bountyClaim", { coins: b.rewardCoins }))}</button>`
                                : b.active
                                  ? `<span class="town-active-badge">${escapeHtml(tr("townModal.bountyActive"))}</span>`
                                  : `<button class="town-action-btn" data-bounty-accept="${escapeHtml(b.id)}" type="button">${escapeHtml(tr("townModal.bountyAccept"))}</button>`
                          }
                        </div>
                      </div>`,
                    )
                    .join("")
                : ""
            }
            ${
              tp.kind === "intel" && tp.intel
                ? tp.intel.length > 0
                  ? tp.intel
                      .map(
                        (intel) => `<div class="town-item-row">
                          <div class="town-item-meta">
                            <strong>${escapeHtml(intel.title)}</strong>
                            <p>${escapeHtml(intel.summary)}</p>
                            <small>${escapeHtml(tr("townModal.repDelta", { delta: intel.repDelta >= 0 ? `+${intel.repDelta}` : intel.repDelta }))}</small>
                          </div>
                          <div class="town-item-action">
                            <button class="town-action-btn ready" data-town-sell="${escapeHtml(intel.id)}" type="button">${escapeHtml(tr("townModal.sellIntel", { payout: intel.payout }))}</button>
                          </div>
                        </div>`,
                      )
                      .join("")
                  : `<div class="town-empty-note">${escapeHtml(tr("townModal.emptyIntel"))}</div>`
                : ""
            }
            ${
              tp.kind === "fence" && tp.loot
                ? tp.loot.length > 0
                  ? tp.loot
                      .map(
                        (l) => `<div class="town-item-row is-secret">
                          <div class="town-item-meta">
                            <strong>${escapeHtml(l.title)} <em class="town-tag">${escapeHtml(tr("townModal.tagStolen"))}</em></strong>
                            <p>${escapeHtml(l.desc)}</p>
                            <small>${escapeHtml(tr("townModal.repDelta", { delta: l.repDelta }))}</small>
                          </div>
                          <div class="town-item-action">
                            <button class="town-action-btn ready" data-town-fence="${escapeHtml(l.id)}" type="button">${escapeHtml(tr("townModal.fenceLoot", { coins: l.effectiveCoins }))}</button>
                          </div>
                        </div>`,
                      )
                      .join("")
                  : `<div class="town-empty-note">${escapeHtml(tr("townModal.emptyFence"))}</div>`
                : ""
            }
          </div>
        </section>
      </div>`
    : "";

  const repMeta = townReputationMeta(save.town?.reputation ?? 0);
  const repLabel = tRepTierLabel(repMeta.tier, repMeta.label, loc);
  const staleBannerMarkup =
    input.saveStale &&
    scene?.started &&
    (mode === "play" || mode === "pause")
      ? `<div class="save-stale-banner" role="alert">${escapeHtml(tr("settings.saveStaleNotice"))}</div>`
      : "";
  const markup = `<div class="screen-aura" aria-hidden="true"></div>${skillbar}${bossHud}${townCombatHud}${encounterHud}${guidance}${roomBanner}${gradeMarkup}${progressRail}${staleBannerMarkup}<header class="topbar"><div class="brand">${escapeHtml(tr("meta.brand"))}<small>${escapeHtml(tr("meta.brandSub"))}</small></div><div class="hud"><span class="hearts" aria-label="${escapeHtml(tr("hud.heartsAria", { hp, maxHp }))}">${Array.from({ length: maxHp }, (_, i) => `<svg class="heart ${i < hp ? "full" : "empty"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C8 17 2 13 2 7.5C2 2 9 1 12 6C15 1 22 2 22 7.5C22 13 16 17 12 21Z"/></svg>`).join("")}</span>${shieldBadge}${snareBadge}${chillBadge}<span>${escapeHtml(tr("hud.light"))} <strong>${Math.floor(energy)}</strong><span class="energy"><i style="width:${energy}%"></i></span></span><span>◈ <strong>${(save.beadCoins ?? save.beads.length).toString().padStart(2, "0")}</strong></span><span>${escapeHtml(tr("hud.guardians"))} <strong>${save.clearedBosses.length}/4</strong></span>${boonStrip}${moonMirrorBadge}${siviSignetBadge}${contractShardBadge}${townGearBadges}${streakMarkup}<button class="iconbtn" data-action="pause" aria-label="${escapeHtml(tr("hud.pauseAria"))}">Ⅱ</button></div></header><div class="location"><span>${escapeHtml(tr(inTown ? "hud.locationTown" : inOut ? "hud.locationOutland" : "hud.locationJourney"))}</span><b>${escapeHtml(inTown ? term("morning-mist-town", loc) : inOut ? term("abyssal-outland", loc) : tRegionName(scene?.region ?? 0, loc))}</b><p>${escapeHtml(inTown ? `${townDistrictName} · ${townPlaneLabel} · ${repLabel}` : inOut ? tr((scene?.y ?? 1100) >= 1520 ? "pause.outlandB2" : "pause.outlandB1") : save.clearedBosses.length >= 4 ? tr("hud.dawnReturned") : `${tRoomName(curRoom, loc)} · ${scene?.lensObjective ?? tr("hud.nextActDefault")}`)}</p></div><footer class="bottom"><div class="keys"><span><kbd>A D</kbd>${escapeHtml(tr("hud.keyMove"))}</span><span><kbd>SPACE</kbd>${escapeHtml(tr(scene?.stats.maxAirJumps === 2 ? "hud.keyJump3" : "hud.keyJump2"))}</span><span><kbd>${escapeHtml(tr("hud.keyAtkBtn"))}</kbd>${escapeHtml(tr("hud.keyAtkParry"))}</span><span><kbd class="dash-key" style="--ready:${dashReady * 100}%" title="${escapeHtml(tr(dashReady >= 1 ? "hud.dashReady" : "hud.dashCool"))}">SHIFT</kbd>${escapeHtml(tr("hud.keyDash"))}</span><span><kbd>T</kbd>${escapeHtml(tr("hud.keyBind"))}</span><span><kbd>F</kbd>${escapeHtml(tr("hud.keyInteract"))}</span><span><kbd>B / TAB</kbd>${escapeHtml(tr("hud.keyCodexTab"))}</span></div><div class="chapter">${escapeHtml(scene?.snared ? tr("hud.chapterSnared") : scene?.dollActive ? tr(scene.dollRecoverReady ? "hud.chapterDollReady" : "hud.chapterDollWait") : scene && scene.clock < scene.riposteUntil ? tr("hud.chapterRiposte") : tr("hud.chapterMotto"))}</div></footer>${scene?.started && mode === "play" && (hp <= 2 || energy < 25) ? `<div class="resource-status" role="status">${escapeHtml(tr(hp <= 2 ? "hud.lowHp" : "hud.lowEnergy"))}</div>` : ""}${scene?.started && mode === "play" && scene.clock - scene.pickupAt < 1.2 ? `<div class="pickup-note" aria-label="${escapeHtml(tr("hud.pickupAria"))}">${escapeHtml(tr("hud.pickupNote", { count: scene.pickupCount }))}</div>` : ""}${input.toastVisible && !cinema ? `<div class="toast" role="status">${escapeHtml(input.toastText)}</div>` : ""}${cinemaMarkup || townPanelMarkup || codexMarkup || (panel ? `<div class="overlay"><section class="panel">${panel}${boonChoices || princessChoice ? "" : `<div class="settings"><div class="settings-group"><small class="group-title">${escapeHtml(tr("settings.groupCombat"))}</small>${difficultySettings}<label><input id="guidance" type="checkbox" ${scene?.guideEnabled ? "checked" : ""}>${escapeHtml(tr("settings.guidance"))}</label><label><input id="shake" type="checkbox" ${input.preferences.shake ? "checked" : ""}>${escapeHtml(tr("settings.shake"))}</label></div><div class="settings-group"><small class="group-title">${escapeHtml(tr("settings.groupAudio"))}</small><label><input id="mute" type="checkbox" ${input.muted ? "checked" : ""}>${escapeHtml(tr("settings.mute"))}</label><label>${escapeHtml(tr("settings.sfxVolume"))} <input id="volume" type="range" min="0" max="1" step=".05" value="${input.volume}"></label><label>${escapeHtml(tr("settings.bgmVolume"))} <input id="bgm-volume" type="range" min="0" max="1" step=".05" value="${input.bgmVolume}"></label></div><div class="settings-group"><small class="group-title">${escapeHtml(tr("settings.groupDisplay"))}</small>${mode === "title" ? "" : langSwitchMarkup}<label>${escapeHtml(tr("settings.quality"))} <select id="quality" aria-label="${escapeHtml(tr("settings.quality"))}" ${input.graphicsBusy ? "disabled" : ""}><option value="soft" ${input.quality === "soft" ? "selected" : ""}>${escapeHtml(tr("settings.qualitySoft"))}</option><option value="dream" ${input.quality === "dream" ? "selected" : ""}>${escapeHtml(tr("settings.qualityDream"))}</option><option value="webgpu" ${input.quality === "webgpu" ? "selected" : ""}>${escapeHtml(tr("settings.qualityWebgpu"))}</option></select></label><label><input id="motion" type="checkbox" ${input.reduced ? "checked" : ""}>${escapeHtml(tr("settings.reducedMotion"))}</label><label><input id="contrast" type="checkbox" ${input.preferences.contrast ? "checked" : ""}>${escapeHtml(tr("settings.highContrast"))}</label></div><div class="settings-foot"><small class="graphics-status" role="status">${escapeHtml(tr(input.graphicsBusy ? "settings.gpuBusy" : input.quality === "webgpu" ? "settings.gpuWebgpu" : input.quality === "soft" ? "settings.gpuSoft" : "settings.gpuDream"))}</small><small class="bgm-status" role="status">${musicBarsMarkup()}${escapeHtml(tr("settings.currentTrack", { title: tr(`bgm.title.${input.bgmCue.track}`) }))}</small></div></div>${storageOK ? "" : `<div class="notice">${escapeHtml(tr("settings.storageNotice"))}</div>`}${input.saveStale ? `<div class="notice save-stale-notice" role="alert">${escapeHtml(tr("settings.saveStaleNotice"))}</div>` : ""}`}</section></div>` : "")}`;

  return { panel, markup };
}
