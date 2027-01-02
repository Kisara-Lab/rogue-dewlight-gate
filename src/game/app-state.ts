import type { BgmCue, BgmTrackId } from "../bgm.ts";
import { BgmPlayer, resolveBgmCue } from "../bgm.ts";
import type { BoonDef } from "../boons.ts";
import type { DewGuardian, Difficulty } from "../boss.ts";
import type { CodexCategoryId } from "../codex-data.ts";
import type { BossId } from "../content/bosses.ts";
import { BOSSES } from "../content/bosses.ts";
import type { Effects } from "../effects.ts";
import type { SkillBlock, SkillInput } from "@kisara-lab/action-skill";
import type { MoveId, SkillId, SkillPose } from "../content/skills.ts";
import type { DialogueState } from "../dialogue.ts";
import type { HeroPose } from "../hero-aura.ts";
import {
  detectBrowserLocale,
  languageTag,
  getLocale,
  normalizeLocale,
  onLocaleChange,
  setLocale,
  t,
  type Locale,
} from "../i18n/index.ts";
import type { MoonDeerStageState } from "../moon-deer-art.ts";
import type { MorgaBoss } from "../morga-boss.ts";
import type { GuideObjective } from "../navigation.ts";
import { isInOutland } from "../outland-level.ts";
import { PREFERENCES_STORAGE_KEY, parsePreferences, type Preferences } from "../preferences.ts";
import type { ElvenPrincess } from "../princess.ts";
import { SfxEngine } from "../sfx.ts";
import {
  canWriteSaveRevision,
  defaultTownSave,
  fresh,
  KEY,
  parseSave,
  writeSaveSnapshot,
  type EncounterGrade,
  type Save,
} from "../state.ts";
import type { TownShopId } from "../town/economy.ts";
import { isInTown } from "../town/level.ts";
import type { TownPortraitKind } from "../town/portraits.ts";
import type { TownController } from "../town/controller.ts";
import type { WebGPUCompositor } from "../webgpu.ts";
import { canCoordinateSaves, readSaveRaw, stageExitSave, withSaveLock } from "./save-lock.ts";
import { gateOpenForSave, type HudSceneSnapshot } from "./hud.ts";

export type AppMode = "title" | "play" | "pause" | "codex" | "end";
export type Quality = "soft" | "dream" | "webgpu";

export interface PrincessChoiceState {
  title: string;
  subtitle: string;
  dialogue: string;
  restored: boolean;
}

export interface TownDialogState {
  state: DialogueState;
  portrait: TownPortraitKind;
  scryIntelId?: string;
}

export interface TownPanelState {
  kind: "shop" | "bounties" | "intel" | "fence";
  shopId?: TownShopId;
  buyer?: "blackmarket" | "manor" | "mage";
}

export interface GradeBannerState {
  room: string;
  grade: EncounterGrade;
  isNewBest: boolean;
  detail: string;
  until: number;
}

