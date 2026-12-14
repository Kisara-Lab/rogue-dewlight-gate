import { SkillRuntime } from "@dewlight/action-skill";
import { skillContains } from "@dewlight/action-skill";
import {
  MOVES,
  PARRY,
  PARRY_ENERGY,
  PARRY_WINDOW,
  SKILLS,
  SKILL_IDS,
  SECOND_STAGE,
  displaySkillCost,
  isArmorBreakingMove,
  isSkill,
  nextAttack,
  skillBlockText,
  type MoveId,
  type SkillId,
  type SkillPose,
} from "./content/skills.ts";
import type { SkillEvent, SkillHit } from "@dewlight/action-skill";
import type { Difficulty, DewGuardian } from "./boss";
import { SkillArt } from "./skill-art";
import { IntentSelector, type IntentTarget } from "@dewlight/action-a";
import Phaser from "phaser";
import "./style.css";
import { WebGPUCompositor } from "./webgpu";
import { ArtDirector } from "./art";
import { worldXVisualTheme } from "./canopy-theme";
import { JourneyCamera } from "./camera";
import { WindArt } from "./wind-art";
import { sampleWind, windZones } from "./wind";
import { guideLanding, type GuideObjective } from "./navigation";
import { recordWindTrial } from "./trials";
import { GuideArt } from "./guide-art";
import {
  detectBrowserLocale,
  encodeLog,
  getLocale,
  i18n,
  normalizeLocale,
  onLocaleChange,
  setLocale,
  t,
  tBoonName,
  tBoonSummary,
  tBossName,
  tEliteName,
  tRoomName,
  tPrismName,
  tScryLabel,
  tShopItem,
  tSkillName,
  tSynergyName,
  tSynergySummary,
  tTownBounty,
  tTownIntel,
  tTownLoot,
  term,
  type Locale,
} from "./i18n/index.ts";
import { parsePreferences } from "./preferences";
import { BgmPlayer, resolveBgmCue, type BgmCue, type BgmTrackId } from "./bgm";
import {
  buildCodexEntries,
  filterCodexEntries,
  type CodexCategoryId,
} from "./codex-data";
import { renderCodexBody } from "./codex-ui";
import {
  BOON_IDS,
  BOONS,
  SYNERGIES,
  activeSynergies,
  computeBoonStats,
  pickBoonChoices,
  type BoonDef,
  type BoonId,
} from "./boons";
import { SfxEngine } from "./sfx";
import { attractPickup } from "./pickups";
import { GuardianArt } from "./boss-art";
import { PrincessArt } from "./princess-art";
import {
  bindElvenPrincess,
  createElvenPrincess,
  hitElvenPrincess,
  parryElvenPrincess,
  PRINCESS_ELEMENTS,
  shouldTriggerPrincess,
  startPrincessDuel,
  stepElvenPrincess,
  type ElvenPrincess,
  type PrincessEvent,
} from "./princess";
import {
  coordinateTwins,
  createGuardian,
  stepGuardian,
  hitGuardian,
  bindGuardian,
  parryGuardian,
} from "./boss";
import { Effects } from "./effects";
import { DollHitController } from "@dewlight/action-a";
import { HIT_PROFILES, type Hit as HitContext } from "./content/hits.ts";
import { BOSSES, BOSS_ORDER, type BossId } from "./content/bosses.ts";
import { creatureKind } from "./content/creatures.ts";
import {
  ELITES,
  computeEliteMaxHp,
  isMajorOrLegionElite,
} from "./content/elites.ts";
import { resetEliteCombatState } from "./ai/elites.ts";
import { isElfLegion } from "./ai/elf-legion.ts";
import {
  isRiftWitch,
  resolveRiftWitchAegisHit,
  WITCH_BIND_DURATION,
} from "./ai/rift-witch.ts";
import {
  FROST_CHILL_DURATION,
  FROST_FREEZE_DURATION,
  FROST_FREEZE_IMMUNE,
  FROST_IMPACT_STAGGER,
  FROST_STRUGGLE_HITS,
  isFrostWarden,
} from "./ai/frost-warden.ts";
import {
  CHIME_CRASH_PARRY_STAGGER,
  CHIME_CRASH_RESONANCE_STAGGER,
  crashChimeSylph,
  isChimeSylph,
} from "./ai/chime-sylph.ts";
import {
  isPrismWeaver,
  overheatPrismWeaver,
  PRISM_BEAM_WINDUP,
  PRISM_OVERHEAT_DOUBLE,
  PRISM_OVERHEAT_SINGLE,
  PRISM_PARRY_STAGGER,
} from "./ai/prism-weaver.ts";
import { CreatureDirector } from "./creature-art";
import {
  coordinateCreatures,
  creatureTuning,
  hurtCreature,
  staggerCreature,
  juggleCorpse,
  liftCreature,
  slamCreature,
  reviveCreature,
  stepCorpseCollisions,
  type CreatureEvent,
  type PlayerView,
  stepCreature,
  type Enemy,
} from "./creature";
import {
  platforms,
  samplePlatformHeight,
  beadId,
  stones,
  prisms,
  rooms,
  memories,
  enemySpawns,
  wildSpawns,
  encounters,
  encounterBounds,
  groundPits,
  springPads,
  combatProps,
  WORLD_WIDTH,
  ROOM_WIDTH,
  ROOMS_PER_REGION,
  GROUND_Y,
  routeGoals,
  type CreatureSpawn,
  type Encounter,
  type Prism,
  type Platform,
} from "./level";
import {
  cleanseVenomPools,
  reflectProjectile,
  stepGroundWaves,
  stepProjectiles,
  stepVenomPools,
  type EnemyProjectile,
  type GroundWave,
  type VenomPool,
} from "./projectiles";
import { createDrop, stepDrops, type CombatDrop } from "./drops";
import {
  buildHudMarkup,
  escapeHtml,
  gateOpenForSave,
  gateRequiredBoss,
} from "./game/hud.ts";
import {
  drawCombatHazards,
  type ElfHazard,
  type KnightSnare,
  type LotusMine,
  type ThunderBolt,
  type WitchHazard,
} from "./game/hazards.ts";
import {
  hitFrostPillar,
  spawnFrostPillars,
  stepFrostPillars,
  type FrostPillar,
} from "./game/frost-pillars.ts";
import {
  detonateHostileChimeBells,
  ringChimeBell,
  sampleChimeUpdrafts,
  spawnChimeBells,
  spawnChimeUpdraft,
  stepChimeEntities,
  type ChimeBell,
  type ChimePulse,
  type ChimeUpdraft,
} from "./game/chime-bells.ts";
import {
  beamHitsPoint,
  computePrismBeamPath,
  flipPrismMirror,
  spawnPrismMirrors,
  stepPrismEntities,
  type PrismBeamEffect,
  type PrismMirror,
  type PrismPreviewBeam,
} from "./game/prism-mirrors.ts";
import { applyPreviewScene } from "./game/preview-scenes.ts";
import { drawWorldInteractables } from "./game/world-draw.ts";
import {
  ABYSS_PRISM_RADIUS,
  drawAbyssPrisms,
  slashAbyssPrisms,
  spawnAbyssPrism,
  stepAbyssPrisms,
  type AbyssPrism,
} from "./game/abyss-prisms.ts";
import {
  isInOutland,
  OUTLAND_B1_Y,
  OUTLAND_B2_Y,
  OUTLAND_BOSS_ARENA,
  OUTLAND_DIVIDER_BOTTOM,
  OUTLAND_ELEVATOR,
  OUTLAND_ENTRY,
  OUTLAND_MAX_X,
  OUTLAND_ORIGIN_X,
  OUTLAND_SHAFT,
  OUTLAND_WIDTH,
  RIFT_GATE_SURFACE,
  outlandDividerSlabs,
  outlandEncounters,
  outlandFloorAt,
  outlandMemories,
  outlandPlatforms,
  outlandWildSpawns,
  outlandZoneAt,
} from "./outland-level.ts";
import { outlandVisualTheme } from "./outland-theme.ts";
import {
  bindMorgaBoss,
  createMorgaBoss,
  detonateMorgaCrystal,
  hitMorgaBoss,
  parryMorgaBoss,
  stepMorgaBoss,
  type MorgaBoss,
} from "./morga-boss.ts";
import { MorgaArt } from "./morga-art.ts";
import {
  ELVEN_GROUND_GAZE_TEXT,
  elvenGroundGazeText,
  ELVEN_SKY_GATE,
  elvenGateInspectionText,
  elvenGatePlatforms,
  isInElvenGateSummitZone,
  isNearElvenAstrolabeConsole,
  isNearElvenGroundWaystone,
  sampleElvenStarDraft,
} from "./elven-gate.ts";
import type { HeroPose } from "./hero-aura.ts";
import {
  advanceDialogue,
  createDialogueState,
  currentDialogueNode,
  isLineFullyRevealed,
  selectDialogueChoice,
  skipDialogue,
  stepDialogueTyping,
  type DialogueCue,
  type DialogueState,
} from "./dialogue.ts";
import {
  MOON_DEER_LOG_ENTRY,
  buildMoonDeerScript,
  shouldTriggerMoonDeerCutscene,
} from "./content/moon-deer-cutscene.ts";
import {
  drawMoonDeerCutscene,
  type MoonDeerStageState,
} from "./moon-deer-art.ts";
import { TownController } from "./town/controller.ts";
import { TownArt } from "./town/art.ts";
import {
  isWestAssassinActive,
  WEST_ASSASSIN_PARRY_WINDOW,
  type WestAssassinEvent,
} from "./town/west-assassin.ts";
import {
  acceptBounty,
  claimBounty,
  ensureTownState,
  fenceStolenLoot,
  getFenceableLoot,
  getShopItems,
  getUnsoldIntel,
  grantStolenLoot,
  grantTownIntel,
  hasTownItem,
  isBountyReady,
  isTownDyeActive,
  purchaseTownItem,
  sellTownIntel,
  TOWN_BOUNTIES,
  townCoins,
  type TownShopId,
} from "./town/economy.ts";
import { sheathSword } from "./town/etiquette.ts";
import type { CellarEvent } from "./town/cellar.ts";
import type { StealthEvent } from "./town/stealth.ts";
import type { AssistEvent } from "./town/vanguard-schedule.ts";
import {
  effectiveIntelPayout,
  effectiveShopPrice,
  grantSiviStarSignetIfEligible,
  hasSiviStarSignet,
  townReputationMeta,
} from "./town/reputation.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
  pickTownRumorEntry,
} from "./town/dialogue.ts";
import {
  townGroundYAt,
  type TownCombatEvent,
  type TownWantedLevel,
} from "./town/wanted.ts";
import {
  townNpcPortraitSvg,
  type TownPortraitKind,
} from "./town/portraits.ts";
import {
  findNearbyScrySpot,
  isInTown,
  isValidTownPosition,
  TOWN_CLOCK_BELFRY_Y,
  TOWN_FLOOR_LIMIT_Y,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_MIN_X,
  TOWN_PLATFORMS,
  TOWN_SCRY_SPOTS,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
  type TownPlane,
  type TownPlatform,
  type TownScrySpot,
} from "./town/level.ts";

const allPlatforms: Platform[] = [
  ...platforms,
  ...outlandPlatforms,
  ...elvenGatePlatforms,
];
const allEncounters: Encounter[] = [...encounters, ...outlandEncounters];
const allWildSpawns = [...wildSpawns, ...outlandWildSpawns];
import {
  fresh,
  parseSave,
  canWriteSaveRevision,
  collect,
  defaultTownSave,
  spendBeadCoins,
  recordBestiary,
  recordGrade,
  KEY,
  names,
  stories,
  type EncounterGrade,
  type Save,
} from "./state";

let save: Save = fresh(),
  stored: Save | null = null,
  storageOK = true,
  saveCorrupted = false,
  saveStale = false,
  titleTrainingSkipped: boolean | null = null;
try {
  const rawSave = localStorage.getItem(KEY);
  stored = parseSave(rawSave);
  if (rawSave !== null && !stored) saveCorrupted = true;
} catch {
  storageOK = false;
}
window.addEventListener("storage", (ev) => {
  if (ev.key !== KEY || !ev.newValue) return;
  const external = parseSave(ev.newValue);
  if (external && (external.revision ?? 0) > (save.revision ?? 0)) {
    stored = external;
    if (scene?.started) {
      markSaveStale();
    } else {
      render();
    }
  }
});
let preferences = parsePreferences(null);
try {
  preferences = parsePreferences(
    localStorage.getItem("dewlight.preferences.v1"),
  );
} catch {
  /* Optional. */
}
const urlLocale = normalizeLocale(
  new URLSearchParams(window.location.search).get("lang"),
);
setLocale(urlLocale ?? preferences.locale ?? detectBrowserLocale());
function syncDocumentLocale(loc: Locale) {
  document.documentElement.lang = loc;
  document.title = t("meta.documentTitle", undefined, loc);
  const uiRoot = document.getElementById("ui");
  if (uiRoot) uiRoot.dataset.locale = loc;
}
syncDocumentLocale(getLocale());
onLocaleChange((loc) => {
  syncDocumentLocale(loc);
});
function applyLocale(next: Locale, notify = true) {
  const changed = setLocale(next);
  preferences = { ...preferences, locale: next };
  storePreferences();
  syncDocumentLocale(next);
  if (scene) scene.invalidateGuideCache();
  if (changed && notify) toast(t("lang.switchedToast", undefined, next));
  else render();
}
function storePreferences() {
  preferences = {
    muted,
    volume,
    bgmVolume,
    reduced,
    guide: scene?.guideEnabled ?? preferences.guide,
    shake: preferences.shake,
    contrast: preferences.contrast,
    locale: preferences.locale ?? getLocale(),
  };
  try {
    localStorage.setItem(
      "dewlight.preferences.v1",
      JSON.stringify(preferences),
    );
  } catch {
    /* Optional. */
  }
}
let mode: "title" | "play" | "pause" | "codex" | "end" = "title",
  codexReturnMode: "title" | "play" | "pause" | "end" = "title",
  codexCategory: CodexCategoryId = "creatures",
  codexSelectedId = "creature:moss",
  codexQuery = "",
  codexUnlockedOnly = false,
  codexPreviewTrack: BgmTrackId | null = null,
  tab = "旅程",
  muted = preferences.muted,
  reduced = preferences.reduced,
  volume = preferences.volume,
  bgmVolume = preferences.bgmVolume;
type Quality = "soft" | "dream" | "webgpu";
let quality: Quality = "dream",
  graphicsBusy = false;
try {
  const savedQuality = localStorage.getItem("dewlight.graphics.v1");
  if (savedQuality === "soft" || savedQuality === "webgpu")
    quality = savedQuality;
} catch {
  /* The journey also works without settings storage. */
}
let compositor: WebGPUCompositor | undefined;
async function applyGraphics(requested: Quality) {
  if (graphicsBusy || !compositor) return;
  graphicsBusy = true;
  render();
  if (requested === "webgpu") {
    const ready = await compositor.enable();
    quality = ready ? "webgpu" : "dream";
    if (!ready)
      toast(
        t("toast.webgpuDenied"),
      );
  } else {
    compositor.disable();
    quality = requested;
  }
  try {
    localStorage.setItem("dewlight.graphics.v1", quality);
  } catch {
    /* Optional preference. */
  }
  graphicsBusy = false;
  render();
}
let selectedDifficulty: Difficulty = stored?.difficulty ?? "normal";
let scene: Journey;
let boonChoices: BoonDef[] | null = null;
let boonOfferCount = 0;
let princessChoice: {
  title: string;
  subtitle: string;
  dialogue: string;
  restored: boolean;
} | null = null;
let pendingPrincessBoonSeed: number | null = null;
function choosePrincessOption(choice: "apologize" | "provoke") {
  if (!princessChoice) return;
  scene.resolvePrincessChoice(choice);
}
let moonDeerDialog: DialogueState | null = null;
let moonDeerStage: MoonDeerStageState | null = null;
let moonDeerMirrorBannerUntil = -999;
let moonDeerBlipCounter = 0;
function applyMoonDeerNodeCue(cue?: DialogueCue) {
  if (!scene || !moonDeerStage || !cue) return;
  moonDeerStage.cue = cue;
  moonDeerStage.cueAt = scene.clock;
  if (cue === "bestow-mirror") {
    moonDeerStage.mirrorGivenAt = scene.clock;
    save.moonMirror = true;
    save.moonDeerMet = true;
    const deerLog = encodeLog("log.moonDeer");
    if (!save.logs.includes(MOON_DEER_LOG_ENTRY) && !save.logs.includes(deerLog)) {
      save.logs.push(deerLog);
    }
    moonDeerMirrorBannerUntil = scene.clock + 4.5;
    sfx.play("moonMirror");
    scene.effects.burst(
      moonDeerStage.heroX,
      moonDeerStage.heroY - 34,
      scene.clock,
      "collect",
      reduced,
    );
    persist();
  } else if (cue === "mirror-scan") {
    sfx.play("moonScan");
    scene.effects.burst(
      moonDeerStage.heroX,
      moonDeerStage.heroY - 36,
      scene.clock,
      "collect",
      reduced,
    );
  } else if (cue === "sister-warn") {
    scene.elvenGatePulseAt = scene.clock;
    sfx.play("morningStarWarn");
    scene.effects.burst(
      ELVEN_SKY_GATE.x,
      ELVEN_SKY_GATE.gateBaseY - 70,
      scene.clock,
      "awaken",
      reduced,
    );
  }
}
function startMoonDeerCutscene(targetScene: Journey) {
  targetScene.x = ELVEN_SKY_GATE.x - 95;
  targetScene.y = ELVEN_SKY_GATE.platformY;
  targetScene.vx = 0;
  targetScene.vy = 0;
  targetScene.facing = 1;
  targetScene.onGround = true;
  targetScene.skills.cancel();
  targetScene.clearInput();
  targetScene.statusPreview = { kind: "snared", intensity: 1, struggle: 0.25 };
  const script = buildMoonDeerScript(save);
  moonDeerDialog = createDialogueState(script);
  moonDeerBlipCounter = 0;
  moonDeerMirrorBannerUntil = -999;
  const firstNode = currentDialogueNode(moonDeerDialog);
  moonDeerStage = {
    active: true,
    startedAt: targetScene.clock,
    cue: firstNode?.cue ?? "bind",
    mood: firstNode?.mood ?? "annoyed",
    cueAt: targetScene.clock,
    mirrorGivenAt: -999,
    vanishAt: -999,
    heroX: targetScene.x,
    heroY: targetScene.y,
  };
  targetScene.elvenGatePulseAt = targetScene.clock;
  sfx.play("moonBind");
  targetScene.effects.burst(
    targetScene.x,
    targetScene.y - 30,
    targetScene.clock,
    "collect",
    reduced,
  );
  syncBgm(0);
  render();
}
function finishMoonDeerCutscene(wasSkipped = false) {
  if (!scene) return;
  save.moonDeerMet = true;
  save.moonMirror = true;
  const deerLog = encodeLog("log.moonDeer");
  if (!save.logs.includes(MOON_DEER_LOG_ENTRY) && !save.logs.includes(deerLog)) {
    save.logs.push(deerLog);
  }
  moonDeerDialog = null;
  moonDeerMirrorBannerUntil = -999;
  scene.statusPreview = undefined;
  scene.clearInput();
  if (moonDeerStage) {
    moonDeerStage.active = false;
    moonDeerStage.vanishAt = scene.clock;
    moonDeerStage.cue = "vanish";
    moonDeerStage.cueAt = scene.clock;
  }
  sfx.play("moonVanish");
  scene.effects.burst(
    ELVEN_SKY_GATE.x + 120,
    ELVEN_SKY_GATE.platformY - 52,
    scene.clock,
    "collect",
    reduced,
  );
  persist();
  syncBgm(0);
  if (wasSkipped) {
    toast(t("town.toast.mirrorGot"));
  } else {
    render();
  }
}
function syncMoonDeerNodeView() {
  if (!moonDeerDialog || !moonDeerStage) return;
  if (moonDeerDialog.finished) {
    finishMoonDeerCutscene(moonDeerDialog.skipped);
    return;
  }
  const node = currentDialogueNode(moonDeerDialog);
  if (node) {
    moonDeerStage.mood = node.mood;
    if (node.cue !== moonDeerStage.cue) {
      applyMoonDeerNodeCue(node.cue);
    }
  }
  render();
}
function advanceMoonDeerCutscene() {
  if (!moonDeerDialog) return;
  const prevId = moonDeerDialog.currentId;
  const wasRevealed = isLineFullyRevealed(moonDeerDialog);
  moonDeerDialog = advanceDialogue(moonDeerDialog);
  if (moonDeerDialog.finished) {
    finishMoonDeerCutscene(false);
    return;
  }
  if (!wasRevealed || moonDeerDialog.currentId !== prevId) {
    syncMoonDeerNodeView();
  }
}
function chooseMoonDeerOption(choiceId: string) {
  if (!moonDeerDialog) return;
  const next = selectDialogueChoice(moonDeerDialog, choiceId);
  if (next === moonDeerDialog) return;
  moonDeerDialog = next;
  syncMoonDeerNodeView();
}
function skipMoonDeerCutscene() {
  if (!moonDeerDialog) return;
  moonDeerDialog = skipDialogue(moonDeerDialog);
  finishMoonDeerCutscene(true);
}
let townDialog: {
  state: DialogueState;
  portrait: TownPortraitKind;
  scryIntelId?: string;
} | null = null;
let townPanel: {
  kind: "shop" | "bounties" | "intel" | "fence";
  shopId?: TownShopId;
  buyer?: "blackmarket" | "manor" | "mage";
} | null = null;
function openTownNpcDialog(npcId: string) {
  const bundle = buildTownNpcDialogue(npcId, save, scene?.town?.wantedLevel ?? 0);
  townPanel = null;
  townDialog = {
    state: createDialogueState(bundle.nodes),
    portrait: bundle.portrait,
  };
  scene?.clearInput();
  render();
}
function openTownScryDialog(spot: TownScrySpot, intelAdded: boolean) {
  const bundle = buildMoonMirrorScryDialogue(spot.id, save, intelAdded);
  townPanel = null;
  townDialog = {
    state: createDialogueState(bundle.nodes),
    portrait: "serena-mirror",
    scryIntelId: intelAdded ? bundle.intelId : undefined,
  };
  sfx.play("moonScan");
  scene?.clearInput();
  render();
}
function closeTownDialog() {
  if (!townDialog) return;
  const gainedIntel = townDialog.scryIntelId;
  townDialog = null;
  scene?.clearInput();
  if (gainedIntel) {
    toast(t("town.toast.scryDone"));
    persist();
  }
  render();
}
function advanceTownDialog() {
  if (!townDialog) return;
  const prevId = townDialog.state.currentId;
  const wasRevealed = isLineFullyRevealed(townDialog.state);
  const next = advanceDialogue(townDialog.state);
  if (next.finished) {
    closeTownDialog();
    return;
  }
  townDialog = { ...townDialog, state: next };
  if (!wasRevealed || next.currentId !== prevId) {
    render();
  }
}
function openTownShop(shopId: TownShopId) {
  if (scene?.town && scene.town.wantedLevel >= 2 && shopId !== "blackmarket") {
    townDialog = null;
    sfx.play("ui", 240);
    toast(t("town.toast.shopCurfew"));
    render();
    return;
  }
  townDialog = null;
  townPanel = { kind: "shop", shopId };
  scene?.clearInput();
  render();
}
function openTownBounties() {
  townDialog = null;
  townPanel = { kind: "bounties" };
  scene?.clearInput();
  render();
}
function openTownIntel(buyer: "blackmarket" | "manor" | "mage") {
  townDialog = null;
  townPanel = { kind: "intel", buyer };
  scene?.clearInput();
  render();
}
function openTownFence() {
  townDialog = null;
  townPanel = { kind: "fence" };
  scene?.clearInput();
  render();
}
function handlePayTownFine(res: { ok: boolean; paid: number; reason?: string }) {
  if (res.ok) {
    sfx.play("bead");
    toast(
      res.paid === 0
        ? t("town.toast.fineWaived")
        : t("town.toast.finePaid", { paid: res.paid }),
    );
    persist();
    syncBgm(0);
  } else {
    sfx.play("ui", 260);
    toast(res.reason ?? t("town.wanted.noCase"));
  }
  render();
}
function chooseTownOption(choiceId: string) {
  if (!townDialog) return;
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
      sfx.play("ui", 260);
      toast(t("town.toast.beerNeedCoins", { have: townCoins(save) }));
      return;
    }
    townState.tobyDrunk = true;
    grantTownIntel(save, "vanguard-route-memo");
    sfx.play("bead");
    toast(t("town.toast.tobyBribed"));
    persist();
  }
  if (choiceId === "action:grant-bell-pass") {
    ensureTownState(save).bellRepairPass = true;
    sfx.play("boon");
    toast(t("town.toast.bellPass"));
    persist();
  }
  if (choiceId === "action:inn-rest" && scene) {
    scene.hp = scene.maxHp;
    scene.energy = 100;
    sfx.play("heal");
  }
  if (choiceId === "action:start-duel" && scene) {
    if (scene.town.wantedLevel > 0) {
      sfx.play("ui", 260);
      toast(t("town.toast.duelWantedBlocked"));
      return;
    }
    const spawn = scene.town.startDuel(save);
    if (!spawn) {
      sfx.play("ui", 260);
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
    sfx.play("bossWarn");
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
      sfx.play("boon");
      toast(
        signetGranted
          ? t("town.toast.stanceHonestSignet")
          : t("town.toast.stanceHonest"),
      );
      persist();
    } else if (stance === "conceal") {
      town.intelStance = "conceal";
      sfx.play("ui", 480);
      toast(t("town.toast.stanceConceal"));
      persist();
    } else if (stance === "misdirect") {
      town.intelStance = "misdirect";
      town.reputation -= 4;
      sfx.play("ui", 320);
      toast(t("town.toast.stanceMisdirect"));
      persist();
    }
  }
  const next = selectDialogueChoice(townDialog.state, choiceId);
  if (next.finished) {
    closeTownDialog();
    return;
  }
  townDialog = { ...townDialog, state: next };
  render();
}
function buildCurrentTownPanel(): import("./game/hud.ts").TownPanelView | null {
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
let gradeBanner: {
  room: string;
  grade: EncounterGrade;
  isNewBest: boolean;
  detail: string;
  until: number;
} | null = null;
const sfx = new SfxEngine();
sfx.setMix({ muted, volume });
const bgm = new BgmPlayer();
bgm.setMix({ muted, bgmVolume });
function currentBgmCue(): BgmCue {
  const activeBoss = scene?.arenaBoss;
  const bossGroup = activeBoss
    ? scene.bosses.filter(
        (b) =>
          b.bossId === activeBoss.bossId && b.hp > 0 && b.phase !== "defeated",
      )
    : [];
  const awakeBoss = bossGroup.find((b) => b.phase !== "sleep");
  const princessDialogActive = !!(
    princessChoice || scene?.princess?.phase === "dialog"
  );
  const activePrincess =
    scene?.princess && !["dialog", "defeated"].includes(scene.princess.phase)
      ? scene.princess
      : undefined;
  const outlandZone =
    scene?.started && isInOutland(scene.x)
      ? scene.morga &&
        scene.morga.hp > 0 &&
        !["sleep", "defeated"].includes(scene.morga.phase)
        ? "boss"
        : scene.y >= 1520
          ? "b2"
          : "b1"
      : undefined;
  const townZone =
    scene?.started && isInTown(scene.x)
      ? (scene.town?.wantedLevel ?? 0) >= 2 || scene.town?.duelActive
        ? "wanted"
        : scene.town?.plane === "tavern"
          ? "tavern"
          : scene.town?.plane === "manor" || scene.town?.plane === "sewer"
            ? "stealth"
            : "peaceful"
      : undefined;
  return resolveBgmCue({
    mode: mode === "codex" ? "codex" : boonChoices ? "pause" : mode,
    started: scene?.started ?? false,
    region: scene?.region ?? 0,
    inEncounter: scene?.inEncounter ?? false,
    outlandZone,
    townZone,
    townAssassin: !!(scene?.started && scene.town?.isWestAssassinActive()),
    bossId: awakeBoss?.bossId,
    bossPhase: awakeBoss?.phase,
    bossEnraged:
      bossGroup.some((b) => b.enraged) ||
      !!(
        scene?.morga &&
        scene.morga.hp > 0 &&
        scene.morga.phase !== "defeated" &&
        scene.morga.phase2 &&
        isInOutland(scene.x)
      ),
    princessMode: princessDialogActive
      ? "dialog"
      : activePrincess
        ? activePrincess.phase2
          ? "phase2"
          : "combat"
        : undefined,
    moonDeerCutscene: !!moonDeerDialog,
    previewTrack: mode === "codex" ? codexPreviewTrack : null,
  });
}
function syncBgm(dt = 0) {
  bgm.sync(currentBgmCue());
  if (dt > 0) bgm.tick(dt);
}
for (const eventName of ["pointerdown", "keydown", "click"] as const) {
  window.addEventListener(
    eventName,
    () => {
      bgm.unlock();
      syncBgm(0);
    },
    { capture: true, passive: true },
  );
}
let toastUntil = 0,
  toastText = "";
let uiClock = 0;
const ui = document.querySelector<HTMLDivElement>("#ui")!;
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
function bossCleared(id: BossId) {
  return save.clearedBosses.includes(id);
}
function gateOpen(room: number) {
  return gateOpenForSave(save, room);
}

function markSaveStale() {
  const wasStale = saveStale;
  saveStale = true;
  if (!wasStale && scene?.started) {
    toast(t("toast.saveStale"));
  } else if (!wasStale) {
    render();
  }
}

function persist(opts?: { force?: boolean; fromUnload?: boolean }) {
  if (scene?.started) {
    save.position = { ...scene.safe };
    if (scene.town) {
      save.town = { ...(save.town ?? defaultTownSave()), plane: scene.town.plane };
    }
  }
  try {
    const diskRaw = localStorage.getItem(KEY);
    if (!opts?.force) {
      if (!scene?.started && diskRaw !== null) {
        return;
      }
      if ((opts?.fromUnload && saveStale) || !canWriteSaveRevision(save, diskRaw)) {
        if (!opts?.fromUnload) markSaveStale();
        else saveStale = true;
        return;
      }
    }
    const disk = parseSave(diskRaw);
    save.revision = Math.max(save.revision ?? 0, disk?.revision ?? 0) + 1;
    localStorage.setItem(KEY, JSON.stringify(save));
    stored = structuredClone(save);
    storageOK = true;
    saveCorrupted = false;
    saveStale = false;
  } catch {
    storageOK = false;
  }
}
function sound(freq = 520) {
  sfx.play("tone", freq);
}
let pendingBoonFuse = false;
let activeBoonSeed: number | null = null;
function computeBoonSeed(seedOffset = 0): number {
  return (
    save.clearedBosses.length * 31 +
    save.beads.length +
    boonOfferCount * 17 +
    seedOffset
  );
}
function offerBoon(
  seedOffset = 0,
  opts?: { exactSeed?: number },
) {
  pendingBoonFuse = false;
  const resolvedSeed =
    opts?.exactSeed !== undefined ? opts.exactSeed : computeBoonSeed(seedOffset);
  activeBoonSeed = resolvedSeed;
  const choices = pickBoonChoices(save.boons, resolvedSeed, 3);
  if (save.town?.boonFuse && choices.length > 0) {
    const owned = new Set(save.boons);
    const synergyCandidate = Object.values(SYNERGIES)
      .flatMap((syn) => {
        const [a, b] = syn.requires;
        if (owned.has(a) && !owned.has(b)) return [b];
        if (owned.has(b) && !owned.has(a)) return [a];
        return [];
      })
      .find((id) => !choices.some((c) => c.id === id));
    if (synergyCandidate) {
      pendingBoonFuse = true;
      choices[0] = BOONS[synergyCandidate];
      toast(t("toast.boonFuse"));
    }
  }
  if (!choices.length) {
    if (save.town?.boonFuse) {
      save.town.boonFuse = false;
    }
    pendingBoonFuse = false;
    if (save.pendingBoonSeeds?.length) {
      const idx =
        activeBoonSeed !== null
          ? save.pendingBoonSeeds.indexOf(activeBoonSeed)
          : -1;
      if (idx >= 0) save.pendingBoonSeeds.splice(idx, 1);
      else save.pendingBoonSeeds.shift();
    }
    activeBoonSeed = null;
    persist();
    if (scene) {
      scene.hp = scene.maxHp;
      scene.energy = 100;
      scene.spawnFloatText(t("float.allBoons"), scene.x, scene.y - 82, "#ffeaa7");
    }
    sfx.play("boon");
    toast(t("toast.allBoonsFull"));
    return;
  }
  boonOfferCount++;
  boonChoices = choices;
  scene?.clearInput();
  sfx.play("boon");
  syncBgm(0);
  render();
}
function chooseBoon(id: BoonId) {
  if (!boonChoices?.some((c) => c.id === id)) return;
  const prevSynergies = new Set(activeSynergies(save.boons).map((s) => s.id));
  if (!save.boons.includes(id)) save.boons.push(id);
  if (pendingBoonFuse && save.town) {
    save.town.boonFuse = false;
  }
  pendingBoonFuse = false;
  if (save.pendingBoonSeeds?.length) {
    const idx =
      activeBoonSeed !== null
        ? save.pendingBoonSeeds.indexOf(activeBoonSeed)
        : -1;
    if (idx >= 0) save.pendingBoonSeeds.splice(idx, 1);
    else save.pendingBoonSeeds.shift();
  }
  activeBoonSeed = null;
  boonChoices = null;
  scene?.clearInput();
  if (id === "dew-vitality" && scene) {
    scene.hp = Math.min(scene.maxHp, scene.hp + 1);
  }
  const def = BOONS[id];
  const unlocked = activeSynergies(save.boons).filter(
    (s) => !prevSynergies.has(s.id),
  );
  if (scene) {
    scene.spawnFloatText(
      `✧ ${tBoonName(def.id, def.name)}`,
      scene.x,
      scene.y - 82,
      def.accent,
    );
    if (unlocked.length) {
      scene.spawnFloatText(
        t("float.synergyUnlock", {
        name: tSynergyName(unlocked[0].id, unlocked[0].name),
      }),
        scene.x,
        scene.y - 112,
        unlocked[0].accent,
      );
    }
  }
  if (unlocked.length) {
    sfx.play("synergy");
    const namesText = unlocked
      .map((s) => `「${tSynergyName(s.id, s.name)}」`)
      .join(" ");
    const synSummary = tSynergySummary(unlocked[0].id, unlocked[0].summary);
    const entry = encodeLog("log.synergy", {
      synId: unlocked[0].id,
      names: unlocked[0].name,
      summary: unlocked[0].summary,
    });
    if (!save.logs.includes(entry)) save.logs.push(entry);
    toast(t("toast.synergyAwakened", { names: namesText, summary: synSummary }));
  } else {
    sfx.play("boon");
    toast(
      t("toast.boonPicked", {
        name: tBoonName(def.id, def.name),
        summary: tBoonSummary(def.id, def.summary),
      }),
    );
  }
  const logEntry = encodeLog("log.boon", {
    boonId: def.id,
    name: def.name,
    summary: def.summary,
  });
  if (!save.logs.includes(logEntry)) save.logs.push(logEntry);
  if (gradeBanner && gradeBanner.until > performance.now()) {
    gradeBanner.until = Math.max(gradeBanner.until, performance.now() + 2600);
  } else {
    gradeBanner = null;
  }
  persist();
  syncBgm(0);
  if (save.pendingBoonSeeds?.length) {
    offerBoon(0, { exactSeed: save.pendingBoonSeeds[0] });
    return;
  }
  render();
}
function toast(t: string) {
  toastText = t;
  toastUntil = performance.now() + 4000;
  render();
}
function closeTownModals() {
  townDialog = null;
  townPanel = null;
}
function pause() {
  if (
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel
  ) {
    mode = "pause";
    scene.clearInput();
    tab = "旅程";
    persist();
    syncBgm(0);
    render();
  }
}
function resume() {
  if (document.hidden || !scene.started) return;
  if (mode === "end") scene.effects.reset();
  mode = "play";
  scene.clearInput();
  syncBgm(0);
  render();
}
function start(load: boolean) {
  boonChoices = null;
  activeBoonSeed = null;
  princessChoice = null;
  townDialog = null;
  townPanel = null;
  moonDeerDialog = null;
  moonDeerStage = null;
  moonDeerMirrorBannerUntil = -999;
  gradeBanner = null;
  pendingPrincessBoonSeed = null;
  saveStale = false;
  save = load && stored ? structuredClone(stored) : fresh();
  if (!load) {
    boonOfferCount = 0;
    if (titleTrainingSkipped !== null) {
      save.trainingSkipped = titleTrainingSkipped;
    }
    const difficulty =
      document.querySelector<HTMLSelectElement>("#difficulty")?.value;
    if (difficulty === "normal" || difficulty === "challenge")
      selectedDifficulty = difficulty;
    save.difficulty = selectedDifficulty;
  }
  titleTrainingSkipped = null;
  mode = "play";
  scene.resetWorld();
  sfx.play("ui", 460);
  persist({ force: !load });
  syncBgm(0);
  if (load && (save.pendingBoonSeeds?.length ?? 0) > 0) {
    offerBoon(0, { exactSeed: save.pendingBoonSeeds![0] });
    return;
  }
  render();
}
function codexState() {
  return {
    category: codexCategory,
    selectedId: codexSelectedId,
    query: codexQuery,
    unlockedOnly: codexUnlockedOnly,
    previewTrack: codexPreviewTrack,
    started: scene?.started ?? false,
  };
}
function codexDataSource() {
  return scene?.started ? save : (stored ?? save);
}
function currentCodexEntries() {
  const src = codexDataSource();
  return buildCodexEntries(src, {
    started: scene?.started ?? false,
    previewTrack: codexPreviewTrack,
    maxAirJumps: computeBoonStats(src.boons).maxAirJumps,
  });
}
function refreshCodexBody() {
  const shell = ui.querySelector(".codex-shell");
  if (mode !== "codex" || !shell) return;
  const entries = currentCodexEntries();
  const state = codexState();
  const body = renderCodexBody(entries, state, escapeHtml);
  codexSelectedId = body.activeId;
  const nav = shell.querySelector(".codex-nav-list");
  const detail = shell.querySelector(".codex-detail");
  const meta = shell.querySelector(".codex-list-meta");
  const wasNavFocused = !!nav?.contains(document.activeElement);
  const focusedBgm = detail?.contains(document.activeElement)
    ? (document.activeElement as HTMLElement | null)?.closest<HTMLElement>(
        "[data-codex-bgm]",
      )?.dataset.codexBgm
    : undefined;
  const detailScroll = detail?.scrollTop ?? 0;
  const prevSelected = codexSelectedId;
  const toggleBtn = shell.querySelector<HTMLElement>(
    '[data-codex-toggle="unlocked"]',
  );
  const clearBtn = shell.querySelector<HTMLButtonElement>(".codex-clear-btn");
  if (nav) nav.innerHTML = body.navHtml;
  if (wasNavFocused) {
    nav?.querySelector<HTMLElement>(".codex-item.selected")?.focus({
      preventScroll: true,
    });
  }
  if (detail) {
    detail.innerHTML = body.detailHtml;
    detail.scrollTop = prevSelected === codexSelectedId ? detailScroll : 0;
    if (focusedBgm) {
      detail
        .querySelector<HTMLButtonElement>(
          `button[data-codex-bgm="${focusedBgm}"]`,
        )
        ?.focus({ preventScroll: true });
    }
  }
  if (meta) meta.textContent = body.countText;
  if (toggleBtn) {
    toggleBtn.classList.toggle("active", codexUnlockedOnly);
    toggleBtn.textContent = codexUnlockedOnly
      ? t("codex.ui.unlockedOnlyOn")
      : t("codex.ui.unlockedOnlyOff");
  }
  if (clearBtn) clearBtn.hidden = !codexQuery;
  shell.querySelectorAll<HTMLElement>(".codex-cat").forEach((btn) => {
    btn.classList.toggle(
      "active",
      !codexQuery.trim() && btn.dataset.codexCat === codexCategory,
    );
  });
}
function openCodex(initialCategory?: CodexCategoryId, initialId?: string) {
  if (boonChoices || princessChoice || moonDeerDialog) return;
  if (mode !== "codex") codexReturnMode = mode;
  if (initialCategory) codexCategory = initialCategory;
  if (initialId) codexSelectedId = initialId;
  mode = "codex";
  scene?.clearInput();
  bgm.unlock();
  syncBgm(0);
  render();
}
function closeCodex(forcePlay = false) {
  if (mode !== "codex" && !forcePlay) return;
  codexPreviewTrack = null;
  mode = forcePlay ? "play" : codexReturnMode;
  scene?.clearInput();
  syncBgm(0);
  render();
}
function stepCodexSelection(delta: number) {
  if (mode !== "codex") return;
  const entries = currentCodexEntries();
  const filtered = filterCodexEntries(entries, {
    category: codexCategory,
    query: codexQuery,
    unlockedOnly: codexUnlockedOnly,
  });
  if (!filtered.length) return;
  const idx = filtered.findIndex((e) => e.id === codexSelectedId);
  const nextIdx =
    (Math.max(0, idx) + delta + filtered.length) % filtered.length;
  codexSelectedId = filtered[nextIdx].id;
  refreshCodexBody();
  ui.querySelector<HTMLElement>(".codex-item.selected")?.scrollIntoView({
    block: "nearest",
  });
}
function render() {
  const maxHp = scene?.maxHp ?? 5,
    hp = Math.min(maxHp, scene?.hp ?? maxHp);
  const activeArenaBoss = scene?.arenaBoss;
  const nowReal = performance.now();
  const activeDialogNode =
    mode === "play" && moonDeerDialog
      ? currentDialogueNode(moonDeerDialog)
      : mode === "play" && townDialog
        ? currentDialogueNode(townDialog.state)
        : null;
  const cinematicDialog =
    activeDialogNode && moonDeerDialog
      ? {
          speaker: activeDialogNode.speaker,
          title: activeDialogNode.title,
          mood: activeDialogNode.mood,
          text: activeDialogNode.text.slice(0, moonDeerDialog.revealedChars),
          fullyRevealed: isLineFullyRevealed(moonDeerDialog),
          choices: activeDialogNode.choices,
          showMirrorBanner: !!scene && scene.clock < moonDeerMirrorBannerUntil,
        }
      : activeDialogNode && townDialog
        ? {
            speaker: activeDialogNode.speaker,
            title: activeDialogNode.title,
            mood: activeDialogNode.mood,
            text: activeDialogNode.text.slice(0, townDialog.state.revealedChars),
            fullyRevealed: isLineFullyRevealed(townDialog.state),
            choices: activeDialogNode.choices,
            showMirrorBanner: false,
            portraitSvg: townNpcPortraitSvg(
              townDialog.portrait,
              activeDialogNode.mood,
            ),
            skipLabel: t("cinema.skipDialog"),
          }
        : null;
  const { panel, markup } = buildHudMarkup({
    mode,
    tab,
    save: scene?.started ? save : (stored ?? save),
    stored,
    storageOK,
    saveCorrupted,
    saveStale,
    selectedDifficulty,
    preferences,
    muted,
    volume,
    bgmVolume,
    quality,
    graphicsBusy,
    reduced,
    locale: getLocale(),
    bgmCue: currentBgmCue(),
    boonChoices,
    princessChoice,
    cinematicDialog,
    townPanel: buildCurrentTownPanel(),
    toastText,
    toastVisible: nowReal < toastUntil,
    gradeBanner,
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
              ? scene.town?.getWantedHud(save)
              : null,
          townDuel:
            scene.started && isInTown(scene.x) ? scene.town?.getDuelHud() : null,
          townStealth:
            scene.started && isInTown(scene.x)
              ? scene.town?.getStealthHud()
              : null,
          townEtiquette: scene.started ? scene.town?.getEtiquetteHud(save) : null,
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
          arena: !!scene.arena,
          inEncounter: !!scene.inEncounter,
          townActiveCombat: !!scene.town?.hasActiveCombat(),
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
                const d = SKILLS[id],
                  actualCost = displaySkillCost(d.cost, scene.skillCostScaleNow()),
                  snaredSkill = scene.snared && (id === "branch" || id === "rise"),
                  reason = snaredSkill
                    ? t("skill.block.snared")
                    : skillBlockText(
                        scene.skills.reason(id, scene.skillInput()),
                        scene.skills.cooldowns[id],
                      ),
                  second = SECOND_STAGE[id],
                  again =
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
  ui.dataset.mode = mode;
  ui.dataset.cutscene = cinematicDialog ? "1" : "0";
  ui.dataset.motion = reduced ? "reduced" : "full";
  ui.dataset.contrast = preferences.contrast ? "high" : "normal";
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
    mode === "play" &&
    boonChoices &&
    ui.querySelector(".boon-cards")?.getAttribute("data-ids") ===
      boonChoices.map((b) => b.id).join(",")
  )
    return;
  if (
    mode === "play" &&
    princessChoice &&
    ui
      .querySelector(".princess-choices")
      ?.getAttribute("data-princess-dialog") === "1"
  )
    return;
  if (
    !panel &&
    !cinematicDialog &&
    !townPanel &&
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
      const old = ui.querySelector(selector),
        replacement = next.querySelector(selector);
      if (old && replacement) {
        if (
          old.innerHTML !== replacement.innerHTML ||
          old.className !== replacement.className
        )
          old.replaceWith(replacement);
      } else if (old) old.remove();
      else if (replacement) ui.append(replacement);
    }
  } else ui.innerHTML = markup;
  const modalBlocking =
    mode !== "play" ||
    !!boonChoices ||
    !!princessChoice ||
    !!cinematicDialog ||
    !!townPanel;
  for (const sel of [".topbar", ".bottom", ".skillbar", ".town-wanted-hud"]) {
    const el = ui.querySelector<HTMLElement>(sel);
    if (el) el.inert = modalBlocking;
  }
}
function restoreTownPanelFocus(preferredSelector?: string) {
  if (!townPanel) return;
  const nextBtn =
    (preferredSelector
      ? ui.querySelector<HTMLButtonElement>(preferredSelector)
      : null) ??
    ui.querySelector<HTMLButtonElement>(
      ".town-modal-card .town-action-btn:not([disabled]), .town-modal-card .town-close-btn",
    );
  nextBtn?.focus();
}
ui.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>(
    "button[data-lang],[data-town-close],[data-town-pay-fine],[data-town-buy],[data-town-sell],[data-town-fence],[data-bounty-accept],[data-bounty-claim],[data-dialog-skip],[data-dialog-choice],[data-dialog-advance],[data-action],[data-tab],[data-boon],[data-princess-choice],[data-warp],[data-rematch],[data-rematch-encounter],[data-codex-cat],[data-codex-id],[data-codex-toggle],[data-codex-clear],[data-codex-bgm]",
  );
  if (!el) return;
  if (el.dataset.lang) {
    const next = normalizeLocale(el.dataset.lang);
    if (next) {
      sfx.play("ui", 460);
      applyLocale(next, true);
    }
    return;
  }
  if (el.dataset.townPayFine && scene) {
    if (mode !== "play" || townPanel || townDialog) return;
    handlePayTownFine(scene.town.payFine(save, scene.x, scene.y));
    return;
  }
  if (el.dataset.townClose) {
    sfx.play("ui", 360);
    townPanel = null;
    scene?.clearInput();
    render();
    return;
  }
  if (el.dataset.townBuy) {
    if (
      scene?.town &&
      scene.town.wantedLevel >= 2 &&
      townPanel?.shopId !== "blackmarket"
    ) {
      sfx.play("ui", 240);
      toast(t("town.toast.shopCurfew"));
      return;
    }
    const boughtId = el.dataset.townBuy;
    const restoreShopFocus = () => {
      if (!townPanel || townPanel.kind !== "shop") return;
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
      sfx.play("bead");
      toast(
        customToast ??
          `${t("town.toast.purchased", { name: locItem.name })} · ${locItem.effectSummary}`,
      );
      persist();
    } else {
      sfx.play("ui", 260);
      toast(res.reason ?? t("town.err.noItem"));
    }
    render();
    restoreShopFocus();
    return;
  }
  if (el.dataset.bountyAccept) {
    const bountyId = el.dataset.bountyAccept;
    if (acceptBounty(save, bountyId)) {
      sfx.play("ui", 560);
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
      sfx.play("boon");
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
      sfx.play("bead");
      toast(
        t("town.toast.lootFenced", {
          title: locLoot.title,
          payout: res.payout,
        }),
      );
      persist();
    } else {
      sfx.play("ui", 260);
      toast(res.reason ?? t("town.err.missingLoot"));
    }
    render();
    restoreTownPanelFocus(`[data-town-fence]:not([disabled])`);
    return;
  }
  if (el.dataset.townSell && townPanel?.kind === "intel") {
    const intelId = el.dataset.townSell;
    const buyer = townPanel.buyer ?? "blackmarket";
    const res = sellTownIntel(save, intelId, buyer);
    if (res.ok && res.intel) {
      const locIntel = tTownIntel(res.intel);
      sfx.play("bead");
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
    sfx.play("ui", 360);
    if (moonDeerDialog) skipMoonDeerCutscene();
    else closeTownDialog();
    return;
  }
  if (el.dataset.dialogChoice) {
    sfx.play("ui", 480);
    if (moonDeerDialog) chooseMoonDeerOption(el.dataset.dialogChoice);
    else chooseTownOption(el.dataset.dialogChoice);
    return;
  }
  if (el.dataset.dialogAdvance) {
    if (moonDeerDialog) advanceMoonDeerCutscene();
    else advanceTownDialog();
    return;
  }
  sfx.play("ui", 400);
  if (el.dataset.codexCat) {
    codexCategory = el.dataset.codexCat as CodexCategoryId;
    codexQuery = "";
    const searchEl = ui.querySelector<HTMLInputElement>("#codex-search");
    if (searchEl) searchEl.value = "";
    const firstInCat = filterCodexEntries(currentCodexEntries(), {
      category: codexCategory,
      unlockedOnly: codexUnlockedOnly,
    })[0];
    if (firstInCat) codexSelectedId = firstInCat.id;
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexId) {
    const entries = currentCodexEntries();
    const target = entries.find((item) => item.id === el.dataset.codexId);
    if (target) {
      codexCategory = target.category;
      codexSelectedId = target.id;
      const visibleInCategory = filterCodexEntries(entries, {
        category: target.category,
        query: codexQuery,
        unlockedOnly: codexUnlockedOnly,
      }).some((item) => item.id === target.id);
      if (!visibleInCategory) {
        if (codexQuery) {
          codexQuery = "";
          const searchEl = ui.querySelector<HTMLInputElement>("#codex-search");
          if (searchEl) searchEl.value = "";
        }
        if (
          codexUnlockedOnly &&
          !filterCodexEntries(entries, {
            category: target.category,
            query: codexQuery,
            unlockedOnly: true,
          }).some((item) => item.id === target.id)
        ) {
          codexUnlockedOnly = false;
        }
      }
    }
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexToggle === "unlocked") {
    codexUnlockedOnly = !codexUnlockedOnly;
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexClear) {
    codexQuery = "";
    const searchEl = ui.querySelector<HTMLInputElement>("#codex-search");
    if (searchEl) {
      searchEl.value = "";
      searchEl.focus();
    }
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexBgm) {
    const trackId = el.dataset.codexBgm as BgmTrackId;
    codexPreviewTrack = codexPreviewTrack === trackId ? null : trackId;
    bgm.unlock();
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
    if (scene.arena || scene.inEncounter || scene.town?.hasActiveCombat()) {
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
    if (mode === "codex") closeCodex(true);
    else resume();
    return;
  }
  if (el.dataset.rematchEncounter) {
    if (scene.arena || scene.inEncounter || scene.town?.hasActiveCombat()) {
      toast(t("toast.rematchBlocked"));
      return;
    }
    scene.rematchEncounter(el.dataset.rematchEncounter);
    if (mode === "codex") closeCodex(true);
    else resume();
    return;
  }
  if (el.dataset.warp) {
    const idx = Number(el.dataset.warp.replace(/^room:/, ""));
    if (!Number.isInteger(idx) || idx < 0 || idx >= rooms.length) return;
    if (scene.arena || scene.inEncounter || scene.town?.hasActiveCombat()) {
      toast(t("toast.warpBlocked"));
      return;
    }
    if (idx > 0 && !gateOpenForSave(save, idx - 1)) {
      toast(t("toast.warpLocked"));
      return;
    }
    scene.warpToRoom(idx);
    if (mode === "codex") closeCodex(true);
    else resume();
    return;
  }
  if (el.dataset.tab) {
    tab = el.dataset.tab;
    render();
    ui.querySelector<HTMLButtonElement>(`button[data-tab="${tab}"]`)?.focus();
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
      scene.training = !scene.training;
      scene.trainingHits.clear();
      if (scene.started) {
        save.trainingSkipped = !scene.training;
        persist();
      } else {
        titleTrainingSkipped = !scene.training;
      }
      render();
      break;
    case "new":
      if (!stored || confirm(t("confirm.newJourney")))
        start(false);
      break;
    case "continue":
      start(true);
      break;
    case "resume":
      resume();
      break;
    case "checkpoint":
      scene.returnToCheckpoint();
      resume();
      break;
    case "pause":
      pause();
      break;
    case "help":
      mode = "pause";
      tab = "操作";
      syncBgm(0);
      render();
      break;
    case "restart":
      if (confirm(t("confirm.resetRun"))) start(false);
      break;
    case "title":
      boonChoices = null;
      activeBoonSeed = null;
      princessChoice = null;
      townDialog = null;
      townPanel = null;
      moonDeerDialog = null;
      moonDeerStage = null;
      moonDeerMirrorBannerUntil = -999;
      gradeBanner = null;
      pendingPrincessBoonSeed = null;
      {
        const wasStarted = scene.started;
        if (wasStarted) {
          scene.statusPreview = undefined;
          persist();
        }
        scene.started = false;
        if (wasStarted) {
          selectedDifficulty = stored?.difficulty ?? selectedDifficulty;
        }
      }
      scene.training = true;
      titleTrainingSkipped = null;
      scene.region = 0;
      scene.clearFloats();
      scene.resetTitleVisuals();
      scene.clearInput();
      scene.effects.reset();
      scene.label.setVisible(false);
      mode = "title";
      syncBgm(0);
      render();
      break;
  }
});
ui.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.id === "codex-search") {
    codexQuery = t.value;
    refreshCodexBody();
    return;
  }
  if (t.id === "mute") muted = t.checked;
  if (t.id === "volume") volume = Number(t.value);
  if (t.id === "bgm-volume") bgmVolume = Number(t.value);
  if (t.id === "motion") {
    reduced = t.checked;
    ui.dataset.motion = reduced ? "reduced" : "full";
  }
  if (t.id === "shake") preferences.shake = t.checked;
  if (t.id === "contrast") {
    preferences.contrast = t.checked;
    ui.dataset.contrast = t.checked ? "high" : "normal";
  }
  if (t.id === "guidance") scene.guideEnabled = t.checked;
  if (t.id === "mute" || t.id === "volume") {
    sfx.setMix({ muted, volume });
  }
  if (t.id === "mute" || t.id === "bgm-volume") {
    bgm.setMix({ muted, bgmVolume });
    syncBgm(0);
  }
  storePreferences();
});
ui.addEventListener("change", (e) => {
  const target = e.target as HTMLSelectElement;
  if (
    target.id === "difficulty" &&
    !(scene?.started && mode === "pause" && (scene.arena || scene.inEncounter))
  ) {
    selectedDifficulty = target.value === "challenge" ? "challenge" : "normal";
    if (mode === "pause" && scene?.started) {
      save.difficulty = selectedDifficulty;
      scene.spawnBosses();
      scene.rescaleElitesForDifficulty();
      persist();
    }
    render();
  }
  if (target.id === "quality") void applyGraphics(target.value as Quality);
  if (target.id === "locale") {
    const next = normalizeLocale(target.value);
    if (next) applyLocale(next, true);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.code === "Escape") e.preventDefault();
  if (e.repeat) return;
  const typing =
    (document.activeElement as HTMLElement | null)?.tagName === "INPUT";
  const plainDigit = !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;
  if (mode === "play" && boonChoices && plainDigit) {
    const idx =
      e.code === "Digit1"
        ? 0
        : e.code === "Digit2"
          ? 1
          : e.code === "Digit3"
            ? 2
            : -1;
    if (idx >= 0 && boonChoices[idx]) {
      chooseBoon(boonChoices[idx].id);
      return;
    }
  }
  if (mode === "play" && princessChoice && plainDigit) {
    if (e.code === "Digit1") {
      choosePrincessOption("apologize");
      return;
    }
    if (e.code === "Digit2") {
      choosePrincessOption("provoke");
      return;
    }
  }
  if (mode === "play" && moonDeerDialog) {
    const activeNode = currentDialogueNode(moonDeerDialog);
    if (e.code === "Escape") {
      e.preventDefault();
      skipMoonDeerCutscene();
      return;
    }
    if (
      plainDigit &&
      activeNode?.choices?.length &&
      isLineFullyRevealed(moonDeerDialog) &&
      (e.code === "Digit1" || e.code === "Digit2")
    ) {
      e.preventDefault();
      const chosen = activeNode.choices[e.code === "Digit1" ? 0 : 1];
      if (chosen) {
        sfx.play("ui", 480);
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
        isLineFullyRevealed(moonDeerDialog)
      ) {
        e.preventDefault();
        sfx.play("ui", 480);
        chooseMoonDeerOption(focusedChoice.dataset.dialogChoice);
        return;
      }
      e.preventDefault();
      advanceMoonDeerCutscene();
      return;
    }
    return;
  }
  if (mode === "play" && townDialog) {
    const activeNode = currentDialogueNode(townDialog.state);
    if (e.code === "Escape") {
      e.preventDefault();
      closeTownDialog();
      return;
    }
    if (
      plainDigit &&
      activeNode?.choices?.length &&
      isLineFullyRevealed(townDialog.state) &&
      (e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3")
    ) {
      e.preventDefault();
      const idx = e.code === "Digit1" ? 0 : e.code === "Digit2" ? 1 : 2;
      const chosen = activeNode.choices[idx];
      if (chosen) {
        sfx.play("ui", 480);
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
        isLineFullyRevealed(townDialog.state)
      ) {
        e.preventDefault();
        sfx.play("ui", 480);
        chooseTownOption(focusedChoice.dataset.dialogChoice);
        return;
      }
      e.preventDefault();
      advanceTownDialog();
      return;
    }
    return;
  }
  if (mode === "play" && townPanel) {
    if (e.code === "Escape") {
      e.preventDefault();
      townPanel = null;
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
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel
  ) {
    if (mode === "codex") closeCodex();
    else openCodex();
    return;
  }
  if (mode === "codex") {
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
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    scene.arena
  )
    scene.retryGuardian();
  if (
    e.code === "KeyH" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel
  ) {
    scene.guideEnabled = !scene.guideEnabled;
    storePreferences();
    render();
  }
  const canTogglePauseWithTab =
    e.code === "Tab" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel;
  if (
    (canTogglePauseWithTab || e.code === "Escape") &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog
  ) {
    if (e.code === "Tab") e.preventDefault();
    if (mode === "play") pause();
    else if (mode === "pause" && scene.started) resume();
    else if (mode === "pause") {
      townDialog = null;
      townPanel = null;
      princessChoice = null;
      scene.clearInput();
      scene.effects.reset();
      scene.label.setVisible(false);
      mode = "title";
      syncBgm(0);
      render();
    }
  }
});
document.addEventListener("visibilitychange", () => {
  bgm.setHidden(document.hidden);
  if (document.hidden) pause();
  syncBgm(0);
});
window.addEventListener("blur", pause);
window.addEventListener("beforeunload", () => {
  if (scene?.started) persist({ fromUnload: true });
});

class Journey extends Phaser.Scene {
  readonly skills = new SkillRuntime(MOVES);
  /** The move started most recently, for the sword combo. */
  private lastMove: MoveId | undefined;
  private lastMoveAt = -999;
  /** When a hit last landed; the camera and the light lean into it. */
  strikeAt = -999;
  /** When and from where the hero last blinked. */
  blinkAt = -999;
  private blinkFrom = { x: 0, y: 0 };
  private slamFor = -1;
  /** Real seconds of slow motion left. */
  private slowLeft = 0;
  private punchAt = -999;
  private punchPower = 0;
  airJumps = 1;
  airJumpAt = -999;
  dashLungeAt = -999;
  healAt = -999;
  riposteUntil = -999;
  private riposteSwingAt = -999;
  private riposteSwingId?: string;
  speedBoostUntil = -999;
  dewShield = 0;
  private postDashUntil = -999;
  private wasDashing = false;
  private springAt = new Map<string, number>();
  private lastRoom = -1;
  roomBannerAt = -999;
  roomBannerIndex = 0;
  private bossTrail = new Map<string, number>();
  private projectiles: EnemyProjectile[] = [];
  private groundWaves: GroundWave[] = [];
  private venomPools: VenomPool[] = [];
  private thunderBolts: ThunderBolt[] = [];
  snaredUntil = -999;
  private snareBreakUntil = -999;
  snareStruggleAt = -999;
  snareBreakAt = -999;
  chilledUntil = -999;
  deflectedUntil = -999;
  deflectedAt = -999;
  stunnedUntil = -999;
  stunImmuneUntil = -999;
  frozenUntil = -999;
  freezeImmuneUntil = -999;
  freezeStruggleAt = -999;
  freezeBreakAt = -999;
  freezeStruggleCount = 0;
  statusPreview?: HeroPose["statusPreview"];
  get cloakDye(): HeroPose["cloakDye"] {
    return save.town?.cloakDye ?? "default";
  }
  get bladeDye(): HeroPose["bladeDye"] {
    return save.town?.bladeDye ?? "default";
  }
  get townSheathed(): boolean {
    return isInTown(this.x) && !this.town?.etiquette.swordDrawn;
  }
  private lotusMines: LotusMine[] = [];
  private knightSnares: KnightSnare[] = [];
  private elfHazards: ElfHazard[] = [];
  witchHazards: WitchHazard[] = [];
  frostPillars: FrostPillar[] = [];
  chimeBells: ChimeBell[] = [];
  chimeUpdrafts: ChimeUpdraft[] = [];
  chimePulses: ChimePulse[] = [];
  prismMirrors: PrismMirror[] = [];
  prismBeams: PrismBeamEffect[] = [];
  abyssPrisms: AbyssPrism[] = [];
  morga: MorgaBoss | null = null;
  private morgaArt?: MorgaArt;
  private moonDeerG?: Phaser.GameObjects.Graphics;
  private moonDeerAir?: Phaser.GameObjects.Graphics;
  private wasInOutland = false;
  private lastCameraRegion = "";
  private assassinHurtAt = -999;
  private assassinShadowStrikeUntil = -999;
  private outlandMisdirectTriggered = false;
  town!: TownController;
  private elevatorCooldownUntil = -999;
  private drops: CombatDrop[] = [];
  private brokenProps = new Set<string>();
  private projSerial = 0;
  private activeRematch?: BossId;
  princess: ElvenPrincess | null = null;
  private princessArt?: PrincessArt;
  private princessTrail = 100;
  private princessTriggered = new Set<string>();
  private princessDefeatOfferAt = -999;
  private encounterMetrics?: {
    id: string;
    startedAt: number;
    hits: number;
    parries: number;
    maxStreak: number;
  };
  private recordVisitedSurfaceRoom(roomIndex: number) {
    if (roomIndex < 0 || roomIndex >= rooms.length) return;
    const list = (save.visitedRooms ??= [0]);
    if (!list.includes(roomIndex)) list.push(roomIndex);
  }
  private collectBead(id: string) {
    const beforeTier = Math.floor(save.beads.length / 20);
    if (!collect(save, id)) return false;
    this.checkBeadResonance(beforeTier);
    return true;
  }
  private checkBeadResonance(beforeTier: number) {
    if (Math.floor(save.beads.length / 20) <= beforeTier) return false;
    this.energy = 100;
    this.spawnFloatText(t("float.dewResonance"), this.x, this.y - 82, "#ffeaa7");
    toast(t("toast.beadResonance"));
    sfx.play("boon");
    return true;
  }
  princessTrailPct(): number {
    if (!this.princess) return 100;
    const pct = Math.max(
      0,
      Math.min(100, (this.princess.hp / this.princess.maxHp) * 100),
    );
    return Math.max(pct, this.princessTrail);
  }
  bossTrailPct(b: DewGuardian): number {
    const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
    return Math.max(pct, this.bossTrail.get(String(b.id)) ?? pct);
  }
  clearTransientCombat() {
    this.projectiles = [];
    this.groundWaves = [];
    this.venomPools = [];
    this.thunderBolts = [];
    this.lotusMines = [];
    this.knightSnares = [];
    this.elfHazards = [];
    this.witchHazards = [];
    this.frostPillars = [];
    this.chimeBells = [];
    this.chimeUpdrafts = [];
    this.chimePulses = [];
    this.prismMirrors = [];
    this.prismBeams = [];
    this.abyssPrisms = [];
    this.assassinHurtAt = -999;
    this.assassinShadowStrikeUntil = -999;
    this.shoveUntil = -999;
    this.shoveVx = 0;
    this.outlandMisdirectTriggered = false;
    this.snaredUntil = -999;
    this.snareBreakUntil = -999;
    this.snareStruggleAt = -999;
    this.snareBreakAt = -999;
    this.chilledUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.statusPreview = undefined;
    this.drops = [];
    this.princess = null;
    this.princessArt?.hide();
    this.princessDefeatOfferAt = -999;
    princessChoice = null;
    pendingPrincessBoonSeed = null;
  }
  private purgeMirageClones() {
    this.enemies = this.enemies.filter((e) => !e.mirageOf);
    this.creatures?.prune(new Set(this.enemies.map((e) => e.id)));
  }
  private floats: {
    text: Phaser.GameObjects.Text;
    born: number;
    x: number;
    y: number;
  }[] = [];
  get stats() {
    return computeBoonStats(save.boons, {
      beads: save.beads.length,
      prisms: save.lenses.length,
      seals: save.trials.filter((t) => t.startsWith("seal-")).length,
    });
  }
  get maxHp() {
    return (
      this.stats.maxHp +
      (save.outlandSeal ? 1 : 0) +
      (hasSiviStarSignet(save) ? 1 : 0)
    );
  }
  get encounterStatus() {
    const a = this.lockedEncounter;
    if (!a) return undefined;
    const wave = this.secondWave.has(a.id) ? 2 : 1;
    const remaining = this.enemies.filter(
      (e) => e.arena === a.id && !e.dormant && e.hp > 0,
    ).length;
    return { wave, remaining };
  }
  spawnFloatText(label: string, x: number, y: number, color = "#fff2c2") {
    if (!this.add) return;
    const text = this.add
      .text(x, y, label, {
        fontFamily: "Microsoft YaHei",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#102826",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setResolution(pixelRatio())
      .setDepth(12);
    this.floats.push({ text, born: performance.now(), x, y });
  }
  clearFloats() {
    for (const f of this.floats) f.text.destroy();
    this.floats = [];
  }
  invalidateGuideCache() {
    this.guideCacheAt = -999;
  }
  resetTitleVisuals() {
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.activeRematch = undefined;
    this.princess = null;
    this.princessArt?.hide();
    this.moonDeerG?.clear().setVisible(false);
    this.moonDeerAir?.clear().setVisible(false);
    this.terrainG?.clear().setVisible(false);
    this.windArt?.draw(this.clock, this.cameras.main, this, reduced, false, this.windTurns, false);
  }
  warpToRoom(roomIndex: number) {
    const r = rooms[roomIndex];
    if (!r) return;
    closeTownModals();
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(save, this.clock);
    this.spawnBosses();
    this.x = r.x + 140;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = roomIndex;
    this.roomBannerIndex = roomIndex;
    this.roomBannerAt = this.clock;
    this.recordVisitedSurfaceRoom(roomIndex);
    // Out-of-combat fast travel acts as a full rest, matching monument recovery.
    this.hp = this.maxHp;
    this.energy = 100;
    this.dashAt = -999;
    this.attackAt = -999;
    this.bindAt = -999;
    this.applyOutlandBounds(true);
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    syncBgm(0);
    sfx.play("boon");
    toast(t("toast.warped", { name: tRoomName(roomIndex) }));
  }
  rematchEncounter(arenaId: string) {
    const a = allEncounters.find((item) => item.id === arenaId);
    if (!a) return;
    closeTownModals();
    const bounds = encounterBounds(a);
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(save, this.clock);
    this.spawnBosses();
    this.encountered.delete(a.id);
    this.secondWave.delete(a.id);
    this.encounterCleared.delete(a.id);
    this.princessTriggered.delete(a.id);
    for (const e of this.enemies) {
      if (e.arena !== a.id) continue;
      reviveCreature(e, this.clock);
      e.dormant = true;
    }
    this.x = bounds.left + 80;
    this.y = a.y;
    this.applyOutlandBounds(true);
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = a.room;
    this.roomBannerIndex = a.room;
    this.roomBannerAt = this.clock;
    if (a.room < rooms.length) this.recordVisitedSurfaceRoom(a.room);
    else if (!save.outlandVisited) save.outlandVisited = true;
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.2;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    syncBgm(0);
    sfx.play("boon");
  }
  rematchPrincess(
    encounterId?: string,
    preservedBoonSeed: number | null = null,
  ) {
    closeTownModals();
    const a =
      (encounterId
        ? allEncounters.find((e) => e.id === encounterId)
        : undefined) ??
      encounters.find((e) =>
        e.wave2.some((w) => w.elite?.startsWith("elf-")),
      ) ??
      encounters[encounters.length - 1];
    const bounds = encounterBounds(a);
    gradeBanner = null;
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(save, this.clock);
    this.spawnBosses();
    this.x = bounds.left + 120;
    this.y = a.y;
    this.applyOutlandBounds(true);
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = a.room;
    this.roomBannerIndex = a.room;
    this.roomBannerAt = this.clock;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    this.spawnPrincess(a.id, bounds, false, preservedBoonSeed);
    syncBgm(0);
    toast(t("toast.rematchPrincess"));
  }
  spawnPrincess(
    encounterId: string,
    arena: { left: number; right: number },
    startInDialog: boolean,
    boonSeed: number | null,
  ) {
    this.previewPrincessPose = undefined;
    this.hp = this.maxHp;
    this.energy = 100;
    this.chilledUntil = -999;
    this.snaredUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.frostPillars = [];
    this.chimeBells = [];
    this.chimeUpdrafts = [];
    this.chimePulses = [];
    this.prismMirrors = [];
    this.prismBeams = [];
    this.invulnUntil = this.clock + 1.2;
    this.princessTrail = 100;
    this.princessDefeatOfferAt = -999;
    const spawnX = Math.max(
      arena.left + 140,
      Math.min(arena.right - 140, this.x + 210),
    );
    this.princess = createElvenPrincess({
      id: `princess-${encounterId}`,
      encounterId,
      x: spawnX,
      y: GROUND_Y,
      arena,
      difficulty: save.difficulty,
      clock: this.clock,
      startInDialog,
    });
    this.princess.facing = this.x <= this.princess.x ? -1 : 1;
    this.princessArt ??= new PrincessArt(this);
    this.effects.burst(
      this.princess.x,
      this.princess.y - 60,
      this.clock,
      "awaken",
      reduced,
    );
    sfx.play("princessIntro");
    if (startInDialog) {
      pendingPrincessBoonSeed = boonSeed;
      princessChoice = {
        title: term("elven-sovereign"),
        subtitle: "ELVEN SOVEREIGN",
        dialogue:
          t("princess.choicePrompt"),
        restored: true,
      };
      this.clearInput();
      syncBgm(0);
      render();
    } else {
      princessChoice = null;
      pendingPrincessBoonSeed = boonSeed;
      syncBgm(0);
      render();
    }
  }
  resolvePrincessChoice(choice: "apologize" | "provoke") {
    const p = this.princess;
    princessChoice = null;
    this.clearInput();
    if (choice === "apologize") {
      this.princess = null;
      this.princessArt?.hide();
      const legacyEntry =
        "晨星王女 · 艾蕾诺亚：你敛剑致礼退避，王女冷哼离去，高庭恢复宁静。";
      const encodedEntry = encodeLog("log.princessApologize");
      if (!save.logs.includes(legacyEntry) && !save.logs.includes(encodedEntry)) {
        save.logs.push(encodedEntry);
      }
      const seed = pendingPrincessBoonSeed;
      pendingPrincessBoonSeed = null;
      if (seed !== null && !save.pendingBoonSeeds?.includes(seed)) {
        save.pendingBoonSeeds = [...(save.pendingBoonSeeds ?? []), seed];
      }
      persist();
      sfx.play("ui", 520);
      syncBgm(0);
      toast(t("toast.princessLeave"));
      if (seed !== null) offerBoon(0, { exactSeed: seed });
      else render();
      return;
    }
    if (p) {
      startPrincessDuel(p, this.clock);
      this.safe = { x: p.arena.left + 80, y: GROUND_Y };
    }
    sfx.play("bossRoar");
    syncBgm(0);
    toast(t("toast.princessFight"));
    render();
  }
  rematchBoss(bossId: BossId) {
    const profile = BOSSES[bossId];
    if (!profile) return;
    closeTownModals();
    gradeBanner = null;
    this.encounterMetrics = undefined;
    this.activeRematch = bossId;
    this.lockedEncounter = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(save, this.clock);
    this.spawnBosses();
    this.x = profile.left + 80;
    this.y = profile.y;
    this.applyOutlandBounds(true);
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = profile.room;
    this.roomBannerIndex = profile.room;
    this.roomBannerAt = this.clock;
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    syncBgm(0);
    sfx.play("boon");
    toast(t("toast.rematchBoss", { name: tBossName(bossId) }));
  }
  /** The camera jolts in toward the hero. */
  punch(power: number) {
    if (reduced) return;
    this.punchAt = this.clock;
    this.punchPower = power;
  }
  private bindInputAt = -999;
  /** Thrown by a blast: velocity held until the time given. */
  private shoveVx = 0;
  private shoveUntil = -999;
  /** When a blow was last turned aside. */
  parryAt = -999;
  /** A blow landed inside the parry window: nothing is lost, and the hero
   *  is free to answer at once. */
  private parried(fastChain = false) {
    const now = this.clock,
      x = this.x + this.facing * 26,
      y = this.y - 34;
    const stats = this.stats;
    const hasContractShard = save.town?.assassinContractShard === true;
    this.skills.cancel();
    this.parryAt = fastChain ? -999 : now;
    this.strikeAt = now;
    this.airJumps = stats.maxAirJumps;
    this.riposteUntil = now + stats.riposteWindow;
    if (hasContractShard) {
      this.assassinShadowStrikeUntil = now + 5.0;
    }
    if (this.encounterMetrics) this.encounterMetrics.parries++;
    if (stats.dashResetOnKillOrParry) {
      this.dashAt = -999;
      this.speedBoostUntil = now + 0.4;
    }
    this.energy = Math.min(
      100,
      this.energy +
        PARRY_ENERGY +
        stats.riposteParryEnergy +
        (stats.synergyMirrorVolley ? 15 : 0) +
        (hasContractShard ? 6 : 0),
    );
    if (stats.synergyMirrorVolley) {
      for (const dir of [-1, 1]) {
        this.projectiles.push({
          id: `proj-${++this.projSerial}`,
          x: this.x + dir * 18,
          y: this.y - 36,
          vx: dir * 460,
          vy: -30,
          radius: 9,
          born: now,
          life: 2.2,
          reflected: true,
          homing: true,
          damage: 2 + stats.reflectBonusDamage,
          color: 0xfff0b2,
        });
      }
    }
    this.effects.burst(x, y, now, "hit", reduced, this.facing);
    this.skillArt.impact(x, y, now, this.facing, 1);
    this.skillArt.parryBurst(x, y, now, this.facing);
    this.skillArt.wave(x, y, now, 1, false);
    if (!fastChain) {
      this.spawnFloatText(t("float.parry"), x, y - 34, "#fff2b2");
    }
    sfx.play("parry");
    if (reduced) return;
    if (fastChain) {
      this.hitPause = Math.max(this.hitPause, 0.024);
      if (preferences.shake) this.cameras.main.shake(60, 0.004);
      return;
    }
    this.hitPause = Math.max(this.hitPause, PARRY.feel.hitstop);
    this.slowLeft = Math.max(this.slowLeft, 0.2);
    this.skillArt.flash(now, 1);
    this.punch(0.08);
    if (preferences.shake) this.cameras.main.shake(120, PARRY.feel.shake);
  }
  skillArt!: SkillArt;
  skillSpentAt = -999;
  training = true;
  trainingHits = new Set<SkillId>();
  get riposteActive() {
    return this.clock < this.riposteUntil;
  }
  get snared() {
    return this.clock < this.snaredUntil;
  }
  get snareRemaining() {
    return Math.max(0, this.snaredUntil - this.clock);
  }
  get chilled() {
    return this.clock < this.chilledUntil;
  }
  get chillRemaining() {
    return Math.max(0, this.chilledUntil - this.clock);
  }
  get frozen() {
    return this.clock < this.frozenUntil;
  }
  get frozenRemaining() {
    return Math.max(0, this.frozenUntil - this.clock);
  }
  get stunned() {
    return this.clock < this.stunnedUntil;
  }
  get stunRemaining() {
    return Math.max(0, this.stunnedUntil - this.clock);
  }
  get parryGuardAge() {
    return this.skills.active?.skill === "parry"
      ? this.skills.active.age
      : undefined;
  }
  get parryWindow() {
    return this.town && isWestAssassinActive(this.town.westAssassin)
      ? WEST_ASSASSIN_PARRY_WINDOW
      : PARRY_WINDOW;
  }
  get streakActive() {
    return (
      this.killStreak >= 3 &&
      this.clock - this.lastKillAt < this.stats.streakDuration
    );
  }
  /** The move being performed: a sword attack or a skill. */
  get movePose() {
    return this.skills.pose;
  }
  /** Set only while a sword-dance skill plays. */
  get skillPose(): SkillPose | undefined {
    const pose = this.skills.pose;
    return pose && isSkill(pose.id) ? (pose as SkillPose) : undefined;
  }
  skillCostScaleNow(now = this.clock) {
    const stats = this.stats;
    return (
      stats.skillCostScale *
      (stats.synergyBlinkWaltz && now < this.postDashUntil ? 0.5 : 1) *
      (hasTownItem(save, "sivi-pommel") ? 0.9 : 1)
    );
  }
  skillInput() {
    // A move faces the held direction, so a chained combo can turn around.
    const held = this.keys
      ? Number(this.down("D") || this.down("RIGHT")) -
        Number(this.down("A") || this.down("LEFT"))
      : 0;
    return {
      energy: this.energy / this.skillCostScaleNow(),
      grounded: this.onGround,
      facing: held || this.facing,
      blocked:
        this.doll.state.active ||
        this.stunned ||
        this.frozen ||
        this.clock < this.deflectedUntil,
    };
  }
  finishBoss(b: DewGuardian, bySword = false) {
    const group = this.bosses.filter((x) => x.bossId === b.bossId);
    if (group.some((x) => x.hp > 0)) return;
    recordBestiary(save, `boss:${b.bossId}`);
    if (save.clearedBosses.includes(b.bossId)) {
      if (this.activeRematch === b.bossId) this.activeRematch = undefined;
      this.hp = this.maxHp;
      this.energy = 100;
      this.effects.burst(b.x, b.y - 40, this.clock, "awaken", reduced);
      sfx.play("victory");
      persist();
      syncBgm(0);
      toast(t("toast.bossRematchWon", { name: tBossName(b.bossId) }));
      render();
      return;
    }
    save.clearedBosses.push(b.bossId);
    this.collectBead(`boss-${b.bossId}`);
    const profile = BOSSES[b.bossId];
    const encodedClear = encodeLog(
      bySword ? "log.guardianClearedSword" : "log.guardianClearedLight",
      { bossId: b.bossId },
    );
    const legacyClear = bySword
      ? `${profile.name}：剑锋击碎了守关的壳，庭院重新听见了晨光。`
      : `${profile.name}：冠冕认出了你的灯，战斗庭院安静下来。`;
    if (!save.logs.includes(encodedClear) && !save.logs.includes(legacyClear)) {
      save.logs.push(encodedClear);
    }
    save.checkpointAt = { x: profile.right + 80, y: profile.y };
    this.hp = this.maxHp;
    this.energy = 100;
    this.safe = { ...save.checkpointAt };
    this.effects.burst(b.x, b.y - 40, this.clock, "awaken", reduced);
    sfx.play("victory");
    if (!reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.7);
      this.skillArt.flash(this.clock, 1);
      this.punch(0.09);
      if (preferences.shake) this.cameras.main.shake(500, 0.012);
    }
    toast(t("toast.bossCleared", { name: tBossName(b.bossId) }));
    if (b.bossId === "final") {
      this.endingAt = performance.now();
      mode = "end";
    }
    const pendingSeed =
      b.bossId === "final" ? null : computeBoonSeed(b.bossId.length * 13);
    if (pendingSeed !== null) {
      gradeBanner = null;
      save.pendingBoonSeeds = [...(save.pendingBoonSeeds ?? []), pendingSeed];
    }
    persist();
    syncBgm(0);
    if (pendingSeed === null) render();
    else offerBoon(0, { exactSeed: pendingSeed });
  }
  private applyEliteAuras(now: number) {
    const wardens = this.enemies.filter((e) => {
      if (e.hp <= 0 || e.dormant || e.bound > now) return false;
      if (e.elite === "warden") return true;
      if (e.elite === "abyss-forgemaster") {
        return this.abyssPrisms.some(
          (p) =>
            p.hp > 0 &&
            p.source === "forgemaster" &&
            (!p.ownerId || p.ownerId === e.id),
        );
      }
      return false;
    });
    const radius = ELITES.warden.auraRadius ?? 420;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.elite === "warden" || e.elite === "abyss-forgemaster")
        continue;
      const warden = wardens.find(
        (w) =>
          w.id !== e.id &&
          Math.abs(w.x - e.x) <= radius &&
          Math.abs(w.floor - e.floor) < 170,
      );
      if (!warden) {
        e.wardedBy = undefined;
        if (now >= (e.elfBuffUntil ?? -999)) e.wardShield = undefined;
        continue;
      }
      if ((e.wardShield ?? 0) <= 0 && now >= (e.wardAt ?? -999) + 4) {
        e.wardShield = 1;
        e.wardedBy = warden.id;
        e.wardAt = now;
      }
    }
  }

  private stepMorga(now: number, dt: number) {
    const m = this.morga;
    if (!m || m.hp <= 0 || m.phase === "defeated") return;
    if (!isInOutland(this.x) || this.y < 1400) return;
    const prevPhase = m.phase;
    const mEvents = stepMorgaBoss(
      m,
      { x: this.x, y: this.y },
      dt,
      now,
      (dmg, dir, stagger) => {
        const hitCtx: HitContext = {
          kind: stagger ? "charge" : "ground",
          sourceX: m.x,
          sourceY: m.y,
          direction: dir,
          instance: `morga:${m.phase}:${Math.floor(now * 20)}`,
        };
        const parried = this.damage(false, dir, hitCtx, true, dmg);
        if (parried && parryMorgaBoss(m, now)) {
          this.energy = Math.min(100, this.energy + 18);
          sfx.play("shieldBreak");
          this.effects.burst(m.x, m.y - 72, now, "awaken", reduced);
          this.spawnFloatText(t("float.chainBreak"), m.x, m.y - 165, "#ffe494");
          toast(t("toast.morgaParry"));
        }
      },
    );
    if (prevPhase !== m.phase) {
      if (m.phase === "intro") {
        sfx.play("bossRoar");
        this.safe = { x: OUTLAND_BOSS_ARENA.right - 90, y: OUTLAND_B2_Y };
        this.hp = this.maxHp;
        this.energy = 100;
        syncBgm(0);
        toast(t("toast.morgaAwake"));
      } else if (m.phase.endsWith("-warn")) {
        sfx.play("bossWarn", 240);
      } else if (m.phase === "hammer-slam") {
        sfx.play("bossSlam");
        if (!reduced && preferences.shake) this.cameras.main.shake(220, 0.011);
      } else if (m.phase === "chain-sweep") {
        sfx.play("heavySlash");
      }
    }
    for (const ev of mEvents) {
      if (ev.kind === "hammer-wave") {
        this.groundWaves.push({
          id: `mwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 390,
          radius: 34,
          height: 48,
          born: now,
          life: 1.45,
          color: 0xff6b54,
        });
      } else if (ev.kind === "furnace-pillars") {
        for (const tx of ev.targets) {
          this.witchHazards.push({
            id: `mpillar-${++this.projSerial}`,
            kind: "witch-explosion",
            sourceId: m.id,
            x: tx,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.16,
            end: now + 0.56,
            hit: false,
          });
        }
        sfx.play("explode");
      } else if (ev.kind === "spawn-crystal") {
        spawnAbyssPrism(this.abyssPrisms, {
          x: ev.x,
          y: ev.y,
          clock: now,
          source: "morga",
          ownerId: m.id,
        });
        this.effects.burst(ev.x, ev.y - 54, now, "collect", reduced);
      } else if (ev.kind === "meteor-impact") {
        sfx.play("bossSlam");
        this.effects.burst(ev.x, ev.y - 24, now, "defeat", reduced);
        this.skillArt.wave(ev.x, ev.y, now, 1.15, true);
        if (!reduced && preferences.shake) this.cameras.main.shake(280, 0.014);
      } else if (ev.kind === "phase2") {
        sfx.play("bossRoar");
        this.effects.burst(ev.x, ev.y - 72, now, "awaken", reduced);
        syncBgm(0);
        toast(t("toast.morgaMeltdown"));
        if (!reduced && preferences.shake) this.cameras.main.shake(420, 0.013);
      }
    }
  }

  private stepBosses(now: number, dt: number) {
    if (this.freezePreviewAi) return;
    this.stepMorga(now, dt);
    const twinSync = coordinateTwins(this.bosses, now, this);
    if (twinSync.survivorEnraged) {
      const s = twinSync.survivorEnraged;
      this.effects.burst(s.x, s.y - 60, now, "awaken", reduced);
      this.skillArt.wave(s.x, s.y, now, 1, true);
      sfx.play("bossRoar");
      toast(t("toast.bossTwinEnrage", { name: tBossName(s.bossId) }));
      if (!reduced && preferences.shake) this.cameras.main.shake(300, 0.009);
    }
    for (const b of this.bosses) {
      if (b.hp <= 0 || b.phase === "defeated") continue;
      if (b.phase === "sleep" && Math.abs(this.x - b.arena.x) > 1500) continue;
      const prior = b.phase;
      const result = stepGuardian(b, now, dt, this);
      if (prior !== b.phase) {
        if (b.phase === "warn") sfx.play("bossWarn", 240);
        if (b.phase === "slam-warn") sfx.play("bossWarn", 380);
        if (b.phase === "leap-warn") sfx.play("bossWarn", 200);
        if (b.phase === "sweep-warn") sfx.play("bossWarn", 290);
        if (b.phase === "leap") sfx.play("jump", 520);
        if (b.phase === "intro") {
          sfx.play("bossRoar");
          if (!reduced) {
            this.punch(0.07);
            if (preferences.shake) this.cameras.main.shake(500, 0.008);
          }
        }
        if (b.phase === "sweep") {
          sfx.play("heavySlash");
          this.skillArt.wave(b.x, b.y, now, 0.9, true);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(120, 0.007);
        }
        if (b.phase === "charge" && !reduced && preferences.shake)
          this.cameras.main.shake(140, 0.004);
        if (b.phase === "slam") {
          const heavy = prior === "leap";
          this.effects.burst(b.x, b.y, now, "land", reduced);
          this.skillArt.wave(b.x, b.y, now, heavy ? 1 : 0.7, true);
          sfx.play("bossSlam");
          if (!reduced && heavy) this.hitPause = Math.max(this.hitPause, 0.05);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(heavy ? 260 : 160, heavy ? 0.013 : 0.007);
        }
        if (b.phase === "recover")
          this.effects.burst(b.x, b.y - 55, now, "collect", reduced);
      }
      if (result.started) {
        this.safe = { x: b.arena.left + 30, y: b.arena.y };
        this.hp = this.maxHp;
        this.energy = 100;
        const legacyAwake = `${b.name}：守关者从沉睡中醒来。读懂冠冕的预警，在破绽时反击。招架能打断冲锋，藤蔓能撕开防御。`;
        const encodedAwake = encodeLog("log.guardianAwake", { bossId: b.bossId });
        if (!save.logs.includes(legacyAwake) && !save.logs.includes(encodedAwake)) {
          save.logs.push(encodedAwake);
        }
        persist();
        toast(t("toast.bossAwake", { name: tBossName(b.bossId) }));
      }
      if (result.damage && this.damage(false, this.x - b.x, result.impact)) {
        const before = b.phase;
        parryGuardian(b, now, result.impact);
        if (before !== b.phase) {
          this.effects.burst(b.x, b.y - 55, now, "collect", reduced);
          toast(t("toast.parryGuardian"));
        }
      }
      if (result.returned) {
        this.effects.burst(b.x, b.y - 55, now, "hit", reduced, b.flinchDir);
        this.skillArt.impact(b.x, b.y - 55, now, b.flinchDir, 1);
        sfx.play("shieldBreak");
        if (
          this.stats.reflectBonusDamage > 0 &&
          b.hp > 0
        ) {
          b.hp = Math.max(0, b.hp - this.stats.reflectBonusDamage);
          b.lastDamage += this.stats.reflectBonusDamage;
          this.spawnFloatText(
            t("float.reflectBonus", { bonus: this.stats.reflectBonusDamage }),
            b.x,
            b.y - 108,
            "#a6f4e4",
          );
        }
        if (!reduced) this.hitPause = Math.max(this.hitPause, 0.07);
        if (!b.hp) {
          b.lift = 0;
          b.phase = "defeated";
          b.until = now;
          b.phaseAt = now;
          b.wave = [];
          b.hazards.length = 0;
          b.nextCombo = undefined;
          this.finishBoss(b, true);
        }
      }
      if (result.enraged) {
        const away = this.x < b.x ? -1 : 1;
        if (Math.abs(this.x - b.x) < 260 && !this.doll.state.active) {
          this.skills.cancel();
          this.shoveVx = away * 560;
          this.shoveUntil = now + 0.32;
          this.vy = Math.min(this.vy, -260);
          this.onGround = false;
        }
        this.effects.burst(b.x, b.y - 60, now, "awaken", reduced);
        this.skillArt.wave(b.x, b.y, now, 1, true);
        this.skillArt.wave(b.x, b.y - 60, now, 1, false);
        sfx.play("bossRoar");
        toast(t("toast.bossEnrage", { name: tBossName(b.bossId) }));
        if (!reduced) {
          this.hitPause = Math.max(this.hitPause, 0.2);
          this.slowLeft = Math.max(this.slowLeft, 0.35);
          this.skillArt.flash(now, 1);
          this.punch(0.09);
          if (preferences.shake) this.cameras.main.shake(420, 0.012);
        }
      }
    }
  }

  private applyHeroFrost(now: number) {
    if (this.frozen) return;
    if (this.chilled && now >= this.freezeImmuneUntil) {
      this.frozenUntil = now + FROST_FREEZE_DURATION;
      this.freezeStruggleCount = 0;
      this.chilledUntil = -999;
      this.skills.cancel();
      this.skills.clearBuffer();
      this.dashAt = -999;
      this.vx = 0;
      this.effects.burst(this.x, this.y - 28, now, "hit", reduced);
      sfx.play("shieldBreak");
      this.spawnFloatText(t("float.frozen"), this.x, this.y - 84, "#9ef6ff");
      toast(t("toast.frozenBreak"));
      render();
    } else {
      this.chilledUntil = Math.max(
        this.chilledUntil,
        now + FROST_CHILL_DURATION,
      );
      this.spawnFloatText(t("float.chillStack"), this.x, this.y - 76, "#7ee8ff");
    }
  }

  private triggerHeroDeflect(enemy: Enemy, now: number) {
    const away = Math.sign(this.x - enemy.x) || -this.facing;
    this.deflectedAt = now;
    this.deflectedUntil = now + 0.34;
    this.skills.cancel();
    this.dashAt = -999;
    this.shoveVx = away * 380;
    this.shoveUntil = now + 0.14;
    this.vx = away * 380;
    this.vy = Math.min(this.vy, -145);
    this.onGround = false;
    this.groundIndex = -1;
    const gx = (this.x + enemy.x) * 0.5;
    const gy = Math.min(this.y, enemy.y) - 34;
    this.effects.burst(gx, gy, now, "hit", reduced, away);
    this.skillArt.impact(gx, gy, now, away, 0.9);
    this.skillArt.parryBurst(gx, gy, now, -away);
    this.spawnFloatText(
      (enemy.witchAegisCharges ?? 0) === 1
        ? t("float.hexCrack")
        : t("float.hexDeflect"),
      enemy.x,
      enemy.y - 84,
      "#e8bdff",
    );
    sfx.play("elfShieldClang");
    sfx.play("parry");
    if (!reduced) {
      this.hitPause = Math.max(this.hitPause, 0.095);
      this.punch(0.06);
      if (preferences.shake) this.cameras.main.shake(95, 0.0055);
    }
  }

  private damageEnemiesInRadius(
    x: number,
    y: number,
    radius: number,
    hits: number,
    push: number,
    now: number,
    excludeId?: string,
  ) {
    for (const e of this.enemies) {
      if (
        e.id === excludeId ||
        e.dormant ||
        e.hp <= 0 ||
        Math.hypot(e.x - x, e.y - 24 - y) > radius
      )
        continue;
      const dir = Math.sign(e.x - x) || this.facing;
      for (let h = 0; h < hits && e.hp > 0; h++) {
        const res = hurtCreature(e, now, dir, h === 0 ? push : 12, true);
        if (res === "blocked" || res === "deflected") break;
      }
      if (
        isRiftWitch(e) &&
        e.witchAegisShatterAt !== undefined &&
        Math.abs(e.witchAegisShatterAt - now) < 0.01
      ) {
        sfx.play("shieldBreak");
        this.effects.burst(e.x, e.y - 36, now, "defeat", reduced);
        this.spawnFloatText(t("float.shieldStagger"), e.x, e.y - 84, "#ffd280");
        if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.008);
      }
      this.effects.burst(e.x, e.y - 20, now, "hit", reduced, dir);
      if (e.hp <= 0) this.onEnemyDefeated(e, now);
    }
  }

  private explodeAt(
    x: number,
    y: number,
    radius: number,
    now: number,
    sourceId?: string,
    hurtHero = true,
  ) {
    this.effects.burst(x, y, now, "defeat", reduced);
    this.skillArt.wave(x, y, now, 1.05, false);
    sfx.play("explode");
    if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
    this.damageEnemiesInRadius(x, y, radius, 2, 75, now, sourceId);
    if (hurtHero && Math.hypot(this.x - x, this.y - 28 - y) <= radius * 0.85) {
      this.damage(
        false,
        this.x - x,
        {
          kind: "ground",
          sourceX: x,
          sourceY: y,
          direction: this.x < x ? -1 : 1,
          instance: `explode:${sourceId ?? Math.round(x)}:${Math.round(now * 10)}`,
        },
        false,
      );
    }
  }

  private triggerProp(propId: string, now: number) {
    const p = combatProps.find((item) => item.id === propId);
    if (!p || this.brokenProps.has(propId)) return;
    this.brokenProps.add(propId);
    this.energy = Math.min(100, this.energy + 12);
    this.spawnFloatText(t("float.dewCrystal"), p.x, p.y - 72, "#a8f7dc");
    this.explodeAt(p.x, p.y - 24, p.radius, now, `prop:${propId}`, false);
    for (const b of this.bosses) {
      if (
        b.hp > 0 &&
        !["sleep", "intro", "defeated"].includes(b.phase) &&
        Math.abs(b.x - p.x) <= p.radius + 30
      ) {
        if (hitGuardian(b, now, true)) this.finishBoss(b, false);
      }
    }
    this.drops.push(
      createDrop("sun-orb", p.x, p.y - 20, p.y, now, this.facing),
    );
  }

  private spawnMirageClone(parent: Enemy, now: number) {
    const lo = parent.edgeMin ?? parent.home - 240;
    const hi = parent.edgeMax ?? parent.home + 240;
    const oppSide = parent.x >= this.x ? -1 : 1;
    let cloneX = Phaser.Math.Clamp(this.x + oppSide * 135, lo + 20, hi - 20);
    if (Math.abs(cloneX - this.x) < 70) {
      cloneX = Phaser.Math.Clamp(this.x - oppSide * 145, lo + 20, hi - 20);
    }
    const clone: Enemy = {
      ...parent,
      id: `mirage-${parent.id}-${++this.projSerial}`,
      x: cloneX,
      y: parent.floor,
      home: cloneX,
      hp: 1,
      maxHp: 1,
      elite: "mirage",
      eliteName: "幻影分身",
      mirageOf: parent.id,
      splitDone: true,
      miragePending: false,
      wild: true,
      ambient: false,
      dormant: false,
      phase: "alert",
      phaseAt: now,
      seenAt: now,
      cool: now + 0.35,
      hurtAt: -999,
      diedAt: -999,
      corpse: undefined,
      token: undefined,
      go: undefined,
      wardShield: 0,
      wardedBy: undefined,
    };
    this.enemies.push(clone);
    this.effects.burst(cloneX, parent.y - 24, now, "collect", reduced);
    sfx.play("blink");
    this.spawnFloatText(t("float.mirageSplit"), parent.x, parent.y - 68, "#8ae8ff");
  }

  private onEnemyDefeated(e: Enemy, now: number) {
    const stats = this.stats;
    if (!e.mirageOf) {
      recordBestiary(save, creatureKind(e.type));
      if (e.elite) recordBestiary(save, `elite:${e.elite}`);
    }
    this.effects.burst(e.x, e.y - 20, now, "defeat", reduced);
    sfx.play("heavyHit");
    if (creatureKind(e.type) === "spore" && !e.exploded) {
      e.exploded = true;
      this.explodeAt(
        e.x,
        e.y - 24,
        creatureTuning(e).explosionRadius ?? 138,
        now,
        e.id,
        true,
      );
    }
    // A kill lands with its own beat.
    if (!reduced) {
      this.hitPause = Math.max(this.hitPause, 0.09);
      this.slowLeft = 0.25;
      this.skillArt.wave(e.x, e.y - 20, now, 0.9, false);
    }
    const freshKill = now - this.lastKillAt >= stats.streakDuration;
    this.killStreak = freshKill ? 1 : this.killStreak + 1;
    const myStreak = this.killStreak;
    this.lastKillAt = now;
    if (this.encounterMetrics) {
      this.encounterMetrics.maxStreak = Math.max(
        this.encounterMetrics.maxStreak,
        myStreak,
      );
    }
    if (freshKill) this.streakToasted = 0;
    if (stats.dashResetOnKillOrParry) {
      this.dashAt = -999;
      this.speedBoostUntil = now + 0.4;
    }
    const elite = !e.mirageOf && e.elite ? ELITES[e.elite] : undefined;
    if (elite) {
      this.energy = Math.min(100, this.energy + elite.dropEnergy);
      if (elite.dropBead && this.collectBead(`elite-${e.id}`)) persist();
      if (e.elite === "warden")
        for (const other of this.enemies)
          if (other.wardedBy === e.id) {
            other.wardShield = 0;
            other.wardedBy = undefined;
            other.cool = Math.max(other.cool, now + 0.9);
          }
      if (e.elite === "venom") {
        this.venomPools.push({
          id: `venom-${++this.projSerial}`,
          x: e.x,
          y: e.floor,
          radius: 72,
          born: now,
          until: now + 4,
          lastTick: -999,
        });
      }
      if (e.elite === "mirage") {
        for (const other of this.enemies) {
          if (other.mirageOf === e.id && other.hp > 0) {
            other.hp = 0;
            other.diedAt = now;
          }
        }
      }
      if (
        e.elite === "venom" ||
        e.elite === "mirage" ||
        e.elite === "warden" ||
        e.elite === "thunder"
      ) {
        this.drops.push(
          createDrop(
            e.elite === "venom" || this.hp < this.maxHp
              ? "dew-heart"
              : "sun-orb",
            e.x,
            e.y - 20,
            e.floor,
            now,
            e.hitDirection ?? 1,
          ),
        );
      } else if (e.elite === "gale") {
        this.drops.push(
          createDrop(
            "sun-orb",
            e.x,
            e.y - 20,
            e.floor,
            now,
            e.hitDirection ?? 1,
          ),
        );
      }
      toast(t("toast.eliteDown", { name: e.elite ? tEliteName(e.elite) : (e.eliteName ?? "Elite"), energy: elite.dropEnergy }));
    } else if (creatureKind(e.type) === "crusher") {
      this.drops.push(
        createDrop(
          this.hp < this.maxHp ? "dew-heart" : "sun-orb",
          e.x,
          e.y - 20,
          e.floor,
          now,
          e.hitDirection ?? 1,
        ),
      );
    } else if (myStreak % 4 === 0) {
      this.drops.push(
        createDrop("sun-orb", e.x, e.y - 20, e.floor, now, e.hitDirection ?? 1),
      );
    }
    if (
      stats.sporeExplosionRadius > 0 &&
      !e.mirageOf &&
      (!stats.synergyPetalStorm || myStreak >= 4 || e.hp <= 0)
    ) {
      this.skillArt.wave(e.x, e.y - 24, now, 0.85, false);
      this.damageEnemiesInRadius(
        e.x,
        e.y - 24,
        stats.sporeExplosionRadius,
        1,
        35,
        now,
        e.id,
      );
    }
    if (
      stats.healOnEliteOrStreak &&
      (elite || myStreak % 5 === 0) &&
      this.hp < this.maxHp
    ) {
      this.hp = Math.min(this.maxHp, this.hp + 1);
      this.spawnFloatText("+1 ♥", this.x, this.y - 72, "#9ef5c8");
      sfx.play("heal");
    }
    if (e.wild) {
      // Ambient foes feed the fight, never the collection list.
      this.energy = Math.min(100, this.energy + 6);
      if (e.ambient) e.respawnAt = now + 40;
    } else if (this.collectBead(e.id)) persist();
    if (myStreak >= 3 && myStreak > this.streakToasted) {
      this.streakToasted = myStreak;
      toast(t("toast.killStreak", { count: myStreak }));
    }
  }

  private pulseWaveDamage(x: number, y: number, radius: number, now: number) {
    this.skillArt.wave(x, y - 20, now, 1, false);
    if (
      isInTown(this.x) &&
      this.town?.plane === "exterior" &&
      Math.hypot(x - -4230, y - TOWN_CLOCK_BELFRY_Y) <= Math.max(135, radius + 45)
    ) {
      const dist = Math.hypot(x - -4230, y - TOWN_CLOCK_BELFRY_Y);
      if (
        this.town.tryStrikeBell(
          dist <= 135 ? x : -4230,
          dist <= 135 ? y : TOWN_CLOCK_BELFRY_Y,
          save,
        )
      ) {
        sfx.play("bellToll");
        this.effects.burst(-4230, 505, now, "awaken", reduced);
        toast(t("town.toast.bellSwing"));
        persist();
      }
    }
    for (const e of this.enemies) {
      if (
        e.dormant ||
        e.hp <= 0 ||
        Math.abs(e.x - x) > radius ||
        Math.abs(e.y - y) > 130
      )
        continue;
      const dir = Math.sign(e.x - x) || this.facing;
      const res = hurtCreature(e, now, dir, 55, true);
      if (res !== "blocked") {
        this.effects.burst(e.x, e.y - 20, now, "hit", reduced, dir);
        if (e.hp <= 0) this.onEnemyDefeated(e, now);
      }
    }
    for (const b of this.bosses) {
      if (
        b.hp <= 0 ||
        ["sleep", "intro", "defeated"].includes(b.phase) ||
        Math.abs(b.x - x) > radius + 30 ||
        Math.abs(b.y - y) > 130
      )
        continue;
      if (hitGuardian(b, now, true)) {
        this.effects.burst(b.x, b.y - 45, now, "hit", reduced, this.facing);
        this.finishBoss(b, false);
      }
    }
    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(
        this.princess.phase,
      ) &&
      Math.abs(this.princess.x - x) <= radius + 34 &&
      Math.abs(this.princess.y - this.princess.lift - y) <= 135
    ) {
      const p = this.princess;
      const dir = Math.sign(p.x - x) || this.facing;
      const res = hitElvenPrincess(p, 2, dir, now, { heavy: true });
      this.handlePrincessEvents(p, res.events, now);
      if (res.dealt > 0 || res.shieldBroken || res.chantInterrupted) {
        this.effects.burst(p.x, p.y - p.lift - 45, now, "hit", reduced, dir);
      }
      if (res.defeated) this.onPrincessDefeated(p, now);
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase) &&
      Math.abs(this.morga.x - x) <= radius + 36 &&
      Math.abs(this.morga.y - y) <= 135 &&
      hitMorgaBoss(this.morga, 2, now)
    ) {
      if (hitMorgaBoss(this.morga, 2, now)) {
        this.effects.burst(
          this.morga.x,
          this.morga.y - 72,
          now,
          "hit",
          reduced,
          Math.sign(this.morga.x - x) || this.facing,
        );
        if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
      }
    }
    if (
      isInTown(this.x) &&
      this.town &&
      (this.town.hasActiveCombat() || this.town.plane === "sewer")
    ) {
      const townPulse = this.town.applyHeroAttackHit(
        {
          left: x - radius,
          right: x + radius,
          top: y - 130,
          bottom: y + 40,
        },
        2,
        this.facing >= 0 ? 1 : -1,
        save,
        true,
      );
      if (townPulse.hits > 0) {
        this.applyTownCombatEvents(townPulse.events);
        if (townPulse.cellarEvents.length > 0) {
          this.applyTownCellarEvents(townPulse.cellarEvents);
        }
        if (townPulse.assistEvents.length > 0) {
          this.applyTownAssistEvents(townPulse.assistEvents);
        }
      }
    }
  }

  resolveSkillHit(hit: SkillHit<MoveId>) {
    const now = this.clock,
      stats = this.stats,
      move = MOVES[hit.skill],
      feel = move.feel,
      attack = move.kind === "attack";
    let landed = 0,
      dummyHit = false,
      heavy = false,
      riposteUsed = false,
      shardApplied = false,
      hitCombatTarget = false;
    const riposteWave =
      now - this.riposteSwingAt < 0.25 && this.riposteSwingId
        ? this.projectiles.find((p) => p.id === this.riposteSwingId)
        : undefined;
    const riposteReady =
      now < this.riposteUntil || now - this.riposteSwingAt < 0.25;
    const temperBonus = !isInTown(this.x) && save.town?.pendingTemper ? 1 : 0;
    const shardBonus = now < this.assassinShadowStrikeUntil ? 1 : 0;
    const heavyBonus =
      hit.skill === "slash3" || hit.skill === "rise2"
        ? stats.heavyBonusDamage
        : 0;
    const streakBreak =
      stats.streakArmorBreak &&
      this.killStreak >= 6 &&
      now - this.lastKillAt < stats.streakDuration;
    const aerialBonus = !this.onGround ? stats.aerialBonusDamage : 0;
    // The through-cut hits everything between where the hero vanished and
    // where they stand now.
    const path = hit.skill === "branch2";
    const pogo = hit.skill === "pogo";
    const from = Math.min(this.blinkFrom.x, this.x) - 45,
      to = Math.max(this.blinkFrom.x, this.x) + 45;
    let bodies = 0;
    const inRange = (x: number, y: number, boss = false) =>
      path
        ? x > from - (boss ? 30 : 0) &&
          x < to + (boss ? 30 : 0) &&
          Math.abs(y - this.y) < hit.height
        : pogo
          ? Math.abs(x - this.x) < hit.reach + (boss ? 36 : 12) &&
            y >= this.y - 36 &&
            y <= this.y + hit.height + (boss ? 30 : 12)
          : skillContains(hit, this, {
              id: "query",
              x,
              y,
              padding: boss ? (attack ? 30 : 25) : 0,
            });
    const spark = (x: number, y: number) => {
      this.effects.burst(x, y, now, "hit", reduced, hit.facing);
      this.skillArt.impact(x, y, now, hit.facing, feel.spark);
    };
    for (const b of this.bosses) {
      if (b.hp <= 0) continue;
      const wasBossBound = b.phase === "bound";
      if (
        inRange(b.x, b.y, true) &&
        (attack || !["sleep", "intro", "defeated"].includes(b.phase)) &&
        this.skills.claim(hit, `boss:${b.id}`) &&
        hitGuardian(b, now, !attack)
      ) {
        spark(b.x, b.y - 45);
        if (b.lastDamage > 0) {
          let extra = 0;
          const bossWaveId = `boss:${b.id}`;
          if (
            riposteReady &&
            !riposteUsed &&
            !riposteWave?.hitIds?.includes(bossWaveId)
          ) {
            extra += stats.riposteBonus;
            riposteUsed = true;
            riposteWave?.hitIds?.push(bossWaveId);
            this.spawnFloatText(
              t("float.riposteBonus", { bonus: stats.riposteBonus }),
              b.x,
              b.y - 105,
              "#fff0b5",
            );
          }
          if (heavyBonus > 0) extra += heavyBonus;
          if (aerialBonus > 0) extra += aerialBonus;
          if (temperBonus > 0) extra += temperBonus;
          if (save.outlandSeal && !attack) extra += 1;
          if (shardBonus > 0) {
            extra += shardBonus;
            shardApplied = true;
          }
          if (extra > 0 && b.hp > 0) {
            b.hp = Math.max(0, b.hp - extra);
            b.lastDamage += extra;
            if (!b.hp) {
              b.lift = 0;
              b.phase = "defeated";
              b.until = now;
              b.phaseAt = now;
              b.wave = [];
              b.hazards.length = 0;
              b.nextCombo = undefined;
            }
          }
          if (wasBossBound && stats.bindHitEnergy > 0) {
            this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
          }
        }
        b.flinchAt = now;
        b.flinchDir = hit.facing;
        b.flinchPower =
          move.kind === "blink" || hit.skill === "slash3" ? 2.4 : 1;
        landed++;
        if (b.lastDamage > 0) hitCombatTarget = true;
        heavy = b.lastDamage >= 2;
        if (b.lastDamage === 0 && now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          sfx.play("shieldBreak");
          toast(t("toast.mirrorBlocked"));
        }
        // Sword hits on a guardian have always returned a little light.
        if (attack) this.energy = Math.min(100, this.energy + 5);
        this.finishBoss(b, attack);
      }
    }
    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(
        this.princess.phase,
      ) &&
      inRange(this.princess.x, this.princess.y - this.princess.lift, true) &&
      this.skills.claim(hit, `princess:${this.princess.id}`)
    ) {
      const pr = this.princess;
      const wasPrincessBound = pr.phase === "bound";
      const dir = hit.facing || (pr.x >= this.x ? 1 : -1);
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      let rawDmg =
        (isHeavyMove ? 2 : 1) +
        (pr.phase === "bound" || pr.phase === "recover" ? 1 : 0) +
        heavyBonus +
        temperBonus +
        shardBonus +
        aerialBonus +
        (save.outlandSeal && !attack ? 1 : 0);
      if (
        riposteReady &&
        !riposteUsed &&
        !riposteWave?.hitIds?.includes(`princess:${pr.id}`)
      ) {
        rawDmg += stats.riposteBonus;
        riposteUsed = true;
        riposteWave?.hitIds?.push(`princess:${pr.id}`);
        this.spawnFloatText(
          t("float.riposteBonus", { bonus: stats.riposteBonus }),
          pr.x,
          pr.y - pr.lift - 108,
          "#fff0b5",
        );
      }
      const res = hitElvenPrincess(pr, rawDmg, dir, now, {
        heavy: isHeavyMove || streakBreak,
        lightCombo: attack && hit.skill !== "slash3",
      });
      spark(pr.x, pr.y - pr.lift - 45);
      this.handlePrincessEvents(pr, res.events, now);
      if (res.dealt > 0 || res.shieldBroken || res.chantInterrupted) {
        if (shardBonus > 0) shardApplied = true;
        if (wasPrincessBound && stats.bindHitEnergy > 0) {
          this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
        }
        landed++;
        hitCombatTarget = true;
        heavy =
          heavy || isHeavyMove || res.shieldBroken || res.chantInterrupted;
        if (attack) this.energy = Math.min(100, this.energy + 5);
      }
      if (res.defeated) this.onPrincessDefeated(pr, now);
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase) &&
      inRange(this.morga.x, this.morga.y, true) &&
      this.skills.claim(hit, `morga:${this.morga.id}`)
    ) {
      const m = this.morga;
      const wasMorgaBound = m.phase === "bound";
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      let dmg =
        (isHeavyMove ? 2 : 1) +
        heavyBonus +
        temperBonus +
        shardBonus +
        aerialBonus +
        (save.outlandSeal && !attack ? 1 : 0);
      if (
        riposteReady &&
        !riposteUsed &&
        !riposteWave?.hitIds?.includes(`morga:${m.id}`)
      ) {
        dmg += stats.riposteBonus;
        riposteUsed = true;
        riposteWave?.hitIds?.push(`morga:${m.id}`);
        this.spawnFloatText(
          t("float.riposteBonus", { bonus: stats.riposteBonus }),
          m.x,
          m.y - 148,
          "#fff0b5",
        );
      }
      if (hitMorgaBoss(m, dmg, now)) {
        if (shardBonus > 0) shardApplied = true;
        if (wasMorgaBound && stats.bindHitEnergy > 0) {
          this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
        }
        spark(m.x, m.y - 72);
        landed++;
        hitCombatTarget = true;
        heavy = heavy || isHeavyMove;
        if (attack) this.energy = Math.min(100, this.energy + 6);
        if (m.hp <= 0) this.onMorgaDefeated(m, now);
      }
    }
    for (const e of this.enemies) {
      if (e.dormant || !inRange(e.x, e.y)) continue;
      if (e.hp <= 0) {
        // A body still tumbling can be hit again, and again (keep pogo bounce even with Reduced Motion).
        if (
          (!reduced || pogo) &&
          e.corpse &&
          e.corpse.restAt === undefined &&
          this.skills.claim(hit, e.id) &&
          juggleCorpse(
            e,
            hit.bothSides ? Math.sign(e.x - this.x) || hit.facing : hit.facing,
            feel.push,
            !!feel.slam,
          )
        ) {
          if (!reduced) spark(e.x, e.y - 20);
          bodies++;
        }
        continue;
      }
      if (!this.skills.claim(hit, e.id)) continue;
      const fling =
        !feel.pull || e.hp <= 1 || hit.section === move.hits.length - 1;
      const away = Math.sign(e.x - this.x) || hit.facing;
      const wasBound = e.bound > now;
      const wasChimeDive = isChimeSylph(e) && e.chimeSkill === "dive";
      const wasChanting =
        e.elite === "elf-chanter" &&
        e.phase === "windup" &&
        e.elfChantMode === "buff";
      const armorBreak = isArmorBreakingMove(
        move.kind,
        hit.skill,
        streakBreak,
        riposteReady,
      );
      const result = hurtCreature(
        e,
        now,
        feel.pull ? (fling ? away : -away) : hit.facing,
        feel.pull && fling ? feel.push * 2.5 : feel.push,
        armorBreak,
      );
      if (result === "deflected") {
        this.triggerHeroDeflect(e, now);
        if (now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          toast(t("toast.witchShield"));
        }
        continue;
      }
      spark(e.x, e.y - 20);
      if (
        isRiftWitch(e) &&
        e.witchAegisShatterAt !== undefined &&
        Math.abs(e.witchAegisShatterAt - now) < 0.01
      ) {
        sfx.play("shieldBreak");
        this.effects.burst(e.x, e.y - 36, now, "defeat", reduced);
        this.spawnFloatText(t("float.shieldStagger"), e.x, e.y - 84, "#ffd280");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.0085);
      }
      if (result === "blocked") {
        if (now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          sfx.play(
            e.elite === "elf-shield" || e.elite === "rift-sword"
              ? "elfShieldClang"
              : "shieldBreak",
          );
          toast(
            e.elite === "elf-shield"
              ? t("toast.blockElfShield")
              : e.elite === "rift-sword"
                ? t("toast.blockRiftSword")
                : e.elite === "thorn"
                  ? t("toast.blockThorn")
                  : t("toast.blockWarden"),
          );
        } else if (e.elite === "elf-shield" || e.elite === "rift-sword") {
          sfx.play("elfShieldClang");
        }
        continue;
      }
      if (wasChanting) {
        this.onChantInterrupted(e, now, hit.facing);
      }
      if (wasBound && stats.bindHitEnergy > 0) {
        this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
      }
      if (
        riposteReady &&
        !riposteUsed &&
        e.hp > 0 &&
        !riposteWave?.hitIds?.includes(e.id)
      ) {
        riposteUsed = true;
        riposteWave?.hitIds?.push(e.id);
        for (let k = 0; k < stats.riposteBonus && e.hp > 0; k++) {
          hurtCreature(e, now, hit.facing, 12, true);
        }
        this.spawnFloatText(
          t("float.riposteBonus", { bonus: stats.riposteBonus }),
          e.x,
          e.y - 68,
          "#fff0b5",
        );
      }
      if (heavyBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (temperBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      if (shardBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (shardBonus > 0) {
        shardApplied = true;
      }
      if (save.outlandSeal && !attack && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      if (stats.aerialBonusDamage > 0 && aerialBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (feel.lift) liftCreature(e);
      if (feel.slam) slamCreature(e);
      if (pogo && wasChimeDive && e.hp > 0) {
        crashChimeSylph(e, now, CHIME_CRASH_PARRY_STAGGER, hit.facing);
        sfx.play("shieldBreak");
        this.spawnFloatText(t("float.pogoBreak"), e.x, e.y - 84, "#9efad4");
        if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.008);
      }
      hitCombatTarget = true;
      landed++;
      if (e.hp <= 0) {
        this.onEnemyDefeated(e, now);
      }
    }
    if (hitCombatTarget && stats.synergySkyDancer && !this.onGround) {
      this.dashAt = -999;
    }
    for (const p of combatProps) {
      if (this.brokenProps.has(p.id)) continue;
      if (this.lockedEncounter && p.arenaId !== this.lockedEncounter.id)
        continue;
      if (inRange(p.x, p.y - 22) && this.skills.claim(hit, `prop:${p.id}`)) {
        this.triggerProp(p.id, now);
        landed++;
      }
    }
    const pillarBreak = isArmorBreakingMove(
      move.kind,
      hit.skill,
      streakBreak,
      riposteReady,
    );
    for (const fp of this.frostPillars) {
      if (fp.state !== "standing") continue;
      if (inRange(fp.x, fp.y - 28) && this.skills.claim(hit, fp.id)) {
        const res = hitFrostPillar(fp, hit.facing, pillarBreak, now);
        spark(fp.x, fp.y - 28);
        landed++;
        if (res === "launched") {
          sfx.play("shieldBreak");
          this.hitPause = Math.max(this.hitPause, 0.06);
          this.spawnFloatText(t("float.iceShot"), fp.x, fp.y - 78, "#9ef6ff");
        } else {
          sfx.play("elfShieldClang");
          this.spawnFloatText(t("float.iceCrack"), fp.x, fp.y - 74, "#d8faff");
        }
      }
    }
    let chimeBellBounced = false;
    for (const bell of this.chimeBells) {
      if (bell.state !== "hostile") continue;
      const bellNear =
        inRange(bell.x, bell.y + 24) ||
        (pogo
          ? Math.abs(bell.x - this.x) < hit.reach + 38 &&
            bell.y >= this.y - 38 &&
            bell.y <= this.y + hit.height + 38
          : Math.hypot(bell.x - this.x, bell.y - (this.y - 26)) <=
              Math.max(66, hit.reach + 28) &&
            (hit.bothSides || (bell.x - this.x) * hit.facing >= -32));
      if (!bellNear || !this.skills.claim(hit, bell.id)) continue;
      const sylph = this.enemies.find(
        (cand) => cand.id === bell.sourceId && cand.hp > 0,
      );
      const res = ringChimeBell(bell, sylph, now);
      if (res.damage <= 0) continue;
      landed++;
      chimeBellBounced = true;
      spark(bell.x, bell.y);
      this.vy = -515;
      this.jumpCuttable = true;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
      this.airJumps = Math.max(this.airJumps, 1);
      this.skills.restoreAir("rise");
      this.skillArt.wave(bell.x, bell.y, now, 0.72, false);
      sfx.play("bead", 980);
      if (sylph) {
        const pulseDir = Math.sign(sylph.x - bell.x) || hit.facing;
        this.chimePulses.push({
          id: `cp-${++this.projSerial}`,
          fromX: bell.x,
          fromY: bell.y,
          toX: sylph.x,
          toY: sylph.y - 30,
          born: now,
          expiresAt: now + 0.35,
          wingBreak: res.wingBreak,
        });
        for (let k = 0; k < res.damage && sylph.hp > 0; k++) {
          hurtCreature(sylph, now, pulseDir, k === 0 ? 34 : 10, true);
        }
        if (sylph.hp > 0 && res.wingBreak) {
          crashChimeSylph(sylph, now, CHIME_CRASH_RESONANCE_STAGGER, pulseDir);
          sfx.play("shieldBreak");
          this.hitPause = Math.max(this.hitPause, 0.08);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(150, 0.0085);
          this.spawnFloatText(t("float.chimeBreak"), sylph.x, sylph.y - 88, "#ffe89c");
        } else if (sylph.hp > 0) {
          this.spawnFloatText(t("float.chimeCounter"), bell.x, bell.y - 44, "#9efad4");
        }
        if (sylph.hp <= 0) this.onEnemyDefeated(sylph, now);
      }
    }
    for (const pm of this.prismMirrors) {
      if (pm.state !== "hostile") continue;
      const nearMirror =
        inRange(pm.x, pm.y + 20) ||
        (Math.hypot(pm.x - this.x, pm.y - (this.y - 26)) <=
          Math.max(66, hit.reach + 26) &&
          (hit.bothSides || (pm.x - this.x) * hit.facing >= -30));
      if (!nearMirror || !this.skills.claim(hit, pm.id)) continue;
      if (flipPrismMirror(pm, now)) {
        landed++;
        spark(pm.x, pm.y);
        sfx.play("bead", 1060);
        this.skillArt.wave(pm.x, pm.y, now, 0.58, false);
        this.spawnFloatText(t("float.mirrorFlip"), pm.x, pm.y - 40, "#ffe48a");
      }
    }
    const prismHitBox = path
      ? {
          left: from,
          right: to,
          top: this.y - hit.height - 32,
          bottom: this.y + 32,
        }
      : pogo
        ? {
            left: this.x - hit.reach - 18,
            right: this.x + hit.reach + 18,
            top: this.y - 36,
            bottom: this.y + hit.height + 16,
          }
        : {
            left: hit.bothSides
              ? this.x - hit.reach - 28
              : this.x + (hit.facing > 0 ? -24 : -hit.reach - 28),
            right: hit.bothSides
              ? this.x + hit.reach + 28
              : this.x + (hit.facing > 0 ? hit.reach + 28 : 24),
            top: this.y - hit.height - 32,
            bottom: this.y + 32,
          };
    if (
      isInTown(this.x) &&
      this.town?.tryStrikeBell(
        this.x,
        this.y,
        save,
        hit.facing >= 0 ? 1 : -1,
        !!hit.bothSides,
      )
    ) {
      sfx.play("bellToll");
      this.effects.burst(-4230, 505, now, "awaken", reduced);
      if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.005);
      toast(t("town.toast.bellSwing"));
      persist();
    }
    const heavyForManhole =
      !attack ||
      hit.skill === "slash3" ||
      hit.skill === "pogo" ||
      hit.skill === "rise2";
    const nearManhole =
      isInTown(this.x) &&
      this.town?.plane === "exterior" &&
      !save.town?.manholeOpened &&
      Math.hypot(this.x - -3350, this.y - TOWN_STREET_Y) <= 105 &&
      (hit.bothSides || (-3350 - this.x) * hit.facing >= -28);
    if (
      nearManhole &&
      !heavyForManhole &&
      !hasTownItem(save, "manhole-crowbar")
    ) {
      if (this.skills.claim(hit, "manhole-need-heavy")) {
        sfx.play("shieldBreak");
        toast(t("town.toast.manholeNeedHeavy"));
      }
    } else if (
      isInTown(this.x) &&
      this.town?.trySmashManhole(
        this.x,
        this.y,
        save,
        hit.facing >= 0 ? 1 : -1,
        !!hit.bothSides,
      )
    ) {
      sfx.play("gateCreak");
      this.effects.burst(-3350, TOWN_STREET_Y - 12, now, "hit", reduced);
      if (!reduced && preferences.shake) this.cameras.main.shake(130, 0.006);
      toast(t("town.toast.manholeSmash"));
      persist();
    }
    const townArmorBreak = isArmorBreakingMove(
      move.kind,
      hit.skill,
      streakBreak,
      riposteReady,
    );
    const townBaseDmg =
      hit.skill.startsWith("branch") ||
      hit.skill === "rise" ||
      hit.skill === "bloom" ||
      hit.skill === "slash3"
        ? 2
        : 1;
    const townStrike = isInTown(this.x)
      ? this.town?.applyHeroAttackHit(
          prismHitBox,
          townBaseDmg + shardBonus + aerialBonus,
          hit.facing >= 0 ? 1 : -1,
          save,
          townArmorBreak,
          (id) => this.skills.claim(hit, id),
        )
      : null;
    if (townStrike && townStrike.hits > 0) {
      landed += townStrike.hits;
      if (shardBonus > 0 && townStrike.damageHits > 0) shardApplied = true;
      if (townStrike.boundHits > 0 && stats.bindHitEnergy > 0) {
        this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
      }
      if (townStrike.damageHits > 0 && stats.synergySkyDancer && !this.onGround) {
        this.dashAt = -999;
      }
      spark(this.x + hit.facing * 42, this.y - 30);
      this.applyTownCombatEvents(townStrike.events);
    }
    if (shardApplied && shardBonus > 0) {
      this.assassinShadowStrikeUntil = -999;
      this.spawnFloatText(
        t("float.pactMark"),
        this.x + hit.facing * 42,
        this.y - 76,
        "#ff7692",
      );
    }
    if (townStrike && townStrike.cellarEvents.length > 0) {
      this.applyTownCellarEvents(townStrike.cellarEvents);
    }
    if (townStrike && townStrike.assistEvents.length > 0) {
      this.applyTownAssistEvents(townStrike.assistEvents);
    }
    const abyssDetonations = slashAbyssPrisms(this.abyssPrisms, prismHitBox);
    for (const det of abyssDetonations) {
      landed++;
      heavy = true;
      sfx.play("explode");
      this.effects.burst(det.x, det.y, now, "awaken", reduced);
      this.skillArt.wave(det.x, det.y, now, 1.15, true);
      if (!reduced && preferences.shake) this.cameras.main.shake(175, 0.009);
      this.spawnFloatText(t("float.prismOverload"), det.x, det.y - 46, "#ffb3f6");
      for (const e of this.enemies) {
        if (e.dormant || e.hp <= 0) continue;
        if (Math.hypot(e.x - det.x, e.y - 28 - det.y) > det.radius) continue;
        e.wardShield = 0;
        e.wardedBy = undefined;
        const pdir = Math.sign(e.x - det.x) || hit.facing;
        for (let k = 0; k < det.damage && e.hp > 0; k++) {
          hurtCreature(e, now, pdir, k === 0 ? 48 : 10, true);
        }
        e.bound = Math.max(e.bound, now + 2.2);
        this.effects.burst(e.x, e.y - 24, now, "hit", reduced, pdir);
        if (e.hp <= 0) this.onEnemyDefeated(e, now);
      }
      if (
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase) &&
        Math.hypot(this.morga.x - det.x, this.morga.y - 48 - det.y) <=
          det.radius + 110
      ) {
        if (detonateMorgaCrystal(this.morga, now, det.bossDamage)) {
          this.morgaArt?.triggerBackfire(det.x, det.y, now + 0.55);
          this.spawnFloatText(
            t("morga.coreRecoil", { dmg: det.bossDamage }),
            this.morga.x,
            this.morga.y - 160,
            "#ffe494",
          );
          if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
        }
      }
    }
    if (riposteUsed) {
      this.riposteUntil = -999;
      this.skillArt.wave(
        this.x + this.facing * 45,
        this.y - 32,
        now,
        0.9,
        false,
      );
    }
    if (
      stats.sporeExplosionRadius > 0 &&
      hit.skill === "slash3" &&
      landed > 0
    ) {
      this.skillArt.wave(
        this.x + this.facing * 50,
        this.y - 24,
        now,
        0.8,
        false,
      );
      this.damageEnemiesInRadius(
        this.x + this.facing * 50,
        this.y - 24,
        stats.sporeExplosionRadius,
        1,
        35,
        now,
      );
    }
    if (
      stats.heavyWaveRadius > 0 &&
      (hit.skill === "slash3" || hit.skill === "rise2") &&
      landed > 0
    ) {
      this.pulseWaveDamage(
        this.x + this.facing * 40,
        this.y,
        stats.heavyWaveRadius,
        now,
      );
    }
    if (
      isSkill(hit.skill) &&
      this.training &&
      this.x < 1100 &&
      inRange(650, GROUND_Y) &&
      this.skills.claim(hit, "dummy")
    ) {
      spark(650, GROUND_Y - 40);
      dummyHit = true;
      this.trainingHits.add(hit.skill);
      if (this.trainingHits.size === 3 && !save.skillTutorial) {
        save.skillTutorial = true;
        persist();
        toast(t("toast.trainingDone"));
      }
    }
    if (pogo && (landed > 0 || bodies > 0 || dummyHit) && !chimeBellBounced) {
      this.vy = -495;
      this.jumpCuttable = true;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
      this.airJumps = Math.max(this.airJumps, 1);
      this.skills.restoreAir("rise");
      this.skillArt.wave(this.x, this.y + 18, now, 0.65, false);
      sfx.play("doubleJump", 740);
    }
    if (!landed && (bodies || dummyHit)) {
      if (dummyHit) {
        this.skills.confirm(hit.instance);
        this.strikeAt = now;
      }
      if (!reduced) {
        this.hitPause = Math.max(this.hitPause, 0.045);
        sfx.play("hit");
      }
      return;
    }
    if (!landed) return;
    // Everything a hit feels like hangs off real contact, never the timeline.
    this.skills.confirm(hit.instance);
    if (
      (isSkill(hit.skill) || hit.skill === "branch2" || hit.skill === "rise2") &&
      stats.skillHitCooldownRefund > 0
    ) {
      for (const id of SKILL_IDS) {
        this.skills.cooldowns[id] = Math.max(
          0,
          this.skills.cooldowns[id] - stats.skillHitCooldownRefund,
        );
      }
    }
    this.strikeAt = now;
    sfx.play(
      heavy || riposteUsed || hit.skill === "slash3" || move.kind === "blink"
        ? "heavyHit"
        : "hit",
    );
    this.energy = Math.min(100, this.energy + feel.energy * landed);
    if (!reduced) {
      this.hitPause = Math.min(
        0.145,
        Math.max(this.hitPause, feel.hitstop * (heavy ? 1.25 : 1)),
      );
      if (preferences.shake) this.cameras.main.shake(110, feel.shake);
      if (move.kind === "blink" || hit.skill === "slash3" || riposteUsed) {
        this.punch(0.075);
        this.skillArt.flash(now, 1);
      }
    }
  }

  private intentSelector = new IntentSelector();
  intentTarget?: IntentTarget;
  private updateAttention() {
    const clear = (x: number) =>
      !rooms.some(
        (room, i) =>
          !gateOpen(i) &&
          room.gate > Math.min(this.x, x) &&
          room.gate < Math.max(this.x, x),
      );
    const candidates: IntentTarget[] = this.enemies
      .filter((e) => !e.dormant)
      .map((e) => ({
        id: String(e.id),
        x: e.x,
        y: e.y,
        threat: e.phase === "windup" || e.phase === "strike",
        valid: e.hp > 0 && clear(e.x),
      }));
    for (const b of this.bosses)
      candidates.push({
        id: `boss:${b.id}`,
        x: b.x,
        y: b.y,
        threat: [
          "warn",
          "charge",
          "slam-warn",
          "slam",
          "leap-warn",
          "leap",
          "sweep-warn",
          "sweep",
        ].includes(b.phase),
        valid: !["sleep", "defeated", "intro"].includes(b.phase) && clear(b.x),
      });
    this.intentTarget = this.intentSelector.choose(
      this.clock,
      this.x,
      this.y,
      this.facing,
      candidates,
    );
  }

  framing = new JourneyCamera();
  art!: ArtDirector;
  creatures!: CreatureDirector;
  hitPause = 0;
  attackStyle = 0;
  stride = 0;
  turnAt = -999;
  brakeAt = -999;
  previousMove = 0;
  launchAt = -999;
  pendingKeys = new Set<string>();
  endingAt = 0;
  effects!: Effects;
  windArt!: WindArt;
  guideArt!: GuideArt;
  guideEnabled = preferences.guide;
  pickupCount = 0;
  pickupAt = -999;
  killStreak = 0;
  lastKillAt = -999;
  private streakToasted = 0;
  private blockedToastAt = -999;
  private gateToastAt = -999;
  elvenGatePulseAt = -999;
  private elvenGazeUntil = -999;
  private encountered = new Set<string>();
  private secondWave = new Set<string>();
  encounterCleared = new Set<string>();
  private lockedEncounter?: Encounter;
  get inEncounter() {
    return (
      !!this.lockedEncounter ||
      !!(this.princess && !["dialog", "defeated"].includes(this.princess.phase)) ||
      !!(
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase)
      )
    );
  }
  get bgmState() {
    return bgm.getState();
  }
  private pickupSoundAt = -999;
  private dashInputAt = -999;
  private collectedStamp = -1;
  private collectedIds = new Set<string>();
  guideChangedAt = 0;
  private guideKey = "";
  private windRide: { id: string; y: number } | null = null;
  private guideCacheAt = -999;
  private guideGround = -2;
  private guidePoint = { x: 610, y: 1020, action: t("prompt.guideInit") };
  windTurns: Record<string, number> = {};
  g!: Phaser.GameObjects.Graphics;
  combatG!: Phaser.GameObjects.Graphics;
  bg!: Phaser.GameObjects.Graphics;
  label!: Phaser.GameObjects.Text;
  usedTexts = new Set<string>();
  private jumpCuttable = false;
  private downHoldAt = -1;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  x = 130;
  y = GROUND_Y;
  vx = 0;
  vy = 0;
  facing = 1;
  hp = 5;
  energy = 100;
  region = 0;
  started = false;
  clock = 0;
  lastGround = 0;
  jumpAt = -999;
  dropUntil = -999;
  dropIndex = -1;
  dashAt = -999;
  attackAt = -999;

  bindAt = -999;
  bindTarget = { x: 0, y: 0 };
  landingSpeed = 0;
  hurtAt = -999;
  invulnUntil = -999;
  freezePreviewAi = false;
  previewLotusPose: string | null = null;
  private previewLotusCycleAt = -999;
  terrainPreviewMode?: "steps" | "slope" | "edge" | "wall";
  terrainG?: Phaser.GameObjects.Graphics;
  support?: HeroPose["support"];
  wallContact?: HeroPose["wallContact"];
  hitDirection = 0;
  readonly doll = new DollHitController(HIT_PROFILES);
  private hitSerial = 0;
  get dollPose() {
    return this.doll.state.active ? this.doll.state : null;
  }
  get dollFloor() {
    if (!this.doll.state.active) return undefined;
    let floor = Infinity;
    for (const p of this.activePlatforms()) {
      const py = p.slope || p.steps ? samplePlatformHeight(p, this.x) : p.y;
      if (this.x + 13 > p.x && this.x - 13 < p.x + p.w && py >= this.y - 9)
        floor = Math.min(floor, py - this.y);
    }
    return floor;
  }
  safe = { x: 130, y: GROUND_Y };
  onGround = false;
  groundIndex = -1;
  enemies: Enemy[] = [];
  private enemyView: PlayerView = { x: 0, y: 0 };
  beads: { x: number; y: number; id: string }[] = [];
  totalBeads = 0;
  saveClock = 0;
  regionSeen = new Set<number>();
  accumulator = 0;
  constructor() {
    super("journey");
  }
  guardian = createGuardian();
  bosses: DewGuardian[] = [];
  guardianArts: GuardianArt[] = [];
  get arenaBoss() {
    return this.bosses.find(
      (b) =>
        b.hp > 0 &&
        b.phase !== "sleep" &&
        b.phase !== "defeated" &&
        this.x > b.arena.left - 40 &&
        this.x < b.arena.right + 40,
    );
  }
  private notifyClosedGate(roomIndex: number, now: number) {
    if (now - this.gateToastAt < 2.5) return;
    this.gateToastAt = now;
    const bossName = tBossName(gateRequiredBoss(roomIndex));
    toast(t("toast.closedGate", { name: bossName }));
  }
  get arena() {
    const b = this.arenaBoss;
    if (b)
      return { left: b.arena.left, right: b.arena.right, floor: b.arena.y };
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
    ) {
      return this.morga.arena;
    }
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      return {
        left: this.princess.arena.left,
        right: this.princess.arena.right,
        floor: this.princess.floorY,
      };
    }
    if (this.town?.duelActive) {
      return { left: -4920, right: -4440, floor: TOWN_STREET_Y };
    }
    return undefined;
  }
  spawnMorga(phase2 = false, force = false) {
    if (save.outlandSeal && !phase2 && !force) {
      this.morga = null;
      this.morgaArt?.hide();
      return;
    }
    this.morga = createMorgaBoss({
      difficulty: save.difficulty ?? selectedDifficulty,
      clock: this.clock,
      phase2,
    });
    this.morgaArt ??= new MorgaArt(this);
  }
  onMorgaDefeated(b: MorgaBoss, now: number) {
    recordBestiary(save, "boss:morga");
    this.abyssPrisms = [];
    this.groundWaves = [];
    this.witchHazards = this.witchHazards.filter(
      (h) => h.sourceId !== b.id && !h.id.startsWith("mpillar-"),
    );
    this.effects.burst(b.x, b.y - 60, now, "awaken", reduced);
    sfx.play("victory");
    if (!reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.7);
      this.skillArt.flash(now, 1);
      this.punch(0.09);
      if (preferences.shake) this.cameras.main.shake(480, 0.012);
    }
    const firstClear = !save.outlandSeal;
    save.outlandSeal = true;
    this.hp = this.maxHp;
    this.energy = 100;
    const legacyMorgaLog =
      "极渊铸主 · 莫尔加：铸心铁链断裂，魔王先遣锻炉陷入沉寂，旅者获赐「极渊锻印」。";
    const encodedMorgaLog = encodeLog("log.morgaDefeated");
    if (
      !save.logs.includes(legacyMorgaLog) &&
      !save.logs.includes(encodedMorgaLog)
    ) {
      save.logs.push(encodedMorgaLog);
    }
    persist();
    syncBgm(0);
    toast(
      firstClear ? t("morga.wonFirst") : t("morga.wonAgain"),
    );
    render();
  }
  activePlatforms(): Platform[] {
    if (this.town && (isInTown(this.x) || this.town.plane !== "exterior")) {
      return [...this.town.getPlatforms(save), platforms[0]];
    }
    return allPlatforms;
  }
  applyOutlandBounds(force = false) {
    const inOut = isInOutland(this.x);
    const inTownOrOpen =
      !!this.town &&
      (isInTown(this.x) ||
        this.town.plane !== "exterior" ||
        (!!save.town?.gateOpened && this.x < 720));
    const regionKey = inOut
      ? "outland"
      : inTownOrOpen
        ? `town-${this.town.plane}-${save.town?.gateOpened ? 1 : 0}`
        : "sanctuary";
    if (!force && regionKey === this.lastCameraRegion) return;
    this.lastCameraRegion = regionKey;
    this.wasInOutland = inOut;
    if (inOut) {
      this.cameras.main.setBounds(
        OUTLAND_ORIGIN_X - 400,
        -300,
        OUTLAND_WIDTH + 800,
        OUTLAND_B2_Y + 900,
      );
    } else if (inTownOrOpen) {
      const lim = this.town.getCameraLimits(!!save.town?.gateOpened);
      this.cameras.main.setBounds(
        lim.boundsX,
        lim.boundsY,
        lim.boundsW,
        lim.boundsH,
      );
    } else {
      this.cameras.main.setBounds(0, -640, WORLD_WIDTH, GROUND_Y + 970);
    }
  }
  guardianArt!: GuardianArt;
  resetAnimations() {
    this.doll.reset();
    this.skills.reset();
    this.skillArt?.reset();
    this.intentSelector.reset();
    this.intentTarget = undefined;
    this.art?.reset();
    this.creatures?.reset();
    this.guardianArts.forEach((art) => art.actor.reset());
    this.princessArt?.actor.reset();
  }
  spawnBosses() {
    const list: DewGuardian[] = [];
    for (const id of BOSS_ORDER) {
      const defeated = bossCleared(id) && this.activeRematch !== id;
      if (BOSSES[id].twin) {
        list.push(
          createGuardian(defeated, save.difficulty, id, -150),
          createGuardian(defeated, save.difficulty, id, 150),
        );
      } else list.push(createGuardian(defeated, save.difficulty, id));
    }
    this.bosses = list;
    this.guardian = list.find((b) => b.bossId === "dew-crown")!;
    this.spawnMorga(false);
    while (this.guardianArts.length < list.length) {
      const b = list[this.guardianArts.length];
      const variant =
        b.bossId === "twin"
          ? b.id.endsWith("-right")
            ? "twin-right"
            : "twin-left"
          : b.bossId;
      this.guardianArts.push(new GuardianArt(this, variant));
    }
    this.guardianArt = this.guardianArts[0];
    this.guardianArts.forEach((art, i) =>
      art.actor.setVisible(i < list.length),
    );
  }
  rescaleElitesForDifficulty() {
    for (const e of this.enemies) {
      if (!e.elite || e.mirageOf) continue;
      const room = e.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
      const nextHp = computeEliteMaxHp(
        creatureTuning(e).baseHp,
        e.elite,
        save.difficulty,
        room,
      );
      if (e.hp <= 0) {
        e.maxHp = nextHp;
        continue;
      }
      if (!e.dormant && e.hp < (e.maxHp ?? e.hp)) {
        e.maxHp = nextHp;
        e.hp = Math.min(e.hp, nextHp);
        continue;
      }
      e.hp = nextHp;
      e.maxHp = nextHp;
    }
  }
  retryGuardian() {
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      this.rematchPrincess(this.princess.encounterId, pendingPrincessBoonSeed);
      return;
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
    ) {
      this.clearTransientCombat();
      this.spawnMorga(false, true);
      this.x = OUTLAND_BOSS_ARENA.right - 90;
      this.y = OUTLAND_B2_Y;
      this.hp = this.maxHp;
      this.energy = 100;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.groundIndex = -1;
      this.safe = { x: this.x, y: this.y };
      this.hurtAt = -999;
      this.blinkAt = -999;
      this.parryAt = -999;
      this.invulnUntil = this.clock + 1.5;
      this.attackAt = -999;
      this.dashAt = -999;
      this.bindAt = -999;
      this.hitPause = 0;
      this.applyOutlandBounds(true);
      this.clearInput();
      this.effects.reset();
      this.resetAnimations();
      this.framing.reset();
      persist();
      syncBgm(0);
      toast(t("toast.morgaRetry"));
      return;
    }
    const active = this.arenaBoss;
    if (!active) return;
    const profile = BOSSES[active.bossId];
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.spawnBosses();
    this.x = profile.left + 80;
    this.y = profile.y;
    this.hp = this.maxHp;
    this.energy = 100;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    toast(t("toast.bossRetry", { name: tBossName(profile.id) }));
  }
  get collected() {
    if (this.collectedStamp !== save.beads.length) {
      this.collectedIds = new Set(save.beads);
      this.collectedStamp = save.beads.length;
    }
    return this.collectedIds;
  }
  recordTrial(room: number, step: "rise" | "turn") {
    if (room < 0 || room >= rooms.length) return;
    const before = save.trials.length;
    if (recordWindTrial(save.trials, room, step)) {
      const encoded = encodeLog("log.windTrial", { room });
      const count = save.trials.filter((x) => x.startsWith("seal-")).length;
      save.logs.push(encoded);
      this.effects.burst(this.x, this.y - 35, this.clock, "collect", reduced);
      toast(t("toast.windTrialDone", { room: tRoomName(room), count }));
      sound(920);
    }
    if (before !== save.trials.length) persist();
  }
  get guideObjective(): GuideObjective {
    if (isInOutland(this.x)) {
      if (!save.outlandSeal) {
        if (outlandZoneAt(this.x, this.y) === "shaft") {
          return {
            id: "outland-shaft",
            x: (OUTLAND_SHAFT.left + OUTLAND_SHAFT.right) / 2,
            y: OUTLAND_B2_Y,
            room: 6,
            order: 0,
            title: t("guide.outlandShaftTitle"),
            detail: t("guide.outlandShaftDetail"),
          };
        }
        if (this.y < 1520) {
          return {
            id: "outland-shaft",
            x: (OUTLAND_SHAFT.left + OUTLAND_SHAFT.right) / 2,
            y: OUTLAND_B1_Y,
            room: 6,
            order: 0,
            title: t("guide.outlandShaftTitle"),
            detail: t("guide.outlandShaftDetail"),
          };
        }
        return {
          id: "outland-morga",
          x: OUTLAND_BOSS_ARENA.triggerX - 80,
          y: OUTLAND_B2_Y,
          room: 7,
          order: 0,
          title: term("boss-morga"),
          detail: t("guide.outlandMorgaDetail"),
        };
      }
      if (this.y >= 1520) {
        return {
          id: "outland-elevator",
          x: (OUTLAND_ELEVATOR.left + OUTLAND_ELEVATOR.right) / 2,
          y: OUTLAND_B2_Y,
          room: 7,
          order: 0,
          title: t("guide.outlandElevTitle"),
          detail: t("guide.outlandElevDetail"),
        };
      }
      return {
        id: "outland-exit",
        x: OUTLAND_ENTRY.x,
        y: OUTLAND_ENTRY.y,
        room: 6,
        order: 0,
        title: t("guide.outlandExitTitle"),
        detail: t("guide.outlandExitDetail"),
      };
    }
    if (isInTown(this.x)) {
      return {
        id: "town-free",
        x: this.x,
        y: this.y,
        room: 0,
        order: 0,
        title: t("guide.townFreeTitle"),
        detail: t("guide.townFreeDetail"),
      };
    }
    const room = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
    );
    const here = BOSS_ORDER.find(
      (id) => BOSSES[id].room === room && !bossCleared(id),
    );
    if (here) {
      const b = BOSSES[here];
      return {
        id: b.id,
        x: b.x - 65,
        y: b.y,
        room: b.room,
        order: 0,
        title: t("guide.bossTitle", { name: tBossName(b.id) }),
        detail: t("guide.bossDetail"),
      };
    }
    const next = BOSS_ORDER.find(
      (id) => !bossCleared(id) && BOSSES[id].room > room,
    );
    if (next)
      return room === 0
        ? {
            id: `gate-${room}`,
            x: 3600,
            y: GROUND_Y,
            room,
            order: 0,
            title: t("guide.gate0Title"),
            detail: t("guide.gate0Detail"),
          }
        : {
            id: `gate-${room}`,
            x: Math.min(WORLD_WIDTH - 50, rooms[room].gate + 110),
            y: GROUND_Y,
            room,
            order: 0,
            title: t("guide.gateNextTitle"),
            detail: t("guide.gateNextDetail"),
          };
    return {
      id: "final-rest",
      x: Math.min(WORLD_WIDTH - 50, this.x + 220),
      y: GROUND_Y,
      room,
      order: 0,
      title: t("guide.finalRestTitle"),
      detail: t("guide.finalRestDetail"),
    };
  }
  get nextGuideStep() {
    const objective = this.guideObjective;
    if (objective.id !== this.guideKey) {
      this.guideKey = objective.id;
      this.guideChangedAt = this.clock;
      this.guideCacheAt = -999;
    }
    if (
      this.guideCacheAt === -999 ||
      (this.onGround &&
        (this.groundIndex !== this.guideGround ||
          this.clock - this.guideCacheAt > 0.35)) ||
      this.clock < this.guideCacheAt
    ) {
      const guidePlats = isInOutland(this.x)
        ? outlandPlatforms
        : isInTown(this.x)
          ? (this.town?.getPlatforms(save) ?? platforms)
          : platforms;
      const groundPlat =
        this.groundIndex >= 0
          ? this.activePlatforms()[this.groundIndex]
          : undefined;
      const localGroundIndex = groundPlat ? guidePlats.indexOf(groundPlat) : -1;
      this.guidePoint = guideLanding(
        { x: this.x, y: this.y, groundIndex: localGroundIndex },
        objective,
        guidePlats,
      );
      this.guideCacheAt = this.clock;
      this.guideGround = this.groundIndex;
    }
    if (
      !this.onGround &&
      this.guidePoint.y > this.y + 45 &&
      sampleWind(this.x, this.y, this.clock, this.windTurns).lift +
        sampleChimeUpdrafts(this.chimeUpdrafts, this.x, this.y, this.clock)
          .lift >
        1000
    )
      return { ...this.guidePoint, action: t("nav.leaveUpdraft") };
    return this.guidePoint;
  }
  get lensObjective() {
    return this.guideObjective.title;
  }
  get layout() {
    return {
      platforms: platforms.map((p) => ({ ...p })),
      stones: stones.map((p) => ({ ...p })),
      prisms: prisms.map((p) => ({ ...p })),
      rooms: rooms.map((p) => ({ ...p })),
      lenses: [...save.lenses],
      routeGoals: routeGoals.map((g) => ({ ...g })),
      angles: { ...save.angles },
      elapsed: save.elapsed,
    };
  }
  prismHint(p: Prism) {
    if (save.lenses.includes(p.id)) return t("prism.done");
    if (p.mechanic === "reflect")
      return t("prism.rotate", {
        cur: ["↑", "→", "↓", "←"][save.angles[p.id] ?? 0],
        target: ["↑", "→", "↓", "←"][p.direction],
      });
    const bindCost = this.stats.bindCost;
    if (p.mechanic === "hold") {
      if (
        platforms.some(
          (v) => v.receiver === p.id && (v.frozen ?? 0) > this.clock,
        )
      )
        return t("prism.leafReady");
      return this.energy < bindCost
        ? t("prism.leafWait", { cost: bindCost })
        : t("prism.leafNeed");
    }
    if (p.mechanic === "guard") {
      if (
        !this.enemies.some(
          (e) => e.guard === p.id && e.hp > 0 && e.bound <= this.clock,
        )
      )
        return t("prism.guardReady");
      return this.energy < bindCost
        ? t("prism.guardWait", { cost: bindCost })
        : t("prism.guardNeed");
    }
    return t("prism.light", {
      name: getLocale() === "en-US" ? term("dew-prism") : p.name,
    });
  }
  activatePrism(p: Prism) {
    if (save.lenses.includes(p.id)) {
      toast(t("toast.prismDone"));
      return;
    }
    if (p.order > 0 && !save.lenses.includes(`lens-${p.room}-${p.order - 1}`)) {
      toast(t("toast.prismLocked"));
      return;
    }
    if (
      p.mechanic === "hold" &&
      !platforms.some(
        (v) => v.receiver === p.id && (v.frozen ?? 0) > this.clock,
      )
    ) {
      toast(t("toast.prismNeedLeaf"));
      return;
    }
    if (
      p.mechanic === "guard" &&
      this.enemies.some(
        (e) => e.guard === p.id && e.hp > 0 && e.bound <= this.clock,
      )
    ) {
      toast(t("toast.prismGuarded"));
      return;
    }
    if (p.mechanic === "reflect") {
      save.angles[p.id] = ((save.angles[p.id] ?? 0) + 1) % 4;
      sound(430);
      persist();
      if (save.angles[p.id] !== p.direction) {
        toast(t("toast.prismTurn"));
        return;
      }
    }
    save.lenses.push(p.id);
    this.hp = Math.min(this.maxHp, this.hp + 1);
    this.energy = 100;
    if (this.stats.synergyEternalDew && this.dewShield < 1) {
      this.dewShield = 1;
      this.spawnFloatText(t("float.dewShield"), p.x, p.y - 118, "#a8f7dc");
    }
    this.effects.burst(p.x, p.y - 67, this.clock, "collect", reduced);
    this.spawnFloatText(t("float.fullLightHeart"), p.x, p.y - 95, "#b8f7d4");
    sfx.play("boon");
    const entry = `${rooms[p.room].name} · ${p.name}已点亮。`;
    if (!save.logs.includes(entry)) save.logs.push(entry);
    toast(
      p.room === 0
        ? [
            t("prism.lit0"),
            t("prism.lit1"),
            t("prism.lit2"),
            t("prism.lit3"),
          ][p.order]
        : p.order === 3
          ? t("prism.litDone")
          : [t("prism.dirLeft"), t("prism.dirMid"), t("prism.dirDrop")][
              p.order
            ],
    );
    persist();
  }
  create() {
    scene = this;
    this.bg = this.add.graphics();
    this.g = this.add.graphics().setDepth(1.8);
    this.combatG = this.add.graphics().setDepth(6.6);
    this.label = this.add
      .text(0, 0, "", {
        fontFamily: "Microsoft YaHei",
        fontSize: "13px",
        color: "#eff0cd",
        backgroundColor: "#123331e6",
        padding: { x: 12, y: 7 },
      })
      .setOrigin(0.5, 1)
      .setResolution(pixelRatio())
      .setDepth(12);
    this.keys = this.input.keyboard!.addKeys(
      "A,D,LEFT,RIGHT,S,DOWN,SPACE,E,SHIFT,C,Q,R,F,T,V",
      false,
    ) as typeof this.keys;
    // The mouse buttons act as two more keys: left attacks, right parries.
    for (const name of ["ATTACK", "PARRY"])
      this.keys[name] = {
        isDown: false,
        _justDown: false,
      } as unknown as Phaser.Input.Keyboard.Key;
    const button = (event: MouseEvent) =>
      event.button === 0 ? "ATTACK" : event.button === 2 ? "PARRY" : undefined;
    window.addEventListener("mousedown", (event) => {
      const name = button(event);
      // Clicks on the interface belong to the interface.
      if (
        !name ||
        mode !== "play" ||
        boonChoices ||
        princessChoice ||
        moonDeerDialog ||
        townDialog ||
        townPanel ||
        (event.target as Element | null)?.closest?.(
          "button, a, select, input, label, [data-action], [data-boon], [data-warp], [data-dialog-advance], [data-dialog-choice], [data-dialog-skip], .town-modal-overlay, .cinema-overlay",
        )
      )
        return;
      event.preventDefault();
      const key = this.keys[name] as unknown as {
        isDown: boolean;
        _justDown: boolean;
      };
      key.isDown = key._justDown = true;
      this.pendingKeys.add(name);
    });
    window.addEventListener("mouseup", (event) => {
      const name = button(event);
      if (name) this.keys[name].isDown = false;
    });
    // The right button is a game button while playing, not a menu.
    window.addEventListener("contextmenu", (event) => {
      if (mode === "play") event.preventDefault();
    });
    this.input.keyboard!.on("keydown", (event: KeyboardEvent) => {
      const targetTag = (event.target as HTMLElement | null)?.tagName;
      if (
        targetTag === "INPUT" ||
        targetTag === "TEXTAREA" ||
        targetTag === "SELECT"
      ) {
        return;
      }
      if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        mode !== "play" ||
        boonChoices ||
        princessChoice ||
        moonDeerDialog ||
        townDialog ||
        townPanel
      )
        return;
      const aliases: Record<string, string> = {
        Space: "SPACE",
        ShiftLeft: "SHIFT",
        ShiftRight: "SHIFT",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT",
        ArrowDown: "DOWN",
      };
      const key = aliases[event.code] ?? event.code.replace(/^Key/, "");
      if (this.keys[key]) {
        event.preventDefault();
        this.pendingKeys.add(key);
      }
    });
    this.cameras.main.setBounds(0, -640, WORLD_WIDTH, GROUND_Y + 970);
    this.cameras.main.setOrigin(0, 0);
    this.art = new ArtDirector(this, allPlatforms);
    this.town = new TownController(new TownArt(this));
    this.creatures = new CreatureDirector(this);
    this.effects = new Effects(this);
    this.guardianArts = [new GuardianArt(this)];
    this.guardianArt = this.guardianArts[0];
    this.skillArt = new SkillArt(this);
    this.windArt = new WindArt(this);
    this.guideArt = new GuideArt(this);
    compositor = new WebGPUCompositor(this.game.canvas, () => {
      quality = "dream";
      try {
        localStorage.setItem("dewlight.graphics.v1", quality);
      } catch {
        /* Optional. */
      }
      toast(t("toast.webgpuFallback"));
      render();
    });
    this.game.events.on("postrender", () => {
      if (!compositor?.enabled) return;
      const cam = this.cameras.main;
      const threat = this.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            Math.abs(e.x - this.x) < 550 &&
            Math.abs(e.y - this.y) < 250 &&
            e.bound <= this.clock &&
            (e.phase === "windup" || this.clock - e.hurtAt < 0.2),
        )
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
      compositor?.draw({
        enemyX: threat
          ? ((threat.x - cam.scrollX) * cam.zoom) / this.scale.width
          : -10,
        enemyY: threat
          ? ((threat.y - 25 - cam.scrollY) * cam.zoom) / this.scale.height
          : -10,
        enemySignal: threat
          ? this.clock - threat.hurtAt < 0.2
            ? -(1 - (this.clock - threat.hurtAt) / 0.2)
            : Math.max(
                0,
                Math.min(
                  1,
                  1 -
                    threat.warn /
                      Math.max(0.1, threat.windupDur ?? (threat.type ? 0.85 : 0.7)),
                ),
              )
          : 0,
        facing: this.facing,
        bindX:
          ((this.bindTarget.x - cam.scrollX) * cam.zoom) / this.scale.width,
        bindY:
          ((this.bindTarget.y - cam.scrollY) * cam.zoom) / this.scale.height,
        bind: Math.min(1, Math.max(0, (this.clock - this.bindAt) / 0.65)),
        viewX: cam.scrollX,
        viewY: cam.scrollY,
        viewWidth: this.scale.width / cam.zoom,
        viewHeight: this.scale.height / cam.zoom,
        time: this.clock,
        region: isInOutland(this.x)
          ? outlandVisualTheme(this.x, this.y)
          : worldXVisualTheme(this.x),
        reduced,
        playerX: ((this.x - cam.scrollX) * cam.zoom) / this.scale.width,
        playerY: ((this.y - 30 - cam.scrollY) * cam.zoom) / this.scale.height,
        attack: Math.min(1, Math.max(0, (this.clock - this.attackAt) / 0.3)),
        dash: Math.max(0, 1 - (this.clock - this.dashAt) / 0.2),
      });
    });
    this.resetWorld();
    this.started = false;
    syncBgm(0);
    if (quality === "webgpu") void applyGraphics("webgpu");
    render();
    if (import.meta.env.DEV) {
      const preview = new URLSearchParams(window.location.search).get("scene");
      applyPreviewScene(preview, this, {
        difficulty: save.difficulty ?? selectedDifficulty,
        startFresh: () => start(false),
        clearToast: () => {
          toastUntil = 0;
        },
        syncGuardianArts: (count) => {
          while (this.guardianArts.length < count)
            this.guardianArts.push(new GuardianArt(this));
          this.guardianArts.forEach((art, i) =>
            art.actor.setVisible(i < count),
          );
        },
        rematchBoss: (id) => this.rematchBoss(id),
        spawnPrincessPreview: (dialogMode, pose, diffOverride) => {
          if (diffOverride) {
            selectedDifficulty = diffOverride;
            save.difficulty = diffOverride;
          }
          const a =
            encounters.find((e) =>
              e.wave2.some((w) => w.elite?.startsWith("elf-")),
            ) ?? encounters[encounters.length - 1];
          this.encountered.add(a.id);
          this.encounterCleared.add(a.id);
          this.lockedEncounter = undefined;
          this.enemies = [];
          this.creatures?.prune(new Set());
          this.bosses.forEach((b) => {
            b.phase = "defeated";
            b.hp = 0;
            b.arena = { ...b.arena, x: -9999 };
          });
          this.guardianArts.forEach((art) => art.actor.setVisible(false));
          this.roomBannerAt = -999;
          const previewBounds = encounterBounds(a);
          this.x = previewBounds.left + 210;
          this.safe = { x: this.x, y: GROUND_Y };
          this.spawnPrincess(
            a.id,
            previewBounds,
            dialogMode === "dialog",
            dialogMode === "dialog" ? 77 : null,
          );
          if (dialogMode === "combat" && this.princess) {
            this.princess.slots = [
              {
                element:
                  pose === "flurry2" || pose === "rise" ? "frost" : "flame",
                mode: "enchant",
                expiresAt: this.clock + 24,
              },
              {
                element:
                  pose === "awaken" || pose?.startsWith("verdict")
                    ? "starlight"
                    : "storm",
                mode: "enchant",
                expiresAt: this.clock + 24,
              },
            ];
            if (pose) {
              this.freezePreviewAi = true;
              this.previewPrincessPose = pose;
              this.princessCycleAt = this.clock - 0.1;
              this.princess.phaseAt = this.clock - 0.1;
              this.princess.verdictStepAt = this.clock - 0.1;
              this.princess.until = this.clock + 99;
              this.stepPreviewPrincessPose(this.clock);
            } else {
              this.princess.phase = "chant";
              this.princess.phaseAt = this.clock;
              this.princess.until = this.clock + 2.0;
              this.princess.pendingChant = {
                mode: "dual-spell",
                slots: [
                  {
                    element: "starlight",
                    mode: "spell",
                    spell: "star-prison",
                    expiresAt: this.clock + 5,
                  },
                  diffOverride === "challenge"
                    ? {
                        element: "storm",
                        mode: "spell",
                        spell: "storm-bolt",
                        expiresAt: this.clock + 5,
                      }
                    : {
                        element: "frost",
                        mode: "spell",
                        spell: "frost-nova",
                        expiresAt: this.clock + 5,
                      },
                ],
              };
            }
          }
        },
        unlockStoneZero: () => {
          if (!save.stones.includes(0)) save.stones.push(0);
        },
        unlockOutlandGate: () => {
          save.outlandGateUnlocked = true;
          this.encountered.add(RIFT_GATE_SURFACE.unlockEncounterId);
          this.encounterCleared.add(RIFT_GATE_SURFACE.unlockEncounterId);
        },
        enterOutland: (x, y) => {
          this.lockedEncounter = undefined;
          this.clearTransientCombat();
          this.x = x;
          this.y = y;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.safe = { x, y };
          const outRoom = y >= 1520 ? 7 : 6;
          this.lastRoom = outRoom;
          this.roomBannerIndex = outRoom;
          this.roomBannerAt = this.clock;
          this.applyOutlandBounds(true);
        },
        enterTownPreview: (spot, opts) => {
          this.lockedEncounter = undefined;
          this.clearTransientCombat();
          save.town = { ...(save.town ?? defaultTownSave()), gateOpened: true };
          if (opts?.mirror) save.moonMirror = true;
          if (typeof opts?.coins === "number") save.beadCoins = opts.coins;
          if (typeof opts?.rep === "number") {
            save.town.reputation = opts.rep;
            grantSiviStarSignetIfEligible(save);
          }
          if (opts?.dye === "crimson") {
            save.town.cloakDye = "crimson";
            save.town.bladeDye = "amber-flame";
          } else if (opts?.dye === "sivi-blue" || opts?.dye === "sivi") {
            save.town.cloakDye = "sivi-blue";
            save.town.bladeDye = "frost-azure";
          }
          if (
            opts?.stance === "honest" ||
            opts?.stance === "conceal" ||
            opts?.stance === "misdirect"
          ) {
            save.town.intelStance = opts.stance;
          }
          if (opts?.vanguard === "waystone") {
            if (!save.clearedBosses.includes("dew-crown")) {
              save.clearedBosses.push("dew-crown");
            }
          } else if (opts?.vanguard === "assist") {
            save.outlandGateUnlocked = true;
            save.town.eastSlopeDefended = false;
          }
          const resolved =
            opts?.ui === "duel"
              ? {
                  ...(this.town.startDuel(save) ?? {
                    x: -4860,
                    y: TOWN_STREET_Y,
                    facing: 1 as const,
                  }),
                  plane: "exterior" as const,
                }
              : opts?.vanguard === "assist" && (spot === "gate" || !spot)
                ? { x: -680, y: 1190, plane: "exterior" as const, facing: 1 as const }
                : this.town.resolvePreviewSpot(spot);
          if (opts?.ui !== "duel") {
            this.town.reset(resolved.plane, true, save);
          }
          if (opts?.sheathed) {
            sheathSword(this.town.etiquette);
            this.town.etiquette.sheathNoticeShown = true;
          }
          save.town.plane = resolved.plane;
          this.x = resolved.x;
          this.y = resolved.y;
          this.facing = resolved.facing;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.hp = this.maxHp;
          this.safe = { x: resolved.x, y: resolved.y };
          this.lastRoom = 0;
          this.applyOutlandBounds(true);
          if (
            typeof opts?.wanted === "number" &&
            [1, 2, 3].includes(opts.wanted)
          ) {
            this.town.setWantedPreview(
              opts.wanted as TownWantedLevel,
              this.x,
              save,
            );
            if (opts.wanted === 3) {
              this.town.wanted.ballista.phase = "aim";
              this.town.wanted.ballista.phaseAt = this.clock - 0.85;
              this.town.wanted.ballista.targetX = this.x;
              this.town.wanted.ballista.targetY = this.y - 30;
            }
          }
          townDialog = null;
          townPanel = null;
          if (opts?.ui === "shop" || opts?.ui === "mage") {
            openTownShop(
              opts?.ui === "mage"
                ? "mage"
                : resolved.plane === "tavern"
                  ? "tavern"
                  : resolved.plane === "sewer"
                    ? "blackmarket"
                    : "blacksmith",
            );
          } else if (opts?.ui === "bounty") {
            openTownBounties();
          } else if (opts?.ui === "fence") {
            grantStolenLoot(save, "royal-silverware");
            openTownFence();
          } else if (opts?.ui === "stealth") {
            this.town.stealth.suspicion = 58;
            this.town.stealth.clerkState = "dozing";
          } else if (opts?.ui === "intel") {
            grantTownIntel(save, "manor-tariff-ledger");
            openTownIntel(resolved.plane === "manor" ? "manor" : "blackmarket");
          } else if (opts?.ui === "npc") {
            openTownNpcDialog(
              resolved.plane === "tavern"
                ? "hero-captain"
                : resolved.plane === "sewer"
                  ? "sewer-broker"
                  : resolved.plane === "manor"
                    ? "manor-clerk"
                    : "blacksmith-ulf",
            );
          } else if (opts?.ui === "scry") {
            save.moonMirror = true;
            const scrySpot =
              findNearbyScrySpot(resolved.x, resolved.y, resolved.plane) ??
              TOWN_SCRY_SPOTS.find((s) => s.plane === resolved.plane) ??
              TOWN_SCRY_SPOTS[1];
            this.town.triggerScryFx(
              resolved.x,
              resolved.y,
              scrySpot.targetX,
              scrySpot.targetY,
            );
            const added = grantTownIntel(save, scrySpot.intelId);
            openTownScryDialog(scrySpot, added);
          } else if (spot === "belfry-scry" && opts?.mirror) {
            save.moonMirror = true;
            this.town.stealth.scrySpotId = "clocktower-overlook";
            this.town.stealth.scryBeamActive = true;
            this.town.stealth.scryProgress = 0.65;
            this.town.stealth.scryTargetX = -2860;
            this.town.stealth.scryTargetY = 1040;
          }
          syncBgm(0);
          return resolved;
        },
        setupRoom0ButterflyPreview: (stance) => {
          save.town = {
            ...(save.town ?? defaultTownSave()),
            gateOpened: true,
            intelStance:
              stance === "misdirect"
                ? "misdirect"
                : stance === "conceal"
                  ? "conceal"
                  : "honest",
          };
        },
        spawnMorgaPreview: (phase2, pose) => {
          this.morgaArt ??= new MorgaArt(this);
          const enableP2 = Boolean(phase2 || pose === "phase2" || pose === "awaken");
          this.morga = createMorgaBoss({
            difficulty: save.difficulty ?? selectedDifficulty,
            clock: this.clock,
            phase2: enableP2,
          });
          if (this.morga) {
            const b = this.morga;
            b.facing = 1;
            if (pose === "sleep") {
              b.phase = "sleep";
            } else if (pose === "hammer-warn") {
              b.phase = "hammer-warn";
              b.phaseAt = this.clock - 0.55;
            } else if (pose === "hammer-slam") {
              b.phase = "hammer-slam";
              b.phaseAt = this.clock - 0.14;
            } else if (pose === "sweep") {
              b.phase = "sweep-warn";
              b.parryOpen = true;
              b.phaseAt = this.clock - 0.48;
            } else if (pose === "pillars") {
              b.phase = "furnace-pillars";
              b.pillarTargets = [b.x + 150, b.x + 290];
              b.phaseAt = this.clock - 0.18;
            } else if (pose === "meteor") {
              b.phase = "meteor-cleave";
              b.y = b.arena.floor - 130;
              b.phaseAt = this.clock - 0.22;
            } else if (pose === "beam") {
              b.phase = "rift-beam";
              b.beamDir = 1;
              b.phaseAt = this.clock - 0.35;
            } else if (pose === "awaken") {
              b.phase = "awaken";
              b.phaseAt = this.clock - 0.45;
            } else if (pose === "broken") {
              b.phase = "chain-broken";
              b.phaseAt = this.clock - 0.4;
              b.until = this.clock + 12;
            } else if (pose === "bound") {
              b.phase = "bound";
              b.phaseAt = this.clock - 0.4;
              b.until = this.clock + 12;
            } else {
              b.phase = enableP2 ? "stalk" : "intro";
              b.phaseAt = this.clock;
              b.until = this.clock + 0.8;
            }
          }
        },
        setElvenGateRoyalState: () => {
          save.bestiary["boss:elf-princess"] = Math.max(
            1,
            save.bestiary["boss:elf-princess"] ?? 0,
          );
          save.outlandSeal = true;
          this.elvenGatePulseAt = this.clock;
        },
        startMoonDeerPreview: (variant) => {
          if (variant === "princess" || variant === "both") {
            save.bestiary["boss:elf-princess"] = Math.max(
              1,
              save.bestiary["boss:elf-princess"] ?? 0,
            );
          }
          if (variant === "morga" || variant === "both") {
            save.outlandSeal = true;
          }
          if (variant === "outland-flee") {
            save.outlandGateUnlocked = true;
            save.outlandVisited = true;
            save.outlandSeal = false;
            save.beads = Array.from({ length: 52 }, (_, i) => `bead-prev-${i}`);
            save.bestGrades = { r0: "B", r1: "B" };
          } else if (variant === "elf-guards") {
            save.bestiary["elite:elf-shield"] = 2;
            save.bestiary["elite:elf-chanter"] = 1;
            save.logs.push(
              "拉法瑞尔山前残笺：铁门立于西维王国拉法瑞尔山前，六重庭园隐于山后。",
            );
            save.difficulty = "challenge";
          } else if (variant === "witch") {
            save.bestiary["elite:rift-witch"] = 1;
            save.lenses = Array.from({ length: 14 }, (_, i) => `lens-${Math.floor(i / 4)}-${i % 4}`);
            save.boons = ["wind-feather", "aerial-grace", "mirror-riposte", "flash-step"];
          } else if (variant === "final") {
            save.clearedBosses = ["dew-crown", "twin", "mirror", "final"];
            save.stones = [0, 1, 2];
            save.elapsed = 25 * 60_000;
          } else if (variant === "speedrun") {
            save.clearedBosses = ["dew-crown", "twin"];
            save.elapsed = 4 * 60_000;
          } else if (variant === "town") {
            save.town = {
              ...(save.town ?? defaultTownSave()),
              gateOpened: true,
              bellRung: true,
              talkedNpcs: ["guard-east-1", "bartender-bren"],
            };
          } else if (variant === "town-chaos") {
            save.town = {
              ...(save.town ?? defaultTownSave()),
              gateOpened: true,
              wantedPeak: 3,
              captainRepelled: true,
              rolandDuelWon: true,
              gateSlams: 1,
            };
          }
          save.moonDeerMet = false;
          save.moonMirror = false;
          startMoonDeerCutscene(this);
        },
        suppressRoomBanner: () => {
          this.lastRoom = 4;
          this.roomBannerAt = -999;
        },
        resetFraming: () => this.framing.reset(),
        renderHud: () => render(),
      });
    }
  }
  clearInput() {
    this.doll.clearBuffer();
    this.skills.clearBuffer();
    this.pendingKeys.clear();
    // A suspended render loop can retain DOM events across both menu toggles.
    // Reset the manager queue as well as key state so old actions cannot replay.
    const manager = this.input.keyboard?.manager;
    if (manager)
      (manager as unknown as { queue: KeyboardEvent[] }).queue.length = 0;
    this.input.keyboard?.resetKeys();
    for (const name of ["ATTACK", "PARRY"]) {
      const key = this.keys[name] as unknown as {
        isDown: boolean;
        _justDown: boolean;
      };
      if (key) key.isDown = key._justDown = false;
    }
    this.jumpAt = -999;
    this.bindInputAt = -999;
    this.dashInputAt = -999;
    this.dropUntil = -999;
    this.dropIndex = -1;
    this.jumpCuttable = false;
    this.downHoldAt = -1;
    this.accumulator = 0;
  }
  resetWorld() {
    this.training = !save.skillTutorial && !save.trainingSkipped;
    this.trainingHits.clear();
    this.elevatorCooldownUntil = -999;
    this.activeRematch = undefined;
    this.spawnBosses();
    this.collectedStamp = -1;
    this.pickupAt = -999;
    this.pickupCount = 0;
    this.pickupSoundAt = -999;
    this.windTurns = {};
    this.guideKey = "";
    this.windRide = null;
    this.guideCacheAt = -999;
    this.framing.reset();
    this.effects?.reset();
    this.resetAnimations();
    this.regionSeen.clear();
    this.lastGround = -999;
    this.elvenGatePulseAt = -999;
    this.elvenGazeUntil = -999;
    this.lastCameraRegion = "";
    this.saveClock = 0;
    this.label?.setVisible(false);
    this.started = true;
    this.clock = 0;
    this.launchAt = -999;
    this.hitPause = 0;
    this.punchAt = -999;
    this.punchPower = 0;
    this.blockedToastAt = -999;
    this.attackStyle = 0;
    this.stride = 0;
    this.turnAt = -999;
    this.brakeAt = -999;
    this.previousMove = 0;
    this.airJumps = this.stats.maxAirJumps;
    this.airJumpAt = -999;
    this.dashLungeAt = -999;
    this.healAt = -999;
    this.riposteUntil = -999;
    this.riposteSwingAt = -999;
    this.riposteSwingId = undefined;
    this.speedBoostUntil = -999;
    this.dewShield = 0;
    this.postDashUntil = -999;
    this.wasDashing = false;
    this.springAt.clear();
    this.clearFloats();
    this.clearTransientCombat();
    this.princessTriggered.clear();
    this.brokenProps.clear();
    this.encounterMetrics = undefined;
    this.purgeMirageClones();

    this.hp = this.maxHp;
    this.energy = 100;
    this.vx = 0;
    this.vy = 0;
    this.hurtAt = -999;
    this.invulnUntil = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.strikeAt = -999;
    this.skillSpentAt = -999;
    this.lastMove = undefined;
    this.lastMoveAt = -999;
    this.freezePreviewAi = false;
    this.previewLotusPose = null;
    this.previewLotusCycleAt = -999;
    this.terrainPreviewMode = undefined;
    this.support = undefined;
    this.wallContact = undefined;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.jumpAt = -999;
    this.groundIndex = -1;
    this.onGround = false;
    const cp =
      save.checkpointAt ??
      (save.checkpoint ? stones[save.checkpoint - 1] : { x: 130, y: GROUND_Y });
    const savedPlane: TownPlane = save.town?.plane ?? "exterior";
    const rawPosition = save.position;
    const position =
      rawPosition &&
      !save.town?.gateOpened &&
      rawPosition.x >= 0 &&
      rawPosition.x < 108
        ? { x: 108, y: rawPosition.y }
        : rawPosition;
    const safePosition =
      position &&
      (isInTown(position.x)
        ? isValidTownPosition(position.x, position.y, savedPlane)
        : allPlatforms.some((p) => {
            if (p.moving) return false;
            if (position.x <= p.x + 15 || position.x >= p.x + p.w - 15)
              return false;
            const baseP = { ...p, y: p.baseY ?? p.y };
            const py =
              baseP.slope || baseP.steps
                ? samplePlatformHeight(baseP, position.x)
                : baseP.y;
            return Math.abs(py - position.y) < 6;
          }))
        ? position
        : null;
    const resolvedPlane: TownPlane =
      safePosition && isInTown(safePosition.x) ? savedPlane : "exterior";
    this.town?.reset(resolvedPlane, !!save.town?.gateOpened, save);
    if (save.town && save.town.plane !== resolvedPlane) {
      save.town.plane = resolvedPlane;
    }
    this.x =
      safePosition?.x ??
      cp.x - (save.checkpointAt ? 0 : save.checkpoint ? 65 : 0);
    this.y = safePosition?.y ?? cp.y;
    this.safe = { x: this.x, y: this.y };
    this.applyOutlandBounds(true);
    this.region = Math.min(
      2,
      Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))),
    );
    this.regionSeen.add(this.region);
    const startRoom = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
    );
    if (!isInTown(this.x) && !isInOutland(this.x)) {
      this.recordVisitedSurfaceRoom(startRoom);
    } else if (isInOutland(this.x)) {
      save.outlandVisited = true;
    }
    this.lastRoom = startRoom;
    this.roomBannerIndex = startRoom;
    this.roomBannerAt = isInTown(this.x) ? -999 : 0;
    this.bossTrail.clear();
    allPlatforms.forEach((p, i) => {
      p.baseY ??= p.y;
      p.y = p.baseY;
      p.phase = i;
      p.frozen = 0;
      p.motionTime = 0;
    });
    const makeEnemy = (
      e: CreatureSpawn,
      id: string,
      extra: Partial<Enemy> = {},
    ): Enemy => {
      const tune = creatureTuning(e);
      let support = allPlatforms.find(
        (p) => e.x >= p.x && e.x <= p.x + p.w && Math.abs(p.y - e.y) < 1,
      );
      if (!support && tune.flying) {
        support = allPlatforms
          .filter(
            (p) =>
              e.x >= p.x &&
              e.x <= p.x + p.w &&
              p.y >= e.y - 1 &&
              p.y <= e.y + 240,
          )
          .sort((a, b) => a.y - b.y)[0];
      }
      const floorY = support ? support.y : e.y;
      const elite = e.elite ? ELITES[e.elite] : undefined;
      const baseHp = tune.baseHp;
      const room = extra.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
      const hp =
        extra.hp ?? computeEliteMaxHp(baseHp, e.elite, save.difficulty, room);
      return {
        ...e,
        ...extra,
        room,
        home: e.x,
        floor: floorY,
        hp,
        maxHp: hp,
        elite: e.elite,
        eliteName: elite?.name,
        dir: 1,
        bound: 0,
        warn: 0,
        cool: 0,
        id,
        phase: "patrol",
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: 1,
        attackHit: false,
        gait: 0,
        edgeMin: (support?.x ?? e.x - 120) + 12,
        edgeMax: (support ? support.x + support.w : e.x + 120) - 12,
        minX: Math.max(e.x - 90, (support?.x ?? e.x - 120) + 28),
        maxX: Math.min(
          e.x + 90,
          (support ? support.x + support.w : e.x + 120) - 28,
        ),
      };
    };
    // The first twenty ids are bead ids: keep their order for old saves.
    this.enemies = [
      ...enemySpawns.map((e, i) => makeEnemy(e, `enemy-${i}`, { hp: 2 })),
      ...allWildSpawns.map((e, i) =>
        makeEnemy(e, `wild-${i}`, {
          wild: true,
          ambient: true,
          room: e.room,
        }),
      ),
      ...allEncounters.flatMap((a) => {
        const bounds = encounterBounds(a);
        return [a.wave, a.wave2].flatMap((wave, waveIndex) =>
          wave.map((e, i) => {
            const enemy = makeEnemy(e, `wave-${a.id}-${waveIndex + 1}-${i}`, {
              wild: true,
              arena: a.id,
              room: a.room,
              wave: waveIndex + 1,
              dormant: true,
            });
            enemy.edgeMin = Math.max(enemy.edgeMin ?? bounds.left, bounds.left);
            enemy.edgeMax = Math.min(
              enemy.edgeMax ?? bounds.right,
              bounds.right,
            );
            enemy.minX = Math.max(enemy.minX, enemy.edgeMin + 16);
            enemy.maxX = Math.min(enemy.maxX, enemy.edgeMax - 16);
            return enemy;
          }),
        );
      }),
    ];
    this.encountered.clear();
    this.secondWave.clear();
    this.encounterCleared.clear();
    const persistedCleared = new Set<string>([
      ...(save.clearedEncounters ?? []),
      ...Object.keys(save.bestGrades),
    ]);
    for (const cid of persistedCleared) {
      this.encountered.add(cid);
      this.secondWave.add(cid);
      this.encounterCleared.add(cid);
      for (const e of this.enemies) {
        if (e.arena === cid) {
          e.hp = 0;
          e.dormant = true;
          e.diedAt = -999;
        }
      }
    }
    this.lockedEncounter = undefined;
    this.gateToastAt = -999;
    this.killStreak = 0;
    this.lastKillAt = -999;
    this.streakToasted = 0;
    this.beads = [];
    platforms.forEach((p, i) => {
      for (let j = 0; j < (p.w > 300 ? 4 : 2); j++)
        this.beads.push({
          x: p.x + 45 + j * 65,
          y: p.y - 55,
          id: beadId(p, i, j),
        });
    });
    this.totalBeads = new Set([
      ...save.beads,
      ...this.beads.map((b) => b.id),
      ...this.enemies.filter((e) => !e.wild).map((e) => e.id),
      ...this.enemies
        .filter((e) => e.elite && ELITES[e.elite].dropBead)
        .map((e) => `elite-${e.id}`),
      ...BOSS_ORDER.map((id) => `boss-${id}`),
      ...allEncounters.flatMap((a) => [0, 1, 2].map((k) => `grade-${a.id}-${k}`)),
      ...Array.from({ length: 10 }, (_, k) => `princess-bead-${k}`),
    ]).size;
    this.clearInput();
  }
  down(k: string) {
    return this.keys[k].isDown;
  }
  pressed(k: string) {
    const queued = this.pendingKeys.delete(k);
    const direct = Phaser.Input.Keyboard.JustDown(this.keys[k]);
    return queued || direct;
  }
  update(_t: number, delta: number) {
    if (document.hidden) {
      syncBgm(0);
      return;
    }
    syncBgm(Math.min(delta, 100) / 1000);
    if (mode === "play" && townDialog) {
      const dtSec = Math.min(delta, 100) / 1000;
      const wasRevealed = isLineFullyRevealed(townDialog.state);
      const typed = stepDialogueTyping(
        townDialog.state,
        dtSec,
        getLocale() === "en-US" ? 76 : 38,
      );
      if (typed.state !== townDialog.state) {
        townDialog = { ...townDialog, state: typed.state };
        const activeNode = currentDialogueNode(townDialog.state);
        const nowRevealed = isLineFullyRevealed(townDialog.state);
        if (!wasRevealed && nowRevealed && activeNode?.choices?.length) {
          render();
        } else if (activeNode) {
          const textEl = ui.querySelector<HTMLElement>(".cinema-text");
          if (textEl) {
            textEl.textContent = activeNode.text.slice(
              0,
              townDialog.state.revealedChars,
            );
          }
          if (nowRevealed) {
            const hintEl = ui.querySelector<HTMLElement>(".cinema-hint");
            if (hintEl) hintEl.textContent = t("cinema.hintContinue");
          }
        }
      }
      this.draw(0);
      return;
    }
    if (mode === "play" && townPanel) {
      this.draw(0);
      return;
    }
    if (mode === "play" && !boonChoices && !princessChoice) {
      const frameTime = Math.min(delta, 250) / 1000;
      const held = Math.min(frameTime, this.hitPause);
      this.hitPause -= held;
      const real = frameTime - held;
      // A kill plays out in slow motion for a moment.
      const elapsed = this.slowLeft > 0 ? real * 0.3 : real;
      this.slowLeft = Math.max(0, this.slowLeft - real);
      this.accumulator += elapsed;
      save.elapsed += elapsed * 1000;
      this.saveClock += elapsed;
      while (
        this.accumulator >= 1 / 120 &&
        mode === "play" &&
        !boonChoices &&
        !princessChoice &&
        this.hitPause <= 0
      ) {
        this.clock += 1 / 120;
        this.step(1 / 120);
        this.accumulator -= 1 / 120;
      }
      if (this.saveClock > 3) {
        persist();
        this.saveClock = 0;
      }
    }
    const activeFrameDt =
      mode === "play" && !boonChoices && !princessChoice
        ? Math.min(0.05, delta / 1000)
        : 0;
    this.draw(activeFrameDt);
    uiClock += delta;
    if (uiClock > 150) {
      uiClock = 0;
      if (
        mode === "play" &&
        !boonChoices &&
        !princessChoice &&
        !moonDeerDialog &&
        !townDialog &&
        !townPanel
      ) {
        render();
      } else if (
        mode !== "play" &&
        toastUntil > 0 &&
        performance.now() >= toastUntil
      ) {
        toastUntil = 0;
        ui.querySelector(".toast")?.remove();
      }
    }
  }
  step(dt: number) {
    const now = this.clock;
    if (this.freezePreviewAi && this.terrainPreviewMode) {
      return;
    }
    if (moonDeerDialog && moonDeerStage) {
      this.x = moonDeerStage.heroX;
      this.y = moonDeerStage.heroY;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = true;
      this.statusPreview = { kind: "snared", intensity: 1, struggle: 0.25 };
      for (const k of [
        "ATTACK",
        "PARRY",
        "T",
        "F",
        "SPACE",
        "SHIFT",
        "V",
        "Q",
        "E",
        "R",
      ]) {
        this.pressed(k);
      }
      const wasRevealed = isLineFullyRevealed(moonDeerDialog);
      const typed = stepDialogueTyping(
        moonDeerDialog,
        dt,
        getLocale() === "en-US" ? 68 : 34,
      );
      moonDeerDialog = typed.state;
      if (typed.newlyRevealedChars > 0) {
        moonDeerBlipCounter += typed.newlyRevealedChars;
        if (moonDeerBlipCounter >= 3) {
          moonDeerBlipCounter = 0;
          sfx.play("moonBlip", 860 + (moonDeerDialog.revealedChars % 4) * 60);
        }
        const activeNode = currentDialogueNode(moonDeerDialog);
        const nowRevealed = isLineFullyRevealed(moonDeerDialog);
        if (!wasRevealed && nowRevealed && activeNode?.choices?.length) {
          render();
        } else if (activeNode) {
          const textEl = ui.querySelector<HTMLElement>(".cinema-text");
          if (textEl) {
            textEl.textContent = activeNode.text.slice(
              0,
              moonDeerDialog.revealedChars,
            );
          }
          if (nowRevealed) {
            const hintEl = ui.querySelector<HTMLElement>(".cinema-hint");
            if (hintEl) hintEl.textContent = t("cinema.hintContinue");
          }
        }
      }
      if (
        moonDeerMirrorBannerUntil >= 0 &&
        now >= moonDeerMirrorBannerUntil &&
        ui.querySelector(".relic-obtain-banner")
      ) {
        moonDeerMirrorBannerUntil = -999;
        render();
      }
      return;
    }
    const previousX = this.x;
    const locked = this.doll.state.active;
    const snared = !locked && now < this.snaredUntil;
    const stunned = !locked && now < this.stunnedUntil;
    const frozen = !locked && !stunned && now < this.frozenUntil;
    const deflected =
      !locked && !stunned && !frozen && now < this.deflectedUntil;
    if (stunned) {
      this.pressed("ATTACK");
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      this.pressed("SPACE");
      this.pressed("SHIFT");
      this.pressed("V");
    }
    if (frozen) {
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      this.pressed("V");
      if (
        this.pressed("SPACE") ||
        this.pressed("SHIFT") ||
        this.pressed("ATTACK")
      ) {
        this.freezeStruggleCount += 1;
        this.freezeStruggleAt = now;
        this.effects.burst(this.x, this.y - 28, now, "hit", reduced);
        if (this.freezeStruggleCount >= FROST_STRUGGLE_HITS) {
          this.frozenUntil = -999;
          this.freezeImmuneUntil = now + FROST_FREEZE_IMMUNE;
          this.freezeBreakAt = now;
          this.freezeStruggleCount = 0;
          this.effects.burst(this.x, this.y - 28, now, "awaken", reduced);
          this.skillArt.wave(this.x, this.y - 28, now, 0.9, false);
          sfx.play("shieldBreak");
          this.spawnFloatText(t("float.iceBurst"), this.x, this.y - 82, "#c0f6ff");
          this.damageEnemiesInRadius(this.x, this.y - 24, 115, 1, 55, now);
          render();
        } else {
          sfx.play("elfShieldClang");
          this.spawnFloatText(
            t("float.iceStruggle", { cur: this.freezeStruggleCount, max: FROST_STRUGGLE_HITS }),
            this.x,
            this.y - 76,
            "#9ef6ff",
          );
        }
      }
    }
    if (locked) {
      const jump = this.pressed("SPACE"),
        dash = this.pressed("SHIFT");
      if (jump || dash) this.doll.requestRecovery();
      this.pressed("ATTACK");
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      const wasRecovered = this.doll.state.recovered;
      this.doll.tick(dt, this.onGround, this.vx);
      if (!wasRecovered && this.doll.state.recovered) {
        const di =
          Number(this.down("D") || this.down("RIGHT")) -
          Number(this.down("A") || this.down("LEFT"));
        if (di) this.vx = di * 220;
        if (!this.onGround) this.vy = Math.min(this.vy, -240);
        this.airJumps = this.stats.maxAirJumps;
        this.energy = Math.min(100, this.energy + 10);
        this.effects.burst(this.x, this.y - 26, now, "collect", reduced);
        this.skillArt.wave(this.x, this.y - 26, now, 0.72, false);
        this.spawnFloatText(t("float.ukemi"), this.x, this.y - 70, "#befae0");
        sfx.play("doubleJump", 680);
      }
    }
    const dashing = now - this.dashAt < 0.19;
    if (this.wasDashing && !dashing) {
      this.postDashUntil = Math.max(this.postDashUntil, now + 1.2);
    }
    if (snared) {
      const queuedSkill = this.skills.snapshot().queued;
      if (
        queuedSkill === "branch" ||
        queuedSkill === "branch2" ||
        queuedSkill === "rise" ||
        queuedSkill === "rise2"
      ) {
        this.skills.clearBuffer();
      }
    }
    // Every press is handed to the runtime, which holds it until it can start:
    // through a swing, a dash or the tail of a stagger.
    for (const id of SKILL_IDS) {
      if (
        !this.pressed(SKILLS[id].key) ||
        locked ||
        stunned ||
        frozen ||
        deflected
      )
        continue;
      if (snared && (id === "branch" || id === "rise")) {
        toast(t("toast.voidChains"));
        continue;
      }
      const input = this.skillInput(),
        second = SECOND_STAGE[id];
      // Inside its window the same key performs the second stage.
      if (second && this.skills.reason(second, input) === null)
        this.skills.request(second, input);
      else if (!this.skills.request(id, input))
        toast(
          `${tSkillName(id, SKILLS[id].name)} · ${skillBlockText(this.skills.reason(id, input), this.skills.cooldowns[id])}`,
        );
    }
    if (!locked && !stunned && !frozen && !deflected && this.pressed("PARRY")) {
      // The guard cuts a sword swing short; a skill has to finish first.
      const a = this.skills.active;
      if (a && MOVES[a.skill].kind === "attack") this.skills.cancel();
      this.skills.request("parry", this.skillInput());
    }
    const attackPressedNow =
      !locked && !stunned && !frozen && !deflected && this.pressed("ATTACK");
    const allowTownAttack = (() => {
      if (!attackPressedNow || !isInTown(this.x) || !this.town) return true;
      const eq = this.town.handleLeftClickDown();
      if (eq.justDrew && eq.nudgeToast) {
        sfx.play("ui", 620);
        toast(eq.nudgeToast);
      } else if (!eq.allowAttack && eq.nudgeToast) {
        toast(eq.nudgeToast);
      }
      return eq.allowAttack;
    })();
    if (
      !locked &&
      !stunned &&
      !frozen &&
      !deflected &&
      ((attackPressedNow && allowTownAttack) ||
        (this.arena &&
          this.down("ATTACK") &&
          !this.skills.pending &&
          (!isInTown(this.x) || this.town?.etiquette.swordDrawn)))
    )
      this.skills.request(
        nextAttack(
          this.onGround,
          this.lastMove,
          now - this.lastMoveAt,
          this.down("S") || this.down("DOWN"),
        ),
        this.skillInput(),
      );
    const skillStep = this.skills.tick(dt, {
      ...this.skillInput(),
      hold: dashing,
    });
    if (skillStep.cost) {
      this.energy = Math.max(
        0,
        this.energy - skillStep.cost * this.skillCostScaleNow(now),
      );
      this.skillSpentAt = now;
    }
    for (const event of skillStep.events) {
      const move = MOVES[event.skill];
      if (event.type === "hit" && !reduced) {
        // A heavy blow shakes the place whether or not it lands.
        if (event.skill === "slash3" && this.onGround)
          this.skillArt.wave(this.x + this.facing * 70, this.y, now, 0.7, true);
        if (event.skill === "bloom")
          this.skillArt.wave(this.x, this.y - 28, now, 0.8, false);
      }
      if (event.type === "prepare") {
        this.lastMove = event.skill;
        this.lastMoveAt = now;
        if (move.kind === "guard") sfx.play("ui", 760);
        else if (move.kind === "attack" || isSkill(event.skill)) {
          if (isInTown(this.x) && this.town) {
            const aggEvents = this.town.registerAttackSwing(this.x, this.y, save);
            if (aggEvents.length > 0) this.applyTownCombatEvents(aggEvents);
          }
          if (move.kind === "attack") {
            this.attackAt = now;
            this.attackStyle = event.skill === "slash2" ? 1 : 0;
            if (event.skill === "pogo")
              this.skillArt.pogo(this.x, this.y, now, this.facing);
            if (now - this.dashAt >= 0.08 && now - this.dashAt < 0.42) {
              this.dashLungeAt = now;
              this.vx = this.facing * Math.max(Math.abs(this.vx), 370);
              this.effects.burst(this.x, this.y - 26, now, "dash", reduced);
            }
            if (now < this.riposteUntil) {
              const waveId = `riposte-${++this.projSerial}`;
              this.riposteSwingAt = now;
              this.riposteSwingId = waveId;
              this.riposteUntil = -999;
              this.projectiles.push({
                id: waveId,
                x: this.x + this.facing * 26,
                y: this.y - 30,
                vx: this.facing * 720,
                vy: 0,
                radius: 26,
                born: now,
                life: 0.36,
                reflected: true,
                crescent: true,
                pierce: true,
                armorBreak: true,
                facing: this.facing,
                damage: 1 + this.stats.riposteBonus,
                color: 0xffe48a,
                hitIds: [],
              });
              this.skillArt.wave(
                this.x + this.facing * 38,
                this.y - 30,
                now,
                0.85,
                false,
              );
            }
            sfx.play(event.skill === "slash3" ? "heavySlash" : "slash");
          } else {
            sfx.play("slash");
          }
        } else {
          sfx.play("slash");
        }
      }
      if (!isSkill(event.skill)) continue;
      this.skillArt.event(
        event as SkillEvent<SkillId>,
        this.x,
        this.y,
        now,
        this.facing,
      );
      if (event.type === "release") sfx.play("heavySlash");
      if (event.type === "recovery") sfx.play("ui", 370);
    }
    if (skillStep.blink) {
      const fromX = this.x,
        fromY = this.y;
      const inOutB = isInOutland(this.x);
      const townBoundsBlink =
        this.town && (isInTown(this.x) || this.town.plane !== "exterior")
          ? this.town.getBounds(!!save.town?.gateOpened)
          : null;
      let x = Phaser.Math.Clamp(
        this.x + skillStep.blink.dx,
        inOutB
          ? OUTLAND_ORIGIN_X + 36
          : townBoundsBlink
            ? townBoundsBlink.minX
            : save.town?.gateOpened
              ? TOWN_MIN_X + 42
              : 108,
        inOutB
          ? OUTLAND_MAX_X - 36
          : townBoundsBlink
            ? townBoundsBlink.maxX
            : WORLD_WIDTH - 40,
      );
      const arena = this.arena;
      if (arena) x = Phaser.Math.Clamp(x, arena.left + 15, arena.right - 15);
      const seal = this.encounterSeal();
      if (seal) x = Phaser.Math.Clamp(x, seal.left, seal.right);
      // A closed gate stops a blink like any other step.
      if (!inOutB) {
        for (const room of rooms) {
          const roomIndex = rooms.indexOf(room);
          const gate = room.gate - 15;
          if (!gateOpen(roomIndex) && fromX <= gate && x > gate) {
            x = gate;
            this.notifyClosedGate(roomIndex, now);
          }
        }
      }
      this.x = x;
      if (skillStep.blink.dy) {
        this.y += skillStep.blink.dy;
        this.onGround = false;
        this.groundIndex = -1;
        this.lastGround = -999;
      }
      this.vx = 0;
      this.vy = 0;
      this.blinkAt = now;
      this.blinkFrom.x = fromX;
      this.blinkFrom.y = fromY;
      this.skillArt.blink(
        fromX,
        fromY,
        this.x,
        this.y,
        now,
        this.skills.active?.skill === "branch2",
      );
      this.skillArt.flash(now, 0.8);
      this.effects.burst(fromX, fromY - 25, now, "dash", reduced);
      this.punch(0.05);
      sfx.play("dash");
    }
    if (this.skills.active) this.facing = this.skills.active.facing;
    platforms.forEach((p) => {
      p.prevY = p.y;
      if (p.moving && now > (p.frozen ?? 0)) {
        p.motionTime = (p.motionTime ?? 0) + dt;
        p.y =
          p.baseY! +
          (Math.sin(p.motionTime * 0.8 + p.phase!) - Math.sin(p.phase!)) *
            (p.amplitude ?? 20);
      }
    });
    const stepPlatforms = this.activePlatforms();
    if (this.onGround && this.groundIndex >= 0) {
      const p = stepPlatforms[this.groundIndex];
      if (p) this.y += p.y - (p.prevY ?? p.y);
    }
    const moving = this.skills.active
      ? MOVES[this.skills.active.skill]
      : undefined;
    // A sword swing never stops a jump; a skill does until its hit lands.
    const canJump =
      !moving || moving.kind === "attack" || this.skills.allows("jump");
    const inTownDrop = isInTown(this.x) || this.town?.plane !== "exterior";
    const groundPlat = stepPlatforms[this.groundIndex];
    const canDropThrough = inTownDrop
      ? !!(groundPlat as TownPlatform | undefined)?.oneWay
      : isInOutland(this.x)
        ? groundPlat?.y === OUTLAND_B1_Y &&
          !(this.x >= OUTLAND_SHAFT.left && this.x <= OUTLAND_SHAFT.right)
          ? false
          : this.y < outlandFloorAt(this.x, this.y) - 10
        : this.y < GROUND_Y - 10;
    if (
      !locked &&
      !snared &&
      !stunned &&
      !frozen &&
      this.pressed("SPACE") &&
      canJump
    ) {
      if (moving?.kind === "skill") this.skills.cancel();
      if (
        (this.down("S") || this.down("DOWN")) &&
        this.onGround &&
        canDropThrough
      ) {
        this.dropIndex = this.groundIndex;
        this.dropUntil = now + 0.25;
        this.onGround = false;
        this.groundIndex = -1;
        this.vy = 80;
        this.y += 5;
        this.lastGround = -999;
        this.jumpAt = -999;
      } else this.jumpAt = now;
    }
    if (snared && (this.pressed("SPACE") || this.pressed("SHIFT"))) {
      this.snareStruggleAt = now;
      this.snaredUntil -= 0.38;
      this.effects.burst(this.x, this.y - 26, now, "hit", reduced);
      sfx.play("ui", 620);
      if (this.snaredUntil <= now) {
        this.snaredUntil = -999;
        this.snareBreakUntil = now + 0.35;
        this.snareBreakAt = now;
        this.spawnFloatText(t("float.chainFree"), this.x, this.y - 76, "#e8bdff");
      } else {
        this.spawnFloatText(t("float.chainStruggle"), this.x, this.y - 68, "#d49eff");
      }
    }
    if (
      !locked &&
      !stunned &&
      !frozen &&
      !this.skillPose &&
      this.pressed("V") &&
      now - this.healAt > 0.7
    ) {
      if (this.town?.isWestAssassinActive()) {
        toast(t("toast.healBlocked"));
      } else if (this.hp >= this.maxHp) {
        toast(t("toast.hpFull"));
      } else if (this.energy < 45) {
        if ((save.town?.portableAleFlask ?? 0) > 0 && !isInTown(this.x)) {
          save.town!.portableAleFlask -= 1;
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.energy = 100;
          this.healAt = now;
          this.effects.burst(this.x, this.y - 32, now, "awaken", reduced);
          this.spawnFloatText(t("float.aleFlaskHeal"), this.x, this.y - 72, "#f3cf7a");
          sfx.play("heal");
          toast(t("toast.aleFlaskUsed"));
          persist();
          render();
        } else {
          toast(t("toast.healNeedEnergy"));
        }
      } else {
        this.energy -= 45;
        this.hp = Math.min(this.maxHp, this.hp + 1);
        this.healAt = now;
        this.skillSpentAt = now;
        this.effects.burst(this.x, this.y - 32, now, "awaken", reduced);
        this.spawnFloatText("+1 ♥", this.x, this.y - 72, "#9ef5c8");
        sfx.play("heal");
        render();
      }
    }
    const move =
      locked || snared || stunned || frozen || deflected
        ? 0
        : Number(this.down("D") || this.down("RIGHT")) -
          Number(this.down("A") || this.down("LEFT"));
    if (this.onGround && now - this.dashAt > 0.3) {
      if (
        move &&
        move !== this.facing &&
        Math.abs(this.vx) > 70 &&
        now - this.attackAt > 0.23
      )
        this.turnAt = now;
      if (!move && this.previousMove && Math.abs(this.vx) > 100)
        this.brakeAt = now;
    }
    this.previousMove = move;
    if (move && !this.skills.active && now - this.attackAt > 0.23)
      this.facing = move;
    if (
      !locked &&
      !snared &&
      !stunned &&
      !frozen &&
      !deflected &&
      this.pressed("SHIFT")
    )
      this.dashInputAt = now;
    const stats = this.stats;
    if (
      !snared &&
      !stunned &&
      !frozen &&
      !deflected &&
      now - this.dashInputAt < 0.2 &&
      now - this.dashAt > stats.dashCooldown &&
      this.skills.allows("dash")
    ) {
      this.skills.cancel();
      this.dashInputAt = -999;
      this.dashAt = now;
      this.effects.burst(this.x, this.y - 25, now, "dash", reduced);
      sfx.play("dash");
    }
    const dash = !locked && !snared && dashing;
    if (dash && isInTown(this.x) && this.town) {
      const winEv = this.town.tryDashWindowBreak(this.x, this.y, save);
      if (winEv && winEv.type === "windowShatter") {
        this.x = winEv.x;
        this.y = winEv.y;
        save.town = { ...(save.town ?? defaultTownSave()), plane: winEv.targetPlane };
        this.safe = { x: winEv.x, y: winEv.y };
        this.applyOutlandBounds(true);
        this.effects.burst(winEv.windowX, winEv.y - 36, now, "hit", reduced);
        if (!reduced && preferences.shake) this.cameras.main.shake(160, 0.008);
        sfx.play("shieldBreak");
        const breakKey =
          winEv.building === "tavern"
            ? winEv.targetPlane === "tavern"
              ? "toast.windowBreakTavernIn"
              : "toast.windowBreakTavernOut"
            : winEv.targetPlane === "manor"
              ? "toast.windowBreak"
              : "toast.windowBreakManorOut";
        toast(t(breakKey));
        persist();
        render();
      }
    }
    if (this.wasDashing && !dash) {
      this.postDashUntil = now + 1.2;
      if (stats.dashBurst) this.pulseWaveDamage(this.x, this.y, 135, now);
    }
    this.wasDashing = dash;
    const inCombat = this.inEncounter || !!this.arena;
    const baseWind = inCombat
      ? { x: 0, lift: 0, zone: undefined }
      : sampleWind(this.x, this.y, now, this.windTurns);
    const updraft = sampleChimeUpdrafts(
      this.chimeUpdrafts,
      this.x,
      this.y,
      now,
    );
    const starDraft = inCombat
      ? { lift: 0, active: false }
      : sampleElvenStarDraft(this.x, this.y);
    const wind = {
      x: baseWind.x,
      lift: baseWind.lift + updraft.lift + starDraft.lift,
      zone: baseWind.zone,
    };
    if (!inCombat && wind.zone?.lift && wind.zone.lift > 1000) {
      if (this.windRide?.id !== wind.zone.id)
        this.windRide = { id: wind.zone.id, y: this.y };
      this.windRide.y = Math.max(this.windRide.y, this.y);
      if (this.windRide.y - this.y >= 160)
        this.recordTrial(Math.floor(this.x / ROOM_WIDTH), "rise");
    } else this.windRide = null;
    const localFloorY = isInOutland(this.x)
      ? this.y >= 1520
        ? OUTLAND_B2_Y
        : OUTLAND_B1_Y
      : isInTown(this.x)
        ? townGroundYAt(this.x)
        : GROUND_Y;
    const resistingWind = this.down("S") || this.down("DOWN");
    if (
      this.onGround &&
      this.y < localFloorY - 40 &&
      Math.abs(this.vx) < 25 &&
      resistingWind &&
      !locked
    ) {
      if (this.downHoldAt < 0) this.downHoldAt = now;
    } else {
      this.downHoldAt = -1;
    }
    const windDrift =
      !this.onGround && !resistingWind ? wind.x * stats.windGlideMultiplier : 0;
    const streakActive =
      this.killStreak >= 3 && now - this.lastKillAt < stats.streakDuration;
    const streakBonus = streakActive ? stats.streakMoveBonus : 1;
    const boost = now < this.speedBoostUntil ? 1.22 : 1;
    const chillScale = now < this.chilledUntil ? 0.7 : 1;
    const targetSpeed =
      move * (this.down("C") ? 115 : 285 * streakBonus * boost) * chillScale +
      windDrift;
    if (wind.zone) {
      const legacyWindZh =
        "风的手记：跳起借蒲苇上升风登高；花信风延长顺风跳跃。按住 S / ↓ 收身下降；Tab 查看可选的风之邀约。";
      const encodedWind = encodeLog("wind.guideToast");
      const entryText = t("wind.guideToast");
      if (
        !save.logs.includes(encodedWind) &&
        !save.logs.includes(legacyWindZh) &&
        !save.logs.includes(entryText)
      ) {
        save.logs.push(encodedWind);
        toast(entryText);
        persist();
      }
    }
    this.vx = locked
      ? this.doll.drag(this.vx, dt, this.onGround)
      : snared || stunned || frozen
        ? this.vx * Math.exp(-dt * 18)
        : now < this.shoveUntil
          ? this.shoveVx
          : deflected
            ? this.vx * Math.exp(-dt * 9)
            : dash
              ? this.facing * 760
              : this.vx +
                Phaser.Math.Clamp(targetSpeed - this.vx, -3200 * dt, 3200 * dt);
    if (!locked && !stunned && !frozen && now - this.jumpAt < 0.16) {
      if (this.onGround || now - this.lastGround < 0.15) {
        this.effects.burst(this.x, this.y, now, "jump", reduced);
        this.launchAt = now;
        this.vy = -540;
        this.jumpCuttable = true;
        this.onGround = false;
        this.lastGround = -999;
        this.jumpAt = -999;
        sfx.play("jump");
      } else if (this.wallContact && !snared) {
        const pushDir = -this.wallContact.side;
        this.vx = pushDir * 340;
        this.vy = -510;
        this.facing = pushDir;
        this.jumpCuttable = true;
        this.onGround = false;
        this.groundIndex = -1;
        this.lastGround = -999;
        this.launchAt = now;
        this.jumpAt = -999;
        this.wallContact = undefined;
        this.effects.burst(this.x, this.y - 24, now, "jump", reduced);
        sfx.play("jump");
      } else if (this.airJumps > 0) {
        this.airJumps--;
        this.airJumpAt = now;
        this.launchAt = now;
        this.vy = stats.doubleJumpSpeed;
        this.jumpCuttable = true;
        this.jumpAt = -999;
        this.effects.burst(this.x, this.y, now, "jump", reduced);
        this.skillArt.wave(this.x, this.y, now, 0.45, false);
        sfx.play("doubleJump");
      }
    }
    if (
      !this.onGround &&
      this.jumpCuttable &&
      !this.down("SPACE") &&
      this.vy < -220 &&
      !dash &&
      !locked
    ) {
      this.vy *= Math.pow(0.24, dt * 8);
    }
    if (!locked && !stunned && !frozen && !deflected && this.pressed("T"))
      this.bindInputAt = now;
    if (
      !stunned &&
      !frozen &&
      !deflected &&
      now - this.bindInputAt < 0.2 &&
      now - this.bindAt > stats.bindCooldown &&
      this.skills.allows("bind")
    ) {
      this.bindInputAt = -999;
      this.skills.cancel();

      const bossCandidates = this.bosses
        .filter(
          (b) =>
            b.hp > 0 &&
            b.phase !== "sleep" &&
            Math.abs(b.x - this.x) < 330 &&
            Math.abs(b.y - this.y) < 160 &&
            (b.x - this.x) * this.facing >= -25,
        )
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x));
      let boss: DewGuardian | undefined;
      let shieldBefore = 0;
      if (this.energy >= stats.bindCost) {
        for (const cand of bossCandidates) {
          const prevShield = cand.shield ?? 0;
          if (bindGuardian(cand, now)) {
            boss = cand;
            shieldBefore = prevShield;
            break;
          }
        }
      }
      if (boss) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: boss.x, y: boss.y - 45 };
        this.effects.burst(boss.x, boss.y - 45, now, "bind", reduced);
        cleanseVenomPools(this.venomPools, this.x, this.y, 260);
        if (
          stats.synergyRootQuake &&
          boss.hp > 0 &&
          hitGuardian(boss, now, true)
        ) {
          this.spawnFloatText(t("float.rootQuake"), boss.x, boss.y - 85, "#d0f0a8");
          this.finishBoss(boss, false);
        }
        sfx.play(shieldBefore > 0 ? "shieldBreak" : "bind");
        toast(
          shieldBefore > 1
            ? t("toast.bindMirrorLayer")
            : shieldBefore === 1
              ? t("toast.bindMirrorLast")
              : t("toast.bindBossOpen"),
        );
      } else if (
        this.princess &&
        this.princess.hp > 0 &&
        !["dialog", "defeated", "awaken", "blink"].includes(
          this.princess.phase,
        ) &&
        Math.abs(this.princess.x - this.x) < 320 &&
        Math.abs(this.princess.y - this.princess.lift - this.y) < 165 &&
        this.energy >= stats.bindCost
      ) {
        const pr = this.princess;
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: pr.x, y: pr.y - pr.lift - 45 };
        this.effects.burst(pr.x, pr.y - pr.lift - 45, now, "bind", reduced);
        cleanseVenomPools(this.venomPools, this.x, this.y, 260);
        const wasPrincessChanting = pr.phase === "chant";
        const bindEvents = bindElvenPrincess(pr, now, 1.8);
        const rootQuakeDmg = stats.synergyRootQuake ? 1 : 0;
        const br = hitElvenPrincess(pr, 2 + rootQuakeDmg, this.facing, now, {
          heavy: true,
        });
        this.handlePrincessEvents(pr, [...bindEvents, ...br.events], now);
        if (rootQuakeDmg > 0 && br.dealt > 0) {
          this.spawnFloatText(
            t("float.rootQuake"),
            pr.x,
            pr.y - pr.lift - 96,
            "#d0f0a8",
          );
        }
        const chantBroken = wasPrincessChanting || br.chantInterrupted;
        if (wasPrincessChanting) {
          this.spawnFloatText(
            t("float.chantBreak"),
            pr.x,
            pr.y - pr.lift - 76,
            "#ffe494",
          );
        }
        sfx.play(br.shieldBroken || chantBroken ? "shieldBreak" : "bind");
        toast(
          chantBroken
            ? t("toast.bindPrincessCast")
            : br.shieldBroken
              ? t("toast.bindPrincessShield")
              : t("toast.bindPrincess"),
        );
        if (br.defeated) this.onPrincessDefeated(pr, now);
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.bindThroughWindow(this.x, this.y)
      ) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: -3960, y: TOWN_SECOND_Y - 34 };
        this.effects.burst(-3960, TOWN_SECOND_Y - 34, now, "bind", reduced);
        sfx.play("bind");
        toast(t("toast.bindClerk"));
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.tryYankSewerGrate(this.x, this.y, save)
      ) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        const grateY =
          this.town.plane === "manor" ? TOWN_MANOR_BASEMENT_Y : TOWN_SEWER_Y;
        this.bindTarget = { x: -3950, y: grateY };
        this.effects.burst(-3950, grateY, now, "bind", reduced);
        sfx.play("bind");
        toast(t("town.toast.grateYank"));
        persist();
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.hasActiveCombat()
      ) {
        const boundWanted = this.town.bindWantedUnit(
          this.x,
          this.y,
          this.facing >= 0 ? 1 : -1,
          stats.synergyRootQuake ? 1 : 0,
          save,
        );
        if (boundWanted) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          this.bindTarget = { x: boundWanted.x, y: boundWanted.y };
          this.effects.burst(boundWanted.x, boundWanted.y, now, "bind", reduced);
          sfx.play("bind");
          this.spawnFloatText(t("float.vineBreak"), boundWanted.x, boundWanted.y - 42, "#d0f0a8");
          if (boundWanted.extraDealt > 0) {
            this.spawnFloatText(t("float.rootQuake"), boundWanted.x, boundWanted.y - 68, "#d0f0a8");
          }
          if (boundWanted.events.length > 0) {
            this.applyTownCombatEvents(boundWanted.events);
          }
          toast(t("toast.bindWanted", { label: boundWanted.label }));
        }
      } else if (
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase) &&
        Math.abs(this.morga.x - this.x) < 360 &&
        Math.abs(this.morga.y - this.y) < 190 &&
        this.energy >= stats.bindCost
      ) {
        if (this.morga.phase === "chain-broken") {
          toast(t("toast.morgaAlreadyBroken"));
        } else if (bindMorgaBoss(this.morga, now)) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          this.bindTarget = { x: this.morga.x, y: this.morga.y - 68 };
          this.effects.burst(this.morga.x, this.morga.y - 68, now, "bind", reduced);
          sfx.play("bind");
          if (
            stats.synergyRootQuake &&
            this.morga.hp > 0 &&
            hitMorgaBoss(this.morga, 1, now)
          ) {
            this.spawnFloatText(
              t("float.rootQuake"),
              this.morga.x,
              this.morga.y - 104,
              "#a6f7ba",
            );
            if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
          }
          toast(t("toast.morgaBind"));
        }
      } else {
        const targets = [
          ...this.enemies
            .filter((e) => e.hp > 0 && !e.dormant)
            .map((e) => ({
              x: e.x,
              y: e.y,
              enemy: e,
              platform: undefined as Platform | undefined,
            })),
          ...allPlatforms
            .filter((p) => p.moving)
            .map((p) => ({
              x: Phaser.Math.Clamp(this.x, p.x, p.x + p.w),
              y: p.y,
              enemy: undefined as Enemy | undefined,
              platform: p,
            })),
        ]
          .filter(
            (t) =>
              Math.abs(t.x - this.x) < 330 &&
              Math.abs(t.y - this.y) < 200 &&
              (t.x - this.x) * this.facing >= -25,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - this.x, a.y - this.y) -
              Math.hypot(b.x - this.x, b.y - this.y),
          );
        const nearbyVenom = this.venomPools.some(
          (p) => Math.hypot(p.x - this.x, p.y - this.y) < 260 + p.radius * 0.5,
        );
        if (this.energy >= stats.bindCost && (targets[0] || nearbyVenom)) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          const t = targets[0];
          const cleansed = cleanseVenomPools(
            this.venomPools,
            this.x,
            this.y,
            260,
          );
          let bindResisted = false;
          let witchAegisDeflected = false;
          if (t) {
            this.bindTarget = { x: t.x, y: t.y - 15 };
            this.effects.burst(t.x, t.y - 15, now, "bind", reduced);
            if (t.enemy) {
              if (isRiftWitch(t.enemy)) {
                const hitDir = t.enemy.x >= this.x ? 1 : -1;
                const aegis = resolveRiftWitchAegisHit(
                  t.enemy,
                  now,
                  hitDir,
                  true,
                );
                if (aegis === "deflected") {
                  witchAegisDeflected = true;
                  bindResisted = true;
                  this.triggerHeroDeflect(t.enemy, now);
                } else if (aegis === "shattered") {
                  sfx.play("shieldBreak");
                  this.effects.burst(
                    t.enemy.x,
                    t.enemy.y - 36,
                    now,
                    "defeat",
                    reduced,
                  );
                  this.spawnFloatText(
                    i18n.t("float.shieldStagger"),
                    t.enemy.x,
                    t.enemy.y - 84,
                    "#ffd280",
                  );
                  if (!reduced && preferences.shake)
                    this.cameras.main.shake(150, 0.0085);
                }
              }
              if (t.enemy.elite === "elf-shield") {
                t.enemy.elfShieldBrokenUntil = Math.max(
                  t.enemy.elfShieldBrokenUntil ?? 0,
                  now + 1.8,
                );
              }
              if (
                t.enemy.elite === "elf-chanter" &&
                t.enemy.phase === "windup" &&
                t.enemy.elfChantMode === "buff"
              ) {
                t.enemy.elfChantInterruptedUntil = now + 1.25;
                this.onChantInterrupted(t.enemy, now, this.facing);
                t.enemy.phase = "recover";
                t.enemy.phaseAt = now;
                t.enemy.warn = 0;
                t.enemy.cool = now + 1.4;
                t.enemy.token = false;
                resetEliteCombatState(t.enemy);
              }
              if (!witchAegisDeflected) {
                if (isMajorOrLegionElite(t.enemy.elite)) {
                  if (now < (t.enemy.bindReadyAt ?? -999)) {
                    bindResisted = true;
                    this.spawnFloatText(
                      i18n.t("float.bindResist"),
                      t.enemy.x,
                      t.enemy.y - 68,
                      "#c6e8a6",
                    );
                  } else {
                    t.enemy.bound = now + 2.0;
                    t.enemy.bindReadyAt = now + 4.5;
                  }
                } else {
                  t.enemy.bound = now + 3;
                }
                if (stats.synergyRootQuake && t.enemy.hp > 0) {
                  hurtCreature(t.enemy, now, this.facing, 12, true);
                  this.spawnFloatText(
                    i18n.t("float.rootQuakeBang"),
                    t.enemy.x,
                    t.enemy.y - 68,
                    "#d0f0a8",
                  );
                  if (t.enemy.hp <= 0) this.onEnemyDefeated(t.enemy, now);
                }
              }
            }
            if (t.platform) t.platform.frozen = now + 5;
          } else {
            this.bindTarget = { x: this.x + this.facing * 80, y: this.y - 10 };
            this.effects.burst(this.x, this.y - 12, now, "bind", reduced);
          }
          sfx.play("bind");
          if (cleansed > 0)
            this.spawnFloatText(i18n.t("float.cleansePool"), this.x, this.y - 72, "#a8f7dc");
          toast(
            t?.enemy
              ? witchAegisDeflected
                ? i18n.t("toast.bindWitch")
                : bindResisted
                  ? i18n.t("toast.bindEliteResist")
                  : isMajorOrLegionElite(t.enemy.elite)
                    ? i18n.t("toast.bindElite")
                    : i18n.t("toast.bindFoe")
              : t?.platform
                ? i18n.t("toast.bindPlatform")
                : i18n.t("toast.bindCleanse"),
          );
        } else {
          const resistingBoss = bossCandidates.find((b) => now < b.bindReadyAt);
          toast(
            this.energy < stats.bindCost
              ? i18n.t("toast.bindNoEnergy")
              : this.arena && resistingBoss
                ? i18n.t("toast.bindBossCd", { sec: Math.ceil(resistingBoss.bindReadyAt - now) })
                : i18n.t("toast.bindNeedTarget"),
          );
        }
      }
    }
    if (now - Math.max(this.bindAt, this.skillSpentAt) > 1.4) {
      const regenBase = streakActive ? stats.streakEnergyRate : 13;
      this.energy = Math.min(
        100,
        this.energy + dt * regenBase * stats.energyRegenMultiplier,
      );
    }
    const oldY = this.y;
    const dollArena = locked ? this.arena : undefined;
    const beforeSkillX = this.x;
    // Consume even the last partial substep when .26 falls between 120 Hz ticks.
    const skillMoving = Math.abs(skillStep.dx) > 1e-9;
    const inOutNow = isInOutland(this.x);
    const townActiveNow =
      !!this.town && (isInTown(this.x) || this.town.plane !== "exterior");
    const townBoundsNow = townActiveNow
      ? this.town.getBounds(!!save.town?.gateOpened)
      : null;
    this.x = Phaser.Math.Clamp(
      this.x + (skillMoving ? skillStep.dx : this.vx * dt),
      inOutNow
        ? OUTLAND_ORIGIN_X + 36
        : townBoundsNow
          ? townBoundsNow.minX
          : save.town?.gateOpened
            ? TOWN_MIN_X + 42
            : 108,
      inOutNow
        ? OUTLAND_MAX_X - 36
        : townBoundsNow
          ? townBoundsNow.maxX
          : WORLD_WIDTH - 40,
    );
    if (skillMoving)
      for (const boss of this.bosses)
        if (
          boss.hp > 0 &&
          !["sleep", "defeated"].includes(boss.phase) &&
          Math.abs(this.y - boss.y) < 95
        ) {
          if (beforeSkillX <= boss.x - 48 && this.x > boss.x - 48)
            this.x = boss.x - 48;
          if (beforeSkillX >= boss.x + 48 && this.x < boss.x + 48)
            this.x = boss.x + 48;
        }
    const arena = this.arena;
    let detectedWall: { side: -1 | 1; x: number } | undefined;
    if (!locked && arena) {
      if (this.x <= arena.left + 15) {
        this.x = arena.left + 15;
        if (move < 0) detectedWall = { side: -1, x: arena.left };
      } else if (this.x >= arena.right - 15) {
        this.x = arena.right - 15;
        if (move > 0) detectedWall = { side: 1, x: arena.right };
      }
    }
    if (dollArena) {
      const bounded = Phaser.Math.Clamp(
        this.x,
        dollArena.left + 15,
        dollArena.right - 15,
      );
      if (bounded !== this.x) {
        this.x = bounded;
        this.vx = this.doll.wall(this.vx);
      }
    }
    if (!inOutNow) {
      for (const room of rooms) {
        const roomIndex = rooms.indexOf(room);
        if (
          !gateOpen(roomIndex) &&
          previousX <= room.gate - 15 &&
          this.x > room.gate - 15 &&
          this.x > previousX
        ) {
          this.x = room.gate - 15;
          if (locked) this.vx = 0;
          if (move > 0) detectedWall = { side: 1, x: room.gate };
          this.notifyClosedGate(roomIndex, now);
        }
        if (
          skillMoving &&
          !gateOpen(roomIndex) &&
          previousX >= room.gate + 80 &&
          this.x < room.gate + 80
        )
          this.x = room.gate + 80;
      }
    }
    const seal = this.encounterSeal();
    if (seal) {
      const sealed = Phaser.Math.Clamp(this.x, seal.left, seal.right);
      if (sealed !== this.x) {
        this.x = sealed;
        this.vx = locked ? this.doll.wall(this.vx) : 0;
        if (sealed === seal.left && move < 0)
          detectedWall = { side: -1, x: seal.left - 15 };
        else if (sealed === seal.right && move > 0)
          detectedWall = { side: 1, x: seal.right + 15 };
      }
    }
    if (
      !dash &&
      !frozen &&
      now - this.dashAt >= 0.18 &&
      now - this.blinkAt >= 0.12
    ) {
      for (const fp of this.frostPillars) {
        if (fp.state !== "standing" || Math.abs(this.y - fp.y) >= 52) continue;
        const dist = this.x - fp.x;
        const minSep = 26;
        if (Math.abs(dist) < minSep) {
          const pushDir =
            dist === 0 ? (previousX <= fp.x ? -1 : 1) : Math.sign(dist);
          this.x = fp.x + pushDir * minSep;
          if (this.vx * pushDir < 0) this.vx = 0;
        }
      }
    }
    if (skillStep.launch !== null) {
      this.vy = skillStep.launch;
      this.jumpCuttable = false;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
    }
    this.vy +=
      (dash
        ? 160
        : 1350 *
          skillStep.gravity *
          (this.vy > 0 ? stats.aerialFallScale : 1)) * dt;
    if (wind.lift > 0 && !locked && !dash && !this.onGround && !resistingWind) {
      // Preserve a fresh jump's upward momentum; wind only adds lift below its cruising speed.
      this.vy -= Math.min(wind.lift * dt, Math.max(0, this.vy + 310));
    }
    this.y += this.vy * dt;
    const wasGrounded = this.onGround;
    this.onGround = false;
    this.groundIndex = -1;
    if (this.vy >= 0) {
      let landing = -1;
      let landingY = 0;
      for (let i = 0; i < stepPlatforms.length; i++) {
        const p = stepPlatforms[i];
        if (i === this.dropIndex && now < this.dropUntil) continue;
        const py = p.slope || p.steps ? samplePlatformHeight(p, this.x) : p.y;
        const prevPy =
          p.slope || p.steps
            ? samplePlatformHeight(p, previousX)
            : (p.prevY ?? p.y);
        if (
          this.x + 13 > p.x &&
          this.x - 13 < p.x + p.w &&
          oldY <= Math.max(py, prevPy) + 9 &&
          this.y >= py
        ) {
          if (landing < 0 || py < landingY) {
            landing = i;
            landingY = py;
          }
        }
      }
      if (landing < 0 && wasGrounded && !locked && !dash) {
        const snapReach = Math.max(18, Math.abs(this.vx) * dt * 2.2 + 12);
        for (let i = 0; i < stepPlatforms.length; i++) {
          const p = stepPlatforms[i];
          if (i === this.dropIndex && now < this.dropUntil) continue;
          if (!p.slope && !p.steps) continue;
          if (this.x + 13 <= p.x || this.x - 13 >= p.x + p.w) continue;
          const py = samplePlatformHeight(p, this.x);
          if (py >= oldY - 8 && py <= Math.max(oldY, this.y) + snapReach) {
            if (landing < 0 || py < landingY) {
              landing = i;
              landingY = py;
            }
          }
        }
      }
      if (landing >= 0) {
        const p = stepPlatforms[landing];
        if (!wasGrounded && this.vy > 180)
          this.effects.burst(this.x, landingY, now, "land", reduced);
        if (!wasGrounded) this.landingSpeed = this.vy;
        this.y = landingY;
        const bounceVel = (p as TownPlatform).bounceVel;
        if (!locked && bounceVel && !(this.down("S") || this.down("DOWN"))) {
          this.vy = bounceVel;
          this.onGround = false;
          this.groundIndex = -1;
          this.airJumps = stats.maxAirJumps;
          this.lastGround = -999;
          this.town?.noteCanopyBounce();
          sfx.play("canopyBounce");
        } else {
          this.vy = locked ? this.doll.land(this.vy) : 0;
          this.onGround = this.vy >= 0;
          this.groundIndex = this.onGround ? landing : -1;
          this.lastGround = now;
          if (this.onGround) {
            this.airJumps = stats.maxAirJumps;
            if (isInTown(this.x) && this.town?.checkRoofChallenge(this.x, this.y, save)) {
              sfx.play("boon");
              toast(t("toast.roofDone"));
              persist();
            }
          }
          if (
            !locked &&
            !p.moving &&
            this.x > p.x + 36 &&
            this.x < p.x + p.w - 36
          )
            this.safe = { x: this.x, y: this.y };
        }
      }
    }
    if (isInTown(this.x) && this.town?.plane === "exterior") {
      const surfaceY = townGroundYAt(this.x);
      if (this.y > surfaceY + 12) {
        if (
          save.town?.manholeOpened &&
          this.x >= -3440 &&
          this.x <= -3260
        ) {
          this.x = -3350;
          this.vx *= 0.25;
          this.y = Math.max(this.y, TOWN_STREET_Y + 18);
          this.safe = { x: -3350, y: TOWN_SEWER_Y };
          this.town.plane = "sewer";
          save.town = { ...(save.town ?? defaultTownSave()), plane: "sewer" };
          this.applyOutlandBounds(true);
          sfx.play("gateCreak");
          toast(t("town.toast.manholeJump"));
          persist();
          render();
        } else {
          this.y = surfaceY;
          this.vy = 0;
          this.onGround = true;
        }
      }
    }
    if (inOutNow) {
      for (const slab of outlandDividerSlabs) {
        if (this.x + 12 > slab.left && this.x - 12 < slab.right) {
          if (this.vy >= 0 && oldY <= slab.top + 9 && this.y >= slab.top) {
            this.y = slab.top;
            this.vy = 0;
            this.onGround = true;
            this.lastGround = now;
            this.airJumps = stats.maxAirJumps;
          }
          if (this.vy < 0 && oldY - 54 >= slab.bottom && this.y - 54 < slab.bottom) {
            this.y = slab.bottom + 54;
            this.vy = 20;
          }
        }
        if (this.y - 44 < slab.bottom && this.y > slab.top + 28) {
          if (previousX <= slab.left - 13 && this.x > slab.left - 13) {
            this.x = slab.left - 13;
          } else if (previousX >= slab.right + 13 && this.x < slab.right + 13) {
            this.x = slab.right + 13;
          }
        }
      }
      // Ascending Rift Elevator on B2 left after defeating Morga
      if (
        save.outlandSeal &&
        this.x >= OUTLAND_ELEVATOR.left &&
        this.x <= OUTLAND_ELEVATOR.right &&
        this.y > OUTLAND_B1_Y &&
        this.y <= OUTLAND_B2_Y + 10 &&
        now >= this.elevatorCooldownUntil
      ) {
        this.y = Math.max(OUTLAND_B1_Y, this.y - 540 * dt);
        this.vy = 0;
        this.onGround = false;
        this.groundIndex = -1;
        this.airJumps = stats.maxAirJumps;
        if (this.y <= OUTLAND_B1_Y + 1) {
          this.y = OUTLAND_B1_Y;
          this.onGround = true;
          this.elevatorCooldownUntil = now + 2.5;
          this.safe = { x: this.x, y: OUTLAND_B1_Y };
          sfx.play("boon");
          toast(t("toast.outlandLift"));
        }
      }
    }
    if (!this.onGround && !locked && !snared && !dash) {
      if (!detectedWall) {
        for (const p of this.activePlatforms()) {
          if (Math.abs(p.y - GROUND_Y) >= 4) continue;
          if (this.y <= p.y + 12 || this.y >= GROUND_Y + 260) continue;
          if (move > 0 && Math.abs(this.x - (p.x - 15)) <= 10) {
            this.x = Math.min(this.x, p.x - 15);
            detectedWall = { side: 1, x: p.x };
            break;
          }
          if (move < 0 && Math.abs(this.x - (p.x + p.w + 15)) <= 10) {
            this.x = Math.max(this.x, p.x + p.w + 15);
            detectedWall = { side: -1, x: p.x + p.w };
            break;
          }
        }
      }
      if (detectedWall && move === detectedWall.side && this.vy > 0) {
        this.wallContact = {
          side: detectedWall.side,
          x: detectedWall.x,
          slideSpeed: 135,
        };
        this.vy = Math.min(this.vy, 135);
      } else {
        this.wallContact = undefined;
      }
    } else {
      this.wallContact = undefined;
    }
    if (!locked) {
      for (const pad of springPads) {
        if (
          Math.abs(this.x - pad.x) < 38 &&
          Math.abs(this.y - pad.y) < 34 &&
          now - (this.springAt.get(pad.id) ?? -999) > 0.28
        ) {
          this.vy = -pad.power;
          this.jumpCuttable = false;
          this.onGround = false;
          this.groundIndex = -1;
          this.lastGround = -999;
          this.airJumps = stats.maxAirJumps;
          this.launchAt = now;
          this.springAt.set(pad.id, now);
          this.effects.burst(pad.x, pad.y - 10, now, "jump", reduced);
          this.skillArt.wave(pad.x, pad.y - 8, now, 0.7, false);
          this.spawnFloatText(t("float.springPad"), pad.x, pad.y - 54, "#b8f4df");
          sfx.play("spring");
          break;
        }
      }
    }
    const falling = this.skills.active;
    if (
      falling?.skill === "rise2" &&
      this.onGround &&
      this.slamFor !== falling.id
    ) {
      // The falling cut reaches the ground.
      this.slamFor = falling.id;
      this.skillArt.wave(this.x + this.facing * 20, this.y, now, 1, true);
      this.effects.burst(this.x, this.y, now, "land", reduced);
      sound(140);
      if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.01);
      this.punch(0.05);
    }
    for (const hit of skillStep.hits) this.resolveSkillHit(hit);
    const fallFloor = isInOutland(this.x)
      ? OUTLAND_B2_Y + 190
      : isInTown(this.x) || this.town?.plane !== "exterior"
        ? TOWN_FLOOR_LIMIT_Y
        : GROUND_Y + 190;
    if (this.y > fallFloor) {
      if (this.clock < this.invulnUntil || this.clock - this.hurtAt < 1.5) {
        this.doll.reset();
        this.art.actor.reset();
        this.vx = 0;
        this.vy = 0;
        this.x = this.safe.x;
        this.y = this.safe.y;
        this.airJumps = this.stats.maxAirJumps;
        this.jumpCuttable = false;
        this.onGround = false;
        this.groundIndex = -1;
        this.spawnFloatText(t("float.windSave"), this.x, this.y - 68, "#b8f4df");
      } else {
        this.damage(true);
      }
    }
    this.stepBosses(now, dt);
    if (this.onGround && !dash)
      this.stride +=
        Math.abs(this.x - previousX) / (Math.abs(this.vx) > 180 ? 78 : 58);
    // What the creatures can read of the player this step.
    const swing = this.skills.active;
    const view = this.enemyView;
    view.x = this.x;
    view.y = this.y;
    view.vx = this.vx;
    view.onGround = this.onGround;
    view.hp = this.hp;
    view.attacking = !!swing && swing.phase !== "recovery";
    view.casting =
      swing && swing.phase === "anticipation" && isSkill(swing.skill)
        ? swing.id
        : undefined;
    view.snared = this.snared;
    view.frozen = this.frozen;
    view.chilled = this.chilled;
    view.parrying =
      !this.doll.state.active &&
      swing?.skill === "parry" &&
      swing.age < PARRY_WINDOW;
    view.facing = this.facing;
    this.tickEncounters(now);
    this.tickRespawns(now);
    if (
      this.town &&
      (isInTown(this.x) ||
        this.town.hasActiveCombat() ||
        this.town.etiquette.swordDrawn ||
        this.town.etiquette.leftHeldSec > 0)
    ) {
      const heroParryWhiffing =
        this.skills.active?.skill === "parry" &&
        this.skills.active.age >= WEST_ASSASSIN_PARRY_WINDOW;
      const townTick = this.town.stepAllSystems(
        dt,
        now,
        this.x,
        this.y,
        this.down("ATTACK"),
        this.attackAt,
        this.down("C"),
        this.down("S") || this.down("DOWN") || this.down("F"),
        save,
        this.freezePreviewAi,
        heroParryWhiffing,
      );
      if (townTick.etiquetteToast) {
        toast(townTick.etiquetteToast);
      }
      if (townTick.combatEvents.length > 0) {
        this.applyTownCombatEvents(townTick.combatEvents);
      }
      if (townTick.cellarEvents.length > 0) {
        this.applyTownCellarEvents(townTick.cellarEvents);
      }
      if (townTick.stealthEvents.length > 0) {
        this.applyTownStealthEvents(townTick.stealthEvents);
      }
      if (townTick.assistEvents.length > 0) {
        this.applyTownAssistEvents(townTick.assistEvents);
      }
      if (townTick.westAssassinEvents.length > 0) {
        this.applyWestAssassinEvents(townTick.westAssassinEvents, now);
      }
    }
    this.applyEliteAuras(now);
    const events: CreatureEvent[] = [];
    if (!this.freezePreviewAi) {
      coordinateCreatures(
        this.enemies.filter((e) => !e.dormant),
        now,
        view,
      );
      this.enemies.forEach((e) => {
        if (Math.abs(e.x - this.x) > 1300) {
          // Out of the fight: forget it and head home.
          resetEliteCombatState(e);
          if (e.phase !== "patrol") e.phase = "return";
          e.warn = 0;
          e.token = e.go = undefined;
          e.cool = Math.max(e.cool, now + 0.3);
          return;
        }
        const before = e.phase;
        const isKnightCleave =
          e.elite === "knight" && e.knightSkill === "cleave";
        const isFrostSlam =
          isFrostWarden(e) &&
          (e.frostSkill === "slam" || e.frostLastSkill === "slam");
        const wasHeroFrozen = this.frozen;
        const prevHurtAt = this.hurtAt;
        const hitConnected = stepCreature(e, now, dt, view, events);
        const parried =
          hitConnected &&
          this.damage(
            false,
            this.x - e.x,
            {
              kind: creatureTuning(e).flying ? "flying" : "ground",
              sourceX: e.x,
              sourceY: e.y,
              direction: e.attackDir,
              instance: `${e.id}:strike:${e.phaseAt}`,
            },
            !isFrostSlam,
            isKnightCleave || (isFrostSlam && wasHeroFrozen) ? 2 : 1,
          );
        if (
          hitConnected &&
          !parried &&
          isFrostWarden(e) &&
          this.hurtAt !== prevHurtAt
        ) {
          if (isFrostSlam && wasHeroFrozen) {
            this.frozenUntil = -999;
            this.freezeBreakAt = now;
            this.freezeImmuneUntil = now + 2.5;
            this.freezeStruggleCount = 0;
            this.spawnFloatText(t("float.iceCrush"), this.x, this.y - 88, "#ff9eb0");
          } else {
            this.applyHeroFrost(now);
          }
        }
        if (parried) {
          const parriedThunder = e.elite === "thunder" && !!e.thunderSlash;
          staggerCreature(e, now, e.x < this.x ? -1 : 1);
          if (isKnightCleave) {
            for (let wi = this.groundWaves.length - 1; wi >= 0; wi--) {
              if (this.groundWaves[wi].knight) this.groundWaves.splice(wi, 1);
            }
            if (now < this.snaredUntil) {
              this.snaredUntil = -999;
              this.snareBreakUntil = now + 0.8;
              this.energy = Math.min(100, this.energy + 15);
              this.effects.burst(this.x, this.y - 30, now, "awaken", reduced);
              this.spawnFloatText(t("float.chainCounter"), this.x, this.y - 82, "#f2d4ff");
            } else {
              this.energy = Math.min(100, this.energy + 12);
              this.spawnFloatText(t("float.knightParry"), e.x, e.y - 82, "#d88cff");
            }
            sfx.play("shieldBreak");
          } else if (parriedThunder) {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(t("float.thunderParry"), e.x, e.y - 78, "#9ef6ff");
            sfx.play("shieldBreak");
          } else if (e.elite === "elf-shield") {
            e.elfShieldBrokenUntil = now + 2.0;
            e.elfBash = false;
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(t("float.shieldParry"), e.x, e.y - 78, "#9ef5c8");
            sfx.play("shieldBreak");
          } else if (e.elite === "rift-sword" || e.elite === "rift-saber") {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(
              e.elite === "rift-sword" ? t("float.riftParry") : t("float.iaiParry"),
              e.x,
              e.y - 80,
              e.elite === "rift-sword" ? "#d8a8ff" : "#ff8da8",
            );
            sfx.play("shieldBreak");
          } else if (isFrostWarden(e)) {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(t("float.frostParry"), e.x, e.y - 82, "#9ef6ff");
            sfx.play("shieldBreak");
          } else if (isChimeSylph(e)) {
            this.energy = Math.min(100, this.energy + 12);
            this.spawnFloatText(t("float.chimeParry"), e.x, e.y - 82, "#9efad4");
            sfx.play("shieldBreak");
          }
        }
        if (e.phase === "windup" && before !== "windup") {
          sound(creatureTuning(e).flying ? 330 : 210);
          if (creatureKind(e.type) === "stalker") sfx.play("blink");
        }
      });
    } else {
      this.stepPreviewLotusPose(now);
    }
    for (const bowl of stepCorpseCollisions(this.enemies, now)) {
      this.effects.burst(
        bowl.target.x,
        bowl.target.y - 24,
        now,
        "hit",
        reduced,
        bowl.direction,
      );
      this.skillArt.impact(
        bowl.target.x,
        bowl.target.y - 24,
        now,
        bowl.direction,
        0.85,
      );
      if (bowl.result === "blocked") {
        sfx.play("shieldBreak");
      } else {
        sfx.play("hit");
        this.spawnFloatText(
          t("float.impact"),
          bowl.target.x,
          bowl.target.y - 64,
          "#ffe49c",
        );
        if (bowl.target.hp <= 0) this.onEnemyDefeated(bowl.target, now);
      }
    }
    for (const ev of events) {
      if (ev.kind === "projectile") {
        this.projectiles.push({
          id: `proj-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 8,
          born: now,
          life: 2.6,
          damage: 1,
          color: 0x9ef5b9,
        });
        sfx.play("spit");
      } else if (ev.kind === "shockwave") {
        for (const dir of [-1, 1]) {
          this.groundWaves.push({
            id: `wave-${++this.projSerial}`,
            x: ev.x + dir * 24,
            y: ev.y,
            vx: dir * 340,
            radius: 26,
            height: 36,
            born: now,
            life: 0.95,
          });
        }
        this.effects.burst(ev.x, ev.y, now, "land", reduced);
        this.skillArt.wave(ev.x, ev.y, now, 0.9, true);
        sfx.play("bossSlam");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
      } else if (ev.kind === "explode") {
        if (!ev.enemy.mirageOf) {
          recordBestiary(save, creatureKind(ev.enemy.type));
          if (ev.enemy.elite) recordBestiary(save, `elite:${ev.enemy.elite}`);
        }
        if (ev.enemy.ambient) ev.enemy.respawnAt = now + 40;
        this.explodeAt(ev.x, ev.y, ev.radius, now, ev.enemy.id, true);
      } else if (ev.kind === "venom") {
        this.venomPools.push({
          id: `venom-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: 72,
          born: now,
          until: now + 4,
          lastTick: -999,
        });
      } else if (ev.kind === "mirage-split") {
        this.spawnMirageClone(ev.enemy, now);
      } else if (ev.kind === "thunder-charge") {
        sfx.play("thunderCharge");
      } else if (ev.kind === "thunder-slash") {
        sfx.play("thunderSlash");
        this.effects.burst(
          (ev.fromX + ev.toX) * 0.5,
          ev.y,
          now,
          "hit",
          reduced,
          Math.sign(ev.toX - ev.fromX) || 1,
        );
        this.skillArt.wave(ev.fromX, ev.y + 20, now, 0.75, false);
        if (!reduced && preferences.shake) this.cameras.main.shake(110, 0.006);
      } else if (ev.kind === "thunder-aftershock") {
        this.thunderBolts.push({
          id: `tbolt-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.42,
          end: now + 0.62,
          hit: false,
        });
      } else if (ev.kind === "lotus-charge") {
        sfx.play("lotusDraw");
      } else if (ev.kind === "lotus-shot") {
        this.projectiles.push({
          id: `lotus-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: ev.snipe ? 10 : 7,
          born: now,
          life: 2.2,
          lotus: true,
          snipe: ev.snipe,
          damage: 1,
          color: ev.snipe ? 0xff5a4f : 0xff7b66,
        });
        if (!ev.snipe || ev.enemy.lotusShotCount !== undefined)
          sfx.play("lotusShot");
      } else if (ev.kind === "lotus-mine") {
        this.lotusMines.push({
          id: `lmine-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.85,
          end: now + 1.15,
          hit: false,
        });
      } else if (ev.kind === "knight-snare-cast") {
        sfx.play("knightChain");
        this.knightSnares.push({
          id: `ksnare-${++this.projSerial}`,
          x: ev.targetX,
          y: ev.enemy.floor,
          radius: ev.radius,
          born: now,
          at: now + 0.62,
          end: now + 0.92,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "knight-cleave-charge") {
        sfx.play("knightCharge");
      } else if (ev.kind === "knight-cleave") {
        sfx.play("knightCleave");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
        this.effects.burst(ev.x, ev.y - 28, now, "hit", reduced, ev.dir);
        this.skillArt.wave(ev.x, ev.y - 20, now, 0.9, false);
        this.groundWaves.push({
          id: `kwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 460,
          radius: 34,
          height: 48,
          born: now,
          life: 0.9,
          color: 0xb774ff,
          knight: true,
        });
      } else if (ev.kind === "elf-shield-bash") {
        sfx.play("elfShieldClang");
      } else if (ev.kind === "elf-arrow") {
        this.projectiles.push({
          id: `earrow-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 7,
          born: now,
          life: 2.2,
          elfArrow: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x8ef5c8,
        });
        sfx.play("lotusShot");
      } else if (ev.kind === "elf-arrow-rain") {
        sfx.play("elfArrowRain");
        for (const tx of ev.targets) {
          this.elfHazards.push({
            id: `erain-${++this.projSerial}`,
            kind: "arrow-rain",
            x: tx,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.68,
            end: now + 1.02,
            hit: false,
            sourceId: ev.enemy.id,
          });
        }
      } else if (ev.kind === "elf-chant-start") {
        sfx.play("elfChant");
      } else if (ev.kind === "elf-chant-buff") {
        const allies = this.enemies
          .filter(
            (a) =>
              a.id !== ev.enemy.id &&
              !a.dormant &&
              a.hp > 0 &&
              isElfLegion(a) &&
              Math.hypot(a.x - ev.enemy.x, a.y - ev.enemy.y) <= 480,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - ev.enemy.x, a.y - ev.enemy.y) -
              Math.hypot(b.x - ev.enemy.x, b.y - ev.enemy.y),
          )
          .slice(0, 2);
        for (const a of allies) {
          a.wardShield = 1;
          a.elfBuffUntil = now + 3.5;
          if (!a.elfHealedOnce && a.hp < (a.maxHp ?? a.hp)) {
            const max = a.maxHp ?? a.hp;
            const heal = Math.max(2, Math.round(max * 0.2));
            a.hp = Math.min(max, a.hp + heal);
            a.elfHealedOnce = true;
            this.spawnFloatText(t("float.starHeal", { heal }), a.x, a.y - 72, "#ffe694");
          } else {
            this.spawnFloatText(t("float.starBuff"), a.x, a.y - 72, "#f3d67a");
          }
          this.effects.burst(a.x, a.y - 34, now, "collect", reduced);
        }
        sfx.play("boon");
      } else if (ev.kind === "elf-arcane-orb") {
        this.projectiles.push({
          id: `eorb-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 9,
          born: now,
          life: 3.2,
          arcaneOrb: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0xf3d67a,
        });
        sfx.play("spit");
      } else if (ev.kind === "elf-blade-enchant") {
        sfx.play("elfEnchant");
        const label =
          ev.enchant === "flame"
            ? t("float.flameEnchant")
            : ev.enchant === "frost"
              ? t("float.frostEnchant")
              : t("float.arcaneEnchant");
        const col =
          ev.enchant === "flame"
            ? "#ff9058"
            : ev.enchant === "frost"
              ? "#78dcff"
              : "#f3d67a";
        this.spawnFloatText(label, ev.x, ev.y - 60, col);
        this.effects.burst(ev.x, ev.y - 16, now, "collect", reduced);
      } else if (ev.kind === "elf-blade-wave") {
        const col =
          ev.enchant === "flame"
            ? 0xff7b42
            : ev.enchant === "frost"
              ? 0x78dcff
              : 0xf3d67a;
        if (ev.ground) {
          this.groundWaves.push({
            id: `ebwave-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            radius: 30,
            height: 42,
            born: now,
            life: 0.85,
            color: col,
          });
        } else {
          this.projectiles.push({
            id: `ebproj-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            vy: ev.vy,
            radius: 22,
            born: now,
            life: 1.5,
            elfBladeWave: true,
            enchant: ev.enchant,
            facing: Math.sign(ev.vx) || 1,
            sourceId: ev.enemy.id,
            damage: 1,
            color: col,
          });
        }
        sfx.play("heavySlash");
      } else if (ev.kind === "elf-flame-trail") {
        this.elfHazards.push({
          id: `eflame-${++this.projSerial}`,
          kind: "flame-trail",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.52,
          end: now + 1.0,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "elf-frost-pulse") {
        this.elfHazards.push({
          id: `efrost-${++this.projSerial}`,
          kind: "frost-pulse",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.45,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "rift-wave") {
        this.projectiles.push({
          id: `rwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: !ev.fast ? 18 : 22,
          born: now,
          life: !ev.fast ? 1.15 : 1.55,
          elfBladeWave: true,
          facing: Math.sign(ev.vx) || 1,
          sourceId: ev.enemy.id,
          damage: 1,
          color: !ev.fast ? 0xff4d73 : 0xa855f7,
        });
        sfx.play("heavySlash");
      } else if (ev.kind === "rift-iai") {
        sfx.play("thunderSlash");
        this.effects.burst(
          (ev.fromX + ev.toX) * 0.5,
          ev.y,
          now,
          "hit",
          reduced,
          Math.sign(ev.toX - ev.fromX) || 1,
        );
        this.skillArt.wave(ev.fromX, ev.y + 18, now, 0.85, false);
        if (!reduced && preferences.shake) this.cameras.main.shake(95, 0.0055);
      } else if (ev.kind === "rift-leap-wave") {
        sfx.play("knightCleave");
        if (!reduced && preferences.shake) this.cameras.main.shake(120, 0.0065);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", reduced, ev.dir);
        this.skillArt.wave(ev.x, ev.y - 16, now, 0.85, false);
        this.groundWaves.push({
          id: `rlwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 420,
          radius: 30,
          height: 44,
          born: now,
          life: 0.85,
          color: 0xf43f5e,
        });
      } else if (ev.kind === "rift-guard-counter") {
        const dir = ev.enemy.dir || 1;
        sfx.play("elfShieldClang");
        this.effects.burst(ev.x, ev.y, now, "hit", reduced, dir);
        this.spawnFloatText(t("float.riftCounter"), ev.x, ev.y - 46, "#d8a8ff");
      } else if (ev.kind === "witch-fireball") {
        sfx.play("lotusShot");
        this.effects.burst(
          ev.x,
          ev.y,
          now,
          "hit",
          reduced,
          Math.sign(ev.vx) || 1,
        );
        this.projectiles.push({
          id: `wfire-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 13,
          born: now,
          life: 3.2,
          damage: 1,
          fireball: true,
          color: 0xff8c42,
        });
      } else if (ev.kind === "witch-bind") {
        sfx.play("knightChain");
        this.witchHazards.push({
          id: `wbind-${++this.projSerial}`,
          kind: "witch-bind",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.55,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "witch-explosion") {
        sfx.play("explode");
        if (!reduced && preferences.shake) this.cameras.main.shake(190, 0.011);
        this.witchHazards.push({
          id: `wexp-${++this.projSerial}`,
          kind: "witch-explosion",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.65,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "frost-pillar-summon") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        sfx.play("bossSlam");
        const created = spawnFrostPillars(
          this.frostPillars,
          ev.x,
          ev.y,
          ev.dir,
          ev.count,
          now,
          ev.enemy.id,
          sealBounds,
          () => `fp-${++this.projSerial}`,
        );
        for (const fp of created) {
          this.effects.burst(fp.x, fp.y - 24, now, "hit", reduced);
        }
      } else if (ev.kind === "frost-slam-wave") {
        sfx.play("knightCleave");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", reduced, ev.dir);
        this.groundWaves.push({
          id: `fwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 380,
          radius: 32,
          height: 46,
          born: now,
          life: 0.72,
          color: 0x7ee8ff,
          frostWave: true,
        });
        for (let fi = this.frostPillars.length - 1; fi >= 0; fi--) {
          const fp = this.frostPillars[fi];
          if (fp.state !== "standing" || Math.abs(fp.x - ev.x) > 360) continue;
          this.effects.burst(fp.x, fp.y - 28, now, "defeat", reduced);
          for (const wdir of [-1, 1] as const) {
            this.groundWaves.push({
              id: `fpwave-${++this.projSerial}`,
              x: fp.x + wdir * 16,
              y: fp.y,
              vx: wdir * 360,
              radius: 26,
              height: 42,
              born: now,
              life: 0.65,
              color: 0x7ee8ff,
              frostWave: true,
            });
          }
          this.frostPillars.splice(fi, 1);
        }
      } else if (ev.kind === "chime-bell-summon") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        sfx.play("bead", 880);
        const created = spawnChimeBells(
          this.chimeBells,
          ev.x,
          ev.floor,
          now,
          ev.enemy.id,
          sealBounds,
          () => `cb-${++this.projSerial}`,
        );
        for (const cb of created) {
          this.effects.burst(cb.x, cb.y, now, "collect", reduced);
        }
      } else if (ev.kind === "chime-wind-fan") {
        this.projectiles.push({
          id: `cwn-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 10,
          born: now,
          life: 2.8,
          chimeNote: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x9efad4,
        });
      } else if (ev.kind === "chime-updraft") {
        spawnChimeUpdraft(
          this.chimeUpdrafts,
          ev.x,
          ev.floor,
          now,
          () => `cu-${++this.projSerial}`,
        );
        this.effects.burst(ev.x, ev.floor - 28, now, "jump", reduced);
        sfx.play("jump");
      } else if (ev.kind === "chime-chord-burst") {
        sfx.play("bossSlam");
        this.effects.burst(ev.x, ev.y, now, "hit", reduced);
        this.skillArt.wave(ev.x, ev.y, now, 1.05, false);
        if (!reduced && preferences.shake) this.cameras.main.shake(125, 0.007);
        const dist = Math.hypot(this.x - ev.x, this.y - 28 - ev.y);
        if (dist <= ev.radius) {
          const dir = this.x < ev.x ? -1 : 1;
          this.damage(
            false,
            dir,
            {
              kind: "flying",
              sourceX: ev.x,
              sourceY: ev.y,
              direction: dir,
              instance: `cchord:${ev.enemy.id}:${Math.floor(now * 100)}`,
            },
            false,
            1,
          );
        }
        const bursts = detonateHostileChimeBells(this.chimeBells, now);
        for (const b of bursts) {
          this.effects.burst(b.x, b.y, now, "hit", reduced);
          if (Math.hypot(this.x - b.x, this.y - 28 - b.y) <= b.radius) {
            const dir = this.x < b.x ? -1 : 1;
            this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: b.x,
                sourceY: b.y,
                direction: dir,
                instance: `cbellburst:${Math.floor(b.x)}:${Math.floor(now * 100)}`,
              },
              false,
              1,
            );
          }
        }
      } else if (ev.kind === "prism-mirror-deploy") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        sfx.play("bead", 940);
        const created = spawnPrismMirrors(
          this.prismMirrors,
          ev.x,
          ev.floor,
          ev.count,
          now,
          ev.enemy.id,
          sealBounds,
          () => `pm-${++this.projSerial}`,
        );
        for (const pm of created) {
          this.effects.burst(pm.x, pm.y, now, "collect", reduced);
        }
      } else if (ev.kind === "prism-needle") {
        this.projectiles.push({
          id: `pn-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 8,
          born: now,
          life: 2.6,
          prismNeedle: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x9ef4ff,
        });
      } else if (ev.kind === "prism-blink") {
        sfx.play("blink");
        this.effects.burst(ev.fromX, ev.y, now, "collect", reduced);
        this.effects.burst(ev.toX, ev.y, now, "collect", reduced);
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        spawnPrismMirrors(
          this.prismMirrors,
          ev.fromX,
          ev.floor,
          1,
          now,
          ev.enemy.id,
          sealBounds,
          () => `pm-${++this.projSerial}`,
        );
      } else if (ev.kind === "prism-beam-fire") {
        const sourceMirrors = this.prismMirrors.filter(
          (m) => m.sourceId === ev.enemy.id && now < m.expiresAt,
        );
        const path = computePrismBeamPath(
          { x: ev.fromX, y: ev.fromY },
          sourceMirrors,
          { x: ev.targetX, y: ev.targetY },
        );
        if (path.hitsWeaver) {
          const double = path.reflectedCount >= 2;
          this.prismBeams.push({
            id: `pbeam-${++this.projSerial}`,
            points: path.points,
            born: now,
            expiresAt: now + 0.36,
            kind: double ? "double-reflect" : "single-reflect",
          });
          for (const m of sourceMirrors) {
            if (m.state === "reflected") m.expiresAt = now + 0.35;
          }
          const e = ev.enemy;
          const dmg = double ? 4 : 2;
          const dir = Math.sign(e.x - this.x) || 1;
          for (let k = 0; k < dmg && e.hp > 0; k++) {
            hurtCreature(e, now, dir, k === 0 ? 45 : 10, true);
          }
          if (e.hp > 0) {
            overheatPrismWeaver(
              e,
              now,
              double ? PRISM_OVERHEAT_DOUBLE : PRISM_OVERHEAT_SINGLE,
              dir,
            );
          }
          this.effects.burst(e.x, e.y - 32, now, "hit", reduced, dir);
          this.skillArt.impact(e.x, e.y - 32, now, dir, 1);
          sfx.play("shieldBreak");
          if (!reduced) {
            this.hitPause = Math.max(this.hitPause, double ? 0.095 : 0.065);
            if (preferences.shake)
              this.cameras.main.shake(
                double ? 170 : 120,
                double ? 0.01 : 0.007,
              );
          }
          this.spawnFloatText(
            double ? t("float.doubleMirror") : t("float.singleMirror"),
            e.x,
            e.y - 88,
            "#ffe48a",
          );
          if (e.hp <= 0) this.onEnemyDefeated(e, now);
        } else {
          sfx.play("thunderSlash");
          this.prismBeams.push({
            id: `pbeam-${++this.projSerial}`,
            points: path.points,
            born: now,
            expiresAt: now + 0.28,
            kind: "hostile",
          });
          if (beamHitsPoint(path.points, this.x, this.y - 28, 28)) {
            const dir = this.x < ev.fromX ? -1 : 1;
            const parried = this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: ev.fromX,
                sourceY: ev.fromY,
                direction: dir,
                instance: `pbeam:${ev.enemy.id}:${Math.floor(now * 100)}`,
              },
              true,
              1,
            );
            if (parried) {
              const e = ev.enemy;
              this.prismBeams.push({
                id: `pbeam-parry-${++this.projSerial}`,
                points: [
                  { x: this.x, y: this.y - 28 },
                  { x: e.x, y: e.y - 32 },
                ],
                born: now,
                expiresAt: now + 0.34,
                kind: "parry-reflect",
              });
              const rdir = Math.sign(e.x - this.x) || 1;
              for (let k = 0; k < 2 && e.hp > 0; k++) {
                hurtCreature(e, now, rdir, k === 0 ? 40 : 10, true);
              }
              if (e.hp > 0) {
                overheatPrismWeaver(e, now, PRISM_PARRY_STAGGER, rdir);
              }
              this.energy = Math.min(100, this.energy + 15);
              sfx.play("shieldBreak");
              this.effects.burst(e.x, e.y - 32, now, "hit", reduced, rdir);
              this.spawnFloatText(t("float.laserParry"), e.x, e.y - 88, "#9ef8ff");
              if (e.hp <= 0) this.onEnemyDefeated(e, now);
            }
          }
        }
      } else if (ev.kind === "abyss-fireball" || ev.kind === "abyss-bolt") {
        const snipe = ev.kind === "abyss-bolt";
        this.projectiles.push({
          id: `abyss-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: snipe ? 10 : 9,
          born: now,
          life: snipe ? 2.4 : 2.8,
          sourceId: ev.enemy.id,
          damage: 1,
          color: snipe ? 0xf28aff : 0xff6e54,
        });
        sfx.play(snipe ? "heavySlash" : "spit");
      } else if (ev.kind === "abyss-magma-wave") {
        sfx.play("bossSlam");
        if (!reduced && preferences.shake) this.cameras.main.shake(155, 0.0085);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", reduced, ev.dir);
        for (const wdir of [-1, 1] as const) {
          this.groundWaves.push({
            id: `awave-${++this.projSerial}`,
            x: ev.x + wdir * 18,
            y: ev.y,
            vx: wdir * 380,
            radius: 30,
            height: 46,
            born: now,
            life: 0.9,
            color: 0xff6e54,
          });
        }
      } else if (ev.kind === "abyss-prism-summon") {
        spawnAbyssPrism(this.abyssPrisms, {
          x: ev.x,
          y: ev.floor,
          clock: now,
          source: "forgemaster",
          ownerId: ev.enemy.id,
        });
        sfx.play("bead", 900);
        this.effects.burst(ev.x, ev.floor - 54, now, "collect", reduced);
        this.spawnFloatText(t("float.darkPrism"), ev.x, ev.floor - 92, "#ffb3f6");
      }
    }
    stepAbyssPrisms(this.abyssPrisms, now);
    this.stepPrincess(now, dt);
    this.stepCombatSystems(now, dt);

    this.beads.forEach((b) => {
      if (Math.abs(this.x - b.x) > 100) return;
      if (!this.collected.has(b.id) && attractPickup(b, this, dt)) {
        const beforeTier = Math.floor(save.beads.length / 20);
        collect(save, b.id);
        this.effects.burst(b.x, b.y, now, "collect", reduced);
        this.pickupCount = now - this.pickupAt < 1.2 ? this.pickupCount + 1 : 1;
        this.pickupAt = now;
        if (this.checkBeadResonance(beforeTier)) {
          // Resonance helper handles refill, toast, float text, and sound.
        } else if (now - this.pickupSoundAt > 0.12) {
          sfx.play("bead", 760 + Math.min(8, this.pickupCount) * 35);
          this.pickupSoundAt = now;
        }
      }
    });
    const prism = prisms.find(
      (p) => Math.abs(this.x - p.x) < 70 && Math.abs(this.y - p.y) < 65,
    );
    const interact = stones.findIndex(
      (s) => Math.abs(this.x - s.x) < 85 && Math.abs(this.y - s.y) < 90,
    );
    const memory = [...memories, ...outlandMemories].find(
      (m) => Math.abs(this.x - m.x) < 90 && Math.abs(this.y - m.y) < 85,
    );
    const nearSurfaceRiftGate =
      !!save.outlandGateUnlocked &&
      !this.lockedEncounter &&
      !this.arena &&
      Math.abs(this.x - RIFT_GATE_SURFACE.x) < 95 &&
      Math.abs(this.y - RIFT_GATE_SURFACE.y) < 90;
    const nearOutlandReturn =
      Math.abs(this.x - OUTLAND_ENTRY.x) < 95 &&
      Math.abs(this.y - OUTLAND_ENTRY.y) < 90;
    const nearElvenGround = isNearElvenGroundWaystone(this.x, this.y);
    const nearElvenSummit = isNearElvenAstrolabeConsole(this.x, this.y);
    const vaneNearby = windZones.find(
      (z) =>
        z.push !== 0 &&
        Math.abs(this.x - z.x - z.w / 2) < 85 &&
        Math.abs(this.y - z.y - z.h) < 110,
    );
    this.label.setVisible(interact >= 0 || !!memory || !!prism || !!vaneNearby);
    if (interact >= 0) {
      const s = stones[interact];
      this.label
        .setPosition(s.x, s.y - 165)
        .setText(
          save.stones.includes(interact)
            ? t("stone.rest", { name: t(`stone.${interact}`) })
            : t("stone.awaken", { name: t(`stone.${interact}`) }),
        );
    } else if (prism) {
      this.label
        .setPosition(
          prism.x,
          prism.y -
            (this.enemies.some(
              (e) =>
                e.hp > 0 &&
                !e.dormant &&
                Math.abs(e.x - prism.x) < 200 &&
                Math.abs(e.floor - prism.y) < 70,
            )
              ? 165
              : 110),
        )
        .setText(this.prismHint(prism));
    } else if (memory)
      this.label
        .setPosition(memory.x, memory.y - 96)
        .setText(t("prompt.readMemory"));
    else if (vaneNearby) {
      this.label
        .setPosition(
          vaneNearby.x + vaneNearby.w / 2,
          vaneNearby.y + vaneNearby.h - 135,
        )
        .setText(t("prompt.flipWind"));
    }
    const act1Ready = bossCleared("dew-crown");
    if (act1Ready && this.x > 3480 && this.x < 3720) {
      this.label
        .setVisible(true)
        .setPosition(3600, 918)
        .setText(t("prompt.act1Complete"));
    }
    if (
      act1Ready &&
      Math.abs(this.x - 12080) < 85 &&
      Math.abs(this.y - 1100) < 60
    ) {
      this.label
        .setVisible(true)
        .setPosition(12080, 948)
        .setText(t("prompt.revisitGarden"));
    }
    if (nearSurfaceRiftGate) {
      this.label
        .setVisible(true)
        .setPosition(RIFT_GATE_SURFACE.x, RIFT_GATE_SURFACE.y - 120)
        .setText(t("prompt.enterOutland"));
    }
    if (nearOutlandReturn) {
      this.label
        .setVisible(true)
        .setPosition(OUTLAND_ENTRY.x, OUTLAND_ENTRY.y - 120)
        .setText(t("prompt.returnBridge"));
    }
    if (!this.label.visible && nearElvenSummit) {
      this.label
        .setVisible(true)
        .setPosition(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY - 122)
        .setText(t("elvenGate.promptAstrolabe"));
    } else if (!this.label.visible && nearElvenGround) {
      this.label
        .setVisible(true)
        .setPosition(ELVEN_SKY_GATE.waystoneX, ELVEN_SKY_GATE.groundY - 126)
        .setText(t("elvenGate.promptWaystone"));
    }
    const nearRoom0Banner =
      !inOutNow &&
      !isInTown(this.x) &&
      save.town?.intelStance === "honest" &&
      Math.abs(this.x - 500) < 105 &&
      Math.abs(this.y - GROUND_Y) < 90;
    const nearOutlandScoutOrb =
      inOutNow &&
      save.town?.intelStance === "misdirect" &&
      !save.town?.outlandOrbShattered &&
      Math.abs(this.x - 40380) < 85 &&
      Math.abs(this.y - OUTLAND_B1_Y) < 90;
    if (!this.label.visible && nearRoom0Banner) {
      this.label
        .setVisible(true)
        .setPosition(500, GROUND_Y - 122)
        .setText(t("elvenGate.promptSurveyFlag"));
    } else if (!this.label.visible && nearOutlandScoutOrb) {
      this.label
        .setVisible(true)
        .setPosition(40380, OUTLAND_B1_Y - 122)
        .setText(t("prompt.outlandOrb"));
    }
    const discovery = isInTown(this.x) ? this.town?.trackDiscovery(this.x, save) : null;
    if (discovery?.completedAll) {
      sfx.play("boon");
      if (discovery.signetGranted) {
        this.hp = Math.min(this.maxHp, this.hp + 1);
      }
      toast(
        discovery.signetGranted
          ? t("town.toast.exploreAllSignet")
          : t("town.toast.exploreAll"),
      );
      persist();
    }
    const townPrompt = this.town
      ? this.town.getInteractPrompt(this.x, this.y, save)
      : null;
    const gatePriority = !save.town?.gateOpened && this.x < 145 && !!townPrompt;
    if (townPrompt && (gatePriority || !this.label.visible)) {
      this.label
        .setVisible(true)
        .setPosition(gatePriority ? 100 : this.x, gatePriority ? 985 : this.y - 112)
        .setText(townPrompt);
    }
    if (!locked && !this.skillPose && this.pressed("F")) {
      const townInteract = this.town?.tryInteract(this.x, this.y, save);
      if (townInteract) {
        if (townInteract.type === "open-gate") {
          save.town = { ...(save.town ?? defaultTownSave()), gateOpened: true };
          sfx.play(townInteract.sfx);
          this.applyOutlandBounds(true);
          toast(townInteract.message);
          persist();
          render();
          return;
        }
        if (townInteract.type === "npc") {
          sfx.play("ui", 480);
          openTownNpcDialog(townInteract.npcId);
          persist();
          return;
        }
        if (townInteract.type === "scry") {
          this.effects.burst(
            townInteract.spot.targetX,
            townInteract.spot.targetY,
            now,
            "collect",
            reduced,
          );
          openTownScryDialog(townInteract.spot, townInteract.intelAdded);
          persist();
          return;
        }
        if (townInteract.type === "open-bounties") {
          sfx.play("ui", 520);
          openTownBounties();
          return;
        }
        if (townInteract.type === "portal") {
          this.lockedEncounter = undefined;
          this.encounterMetrics = undefined;
          this.clearTransientCombat();
          this.x = townInteract.x;
          this.y = townInteract.y;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.groundIndex = -1;
          this.safe = { x: townInteract.x, y: townInteract.y };
          save.town = {
            ...(save.town ?? defaultTownSave()),
            plane: townInteract.plane,
          };
          this.applyOutlandBounds(true);
          this.resetAnimations();
          this.framing.reset();
          if (!reduced) this.cameras.main.fadeIn(220, 12, 22, 26);
          sfx.play(townInteract.sfx);
          toast(t("toast.enterPortal", { label: townInteract.message }));
          persist();
          render();
          return;
        }
        if (townInteract.type === "wanted-fine") {
          handlePayTownFine(townInteract);
          return;
        }
        if (townInteract.type === "landmark") {
          if (townInteract.healHero) {
            this.hp = this.maxHp;
            this.energy = 100;
          }
          if (townInteract.sfx) {
            sfx.play(townInteract.sfx);
            this.effects.burst(this.x, this.y - 48, now, "awaken", reduced);
          }
          toast(`${townInteract.title}：${townInteract.message}`);
          persist();
          render();
          return;
        }
      } else if (nearSurfaceRiftGate) {
        this.lockedEncounter = undefined;
        this.encounterMetrics = undefined;
        this.clearTransientCombat();
        this.x = OUTLAND_ENTRY.x;
        this.y = OUTLAND_ENTRY.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.safe = { x: OUTLAND_ENTRY.x, y: OUTLAND_ENTRY.y };
        this.applyOutlandBounds(true);
        this.resetAnimations();
        this.framing.reset();
        persist();
        syncBgm(0);
        sfx.play("blink");
        toast(t("toast.enterOutland"));
        return;
      }
      if (nearOutlandReturn) {
        this.lockedEncounter = undefined;
        this.encounterMetrics = undefined;
        this.clearTransientCombat();
        this.x = RIFT_GATE_SURFACE.x;
        this.y = RIFT_GATE_SURFACE.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.safe = { x: RIFT_GATE_SURFACE.x, y: RIFT_GATE_SURFACE.y };
        this.applyOutlandBounds(true);
        this.resetAnimations();
        this.framing.reset();
        persist();
        syncBgm(0);
        sfx.play("blink");
        toast(t("toast.returnBridge"));
        return;
      }
      if (
        act1Ready &&
        Math.abs(this.x - 12080) < 85 &&
        Math.abs(this.y - 1100) < 60
      ) {
        this.x = 3760;
        this.resetAnimations();
        this.y = 1100;
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
        persist();
        toast(t("toast.revisitGarden"));
        return;
      }
      if (this.x > 3480 && this.x < 3720 && act1Ready) {
        this.x = 12080;
        this.resetAnimations();
        this.y = 1100;
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
        persist();
        toast(t("toast.act1Done"));
        return;
      }
      const vane = windZones.find(
        (z) =>
          z.push !== 0 &&
          Math.abs(this.x - z.x - z.w / 2) < 85 &&
          Math.abs(this.y - z.y - z.h) < 110,
      );
      if (vane && interact < 0 && !prism && !memory) {
        const restoring = now < (this.windTurns[vane.id] ?? -1);
        this.windTurns[vane.id] = restoring ? -1 : now + 8;
        this.effects.burst(
          vane.x + vane.w / 2,
          vane.y + vane.h - 60,
          now,
          "collect",
          reduced,
        );
        toast(
          restoring
            ? t("toast.windflowerReset")
            : t("toast.windflowerFlip"),
        );
        sound(restoring ? 680 : 540);
        this.recordTrial(Math.floor(this.x / ROOM_WIDTH), "turn");
      } else if (interact >= 0) {
        if (interact === 0 && this.guardian.hp > 0) {
          toast(t("toast.stoneSealed"));
          return;
        }
        if (!save.stones.includes(interact)) {
          save.stones.push(interact);
          this.framing.awaken(stones[interact].x, stones[interact].y, now);
          this.effects.burst(
            stones[interact].x,
            stones[interact].y - 87,
            now,
            "awaken",
            reduced,
          );
          save.checkpoint = interact + 1;
          save.checkpointAt = {
            x: stones[interact].x - 65,
            y: stones[interact].y,
          };
          this.safe = { ...save.checkpointAt };
          save.logs.push(encodeLog("log.stone", { index: interact }));
          this.hp = this.maxHp;
          this.energy = 100;
          sfx.play("heal");
          persist();
          toast(t(`stone.story.${interact}`));
        } else {
          this.hp = this.maxHp;
          this.energy = 100;
          save.checkpoint = interact + 1;
          save.checkpointAt = {
            x: stones[interact].x - 65,
            y: stones[interact].y,
          };
          this.safe = { ...save.checkpointAt };
          this.chilledUntil = -999;
          this.snaredUntil = -999;
          this.frozenUntil = -999;
          this.freezeStruggleCount = 0;
          this.effects.burst(this.x, this.y - 32, now, "collect", reduced);
          persist();
          sfx.play("heal");
          toast(
            t("stone.healed", { name: t(`stone.${interact}`), story: t(`stone.story.${interact}`) }),
          );
        }
      } else if (prism) {
        this.activatePrism(prism);
      } else if (memory) {
        let logEntry = memory.text;
        let locMemory = memory.text;
        const setStaticNote = (key: string) => {
          logEntry = encodeLog(key);
          locMemory = t(key);
        };
        if (memory.x === 240) setStaticNote("note.room0Intro");
        else if (memory.x === 385) setStaticNote("note.rafaerel");
        else if (memory.x === 40320) setStaticNote("note.outlandB1");
        else if (memory.x === 44420) setStaticNote("note.outlandShaft");
        else if (memory.x === 44640) setStaticNote("note.outlandB2");
        else {
          const roomIdx = rooms.findIndex((r) => r.x + 150 === memory.x);
          if (roomIdx >= 0) {
            setStaticNote(roomIdx === 0 ? "note.room0Boss" : `note.room${roomIdx}`);
          } else {
            const prismMatch = prisms.find(
              (p) => p.x + (p.order % 2 ? -120 : 120) === memory.x && p.y === memory.y,
            );
            if (prismMatch) {
              const bodyKey = `note.prism${Math.floor(prismMatch.room / 2)}`;
              logEntry = encodeLog("log.notePrism", {
                room: prismMatch.room,
                prismId: prismMatch.id,
                prismOrder: prismMatch.order,
                bodyKey,
              });
              locMemory = t("log.notePrism", {
                room: tRoomName(prismMatch.room),
                prism: tPrismName(
                  prismMatch.id,
                  prismMatch.room,
                  prismMatch.order,
                ),
                body: t(bodyKey),
              });
            }
          }
        }
        if (!save.logs.includes(logEntry) && !save.logs.includes(memory.text)) {
          save.logs.push(logEntry);
        }
        toast(locMemory);
        persist();
      } else if (nearElvenSummit) {
        const info = elvenGateInspectionText(save);
        this.elvenGatePulseAt = now;
        sfx.play(info.royalResonance ? "victory" : "boon");
        this.effects.burst(
          ELVEN_SKY_GATE.x,
          ELVEN_SKY_GATE.platformY - 62,
          now,
          info.royalResonance ? "awaken" : "collect",
          reduced,
        );
        const encSummit = encodeLog(info.logKey);
        const zhSummit = t(info.logKey, undefined, "zh-CN");
        const enSummit = t(info.logKey, undefined, "en-US");
        if (
          !save.logs.includes(encSummit) &&
          !save.logs.includes(zhSummit) &&
          !save.logs.includes(enSummit) &&
          !save.logs.includes(info.log)
        ) {
          save.logs.push(encSummit);
        }
        toast(info.body);
        persist();
      } else if (nearElvenGround) {
        this.elvenGazeUntil = now + 2.8;
        this.elvenGatePulseAt = now;
        sfx.play("boon");
        this.effects.burst(
          ELVEN_SKY_GATE.waystoneX,
          ELVEN_SKY_GATE.groundY - 64,
          now,
          "collect",
          reduced,
        );
        const gaze = elvenGroundGazeText();
        const encGround = encodeLog("elvenGate.groundLog");
        const zhGround = t("elvenGate.groundLog", undefined, "zh-CN");
        const enGround = t("elvenGate.groundLog", undefined, "en-US");
        if (
          !save.logs.includes(encGround) &&
          !save.logs.includes(zhGround) &&
          !save.logs.includes(enGround) &&
          !save.logs.includes(ELVEN_GROUND_GAZE_TEXT.log)
        ) {
          save.logs.push(encGround);
        }
        toast(gaze.toast);
        persist();
      } else if (nearRoom0Banner) {
        sfx.play("boon");
        this.effects.burst(500, GROUND_Y - 64, now, "collect", reduced);
        toast(t("town.toast.surveyFlag"));
      } else if (nearOutlandScoutOrb) {
        sfx.play("shieldBreak");
        this.effects.burst(40380, OUTLAND_B1_Y - 64, now, "awaken", reduced);
        this.energy = Math.min(100, this.energy + 20);
        this.dewShield = Math.max(this.dewShield, 1);
        save.town = {
          ...(save.town ?? defaultTownSave()),
          outlandOrbShattered: true,
        };
        persist();
        toast(
          t("town.toast.warningOrb"),
        );
      }
    }
    if (isInTown(this.x)) {
      this.roomBannerAt = -999;
      this.lastRoom = -1;
    } else if (!isInOutland(this.x) && !isInTown(this.x)) {
      const roomIndex = Math.min(
        rooms.length - 1,
        Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
      );
      this.recordVisitedSurfaceRoom(roomIndex);
      if (roomIndex !== this.lastRoom) {
        this.lastRoom = roomIndex;
        this.roomBannerIndex = roomIndex;
        this.roomBannerAt = now;
      }
    } else if (isInOutland(this.x)) {
      if (!save.outlandVisited) {
        save.outlandVisited = true;
        persist();
      }
      const outRoom = this.y >= 1520 ? 7 : 6;
      if (outRoom !== this.lastRoom) {
        this.lastRoom = outRoom;
        this.roomBannerIndex = outRoom;
        this.roomBannerAt = now;
      }
      if (
        save.town?.intelStance === "misdirect" &&
        !this.outlandMisdirectTriggered &&
        Math.abs(this.x - 40380) < 160 &&
        this.y < 1520
      ) {
        this.outlandMisdirectTriggered = true;
        sfx.play("moonScan");
        this.effects.burst(40380, OUTLAND_B1_Y - 64, now, "awaken", reduced);
        for (const e of this.enemies) {
          if (
            isInOutland(e.x) &&
            e.hp > 0 &&
            !e.dormant &&
            e.floor < 1520 &&
            Math.abs(e.x - 40380) <= 1500
          ) {
            e.phase = "alert";
            e.seenAt = now;
          }
        }
        toast(
          t("toast.outlandWard"),
        );
      }
    }
    for (const b of this.bosses) {
      const target = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
      const key = String(b.id);
      const cur = this.bossTrail.get(key) ?? target;
      this.bossTrail.set(
        key,
        cur > target ? Math.max(target, cur - dt * 28) : target,
      );
    }
    if (!isInOutland(this.x) && !isInTown(this.x)) {
      const region = Math.min(
        2,
        Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))),
      );
      if (region !== this.region) {
        this.region = region;
        if (!this.regionSeen.has(region)) {
          this.regionSeen.add(region);
          const REGION_KEYS = [
            "toast.region0",
            "toast.region1",
            "toast.region2",
          ] as const;
          const regionKey = REGION_KEYS[region] ?? REGION_KEYS[0];
          const encodedTip = encodeLog(regionKey);
          const tip = t(regionKey);
          if (
            !save.logs.includes(encodedTip) &&
            !save.logs.includes(tip) &&
            !save.logs.includes(t(regionKey, undefined, "zh-CN"))
          ) {
            save.logs.push(encodedTip);
          }
          toast(tip);
        }
      }
    }
    if (
      !moonDeerDialog &&
      !this.freezePreviewAi &&
      !isInOutland(this.x) &&
      shouldTriggerMoonDeerCutscene(save, this.x, this.y, this.onGround)
    ) {
      startMoonDeerCutscene(this);
    }
  }
  returnToCheckpoint() {
    closeTownModals();
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.activeRematch = undefined;
    this.town?.clearTransientCombat(save, this.clock);
    for (const a of allEncounters) {
      if (save.clearedEncounters?.includes(a.id)) {
        this.encountered.add(a.id);
        this.encounterCleared.add(a.id);
        continue;
      }
      if (this.encounterCleared.has(a.id)) continue;
      this.encountered.delete(a.id);
      this.secondWave.delete(a.id);
      for (const e of this.enemies) {
        if (e.arena !== a.id) continue;
        reviveCreature(e, this.clock);
        e.dormant = true;
      }
    }
    this.spawnBosses();
    const cp =
      save.checkpointAt ??
      (save.checkpoint ? stones[save.checkpoint - 1] : { x: 130, y: GROUND_Y });
    this.x = cp.x - (save.checkpointAt ? 0 : save.checkpoint ? 65 : 0);
    this.y = cp.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    if (!isInTown(this.x)) {
      this.applyOutlandBounds(true);
      syncBgm(0);
    }
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.skillSpentAt = -999;
    this.lastMove = undefined;
    this.lastMoveAt = -999;
    this.bindAt = -999;
    this.dashAt = -999;
    this.pickupAt = -999;
    this.airJumps = this.stats.maxAirJumps;
    this.airJumpAt = -999;
    this.dashLungeAt = -999;
    this.healAt = -999;
    this.riposteUntil = -999;
    this.riposteSwingAt = -999;
    this.riposteSwingId = undefined;
    this.speedBoostUntil = -999;
    this.dewShield = 0;
    this.postDashUntil = -999;
    this.wasDashing = false;
    this.springAt.clear();
    this.clearFloats();
    this.clearTransientCombat();
    this.princessTriggered.clear();
    this.brokenProps.clear();
    this.encounterMetrics = undefined;
    this.purgeMirageClones();
    this.bossTrail.clear();
    const cpRoom = Math.min(
      rooms.length - 1,
      Math.max(
        0,
        Math.floor(
          (save.checkpointAt?.x ??
            (save.checkpoint ? stones[save.checkpoint - 1].x : 130)) /
            ROOM_WIDTH,
        ),
      ),
    );
    this.lastRoom = cpRoom;
    this.roomBannerIndex = cpRoom;
    this.roomBannerAt = -999;
    this.windRide = null;
    this.guideCacheAt = -999;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    toast(t("toast.checkpoint"));
  }
  private encounterSeal() {
    const a = this.lockedEncounter;
    if (a) return encounterBounds(a);
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      return this.princess.arena;
    }
    return undefined;
  }

  private handlePrincessEvents(
    p: ElvenPrincess,
    events: readonly PrincessEvent[],
    now: number,
  ) {
    for (const ev of events) {
      switch (ev.kind) {
        case "chant-start":
          sfx.play("princessChant");
          this.spawnFloatText(
            ev.mode === "dual-enchant"
              ? t("princess.dualEnchant")
              : ev.mode === "hybrid"
                ? t("princess.spellBlade")
                : t("princess.dualSeal"),
            p.x,
            p.y - p.lift - 108,
            "#ffe49c",
          );
          break;
        case "chant-complete":
          sfx.play("elfEnchant");
          break;
        case "chant-interrupted":
          this.princessArt?.addBurst({
            kind: "chant-interrupted",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.45,
            color: 0xc292ff,
          });
          this.spawnFloatText(t("float.chantBreak"), ev.x, ev.y - p.lift - 96, "#ffe49c");
          sfx.play("shieldBreak");
          break;
        case "shield-up":
          sfx.play("elfChant");
          this.spawnFloatText(
            t("princess.starShield"),
            ev.x,
            ev.y - p.lift - 92,
            "#f9b8e6",
          );
          break;
        case "shield-break":
          sfx.play("shieldBreak");
          this.spawnFloatText(t("float.starShieldBreak"), ev.x, ev.y - p.lift - 92, "#fff2b8");
          break;
        case "heal":
          this.princessArt?.addBurst({
            kind: "heal",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.55,
            color: 0xffe8a6,
          });
          this.spawnFloatText(
            t("princess.starHeal", { amount: ev.amount }),
            ev.x,
            ev.y - p.lift - 112,
            "#ffe8a6",
          );
          sfx.play("heal");
          break;
        case "melee":
        case "verdict-slash": {
          if (ev.kind === "verdict-slash") {
            this.princessArt?.addBurst({
              kind: "verdict-slash",
              x: ev.x,
              y: ev.y,
              dir: ev.dir,
              born: now,
              dur: 0.36,
              color: 0xf9a4d8,
            });
            sfx.play("princessVerdict");
          } else {
            sfx.play("heavySlash");
          }
          const reach = ev.kind === "verdict-slash" ? 132 : ev.range;
          if (
            Math.abs(this.x - ev.x) <= reach &&
            Math.abs(this.y - ev.y) <= 105
          ) {
            const prevHurtAt = this.hurtAt;
            const parried = this.damage(
              false,
              ev.dir,
              {
                kind: "ground",
                sourceX: ev.x,
                sourceY: ev.y,
                direction: ev.dir,
                instance: `princess:${ev.kind}:${now.toFixed(3)}`,
              },
              ev.kind === "melee",
              ev.damage,
            );
            if (parried && ev.kind === "melee") {
              const pe = parryElvenPrincess(p, now);
              if (pe) {
                this.handlePrincessEvents(p, pe, now);
                this.princessArt?.addBurst({
                  kind: "parried",
                  x: p.x,
                  y: p.y - p.lift,
                  born: now,
                  dur: 0.45,
                  color: 0xfff0b2,
                });
                this.energy = Math.min(100, this.energy + 18);
                sfx.play("parry");
                toast(t("toast.princessParry"));
              }
            } else if (
              !parried &&
              ev.kind === "melee" &&
              ev.enchanted.frost &&
              this.hurtAt !== prevHurtAt
            ) {
              this.chilledUntil = Math.max(this.chilledUntil, now + 2.0);
              this.spawnFloatText(t("float.chill"), this.x, this.y - 76, "#80e8ff");
            }
          }
          break;
        }
        case "parried":
          this.spawnFloatText(
            t("float.parryBreak"),
            ev.x,
            ev.y - p.lift - 102,
            "#fff2b2",
          );
          break;
        case "flame-trail": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `pflame-${++this.projSerial}`,
            kind: "flame-trail",
            x: ev.x,
            y: ev.y,
            radius: 32,
            born: now,
            at: now + 0.5 + d,
            end: now + 1.0 + d,
            hit: false,
            sourceId: p.id,
          });
          break;
        }
        case "frost-nova": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `pfrost-${++this.projSerial}`,
            kind: "frost-pulse",
            x: ev.x,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + d,
            end: now + 0.45 + d,
            hit: false,
            sourceId: p.id,
          });
          break;
        }
        case "storm-bolt": {
          const d = ev.delay ?? 0;
          this.thunderBolts.push({
            id: `pbolt-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            radius: 46,
            born: now,
            at: now + 0.58 + d,
            end: now + 0.86 + d,
            hit: false,
            damage: ev.damage,
          });
          sfx.play("thunderCharge");
          break;
        }
        case "star-prison":
          this.knightSnares.push({
            id: `psnare-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.58,
            end: now + 0.92,
            hit: false,
            sourceId: p.id,
          });
          sfx.play("knightChain");
          break;
        case "star-orb":
          this.projectiles.push({
            id: `porb-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            vy: ev.vy,
            radius: 10,
            born: now,
            life: 2.8,
            arcaneOrb: true,
            sourceId: p.id,
            damage: ev.damage,
            color: 0xf7b0e0,
          });
          sfx.play("spit");
          break;
        case "blade-wave":
          this.projectiles.push({
            id: `pwave-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.dir * ev.speed,
            vy: 0,
            radius: 24,
            born: now,
            life: 1.5,
            elfBladeWave: true,
            enchant: ev.frost ? "frost" : "arcane",
            facing: ev.dir,
            sourceId: p.id,
            damage: ev.damage,
            color: ev.frost ? 0x80e8ff : 0xffe596,
          });
          sfx.play("heavySlash");
          break;
        case "star-pull":
          this.princessArt?.addBurst({
            kind: "star-pull",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.45,
            color: 0xc792ff,
          });
          sfx.play("bind");
          if (
            Math.abs(this.x - ev.x) <= ev.radius &&
            now - this.dashAt >= 0.22 &&
            !this.doll.state.active
          ) {
            this.vx += Math.sign(ev.x - this.x) * 280;
            this.spawnFloatText(t("float.starPull"), this.x, this.y - 76, "#e4bdff");
          }
          break;
        case "arrow-rain": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `prain-${++this.projSerial}`,
            kind: "arrow-rain",
            x: ev.x,
            y: ev.y,
            radius: 44,
            born: now,
            at: now + 0.65 + d,
            end: now + 1.05 + d,
            hit: false,
            sourceId: p.id,
            damage: ev.damage,
          });
          sfx.play("elfArrowRain");
          break;
        }
        case "tactic-callout": {
          const color =
            ev.tag === "parry-read"
              ? "#ff9cc8"
              : ev.tag === "shield-poise"
                ? "#d8b4ff"
                : "#ffe7a3";
          this.spawnFloatText(ev.text, ev.x, ev.y - p.lift - 122, color);
          sfx.play("ui", ev.tag === "parry-read" ? 760 : 660);
          break;
        }
        case "blink-flash":
          this.princessArt?.addBurst({
            kind: "blink-flash",
            fromX: ev.fromX,
            x: ev.toX,
            y: ev.y,
            born: now,
            dur: 0.32,
            color: 0xf7b0e0,
          });
          sfx.play("blink");
          break;
        case "awaken":
          sfx.play("bossRoar");
          sfx.play("princessVerdict");
          this.spawnFloatText(
            t("princess.awaken"),
            ev.x,
            ev.y - p.lift - 115,
            "#f9a4d8",
          );
          toast(t("toast.princessPhase2"));
          if (!reduced) {
            this.hitPause = Math.max(this.hitPause, 0.18);
            this.slowLeft = Math.max(this.slowLeft, 0.3);
            this.skillArt.flash(now, 1);
            if (preferences.shake) this.cameras.main.shake(380, 0.011);
          }
          break;
        case "defeated":
          this.onPrincessDefeated(p, now);
          break;
      }
    }
  }

  private onPrincessDefeated(p: ElvenPrincess, now: number) {
    if (this.princessDefeatOfferAt > 0) return;
    gradeBanner = null;
    recordBestiary(save, "boss:elf-princess");
    const beforeTier = Math.floor(save.beads.length / 20);
    let addedBeads = 0;
    for (let k = 0; k < 10; k++) {
      if (collect(save, `princess-bead-${k}`)) addedBeads++;
    }
    this.checkBeadResonance(beforeTier);
    const legacyEntry =
      "晨星王女 · 艾蕾诺亚：双槽共鸣在晨露剑舞前崩散，王女收起巡庭细剑轻叹：「未借宝具、亦未逾界约之限，单以剑与双咏而论，今夜是你胜了——他日若登云巅王城，再见我真正之锋。」";
    const encodedEntry = encodeLog("log.princessDefeated");
    if (!save.logs.includes(legacyEntry) && !save.logs.includes(encodedEntry)) {
      save.logs.push(encodedEntry);
    }
    if (
      pendingPrincessBoonSeed !== null &&
      !save.pendingBoonSeeds?.includes(pendingPrincessBoonSeed)
    ) {
      save.pendingBoonSeeds = [
        ...(save.pendingBoonSeeds ?? []),
        pendingPrincessBoonSeed,
      ];
    }
    this.hp = this.maxHp;
    this.energy = 100;
    this.effects.burst(p.x, p.y - 45, now, "awaken", reduced);
    sfx.play("victory");
    if (!reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.45);
      this.skillArt.flash(now, 1);
    }
    this.princessDefeatOfferAt = now + 1.1;
    persist();
    syncBgm(0);
    toast(
      addedBeads > 0
        ? t("princess.wonFirst", { beads: addedBeads })
        : t("princess.wonAgain"),
    );
    render();
  }

  private previewPrincessPose?: string;
  private princessCycleAt = -999;

  private stepPreviewLotusPose(now: number) {
    const pose = this.previewLotusPose;
    if (!pose) return;
    const e = this.enemies.find((m) => m.elite === "lotus");
    if (!e) return;
    e.dir = -1;
    e.attackDir = -1;
    if (
      pose === "idle" ||
      pose === "volley-warn" ||
      pose === "snipe-warn" ||
      pose === "snipe-up" ||
      pose === "stagger"
    ) {
      e.y = GROUND_Y;
      e.vx = 0;
      e.vy = 0;
      if (
        pose === "volley-warn" ||
        pose === "snipe-warn" ||
        pose === "snipe-up"
      ) {
        e.phase = "windup";
        e.phaseAt = now - 0.56;
        e.warn = 0.08;
        e.lotusMode = pose === "volley-warn" ? "volley" : "snipe";
        e.lotusAimX = this.x;
        e.lotusAimY = pose === "snipe-up" ? GROUND_Y - 195 : this.y - 34;
      } else if (pose === "stagger") {
        e.phase = "recover";
        e.lotusStaggerUntil = now + 99;
      } else {
        e.phase = "engage";
      }
      return;
    }
    const cycleMap: Record<string, number> = {
      alert: 0.45,
      volley: 0.2,
      snipe: 0.22,
      hop: 0.38,
      pass: 0.48,
      recover: 0.5,
    };
    const cycle = cycleMap[pose];
    if (!cycle) return;
    if (now - this.previewLotusCycleAt >= cycle) {
      this.previewLotusCycleAt = now;
      e.phaseAt = now;
    }
    const u = Math.max(
      0,
      Math.min(1, (now - this.previewLotusCycleAt) / cycle),
    );
    if (pose === "volley" || pose === "snipe") {
      e.phase = "strike";
      e.lotusLastMode = pose;
      e.vx = pose === "snipe" ? 130 : 80;
      e.vy = 0;
      e.y = GROUND_Y;
    } else if (pose === "hop") {
      e.phase = "hop";
      e.y = GROUND_Y - Math.sin(u * Math.PI) * 34;
      e.vx = 280;
      e.vy = u < 0.5 ? -140 : 120;
    } else if (pose === "pass") {
      e.phase = "pass";
      e.y = GROUND_Y - Math.sin(u * Math.PI) * 46;
      e.vx = -290;
      e.vy = u < 0.5 ? -160 : 140;
    } else if (pose === "alert") {
      e.phase = "alert";
      e.vx = 0;
      e.vy = 0;
      e.y = GROUND_Y;
    } else if (pose === "recover") {
      e.phase = "recover";
      e.lotusStaggerUntil = undefined;
      e.vx = 0;
      e.vy = 0;
      e.y = GROUND_Y;
    }
  }

  private stepPreviewPrincessPose(now: number) {
    const p = this.princess;
    const pose = this.previewPrincessPose;
    if (!p || !pose) return;
    const cx = (p.arena.left + p.arena.right) / 2;
    p.x = cx + 70;
    p.facing = -1;
    p.vx = 0;
    p.vy = 0;
    if (pose === "dialog") {
      p.phase = "dialog";
      p.lift = 24;
      return;
    }
    if (
      pose === "chant" ||
      pose === "chant-enchant" ||
      pose === "chant-hybrid" ||
      pose === "chant-spell"
    ) {
      p.phase = "chant";
      p.phaseAt = now - 0.5;
      p.until = now + 99;
      p.lastChantMode = undefined;
      p.chantReleaseAt = -10;
      p.pendingChant =
        pose === "chant-enchant"
          ? {
              mode: "dual-enchant",
              slots: [
                { mode: "enchant", element: "flame", expiresAt: now + 99 },
                { mode: "enchant", element: "storm", expiresAt: now + 99 },
              ],
            }
          : pose === "chant-spell"
            ? {
                mode: "dual-spell",
                slots: [
                  { mode: "spell", element: "starlight", expiresAt: now + 99 },
                  { mode: "spell", element: "storm", expiresAt: now + 99 },
                ],
              }
            : {
                mode: "hybrid",
                slots: [
                  { mode: "enchant", element: "frost", expiresAt: now + 99 },
                  { mode: "spell", element: "flame", expiresAt: now + 99 },
                ],
              };
      p.slots =
        pose === "chant-enchant"
          ? [
              { mode: "enchant", element: "flame", expiresAt: now + 99 },
              { mode: "enchant", element: "storm", expiresAt: now + 99 },
            ]
          : pose === "chant-hybrid" || pose === "chant"
            ? [{ mode: "enchant", element: "frost", expiresAt: now + 99 }, null]
            : [null, null];
      p.lift = pose === "chant-spell" ? 30 : 28;
      return;
    }
    if (
      pose === "enchant-release" ||
      pose === "hybrid-release" ||
      pose === "spell-release"
    ) {
      const mode =
        pose === "enchant-release"
          ? "dual-enchant"
          : pose === "hybrid-release"
            ? "hybrid"
            : "dual-spell";
      p.phase = "stalk";
      p.lastChantMode = mode;
      const pulse = 0.05 + (now % 0.22);
      p.chantReleaseAt = now - pulse;
      p.phaseAt = p.chantReleaseAt;
      if (pose === "enchant-release") {
        p.slots = [
          { mode: "enchant", element: "flame", expiresAt: now + 99 },
          { mode: "enchant", element: "storm", expiresAt: now + 99 },
        ];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.flame.tint,
          PRINCESS_ELEMENTS.storm.tint,
        ];
      } else if (pose === "hybrid-release") {
        p.slots = [
          { mode: "enchant", element: "frost", expiresAt: now + 99 },
          null,
        ];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.frost.tint,
          PRINCESS_ELEMENTS.flame.tint,
        ];
      } else {
        p.slots = [null, null];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.starlight.tint,
          PRINCESS_ELEMENTS.storm.tint,
        ];
      }
      p.lift = pose === "spell-release" ? 26 : 24;
      return;
    }
    if (pose === "bound") {
      p.phase = "bound";
      p.parryStagger = false;
      p.chantInterrupted = false;
      p.until = now + 1.2;
      p.lift = 4;
      return;
    }
    if (pose === "stagger") {
      p.phase = "recover";
      p.parryStagger = true;
      p.chantInterrupted = true;
      p.chantInterruptedAt = now - 0.25;
      p.until = now + 99;
      p.lift = 4;
      return;
    }
    const cycleMap: Record<string, number> = {
      flurry1: 0.28,
      flurry2: 0.28,
      flurry3: 0.3,
      dash: 0.34,
      rise: 0.34,
      awaken: 1.08,
      verdict1: 0.4,
      verdict2: 0.4,
      verdict3: 0.42,
    };
    const cycle = cycleMap[pose];
    if (!cycle) return;
    if (now - this.princessCycleAt >= cycle) {
      this.princessCycleAt = now;
      p.phaseAt = now;
      p.verdictStepAt = now;
    }
    const elapsed = now - this.princessCycleAt;
    if (pose === "flurry1" || pose === "flurry2" || pose === "flurry3") {
      p.phase = "flurry";
      p.comboStep = pose === "flurry1" ? 0 : pose === "flurry2" ? 1 : 2;
      p.vx = p.facing * 260;
      p.lift = 10;
    } else if (pose === "dash") {
      p.phase = "dash";
      p.vx = p.facing * 580;
      p.lift = 10;
    } else if (pose === "rise") {
      p.phase = "rise";
      p.lift = 16 + Math.min(1, elapsed / 0.28) * 58;
      p.vy = -260;
    } else if (pose === "awaken") {
      p.phase = "awaken";
      p.phase2 = true;
      p.lift = 46;
      p.vy = -120;
    } else if (
      pose === "verdict1" ||
      pose === "verdict2" ||
      pose === "verdict3"
    ) {
      p.phase = "verdict";
      p.phase2 = true;
      p.verdictStep = pose === "verdict1" ? 1 : pose === "verdict2" ? 2 : 3;
      p.vx = p.facing * 440;
      p.lift = 22;
    }
  }

  private stepPrincess(now: number, dt: number) {
    const p = this.princess;
    if (!p) return;
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    this.princessTrail = Math.max(pct, this.princessTrail - dt * 18);
    if (p.phase === "defeated") {
      stepElvenPrincess(p, { x: this.x, y: this.y }, dt, now);
      if (this.princessDefeatOfferAt > 0 && now >= this.princessDefeatOfferAt) {
        const seed = pendingPrincessBoonSeed;
        this.princessDefeatOfferAt = -999;
        this.princess = null;
        this.princessArt?.hide();
        pendingPrincessBoonSeed = null;
        syncBgm(0);
        if (seed !== null) offerBoon(0, { exactSeed: seed });
        else render();
      }
      return;
    }
    if (this.freezePreviewAi) {
      this.stepPreviewPrincessPose(now);
      return;
    }
    const events = stepElvenPrincess(
      p,
      {
        x: this.x,
        y: this.y,
        vx: this.vx,
        vy: this.vy,
        onGround: this.onGround,
      },
      dt,
      now,
    );
    this.handlePrincessEvents(p, events, now);
  }

  private onChantInterrupted(e: Enemy, now: number, dir: number) {
    this.drops.push(createDrop("sun-orb", e.x, e.y - 20, e.floor, now, dir));
    this.spawnFloatText(t("float.chantBreak"), e.x, e.y - 76, "#ffe494");
    sfx.play("shieldBreak");
  }

  private stepCombatSystems(now: number, dt: number) {
    const stats = this.stats;
    const seal = this.encounterSeal();
    let bounds: { left: number; right: number };
    if (seal) {
      bounds = seal;
    } else if (isInOutland(this.x)) {
      bounds = { left: OUTLAND_ORIGIN_X + 20, right: OUTLAND_MAX_X - 20 };
    } else if (
      this.town &&
      (isInTown(this.x) || this.town.plane !== "exterior")
    ) {
      const tb = this.town.getBounds(!!save.town?.gateOpened);
      bounds = { left: tb.minX, right: WORLD_WIDTH - 20 };
    } else {
      bounds = { left: 20, right: WORLD_WIDTH - 20 };
    }
    const targets = this.enemies.filter((e) => !e.dormant && e.hp > 0);
    const homingTargets = [
      ...targets,
      ...this.bosses
        .filter((b) => b.hp > 0 && !["sleep", "intro", "defeated"].includes(b.phase))
        .map((b) => ({ x: b.x, y: b.y - 25, hp: b.hp })),
      ...(this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(this.princess.phase)
        ? [{ x: this.princess.x, y: this.princess.y - this.princess.lift, hp: this.princess.hp }]
        : []),
      ...(this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
        ? [{ x: this.morga.x, y: this.morga.y - 36, hp: this.morga.hp }]
        : []),
    ];
    stepProjectiles(this.projectiles, dt, now, bounds, homingTargets, {
      x: this.x,
      y: this.y,
    });
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const propHit = combatProps.find(
        (cp) =>
          !this.brokenProps.has(cp.id) &&
          (!this.lockedEncounter || cp.arenaId === this.lockedEncounter.id) &&
          Math.hypot(p.x - cp.x, p.y - (cp.y - 26)) < p.radius + 24,
      );
      if (propHit) {
        this.triggerProp(propHit.id, now);
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.reflected) {
        let hitSomething = false;
        for (const e of targets) {
          if (e.hp <= 0) continue;
          if (p.hitIds?.includes(e.id)) continue;
          if (Math.hypot(p.x - e.x, p.y - (e.y - 28)) < p.radius + 26) {
            (p.hitIds ??= []).push(e.id);
            const wasAlive = e.hp > 0;
            const dir = Math.sign(p.vx) || 1;
            const wasChanting =
              e.elite === "elf-chanter" &&
              e.phase === "windup" &&
              e.elfChantMode === "buff";
            const breaksShield =
              e.elite === "elf-shield" || isRiftWitch(e)
                ? !!p.armorBreak
                : true;
            let blocked = false;
            let deflected = false;
            for (let k = 0; k < p.damage && e.hp > 0; k++) {
              const r = hurtCreature(
                e,
                now,
                dir,
                k === 0 ? 45 : 12,
                breaksShield,
              );
              if (r === "blocked" || r === "deflected") {
                blocked = k === 0;
                deflected = r === "deflected" && k === 0;
                break;
              }
            }
            this.effects.burst(e.x, e.y - 24, now, "hit", reduced, dir);
            this.skillArt.impact(
              e.x,
              e.y - 24,
              now,
              dir,
              p.crescent ? 0.9 : 0.6,
            );
            if (
              isRiftWitch(e) &&
              e.witchAegisShatterAt !== undefined &&
              Math.abs(e.witchAegisShatterAt - now) < 0.01
            ) {
              sfx.play("shieldBreak");
              this.effects.burst(e.x, e.y - 36, now, "defeat", reduced);
              this.spawnFloatText(t("float.shieldStagger"), e.x, e.y - 84, "#ffd280");
              if (!reduced && preferences.shake)
                this.cameras.main.shake(150, 0.0085);
            }
            if (deflected) {
              sfx.play("elfShieldClang");
              this.spawnFloatText(t("float.hexWeaken"), e.x, e.y - 76, "#e8bdff");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (blocked && e.elite === "elf-shield") {
              sfx.play("elfShieldClang");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (wasChanting && !blocked) {
              this.onChantInterrupted(e, now, dir);
            }
            const brokenLotus =
              !p.crescent && p.lotus && e.elite === "lotus" && e.hp > 0;
            if (brokenLotus) {
              e.cool = Math.max(e.cool, now + 1.6);
              e.lotusMode = undefined;
              e.lotusStaggerUntil = now + 1.15;
              e.phase = "recover";
              e.phaseAt = now;
              sfx.play("shieldBreak");
            }
            this.spawnFloatText(
              p.crescent
                ? t("float.counterBreak")
                : brokenLotus
                  ? t("float.bowReflect")
                  : t("float.reflectDmg", { dmg: p.damage }),
              e.x,
              e.y - 68,
              "#fff0b5",
            );
            if (wasAlive && e.hp <= 0) this.onEnemyDefeated(e, now);
            if (stats.reflectSplash) {
              this.damageEnemiesInRadius(e.x, e.y - 24, 115, 1, 30, now, e.id);
            }
            if (!p.pierce) {
              hitSomething = true;
              break;
            }
          }
        }
        if (!hitSomething) {
          for (const b of this.bosses) {
            const bossWaveId = `boss:${b.id}`;
            if (p.hitIds?.includes(bossWaveId)) continue;
            if (
              b.hp > 0 &&
              !["sleep", "intro", "defeated"].includes(b.phase) &&
              Math.hypot(p.x - b.x, p.y - (b.y - 55)) < p.radius + 44
            ) {
              (p.hitIds ??= []).push(bossWaveId);
              if (hitGuardian(b, now, true, false, Math.max(1, p.damage))) {
                this.effects.burst(
                  b.x,
                  b.y - 55,
                  now,
                  "hit",
                  reduced,
                  Math.sign(p.vx) || 1,
                );
                this.finishBoss(b, false);
              }
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
            }
          }
        }
        if (
          !hitSomething &&
          this.princess &&
          this.princess.hp > 0 &&
          !["dialog", "defeated", "awaken", "blink"].includes(
            this.princess.phase,
          ) &&
          !p.hitIds?.includes(`princess:${this.princess.id}`) &&
          Math.hypot(
            p.x - this.princess.x,
            p.y - (this.princess.y - this.princess.lift - 48),
          ) <
            p.radius + 42
        ) {
          const pr = this.princess;
          (p.hitIds ??= []).push(`princess:${pr.id}`);
          const dir = Math.sign(p.vx) || 1;
          const res = hitElvenPrincess(pr, Math.max(1, p.damage), dir, now, {
            heavy: true,
          });
          this.handlePrincessEvents(pr, res.events, now);
          this.effects.burst(
            pr.x,
            pr.y - pr.lift - 48,
            now,
            "hit",
            reduced,
            dir,
          );
          if (res.defeated) this.onPrincessDefeated(pr, now);
          if (!p.pierce) hitSomething = true;
        }
        if (
          !hitSomething &&
          this.morga &&
          this.morga.hp > 0 &&
          !["sleep", "defeated"].includes(this.morga.phase) &&
          !p.hitIds?.includes(`morga:${this.morga.id}`) &&
          Math.hypot(p.x - this.morga.x, p.y - (this.morga.y - 72)) <
            p.radius + 64
        ) {
          const m = this.morga;
          (p.hitIds ??= []).push(`morga:${m.id}`);
          const dir = Math.sign(p.vx) || 1;
          if (hitMorgaBoss(m, Math.max(1, p.damage), now)) {
            this.effects.burst(m.x, m.y - 72, now, "hit", reduced, dir);
            this.skillArt.impact(m.x, m.y - 72, now, dir, 0.9);
            if (m.hp <= 0) this.onMorgaDefeated(m, now);
          }
          if (!p.pierce) hitSomething = true;
        }
        if (
          !hitSomething &&
          isInTown(p.x) &&
          this.town &&
          (this.town.hasActiveCombat() || this.town.plane === "sewer")
        ) {
          const townProjRes = this.town.applyHeroAttackHit(
            {
              left: p.x - p.radius - 20,
              right: p.x + p.radius + 20,
              top: p.y - p.radius - 20,
              bottom: p.y + p.radius + 20,
            },
            Math.max(1, p.damage),
            p.vx >= 0 ? 1 : -1,
            save,
            !!p.armorBreak || !!p.crescent,
            (id) => {
              if (p.hitIds?.includes(id)) return false;
              (p.hitIds ??= []).push(id);
              return true;
            },
          );
          if (townProjRes.hits > 0) {
            this.effects.burst(
              p.x,
              p.y,
              now,
              "hit",
              reduced,
              p.vx >= 0 ? 1 : -1,
            );
            this.applyTownCombatEvents(townProjRes.events);
            this.applyTownCellarEvents(townProjRes.cellarEvents);
            this.applyTownAssistEvents(townProjRes.assistEvents);
            if (!p.pierce) hitSomething = true;
          }
        }
        if (
          p.id.startsWith("riposte-") &&
          isInTown(p.x) &&
          this.town?.plane === "exterior" &&
          !p.hitIds?.includes("town-bell") &&
          this.town.tryStrikeBell(p.x, p.y, save)
        ) {
          (p.hitIds ??= []).push("town-bell");
          sfx.play("bellToll");
          this.effects.burst(-4230, 505, now, "awaken", reduced);
          toast(t("town.toast.bellWave"));
          persist();
        }
        if (hitSomething) {
          this.projectiles.splice(i, 1);
          continue;
        }
      } else if (
        Math.abs(p.x - this.x) < p.radius + 18 &&
        Math.abs(p.y - (this.y - 32)) < p.radius + 28
      ) {
        const dir = Math.sign(p.vx) || (this.x < p.x ? -1 : 1);
        const parried = this.damage(
          false,
          dir,
          {
            kind: "flying",
            sourceX: p.x,
            sourceY: p.y,
            direction: dir,
            instance: `proj:${p.id}`,
          },
          true,
          p.damage ?? 1,
        );
        if (parried) {
          reflectProjectile(p, now, stats.reflectBonusDamage);
          this.spawnFloatText(t("float.reflect"), p.x, p.y - 26, "#fff2b2");
        } else {
          this.projectiles.splice(i, 1);
        }
      }
    }
    stepGroundWaves(this.groundWaves, dt, now, bounds);
    for (const w of this.groundWaves) {
      if (
        !w.hitPlayer &&
        Math.abs(this.x - w.x) < w.radius &&
        this.y >= w.y - w.height &&
        this.y <= w.y + 36
      ) {
        w.hitPlayer = true;
        const dir = Math.sign(w.vx) || 1;
        const prevHurtAt = this.hurtAt;
        this.damage(
          false,
          dir,
          {
            kind: "ground",
            sourceX: w.x,
            sourceY: w.y,
            direction: dir,
            instance: `wave:${w.id}`,
          },
          false,
        );
        if (w.frostWave && this.hurtAt > prevHurtAt && this.hurtAt === now) {
          this.applyHeroFrost(now);
        }
      }
    }
    stepVenomPools(this.venomPools, now);
    for (const bolt of this.thunderBolts) {
      if (bolt.hit || now < bolt.at || now > bolt.end) continue;
      if (
        Math.abs(this.x - bolt.x) < bolt.radius &&
        this.y > bolt.y - 220 &&
        this.y <= bolt.y + 30
      ) {
        bolt.hit = true;
        this.damage(
          false,
          this.x < bolt.x ? -1 : 1,
          {
            kind: "wave",
            sourceX: bolt.x,
            sourceY: bolt.y,
            direction: this.x < bolt.x ? -1 : 1,
            instance: bolt.id,
          },
          false,
          bolt.damage ?? 1,
        );
      }
    }
    this.thunderBolts = this.thunderBolts.filter((b) => b.end >= now);
    for (const mine of this.lotusMines) {
      if (mine.hit || now < mine.at || now > mine.end) continue;
      mine.hit = true;
      sfx.play("lotusBloom");
      this.effects.burst(mine.x, mine.y - 24, now, "hit", reduced);
      if (!reduced && preferences.shake) this.cameras.main.shake(120, 0.007);
      if (
        Math.abs(this.x - mine.x) < mine.radius &&
        Math.abs(this.y - mine.y) < 88
      ) {
        this.damage(
          false,
          this.x < mine.x ? -1 : 1,
          {
            kind: "wave",
            sourceX: mine.x,
            sourceY: mine.y,
            direction: this.x < mine.x ? -1 : 1,
            instance: mine.id,
          },
          false,
        );
      }
    }
    this.lotusMines = this.lotusMines.filter((m) => m.end >= now);
    for (const s of this.knightSnares) {
      if (s.hit || now < s.at || now > s.end) continue;
      s.hit = true;
      sfx.play("knightChain");
      if (
        !this.doll.state.active &&
        now >= this.snareBreakUntil &&
        now - this.dashAt >= 0.22 &&
        now - this.blinkAt >= 0.12 &&
        Math.abs(this.x - s.x) < s.radius &&
        Math.abs(this.y - s.y) < 78
      ) {
        this.snaredUntil = now + 1.75;
        const queuedMob = this.skills.snapshot().queued;
        if (
          queuedMob === "branch" ||
          queuedMob === "branch2" ||
          queuedMob === "rise" ||
          queuedMob === "rise2"
        ) {
          this.skills.clearBuffer();
        }
        this.vx = 0;
        this.effects.burst(this.x, this.y - 26, now, "hit", reduced);
        this.spawnFloatText(t("float.voidChains"), this.x, this.y - 80, "#e5b8ff");
        const caster = this.enemies.find(
          (e) => e.id === s.sourceId && e.hp > 0,
        );
        if (caster) {
          caster.cool = Math.min(caster.cool, now + 0.12);
        }
        render();
      }
    }
    this.knightSnares = this.knightSnares.filter((s) => s.end >= now);
    for (const h of this.elfHazards) {
      if (h.hit || now < h.at || now > h.end) continue;
      h.hit = true;
      if (h.kind === "arrow-rain") {
        sfx.play("lotusShot");
        this.effects.burst(h.x, h.y - 12, now, "hit", reduced);
      }
      if (
        Math.abs(this.x - h.x) < h.radius &&
        Math.abs(this.y - h.y) < (h.kind === "arrow-rain" ? 130 : 72)
      ) {
        const dir = this.x < h.x ? -1 : 1;
        const prevHp = this.hp;
        const prevHurtAt = this.hurtAt;
        this.damage(
          false,
          dir,
          {
            kind: h.kind === "arrow-rain" ? "flying" : "ground",
            sourceX: h.x,
            sourceY: h.y,
            direction: dir,
            instance: h.id,
          },
          false,
          h.damage ?? 1,
        );
        if (
          h.kind === "frost-pulse" &&
          this.hp < prevHp &&
          this.hurtAt === now &&
          this.hurtAt !== prevHurtAt
        ) {
          this.chilledUntil = Math.max(this.chilledUntil, now + 1.8);
          this.spawnFloatText(t("float.frostSlow"), this.x, this.y - 76, "#9eeeff");
        }
      }
    }
    this.elfHazards = this.elfHazards.filter((h) => h.end >= now);
    for (const h of this.witchHazards) {
      if (h.hit || now < h.at || now > h.end) continue;
      h.hit = true;
      if (h.kind === "witch-bind") {
        if (
          !this.doll.state.active &&
          now >= this.stunImmuneUntil &&
          now - this.dashAt >= 0.22 &&
          now - this.blinkAt >= 0.12 &&
          Math.abs(this.x - h.x) <= h.radius &&
          Math.abs(this.y - h.y) <= 84
        ) {
          this.stunnedUntil = now + WITCH_BIND_DURATION;
          this.stunImmuneUntil = now + WITCH_BIND_DURATION + 3.5;
          this.skills.cancel();
          this.dashAt = -999;
          this.vx = 0;
          this.effects.burst(this.x, this.y - 30, now, "bind", reduced);
          this.spawnFloatText(t("float.snare3s"), this.x, this.y - 84, "#e8bdff");
          toast(t("toast.starSnared"));
          render();
        }
      } else {
        this.effects.burst(h.x, h.y - 24, now, "defeat", reduced);
        this.skillArt.wave(h.x, h.y - 16, now, 1.15, false);
        if (
          Math.abs(this.x - h.x) <= h.radius &&
          Math.abs(this.y - h.y) <= 98
        ) {
          const dir = this.x < h.x ? -1 : 1;
          this.damage(
            false,
            dir,
            {
              kind: "ground",
              sourceX: h.x,
              sourceY: h.y,
              direction: dir,
              instance: h.id,
            },
            false,
            2,
          );
        }
      }
    }
    this.witchHazards = this.witchHazards.filter((h) => h.end >= now);
    const pillarStep = stepFrostPillars(
      this.frostPillars,
      dt,
      now,
      bounds,
      targets,
      { x: this.x, y: this.y },
    );
    for (const ph of pillarStep.hits) {
      const e = ph.enemy;
      if (e.hp <= 0) continue;
      for (let k = 0; k < 2 && e.hp > 0; k++) {
        hurtCreature(e, now, ph.dir, k === 0 ? 65 : 14, true);
      }
      this.effects.burst(e.x, e.y - 30, now, "hit", reduced, ph.dir);
      this.skillArt.impact(e.x, e.y - 30, now, ph.dir, 1);
      if (isFrostWarden(e) && e.hp > 0) {
        e.frostSkill = undefined;
        e.windupDur = undefined;
        e.warn = 0;
        e.token = false;
        e.phase = "recover";
        e.phaseAt = now;
        e.frostStaggerUntil = now + FROST_IMPACT_STAGGER;
        e.cool = Math.max(e.cool, now + FROST_IMPACT_STAGGER);
        this.spawnFloatText(t("float.iceCoreBreak"), e.x, e.y - 84, "#9ef6ff");
        sfx.play("shieldBreak");
        if (!reduced) {
          this.hitPause = Math.max(this.hitPause, 0.08);
          if (preferences.shake) this.cameras.main.shake(150, 0.008);
        }
      } else {
        sfx.play("heavyHit");
        this.spawnFloatText(t("float.iceSmash"), e.x, e.y - 74, "#bfefff");
      }
      if (e.hp <= 0) this.onEnemyDefeated(e, now);
    }
    for (const exp of pillarStep.expired) {
      sfx.play("explode");
      this.effects.burst(exp.x, exp.y - 24, now, "hit", reduced);
      if (
        exp.heroInRange &&
        !this.doll.state.active &&
        now - this.dashAt >= 0.22 &&
        now - this.blinkAt >= 0.12
      ) {
        this.applyHeroFrost(now);
      }
    }
    stepChimeEntities(
      this.chimeBells,
      this.chimeUpdrafts,
      this.chimePulses,
      now,
    );
    stepPrismEntities(this.prismMirrors, this.prismBeams, now);
    for (const pool of this.venomPools) {
      if (
        this.onGround &&
        Math.abs(this.x - pool.x) < pool.radius &&
        Math.abs(this.y - pool.y) < 28 &&
        now - pool.lastTick >= 1.25
      ) {
        pool.lastTick = now;
        this.damage(
          false,
          this.x < pool.x ? -1 : 1,
          {
            kind: "ground",
            sourceX: pool.x,
            sourceY: pool.y,
            direction: this.x < pool.x ? -1 : 1,
            instance: `venom:${pool.id}:${Math.floor(now)}`,
          },
          false,
        );
      }
    }
    const picked = stepDrops(this.drops, { x: this.x, y: this.y }, dt, now);
    for (const d of picked) {
      if (d.kind === "dew-heart") {
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.spawnFloatText(t("float.dewDrop"), d.x, d.y - 30, "#9ef5c8");
          sfx.play("heal");
        } else if (stats.synergyEternalDew && this.dewShield < 1) {
          this.dewShield = 1;
          this.spawnFloatText(t("float.dewShieldPlain"), d.x, d.y - 30, "#a8f7dc");
          sfx.play("shieldBreak");
        } else {
          const prevEnergy = this.energy;
          this.energy = Math.min(100, this.energy + 20);
          const gained = Math.round(this.energy - prevEnergy);
          this.spawnFloatText(
            gained > 0 ? t("float.lightGain", { amount: gained }) : t("float.lightFull"),
            d.x,
            d.y - 30,
            "#e6f5c2",
          );
          sfx.play("drop");
        }
      } else {
        const prevEnergy = this.energy;
        this.energy = Math.min(100, this.energy + 25);
        const gained = Math.round(this.energy - prevEnergy);
        this.spawnFloatText(
          gained > 0 ? t("float.lightGain", { amount: gained }) : t("float.lightFull"),
          d.x,
          d.y - 30,
          "#ffeaa7",
        );
        sfx.play("drop");
      }
    }
  }

  private wakeEncounterWave(a: Encounter, wave: number, now: number) {
    let woke = 0;
    for (const e of this.enemies)
      if (e.arena === a.id && e.wave === wave && e.dormant) {
        e.dormant = false;
        e.phase = "alert";
        e.phaseAt = now;
        e.seenAt = now;
        e.dir = this.x < e.x ? -1 : 1;
        woke++;
      }
    if (woke) sound(300);
  }

  private tickEncounters(now: number) {
    if (this.freezePreviewAi) return;
    const encounterRoomTitle = (room: number) =>
      room === 6 ? term("abyssal-outpost") : room === 7 ? term("abyssal-foundry") : tRoomName(room);
    for (const a of allEncounters) {
      const inside =
        Math.abs(this.x - a.x) <= a.width / 2 && Math.abs(this.y - a.y) <= 160;
      if (!this.encountered.has(a.id)) {
        if (!inside) continue;
        this.encountered.add(a.id);
        this.lockedEncounter = a;
        for (const cp of combatProps) {
          if (cp.arenaId === a.id) this.brokenProps.delete(cp.id);
        }
        if (this.encounterMetrics?.id !== a.id) {
          this.encounterMetrics = {
            id: a.id,
            startedAt: now,
            hits: 0,
            parries: 0,
            maxStreak: this.killStreak,
          };
        }
        this.wakeEncounterWave(a, 1, now);
        toast(
          a.room >= 6
            ? t("encounter.startRift", { room: encounterRoomTitle(a.room) })
            : t("encounter.startVine", { room: encounterRoomTitle(a.room) }),
        );
      } else if (
        inside &&
        !this.encounterCleared.has(a.id) &&
        !this.lockedEncounter
      ) {
        // A fall or death released the vines; stepping back in seals it again.
        this.lockedEncounter = a;
        for (const cp of combatProps) {
          if (cp.arenaId === a.id) this.brokenProps.delete(cp.id);
        }
        if (this.encounterMetrics?.id !== a.id) {
          this.encounterMetrics = {
            id: a.id,
            startedAt: now,
            hits: 0,
            parries: 0,
            maxStreak: this.killStreak,
          };
        }
      }
      const awake = this.enemies.filter((e) => e.arena === a.id && !e.dormant);
      if (!awake.length || awake.some((e) => e.hp > 0)) continue;
      if (!this.secondWave.has(a.id)) {
        this.secondWave.add(a.id);
        this.wakeEncounterWave(a, 2, now);
        toast(t("toast.wave2", { room: encounterRoomTitle(a.room) }));
        continue;
      }
      if (this.encounterCleared.has(a.id)) continue;
      this.encounterCleared.add(a.id);
      const wasAlreadyCleared = save.clearedEncounters?.includes(a.id) ?? false;
      if (!wasAlreadyCleared) {
        save.clearedEncounters = [...(save.clearedEncounters ?? []), a.id];
      }
      this.energy = Math.min(100, this.energy + 20);
      if (this.lockedEncounter?.id === a.id) this.lockedEncounter = undefined;
      this.projectiles = this.projectiles.filter((p) => p.reflected);
      this.groundWaves = [];
      const metrics =
        this.encounterMetrics?.id === a.id
          ? this.encounterMetrics
          : {
              id: a.id,
              startedAt: now - 25,
              hits: 0,
              parries: 0,
              maxStreak: 0,
            };
      this.encounterMetrics = undefined;
      const elapsed = Math.max(1, now - metrics.startedAt);
      const grade: EncounterGrade =
        metrics.hits === 0 ||
        (metrics.hits <= 1 && (metrics.parries >= 2 || elapsed < 26))
          ? "S"
          : metrics.hits <= 2
            ? "A"
            : "B";
      const isNewBest = recordGrade(save, a.id, grade);
      let sBonusText = t("encounter.metrics", { sec: elapsed.toFixed(1), hits: metrics.hits, parries: metrics.parries });
      if (grade === "S") {
        this.energy = Math.min(100, this.energy + 15);
        const beforeTier = Math.floor(save.beads.length / 20);
        let addedBeads = 0;
        for (let k = 0; k < 3; k++) {
          if (collect(save, `grade-${a.id}-${k}`)) addedBeads++;
        }
        if (addedBeads > 0) this.checkBeadResonance(beforeTier);
        sBonusText =
          addedBeads > 0
            ? t("encounter.sBonus", { beads: addedBeads })
            : t("encounter.sBonusDone");
      }
      gradeBanner = {
        room: encounterRoomTitle(a.room),
        grade,
        isNewBest,
        detail: sBonusText,
        until: performance.now() + 4200,
      };
      if (
        a.id === RIFT_GATE_SURFACE.unlockEncounterId &&
        !save.outlandGateUnlocked
      ) {
        save.outlandGateUnlocked = true;
        const legacyGateLog =
          "碎镜长桥暗蚀裂隙：击败维尔与鸦影后，桥心撕开了一道通往魔王先遣外域的隐蔽裂隙门。";
        const encodedGateLog = encodeLog("log.outlandGate");
        if (
          !save.logs.includes(legacyGateLog) &&
          !save.logs.includes(encodedGateLog)
        ) {
          save.logs.push(encodedGateLog);
        }
        toast(t("toast.riftOpened"));
      }
      const isLegion = a.wave2.some((w) => w.elite?.startsWith("elf-"));
      const princessMissing = (save.bestiary["boss:elf-princess"] ?? 0) <= 0;
      if (
        (!wasAlreadyCleared || princessMissing) &&
        isLegion &&
        !this.princessTriggered.has(a.id) &&
        (wasAlreadyCleared || shouldTriggerPrincess())
      ) {
        const princessSeed = !wasAlreadyCleared
          ? computeBoonSeed(allEncounters.indexOf(a) * 19 + 7)
          : null;
        if (
          princessSeed !== null &&
          !save.pendingBoonSeeds?.includes(princessSeed)
        ) {
          save.pendingBoonSeeds = [...(save.pendingBoonSeeds ?? []), princessSeed];
        }
        persist();
        sfx.play("grade");
        this.princessTriggered.add(a.id);
        this.spawnPrincess(
          a.id,
          encounterBounds(a),
          true,
          princessSeed,
        );
        toast(t("toast.princessArrive"));
        continue;
      }
      if (wasAlreadyCleared) {
        persist();
        sfx.play("grade");
        toast(
          a.room >= 6
            ? t("encounter.clearRift", { room: encounterRoomTitle(a.room), grade })
            : t("encounter.clearVine", { room: encounterRoomTitle(a.room), grade }),
        );
        render();
        continue;
      }
      const encounterSeed = computeBoonSeed(allEncounters.indexOf(a) * 19 + 7);
      save.pendingBoonSeeds = [...(save.pendingBoonSeeds ?? []), encounterSeed];
      persist();
      sfx.play("grade");
      toast(
        a.room >= 6
          ? t("encounter.clearRift", { room: encounterRoomTitle(a.room), grade })
          : t("encounter.clearVine", { room: encounterRoomTitle(a.room), grade }),
      );
      offerBoon(0, { exactSeed: encounterSeed });
    }
    if (this.lockedEncounter) {
      const bounds = encounterBounds(this.lockedEncounter);
      for (const e of this.enemies) {
        if (e.arena === this.lockedEncounter.id && !e.dormant && e.hp > 0) {
          e.x = Phaser.Math.Clamp(e.x, bounds.left + 16, bounds.right - 16);
          e.seenAt = Math.max(e.seenAt ?? -Infinity, now);
        }
      }
    }
  }

  private applyTownCombatEvents(events: TownCombatEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "heroHit") {
        const parried = this.damage(
          false,
          ev.direction,
          {
            kind: "ground",
            sourceX: ev.x,
            sourceY: ev.y,
            direction: ev.direction,
            instance: ev.instance,
          },
          true,
          ev.damage,
        );
        if (parried && ev.projId) {
          const reflected = this.town.reflectProjectile(ev.projId);
          if (reflected && ev.projId.startsWith("tballista-")) {
            this.spawnFloatText(t("float.ballistaParry"), this.x, this.y - 84, "#ffe89c");
          }
        } else if (ev.projId) {
          this.town.consumeProjectile(ev.projId);
        } else if (parried && ev.instance) {
          const parryRes = this.town.parryUnit(ev.instance);
          if (parryRes) {
            this.effects.burst(parryRes.x, parryRes.y - 36, this.clock, "awaken", reduced);
            sfx.play("shieldBreak");
            this.spawnFloatText(t("float.townParry"), parryRes.x, parryRes.y - 86, "#ffe494");
            if (!reduced && preferences.shake) this.cameras.main.shake(145, 0.0075);
          }
        }
      } else if (ev.type === "ballistaDestroyed") {
        this.effects.burst(ev.x, ev.y, this.clock, "awaken", reduced);
        this.effects.burst(ev.x, ev.y, this.clock, "hit", reduced);
        if (!reduced && preferences.shake) this.cameras.main.shake(210, 0.01);
        this.spawnFloatText(t("float.ballistaBreak"), ev.x, ev.y - 42, "#ffd98a");
        dirty = true;
      } else if (ev.type === "gateSlam") {
        save.town = { ...(save.town ?? defaultTownSave()), gateOpened: false };
        if (this.x < 108) {
          this.x = 108;
          if (this.safe.x < 108) this.safe = { x: 108, y: GROUND_Y };
          this.vx = Math.max(0, this.vx);
        }
        this.applyOutlandBounds(true);
        syncBgm(0);
        if (!reduced && preferences.shake) this.cameras.main.shake(170, 0.007);
        dirty = true;
      } else if (
        ev.type === "wantedEscalated" ||
        ev.type === "wantedCleared" ||
        ev.type === "captainRepelled"
      ) {
        dirty = true;
      } else if (ev.type === "duelWon") {
        if (ev.signetGranted) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    }
  }

  private applyWestAssassinEvents(events: WestAssassinEvent[], now: number) {
    let dirty = false;
    let needsRender = false;
    for (const ev of events) {
      if (ev.type === "ambushStart") {
        sfx.play("thunderCharge");
        syncBgm(0);
        this.spawnFloatText(
          t("assassin.warn"),
          this.x,
          this.y - 84,
          "#ff6e8a",
        );
        toast(t("toast.westAssassinAppear"));
        dirty = true;
      } else if (ev.type === "delayHold") {
        sfx.play("lotusDraw");
        if (ev.lethal) {
          this.spawnFloatText(
            t("assassin.finalHold"),
            this.x,
            this.y - 88,
            "#ff486c",
          );
          needsRender = true;
        }
      } else if (ev.type === "feintFlash") {
        sfx.play("tone", 640);
        this.effects.burst(
          ev.x - ev.fakeDir * 110,
          ev.y - 34,
          now,
          "dash",
          reduced,
        );
      } else if (ev.type === "telegraph") {
        sfx.play("tone", ev.lethal ? 1320 : 1140);
      } else if (ev.type === "strike") {
        const guard = this.skills.active;
        const parried =
          !this.doll.state.active &&
          guard?.skill === "parry" &&
          guard.age < WEST_ASSASSIN_PARRY_WINDOW;
        if (parried) {
          this.parried(true);
          sfx.play("tone", 680 + ev.slashNo * 42);
          const parryNum = this.town.westAssassin.parryCount + 1;
          this.spawnFloatText(
            ev.slashNo === ev.total && parryNum === ev.total
              ? t("assassin.perfect20")
              : t("assassin.parryCount", { cur: parryNum, total: ev.total }),
            this.x,
            this.y - 82,
            "#ffe89c",
          );
          const retreatEv = this.town.recordWestAssassinSlash(true, save);
          needsRender = true;
          if (retreatEv && retreatEv.type === "retreat") {
            sfx.play("victory");
            this.effects.burst(this.x, this.y - 34, now, "awaken", reduced);
            toast(retreatEv.message);
            dirty = true;
          }
        } else {
          if (!ev.lethal && this.dewShield > 0) {
            this.dewShield -= 1;
            this.assassinHurtAt = now;
            this.skills.cancel();
            this.attackAt = -999;
            this.effects.burst(this.x, this.y - 30, now, "hit", reduced);
            sfx.play("shieldBreak");
            this.spawnFloatText(
              t("float.dewShieldBlock"),
              this.x,
              this.y - 80,
              "#a6f4e4",
            );
          } else if (now - this.assassinHurtAt >= 0.08) {
            this.skills.cancel();
            this.attackAt = -999;
            this.hp = Math.max(0, this.hp - ev.damage);
            this.assassinHurtAt = this.hurtAt = now;
            this.hitDirection = ev.dir;
            this.effects.burst(this.x, this.y - 30, now, "hurt", reduced);
            this.skillArt.impact(this.x, this.y - 32, now, ev.dir, 1);
            sfx.play("hurt");
            this.spawnFloatText(
              ev.lethal
                ? t("assassin.lethalHit")
                : ev.baitedWhiff
                  ? t("assassin.baitedHit")
                  : t("assassin.slashHit", { dmg: ev.damage, no: ev.slashNo, total: ev.total }),
              this.x,
              this.y - 80,
              ev.baitedWhiff || ev.lethal ? "#ff264e" : "#ff4a6a",
            );
            if (!reduced && preferences.shake) {
              this.cameras.main.shake(
                ev.baitedWhiff || ev.lethal ? 220 : 155,
                ev.baitedWhiff || ev.lethal ? 0.012 : 0.0085,
              );
            }
          }
          if (this.hp <= 0) {
            const slain = this.town.handleWestAssassinDefeat(save);
            this.x = slain.x;
            this.y = slain.y;
            this.facing = -1;
            this.hp = this.maxHp;
            this.energy = 100;
            this.vx = 0;
            this.vy = 0;
            this.onGround = true;
            this.groundIndex = -1;
            this.safe = { x: slain.x, y: slain.y };
            this.clearTransientCombat();
            this.hurtAt = -999;
            this.chilledUntil = -999;
            this.snaredUntil = -999;
            this.frozenUntil = -999;
            this.applyOutlandBounds(true);
            persist();
            syncBgm(0);
            toast(slain.message);
            render();
            return;
          }
          const retreatEv = this.town.recordWestAssassinSlash(false, save);
          needsRender = true;
          if (retreatEv && retreatEv.type === "retreat") {
            sfx.play("victory");
            this.effects.burst(this.x, this.y - 34, now, "awaken", reduced);
            toast(retreatEv.message);
            dirty = true;
          }
        }
      } else if (ev.type === "disengage") {
        toast(ev.message);
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    } else if (needsRender) {
      render();
    }
  }

  private applyTownCellarEvents(events: CellarEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "heroHit") {
        this.damage(
          false,
          ev.direction,
          {
            kind: "ground",
            sourceX: ev.x,
            sourceY: ev.y,
            direction: ev.direction,
            instance: ev.instance,
          },
          true,
          ev.damage,
        );
      } else if (ev.type === "cleared") {
        sfx.play("boon");
        toast(t("toast.cellarDone"));
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      render();
    }
  }

  private applyTownStealthEvents(events: StealthEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "suspicionAlarm") {
        sfx.play("bossWarn");
        dirty = true;
      } else if (ev.type === "scryComplete") {
        this.effects.burst(
          ev.spot.targetX,
          ev.spot.targetY,
          this.clock,
          "collect",
          reduced,
        );
        openTownScryDialog(ev.spot, ev.intelAdded);
        dirty = true;
      } else if (ev.type === "missingMirrorHint") {
        toast(t("town.toast.missingMirror", { spot: tScryLabel(ev.spot.id, ev.spot.label) }));
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    }
  }

  private applyTownAssistEvents(events: AssistEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "eastAssistWon") {
        sfx.play("boon");
        this.hp = Math.min(this.maxHp, this.hp + 1);
        toast(
          ev.signetGranted
            ? t("town.toast.eastAssistSignet", { coins: ev.coins, rep: ev.rep })
            : t("town.toast.eastAssist", { coins: ev.coins, rep: ev.rep }),
        );
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      render();
    }
  }

  private tickRespawns(now: number) {
    let prunedMirage = false;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const m = this.enemies[i];
      if (m.mirageOf && m.hp <= 0 && now - m.diedAt > 1.25) {
        this.enemies.splice(i, 1);
        prunedMirage = true;
      }
    }
    if (prunedMirage) {
      this.creatures?.prune(new Set(this.enemies.map((e) => e.id)));
    }
    let nearby = this.enemies.filter(
      (e) => e.wild && e.hp > 0 && !e.dormant && Math.abs(e.x - this.x) < 1200,
    ).length;
    for (const e of this.enemies) {
      if (!e.ambient || e.hp > 0 || e.dormant) continue;
      if (e.respawnAt === undefined || now < e.respawnAt) continue;
      // Never materialise an enemy on top of the player, or crowd the arena.
      if (Math.abs(e.x - this.x) < 900 || nearby >= 6) {
        e.respawnAt = now + 3;
        continue;
      }
      if (e.elite && !e.mirageOf) {
        const room = e.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
        e.maxHp = computeEliteMaxHp(
          creatureTuning(e).baseHp,
          e.elite,
          save.difficulty,
          room,
        );
      }
      reviveCreature(e, now);
      nearby++;
    }
  }

  damage(
    fall: boolean,
    direction = 0,
    hit?: HitContext,
    parryable = true,
    amount = 1,
  ) {
    const guard = this.skills.active;
    if (
      !fall &&
      parryable &&
      !this.doll.state.active &&
      guard?.skill === "parry" &&
      guard.age < PARRY_WINDOW
    ) {
      this.parried();
      return true;
    }
    if (
      !fall &&
      (this.doll.state.active ||
        this.clock < this.invulnUntil ||
        this.clock - this.hurtAt < 1.5 ||
        this.clock - this.dashAt < 0.22 ||
        // Gone for an instant: nothing can touch a blink.
        this.clock - this.blinkAt < 0.12 ||
        // A parry covers the rest of the same volley.
        this.clock - this.parryAt < 0.35 ||
        (hit && hit.instance === this.doll.state.instance))
    )
      return;
    if (!fall && this.dewShield > 0) {
      this.dewShield = 0;
      this.invulnUntil = Math.max(this.invulnUntil, this.clock + 0.9);
      this.effects.burst(this.x, this.y - 30, this.clock, "collect", reduced);
      this.spawnFloatText(t("float.dewShieldBlock"), this.x, this.y - 76, "#a8f7dc");
      sfx.play("shieldBreak");
      return;
    }
    this.skills.cancel();

    this.attackAt = -999;
    this.hp = Math.max(0, this.hp - amount);
    if (this.encounterMetrics) this.encounterMetrics.hits++;
    this.hitDirection = hit?.direction ?? direction;
    this.hurtAt = this.clock;
    this.effects.burst(this.x, this.y - 30, this.clock, "hurt", reduced);
    sfx.play("hurt");
    if (!reduced) {
      // Being hit stops the world for a beat, too.
      this.hitPause = Math.max(this.hitPause, 0.07);
      if (preferences.shake) this.cameras.main.shake(160, 0.007);
    }
    if (this.hp <= 0) {
      const lostPrincessBoonSeed = this.princess
        ? pendingPrincessBoonSeed
        : null;
      const failedEncounter = this.lockedEncounter;
      this.lockedEncounter = undefined;
      this.clearTransientCombat();
      this.purgeMirageClones();
      this.encounterMetrics = undefined;
      if (failedEncounter && !this.encounterCleared.has(failedEncounter.id)) {
        this.encountered.delete(failedEncounter.id);
        this.secondWave.delete(failedEncounter.id);
        for (const e of this.enemies) {
          if (e.arena !== failedEncounter.id) continue;
          reviveCreature(e, this.clock);
          e.dormant = true;
        }
      }
      this.dewShield = 0;
      this.airJumps = this.stats.maxAirJumps;
      this.skills.reset();
      this.doll.reset();
      this.art.defeat(this.x, this.y, this.clock, this.facing);
      this.art.actor.reset();
      if (isInTown(this.x) && this.town) {
        const townDefeat = this.town.handleDefeat(save);
        save.town = {
          ...(save.town ?? defaultTownSave()),
          plane: this.town.plane,
        };
        this.x = townDefeat.x;
        this.y = townDefeat.y;
        this.applyOutlandBounds(true);
        this.hp = this.maxHp;
        this.energy = 100;
        this.safe = { x: this.x, y: this.y };
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.hurtAt = -999;
        this.chilledUntil = -999;
        this.snaredUntil = -999;
        this.frozenUntil = -999;
        persist();
        syncBgm(0);
        toast(
          townDefeat.reason === "duel"
            ? t("town.toast.duelLost")
            : townDefeat.reason === "rescue"
              ? t("town.toast.cellarRescue")
              : townDefeat.reason === "paid"
                ? t("town.toast.bailoutPaid", { paid: townDefeat.bailPaid })
                : townDefeat.reason === "signet-waived"
                  ? t("town.toast.bailoutFree")
                  : t("town.toast.bailoutBroke"),
        );
        return;
      }
      const wasInOutlandDeath = isInOutland(this.x);
      if (save.town?.pendingTemper) {
        save.town.pendingTemper = false;
      }
      const fightingMorga =
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase);
      const arena = this.arenaBoss;
      const cp = wasInOutlandDeath
        ? fightingMorga
          ? { x: OUTLAND_BOSS_ARENA.right - 80, y: OUTLAND_B2_Y }
          : this.y >= 1520
            ? { x: 44820, y: OUTLAND_B2_Y }
            : OUTLAND_ENTRY
        : arena
          ? { x: arena.arena.left + 80, y: arena.arena.y }
          : (save.checkpointAt ??
            (save.checkpoint
              ? stones[save.checkpoint - 1]
              : { x: 130, y: GROUND_Y }));
      if (arena) this.spawnBosses();
      else {
        this.activeRematch = undefined;
        this.spawnBosses();
      }
      this.x =
        cp.x -
        (wasInOutlandDeath || arena || save.checkpointAt ? 0 : 65);
      this.y = cp.y;
      if (wasInOutlandDeath) this.applyOutlandBounds(true);
      this.snaredUntil = -999;
      this.snareBreakUntil = -999;
      this.snareStruggleAt = -999;
      this.snareBreakAt = -999;
      this.chilledUntil = -999;
      this.deflectedUntil = -999;
      this.deflectedAt = -999;
      this.stunnedUntil = -999;
      this.stunImmuneUntil = -999;
      this.frozenUntil = -999;
      this.freezeImmuneUntil = -999;
      this.freezeStruggleAt = -999;
      this.freezeBreakAt = -999;
      this.freezeStruggleCount = 0;
      this.hp = this.maxHp;
      this.energy = 100;
      this.safe = { x: this.x, y: this.y };
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.groundIndex = -1;
      this.hurtAt = -999;
      this.blinkAt = -999;
      this.parryAt = -999;
      this.invulnUntil = this.clock + 1.5;
      toast(t("toast.stoneRespawn"));
      if (
        lostPrincessBoonSeed !== null &&
        !save.pendingBoonSeeds?.includes(lostPrincessBoonSeed)
      ) {
        save.pendingBoonSeeds = [
          ...(save.pendingBoonSeeds ?? []),
          lostPrincessBoonSeed,
        ];
      }
      if (lostPrincessBoonSeed !== null) {
        persist();
        offerBoon(0, { exactSeed: lostPrincessBoonSeed });
      }
    } else if (fall) {
      this.lockedEncounter = undefined;
      this.doll.reset();
      this.art.actor.reset();
      this.vx = 0;
      this.x = this.safe.x;
      this.y = this.safe.y;
      this.airJumps = this.stats.maxAirJumps;
      this.jumpCuttable = false;
      this.onGround = false;
      this.groundIndex = -1;
      toast(t("toast.windRescue"));
    } else {
      const impact = hit ?? {
        kind: "ground",
        sourceX: this.x - direction,
        sourceY: this.y,
        direction: Math.sign(direction) || -this.facing,
        instance: `hit:${++this.hitSerial}`,
      };
      this.doll.start(impact);
      this.vx = this.doll.state.direction * this.doll.profile.horizontal;
      this.vy = -this.doll.profile.upward;
      this.onGround = false;
      this.groundIndex = -1;

      this.attackAt = -999;
      const accumulator = this.accumulator;
      this.clearInput();
      this.accumulator = accumulator;
    }
    this.vy = fall ? 0 : this.vy;
    this.lastGround = -999;
    persist();
  }
  draw(frameDt = 0) {
    const inOutDraw = isInOutland(this.x);
    const inTownDraw =
      !!this.town && (isInTown(this.x) || this.town.plane !== "exterior");
    const townCameraOpen =
      inTownDraw || (!!save.town?.gateOpened && this.x < 720);
    this.applyOutlandBounds();
    const cam = this.cameras.main;
    const vw = this.scale.width,
      vh = this.scale.height;
    const effectTime =
      mode === "end" && !reduced
        ? this.clock + Math.min(2.2, (performance.now() - this.endingAt) / 1000)
        : this.clock;
    const inCombat = !!(this.arena || this.lockedEncounter);
    const lookDown =
      this.onGround &&
      this.y <
        (inOutDraw
          ? outlandFloorAt(this.x, this.y)
          : inTownDraw
            ? TOWN_STREET_Y
            : GROUND_Y) -
          40 &&
      Math.abs(this.vx) < 25 &&
      this.downHoldAt >= 0 &&
      this.clock - this.downHoldAt > 0.22;
    const gazingElven =
      !inOutDraw &&
      !inTownDraw &&
      this.clock < this.elvenGazeUntil &&
      Math.abs(this.x - ELVEN_SKY_GATE.x) < 620;
    const inElvenSummit =
      !inOutDraw && !inTownDraw && isInElvenGateSummitZone(this.x, this.y);
    const encounter = this.lockedEncounter
      ? {
          ...encounterBounds(this.lockedEncounter),
          floor: this.lockedEncounter.y,
        }
      : undefined;
    const groundPlatform =
      this.onGround && this.groundIndex >= 0
        ? this.activePlatforms()[this.groundIndex]
        : undefined;
    const groundY = groundPlatform
      ? (groundPlatform.baseY ?? groundPlatform.y)
      : undefined;
    const townLimits = townCameraOpen
      ? this.town.getCameraLimits(!!save.town?.gateOpened)
      : null;
    const frame = this.framing.update(
      mode === "end"
        ? {
            x: this.x,
            y: this.y,
            vx: 0,
            vy: 0,
            onGround: this.onGround,
            clock: effectTime,
            dashAt: this.dashAt,
            attackAt: this.attackAt,
          }
        : {
            x: this.x,
            y: this.y,
            vx: this.vx,
            vy: this.vy,
            onGround: this.onGround,
            groundY,
            clock: this.clock,
            dashAt: this.dashAt,
            attackAt: this.attackAt,
            strikeAt: this.strikeAt,
            arena: this.arena,
            encounter,
            lookDown,
            lookUp: gazingElven ? 780 : inElvenSummit ? 78 : 0,
            minY:
              gazingElven || inElvenSummit
                ? -440
                : townCameraOpen
                  ? -220
                  : -120,
          },
      vw,
      vh,
      pixelRatio() * Math.max(0.65, Math.min(1.35, vh / pixelRatio() / 740)),
      inOutDraw
        ? OUTLAND_MAX_X
        : townLimits
          ? townLimits.worldWidth
          : WORLD_WIDTH,
      inOutDraw
        ? OUTLAND_B2_Y
        : townLimits
          ? townLimits.floorY
          : GROUND_Y,
      reduced,
      inOutDraw ? OUTLAND_ORIGIN_X : townLimits ? townLimits.minX : 0,
    );
    const jolt = (this.clock - this.punchAt) / 0.24;
    const zoom =
      frame.zoom *
      (1 +
        (reduced || jolt < 0 || jolt >= 1
          ? 0
          : this.punchPower * (1 - jolt) ** 2));
    cam.setZoom(zoom);
    // Push in toward the hero rather than the corner of the view.
    const pull = 1 - frame.zoom / zoom;
    cam.scrollX = frame.x + (this.x - frame.x) * pull;
    cam.scrollY = frame.y + (this.y - 30 - frame.y) * pull;
    const viewW = vw / cam.zoom;
    const bg = this.bg;
    bg.setPosition(cam.scrollX, cam.scrollY).setScale(1 / cam.zoom);
    bg.clear();
    this.updateAttention();
    const visualTheme = inOutDraw
      ? outlandVisualTheme(this.x, this.y)
      : worldXVisualTheme(this.x);
    const canopyWindDir =
      (this.windTurns["wind-glide-4"] ?? -1) > this.clock ? -1 : 1;
    if (!this.terrainPreviewMode) {
      this.support = groundPlatform
        ? {
            id: `${isInTown(this.x) ? (this.town?.plane ?? "town") : "world"}-${this.groundIndex}`,
            x: groundPlatform.x,
            y: groundPlatform.y,
            left: groundPlatform.x,
            right: groundPlatform.x + groundPlatform.w,
            slope: groundPlatform.slope,
            heightAt:
              groundPlatform.slope || groundPlatform.steps
                ? (wx: number) => samplePlatformHeight(groundPlatform, wx)
                : undefined,
          }
        : undefined;
    }
    this.art.draw(
      this,
      cam,
      this.region,
      vw,
      vh,
      reduced,
      mode === "title" || !this.started,
      !inTownDraw && quality !== "soft",
      inCombat,
      visualTheme,
      canopyWindDir,
      {
        elevatorActive: !!save.outlandSeal,
        bossPhase2: !!this.morga?.phase2,
      },
      {
        pulseAge: this.clock - this.elvenGatePulseAt,
        royalResonance:
          (save.bestiary["boss:elf-princess"] ?? 0) > 0 ||
          save.outlandSeal === true ||
          save.moonMirror === true,
      },
      {
        intelStance: save.town?.intelStance,
      },
    );
    if (!this.started || mode === "title") {
      this.town?.setVisible(false);
    } else {
      this.town?.setVisible(true);
      this.town?.step(
        Math.min(0.05, Math.max(0, frameDt)),
        effectTime,
        this.x,
        this.y,
        cam,
        vw,
        vh,
        save,
      );
    }
    this.effects.draw(effectTime, this, reduced);
    this.skillArt.draw(
      this.clock,
      this,
      this.skillPose,
      reduced,
      this.started && mode !== "title",
      this.training && this.x < 1100,
    );
    this.bosses.forEach((b, i) =>
      this.guardianArts[i]?.draw(
        b,
        this.clock,
        this.started && mode !== "title" && Math.abs(this.x - b.arena.x) < 1800,
        reduced,
        { id: "hero", x: this.x, y: this.y, threat: true },
      ),
    );
    if (this.princess && this.started && mode !== "title") {
      this.princessArt ??= new PrincessArt(this);
      this.princessArt.draw(
        this.princess,
        { id: "hero", x: this.x, y: this.y, threat: true },
        this.clock,
        reduced,
      );
    } else {
      this.princessArt?.hide();
    }
    if (this.morga && this.started && mode !== "title" && inOutDraw) {
      this.morgaArt ??= new MorgaArt(this);
      this.morgaArt.draw(
        this.morga,
        this.clock,
        this.y >= 1300 && Math.abs(this.x - this.morga.x) < 1800,
        reduced,
        viewW,
        { id: "hero", x: this.x, y: this.y, threat: true },
      );
    } else {
      this.morgaArt?.hide();
    }
    this.guideArt.draw(
      this.clock,
      cam,
      this,
      this.nextGuideStep,
      this.started &&
        mode !== "title" &&
        this.guideEnabled &&
        this.guideObjective.id !== "final-rest" &&
        !(
          this.label.visible &&
          Math.hypot(
            this.x - this.guideObjective.x,
            this.y - this.guideObjective.y,
          ) < 120
        ),
      reduced,
    );
    this.windArt.draw(
      this.clock,
      cam,
      this,
      reduced,
      this.started && mode !== "title",
      this.windTurns,
      inCombat,
    );
    this.creatures.draw(
      this.enemies,
      this.clock,
      cam,
      reduced,
      this.started && mode !== "title",
      this.x,
      this.y,
    );
    const g = this.g;
    const cg = this.combatG;
    g.setVisible(this.started && mode !== "title");
    cg.setVisible(this.started && mode !== "title");
    if (!this.started || mode === "title") {
      cg.clear();
      this.moonDeerG?.clear().setVisible(false);
      this.moonDeerAir?.clear().setVisible(false);
      this.terrainG?.clear().setVisible(false);
      this.texts.forEach((t) => t.setVisible(false));
      return;
    }
    this.usedTexts.clear();
    g.clear();
    cg.clear();
    const worldText = (
      text: string,
      x: number,
      y: number,
      size: number,
      color: number,
    ) => this.worldText(text, x, y, size, color);
    drawWorldInteractables(g, {
      camScrollX: cam.scrollX,
      viewW,
      clock: this.clock,
      reduced,
      x: this.x,
      y: this.y,
      training: this.training,
      save,
      gateOpen,
      lockedEncounter: this.lockedEncounter,
      bosses: this.bosses,
      bossCleared,
      beads: this.beads,
      collected: this.collected,
      springAt: this.springAt,
      brokenProps: this.brokenProps,
      worldText,
    });
    drawCombatHazards(cg, {
      clock: this.clock,
      reduced,
      x: this.x,
      y: this.y,
      dollRecoveryActive: !!(
        this.doll.state.active &&
        this.doll.state.recoverReady &&
        !this.doll.state.recovered
      ),
      venomPools: this.venomPools,
      thunderBolts: this.thunderBolts,
      lotusMines: this.lotusMines,
      knightSnares: this.knightSnares,
      elfHazards: this.elfHazards,
      witchHazards: this.witchHazards,
      frostPillars: this.frostPillars,
      chimeBells: this.chimeBells,
      chimeUpdrafts: this.chimeUpdrafts,
      chimePulses: this.chimePulses,
      chimeChordWarning: this.enemies.some(
        (e) =>
          e.hp > 0 &&
          isChimeSylph(e) &&
          e.phase === "windup" &&
          e.chimeSkill === "chord",
      ),
      prismMirrors: this.prismMirrors,
      prismBeams: this.prismBeams,
      prismPreviewBeams: this.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            isPrismWeaver(e) &&
            e.phase === "windup" &&
            e.prismSkill === "beam" &&
            e.bound <= this.clock,
        )
        .map((e): PrismPreviewBeam => {
          const sx = e.x + e.attackDir * 24;
          const sy = e.y - 34;
          const tx = e.prismTargetX ?? this.x;
          const ty = e.prismTargetY ?? this.y - 32;
          const active = this.prismMirrors.filter(
            (m) => m.sourceId === e.id && this.clock < m.expiresAt,
          );
          const res = computePrismBeamPath({ x: sx, y: sy }, active, {
            x: tx,
            y: ty,
          });
          return {
            points: res.points,
            progress: Math.max(0, Math.min(1, 1 - e.warn / PRISM_BEAM_WINDUP)),
            hitsWeaver: res.hitsWeaver,
            reflectedCount: res.reflectedCount,
          };
        }),
      groundWaves: this.groundWaves,
      projectiles: this.projectiles,
      drops: this.drops,
      worldText,
    });
    if (this.abyssPrisms.length > 0) {
      drawAbyssPrisms(cg, this.abyssPrisms, this.enemies, this.clock, reduced);
    }
    if (moonDeerStage && this.started && !inOutDraw) {
      this.moonDeerG ??= this.add.graphics().setDepth(6);
      this.moonDeerAir ??= this.add
        .graphics()
        .setDepth(6.4)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.moonDeerG.setVisible(true);
      this.moonDeerAir.setVisible(true);
      drawMoonDeerCutscene(
        this.moonDeerG,
        this.moonDeerAir,
        this.clock,
        reduced,
        moonDeerStage,
      );
    } else if (this.moonDeerG && this.moonDeerAir) {
      this.moonDeerG.clear().setVisible(false);
      this.moonDeerAir.clear().setVisible(false);
    }
    if (this.terrainPreviewMode) {
      const tg = (this.terrainG ??= this.add.graphics().setDepth(4));
      tg.clear();
      tg.setVisible(true);
      const tm = this.terrainPreviewMode;
      if (tm === "steps") {
        tg.fillStyle(0x284e4a, 0.94);
        tg.lineStyle(2, 0x9bd4b5, 0.9);
        tg.fillRect(820, GROUND_Y - 14, 96, 18);
        tg.strokeRect(820, GROUND_Y - 14, 96, 18);
        tg.fillRect(868, GROUND_Y - 28, 84, 14);
        tg.strokeRect(868, GROUND_Y - 28, 84, 14);
      } else if (tm === "slope") {
        tg.fillStyle(0x284e4a, 0.94);
        tg.lineStyle(2, 0x9bd4b5, 0.9);
        const y0 = GROUND_Y + 28,
          y1 = GROUND_Y - 36;
        tg.beginPath();
        tg.moveTo(730, GROUND_Y + 4);
        tg.lineTo(730, y0);
        tg.lineTo(950, y1);
        tg.lineTo(950, GROUND_Y + 4);
        tg.closePath();
        tg.fillPath();
        tg.strokePath();
      } else if (tm === "edge") {
        tg.fillStyle(0x0f2426, 0.95);
        tg.fillRect(860, GROUND_Y - 2, 180, 90);
        tg.fillStyle(0x2d5852, 0.96);
        tg.lineStyle(2.2, 0xb8ebd0, 0.9);
        tg.fillRect(730, GROUND_Y - 18, 130, 22);
        tg.strokeRect(730, GROUND_Y - 18, 130, 22);
      } else if (tm === "wall") {
        tg.fillStyle(0x244744, 0.96);
        tg.lineStyle(2.2, 0xa8e0c2, 0.9);
        tg.fillRect(860, GROUND_Y - 220, 44, 220);
        tg.strokeRect(860, GROUND_Y - 220, 44, 220);
      }
    } else if (this.terrainG) {
      this.terrainG.clear().setVisible(false);
    }
    const nowReal = performance.now();
    this.floats = this.floats.filter((f) => {
      const age = (nowReal - f.born) / 850;
      if (age >= 1) {
        f.text.destroy();
        return false;
      }
      f.text.setPosition(f.x, f.y - age * 36);
      f.text.setAlpha(1 - age * age);
      return true;
    });
    this.texts.forEach((t, key) => t.setVisible(this.usedTexts.has(key)));
  }
  // Text is rendered through a tiny cached pool, so scene redraws do not allocate objects.
  texts = new Map<string, Phaser.GameObjects.Text>();
  worldText(text: string, x: number, y: number, size: number, color: number) {
    const key = `${text}-${x}-${y}`;
    this.usedTexts.add(key);
    if (!this.texts.has(key))
      this.texts.set(
        key,
        this.add
          .text(x, y, text, {
            fontFamily: "Georgia",
            fontSize: `${size}px`,
            color: `#${color.toString(16).padStart(6, "0")}`,
            stroke: "#0c2224",
            strokeThickness: 2,
            letterSpacing: 3,
          })
          .setResolution(pixelRatio())
          .setDepth(2),
      );
  }
}
export const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "game",
  backgroundColor: "#163c37",
  antialias: true,
  fps: { smoothStep: false },
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * pixelRatio(),
    height: window.innerHeight * pixelRatio(),
    zoom: 1 / pixelRatio(),
  },
  scene: Journey,
  input: { keyboard: true },
  render: { pixelArt: false },
});
window.addEventListener("resize", () => {
  game.scale.setZoom(1 / pixelRatio());
  game.scale.resize(
    window.innerWidth * pixelRatio(),
    window.innerHeight * pixelRatio(),
  );
});

if (import.meta.env.DEV || import.meta.env.MODE === "verification")
  Object.defineProperty(window, "dewlight", {
    value: game,
    configurable: true,
  });