export interface AppSceneRef {
  started: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  onGround: boolean;
  safe: { x: number; y: number };
  clock: number;
  hp: number;
  maxHp: number;
  energy: number;
  region: number;
  training: boolean;
  trainingHits: Set<string>;
  guideEnabled: boolean;
  guideChangedAt: number;
  guideObjective: GuideObjective;
  nextGuideStep: { x: number; y: number; action: string };
  lensObjective: string;
  statusPreview?: HeroPose["statusPreview"];
  elvenGatePulseAt: number;
  arena: { left: number; right: number; floor: number } | undefined;
  arenaBoss: DewGuardian | undefined;
  inEncounter: boolean;
  bosses: DewGuardian[];
  princess: ElvenPrincess | null;
  morga: MorgaBoss | null;
  town: TownController;
  skills: {
    cooldowns: Record<SkillId, number>;
    reason(id: MoveId, input: SkillInput): SkillBlock | null;
    cancel(): void;
  };
  skillPose: SkillPose | undefined;
  dashAt: number;
  healAt: number;
  riposteUntil: number;
  hurtAt: number;
  stunnedUntil: number;
  frozenUntil: number;
  dewShield: number;
  snared: boolean;
  snareRemaining: number;
  chilled: boolean;
  chillRemaining: number;
  doll: { state: { active: boolean; recoverReady?: boolean } };
  killStreak: number;
  lastKillAt: number;
  pickupAt: number;
  pickupCount: number;
  roomBannerAt: number;
  roomBannerIndex: number;
  encounterStatus: { wave: number; remaining: number } | undefined;
  encounterCleared: ReadonlySet<string>;
  totalBeads: number;
  stats: HudSceneSnapshot["stats"];
  effects: Effects;
  framing: { reset(): void };
  label: { setVisible(v: boolean): unknown };
  clearInput(): void;
  spawnFloatText(label: string, x: number, y: number, color?: string): void;
  invalidateGuideCache(): void;
  clearFloats(): void;
  resetTitleVisuals(): void;
  resolvePrincessChoice(choice: "apologize" | "provoke"): void;
  rematchPrincess(encounterId?: string, boonSeed?: number | null): void;
  rematchBoss(bossId: BossId): void;
  rematchEncounter(arenaId: string): void;
  warpToRoom(roomIndex: number): void;
  returnToCheckpoint(): void;
  retryGuardian(): void;
  spawnBosses(): void;
  rescaleElitesForDifficulty(): void;
  resetWorld(): void;
  applyOutlandBounds(immediate?: boolean): void;
  bossTrailPct(b: DewGuardian): number;
  princessTrailPct(): number;
  skillCostScaleNow(): number;
  skillInput(): SkillInput;
}

export interface AppState {
  save: Save;
  preview: boolean;
  /** The snapshot this journey continued from or last committed itself. */
  saveBaseRaw: string | null;
  stored: Save | null;
  storedRaw: string | null;
  storageOK: boolean;
  saveCorrupted: boolean;
  saveStale: boolean;
  titleTrainingSkipped: boolean | null;
  preferences: Preferences;
  mode: AppMode;
  codexReturnMode: AppMode;
  codexCategory: CodexCategoryId;
  codexSelectedId: string;
  codexQuery: string;
  codexUnlockedOnly: boolean;
  codexPreviewTrack: BgmTrackId | null;
  tab: string;
  muted: boolean;
  reduced: boolean;
  volume: number;
  bgmVolume: number;
  quality: Quality;
  graphicsBusy: boolean;
  compositor: WebGPUCompositor | undefined;
  selectedDifficulty: Difficulty;
  scene: AppSceneRef;
  boonChoices: BoonDef[] | null;
  boonOfferCount: number;
  pendingBoonFuse: boolean;
  activeBoonSeed: number | null;
  princessChoice: PrincessChoiceState | null;
  pendingPrincessBoonSeed: number | null;
  moonDeerDialog: DialogueState | null;
  moonDeerStage: MoonDeerStageState | null;
  moonDeerMirrorBannerUntil: number;
  moonDeerBlipCounter: number;
  townDialog: TownDialogState | null;
  townPanel: TownPanelState | null;
  gradeBanner: GradeBannerState | null;
  toastUntil: number;
  toastText: string;
  uiClock: number;
  ui: HTMLDivElement;
  sfx: SfxEngine;
  bgm: BgmPlayer;
  onRender: () => void;
  onOfferBoon: (seedOffset?: number, opts?: { exactSeed?: number }) => void;
}

const hasDom = typeof window !== "undefined" && typeof document !== "undefined";

function readInitialStored(): {
  stored: Save | null;
  storedRaw: string | null;
  storageOK: boolean;
  saveCorrupted: boolean;
} {
  if (!hasDom) return { stored: null, storedRaw: null, storageOK: true, saveCorrupted: false };
  try {
    const rawSave = readSaveRaw();
    const parsed = parseSave(rawSave);
    return {
      stored: parsed,
      storedRaw: rawSave,
      storageOK: canCoordinateSaves(),
      saveCorrupted: rawSave !== null && !parsed,
    };
  } catch {
    return { stored: null, storedRaw: null, storageOK: false, saveCorrupted: false };
  }
}

export function restoreTitleSave() {
  const current = readInitialStored();
  Object.assign(app, current);
  app.save = current.stored ? structuredClone(current.stored) : fresh();
  app.saveBaseRaw = current.storedRaw;
  app.saveStale = false;
}

function readInitialPreferences(): Preferences {
  if (!hasDom) return parsePreferences(null);
  try {
    return parsePreferences(localStorage.getItem(PREFERENCES_STORAGE_KEY));
  } catch {
    return parsePreferences(null);
  }
}

function readInitialQuality(): Quality {
  if (!hasDom) return "dream";
  try {
    const savedQuality = localStorage.getItem("dewlight.graphics.v1");
    if (savedQuality === "soft" || savedQuality === "webgpu") {
      return savedQuality;
    }
  } catch {
    /* Optional preference. */
  }
  return "dream";
}

export function syncDocumentLocale(loc: Locale) {
  if (!hasDom) return;
  document.documentElement.lang = languageTag(loc);
  document.title = t("meta.documentTitle", undefined, loc);
}

const initialStored = readInitialStored();
const initialPreferences = readInitialPreferences();

if (hasDom) {
  const urlLocale = normalizeLocale(
    new URLSearchParams(window.location.search).get("lang"),
  );
  setLocale(urlLocale ?? initialPreferences.locale ?? detectBrowserLocale());
  syncDocumentLocale(getLocale());
  onLocaleChange((loc) => {
    syncDocumentLocale(loc);
  });
}

const sfxEngine = new SfxEngine();
sfxEngine.setMix({
  muted: initialPreferences.muted,
  volume: initialPreferences.volume,
});

const bgmPlayer = new BgmPlayer();
bgmPlayer.setMix({
  muted: initialPreferences.muted,
  bgmVolume: initialPreferences.bgmVolume,
});

export const app: AppState = {
  save: fresh(),
  preview: false,
  saveBaseRaw: initialStored.storedRaw,
  stored: initialStored.stored,
  storedRaw: initialStored.storedRaw,
  storageOK: initialStored.storageOK,
  saveCorrupted: initialStored.saveCorrupted,
  saveStale: false,
  titleTrainingSkipped: null,
  preferences: initialPreferences,
  mode: "title",
  codexReturnMode: "title",
  codexCategory: "creatures",
  codexSelectedId: "creature:moss",
  codexQuery: "",
  codexUnlockedOnly: false,
  codexPreviewTrack: null,
  tab: "旅程",
  muted: initialPreferences.muted,
  reduced: initialPreferences.reduced,
  volume: initialPreferences.volume,
  bgmVolume: initialPreferences.bgmVolume,
  quality: readInitialQuality(),
  graphicsBusy: false,
  compositor: undefined,
  selectedDifficulty: initialStored.stored?.difficulty ?? "normal",
  scene: undefined as unknown as AppSceneRef,
  boonChoices: null,
  boonOfferCount: 0,
  pendingBoonFuse: false,
  activeBoonSeed: null,
  princessChoice: null,
  pendingPrincessBoonSeed: null,
  moonDeerDialog: null,
  moonDeerStage: null,
  moonDeerMirrorBannerUntil: -999,
  moonDeerBlipCounter: 0,
  townDialog: null,
  townPanel: null,
  gradeBanner: null,
  toastUntil: 0,
  toastText: "",
  uiClock: 0,
  ui: hasDom
    ? document.querySelector<HTMLDivElement>("#ui")!
    : (undefined as unknown as HTMLDivElement),
  sfx: sfxEngine,
  bgm: bgmPlayer,
  onRender: () => {},
  onOfferBoon: () => {},
};

export const pixelRatio = () =>
  hasDom ? Math.min(window.devicePixelRatio || 1, 2) : 1;

export function render() {
  app.onRender();
}

export async function applyGraphics(requested: Quality) {
  if (app.graphicsBusy || !app.compositor) return;
  app.graphicsBusy = true;
  render();
  if (requested === "webgpu") {
    const ready = await app.compositor.enable();
    app.quality = ready ? "webgpu" : "dream";
    if (!ready) toast(t("toast.webgpuDenied"));
  } else {
    app.compositor.disable();
    app.quality = requested;
  }
  try {
    localStorage.setItem("dewlight.graphics.v1", app.quality);
  } catch {
    /* Optional preference. */
  }
  app.graphicsBusy = false;
  render();
}

export function applyLocale(next: Locale, notify = true) {
  const changed = setLocale(next);
  app.preferences = { ...app.preferences, locale: next };
  storePreferences();
  syncDocumentLocale(next);
  if (app.scene) app.scene.invalidateGuideCache();
  if (changed && !notify) {
    app.toastText = "";
    app.toastUntil = 0;
  }
  if (changed && notify) toast(t("lang.switchedToast", undefined, next));
  else render();
}

export function storePreferences() {
  app.preferences = {
    muted: app.muted,
    volume: app.volume,
    bgmVolume: app.bgmVolume,
    reduced: app.reduced,
    guide: app.scene?.guideEnabled ?? app.preferences.guide,
    shake: app.preferences.shake,
    contrast: app.preferences.contrast,
    locale: app.preferences.locale ?? getLocale(),
  };
  try {
    localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(app.preferences),
    );
  } catch {
    /* Optional. */
  }
}

export function currentBgmCue(): BgmCue {
  const scene = app.scene;
  const activeBoss = scene?.arenaBoss;
  const bossGroup = activeBoss
    ? scene.bosses.filter(
        (b) =>
          b.bossId === activeBoss.bossId && b.hp > 0 && b.phase !== "defeated",
      )
    : [];
  const awakeBoss = bossGroup.find((b) => b.phase !== "sleep");
  const princessDialogActive = !!(
    app.princessChoice || scene?.princess?.phase === "dialog"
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
    mode:
      app.mode === "codex" ? "codex" : app.boonChoices ? "pause" : app.mode,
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
    moonDeerCutscene: !!app.moonDeerDialog,
    previewTrack: app.mode === "codex" ? app.codexPreviewTrack : null,
  });
}

export function syncBgm(dt = 0) {
  app.bgm.sync(currentBgmCue());
  if (dt > 0) app.bgm.tick(dt);
}

export function bossCleared(id: BossId) {
  return app.save.clearedBosses.includes(id);
}

export function travelCombatState(scene: AppSceneRef) {
  return {
    arena: !!scene?.arena,
    inEncounter: !!scene?.inEncounter,
    townActiveCombat: !!scene?.town?.hasActiveCombat(),
  };
}

export function gateOpen(room: number) {
  return gateOpenForSave(app.save, room);
}

export function markSaveStale() {
  const wasStale = app.saveStale;
  app.saveStale = true;
  if (!wasStale && app.scene?.started) {
    toast(t("toast.saveStale"));
  } else if (!wasStale) {
    render();
  }
}

export function persist(opts?: { force?: boolean; fromUnload?: boolean }) {
  const scene = app.scene;
  const save = app.save;
  if (scene?.started) {
    save.position = { ...scene.safe };
    if (scene.town) {
      save.town = {
        ...(save.town ?? defaultTownSave()),
        plane: scene.town.plane,
      };
    }
  }
  // The game keeps simulating while the lock is queued. Persist exactly
  // what the player had at the save point, even on the first frame of a run.
  const snapshot = structuredClone(save);
  if (app.preview) {
    app.stored = snapshot;
    return;
  }
  // Preserve the intent at enqueue time. Returning to the title sets
  // scene.started to false immediately after requesting the last save.
  const started = scene?.started;
  const alreadyStale = app.saveStale;
  if (hasDom && !canCoordinateSaves()) {
    app.storageOK = false;
    if (!alreadyStale) app.stored = snapshot;
    return;
  }
  function commit(diskRaw: string | null, publish: (raw: string, active: boolean) => void) {
    if (app.save !== save || app.preview) return;
    if (!started && !opts?.force && diskRaw !== null) return;
    const stale =
      !opts?.force &&
      (alreadyStale || app.saveStale || !canWriteSaveRevision(save, diskRaw));
    if (stale || (hasDom && diskRaw !== app.saveBaseRaw)) {
      rejectConflict(diskRaw);
      return;
    }
    // Also recheck synchronous legacy writers outside our coordinator.
    const latest = readSaveRaw();
    if (latest !== diskRaw) {
      rejectConflict(latest);
      return;
    }
    snapshot.revision = save.revision;
    writeSaveSnapshot(snapshot, diskRaw, (raw) => {
      publish(raw, !!scene?.started);
      app.storedRaw = raw;
      app.saveBaseRaw = raw;
    });
    save.revision = snapshot.revision;
    app.stored = snapshot;
    app.storageOK = true;
    app.saveCorrupted = false;
    app.saveStale = false;
    if (started && !scene?.started && app.mode === "title") render();
  }
  function rejectConflict(raw: string | null) {
    app.storedRaw = raw;
    app.stored = parseSave(raw);
    if (opts?.fromUnload) app.saveStale = true;
    else if (scene?.started) markSaveStale();
    else render();
  }
  function failed() {
    if (app.save !== save) return;
    app.storageOK = false;
    // If a final write failed, Continue can still retry the unsaved journey.
    // Never turn a conflicting or obsolete snapshot into the title save.
    if (started && !scene?.started && !alreadyStale && !app.saveStale &&
        app.saveBaseRaw === app.storedRaw) {
      snapshot.revision = save.revision;
      app.stored = snapshot;
      render();
    }
  }
  try {
    if (hasDom && opts?.fromUnload) {
      // A title transition can still be waiting for its final save.
      if (!alreadyStale) {
        writeSaveSnapshot(snapshot, app.saveBaseRaw, (raw) =>
          stageExitSave(app.saveBaseRaw, raw),
        );
      }
      return;
    }
    if (hasDom) return withSaveLock(commit).catch(failed);
    commit(readSaveRaw(), (raw) => localStorage.setItem(KEY, raw));
  } catch {
    failed();
  }
}

export function sound(freq = 520) {
  app.sfx.play("tone", freq);
}

export function toast(text: string) {
  app.toastText = text;
  app.toastUntil = performance.now() + 4000;
  render();
}

export function closeTownModals() {
  app.townDialog = null;
  app.townPanel = null;
}

export function pause() {
  if (!app.scene) return;
  if (
    app.mode === "play" &&
    !app.boonChoices &&
    !app.princessChoice &&
    !app.moonDeerDialog &&
    !app.townDialog &&
    !app.townPanel
  ) {
    app.mode = "pause";
    app.scene.clearInput();
    app.tab = "旅程";
    persist();
    syncBgm(0);
    render();
  }
}

export function resume() {
  if ((hasDom && document.hidden) || !app.scene?.started) return;
  if (app.mode === "end") app.scene.effects.reset();
  app.mode = "play";
  app.scene.clearInput();
  syncBgm(0);
  render();
}

export function start(load: boolean) {
  if (!app.scene) return;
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
  app.saveStale = false;
  app.saveBaseRaw = app.storedRaw;
  app.save = load && app.stored ? structuredClone(app.stored) : fresh();
  if (!load) {
    app.boonOfferCount = 0;
    if (app.titleTrainingSkipped !== null) {
      app.save.trainingSkipped = app.titleTrainingSkipped;
    }
    const difficulty =
      hasDom
        ? document.querySelector<HTMLSelectElement>("#difficulty")?.value
        : undefined;
    if (difficulty === "normal" || difficulty === "challenge") {
      app.selectedDifficulty = difficulty;
    }
    app.save.difficulty = app.selectedDifficulty;
  }
  app.titleTrainingSkipped = null;
  app.mode = "play";
  app.scene.resetWorld();
  app.sfx.play("ui", 460);
  persist({ force: !load });
  syncBgm(0);
  if (load && (app.save.pendingBoonSeeds?.length ?? 0) > 0) {
    app.onOfferBoon(0, { exactSeed: app.save.pendingBoonSeeds![0] });
    return;
  }
  render();
}

// Re-export helpers/types used by sibling modules
export { BOSSES, type BossId };
