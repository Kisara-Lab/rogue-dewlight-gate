import type Phaser from "phaser";
import {
  encodeLog,
  t,
  tLandmark,
  tNpcName,
  tPortalLabel,
  tScryLabel,
} from "../i18n/index.ts";
import type { SfxKind } from "../sfx.ts";
import {
  defaultTownSave,
  fresh,
  grantBeadCoins,
  type Save,
  type TownIntelStance,
} from "../state.ts";
import {
  applyHeroStrikeToCellar,
  createTownCellarState,
  stepCellarMobs,
  type CellarEvent,
  type TownCellarState,
} from "./cellar.ts";
import {
  ensureTownState,
  grantStolenLoot,
  grantTownIntel,
  hasTownItem,
} from "./economy.ts";
import {
  createTownEtiquetteState,
  forceDrawSword,
  handleTownLeftClickDown,
  handleTownLeftHold,
  sheathSword,
  stepEtiquette,
  syncEtiquetteOnLocation,
  type TownEtiquetteState,
} from "./etiquette.ts";
import {
  findNearbyScrySpot,
  findNearbyTownLandmark,
  findNearbyTownPortal,
  isInTown,
  isNearTownGate,
  TOWN_CLOCK_BELFRY_Y,
  TOWN_DISCOVERY_KEYS,
  TOWN_FLOOR_LIMIT_Y,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_MIN_X,
  TOWN_NPC_PLACEMENTS,
  TOWN_SCRY_SPOTS,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
  townBoundsForPlane,
  townDistrictAt,
  townPlatformsForPlane,
  type TownDistrictInfo,
  type TownNpcPlacement,
  type TownPlane,
  type TownPlatform,
  type TownScrySpot,
} from "./level.ts";
import {
  grantSiviStarSignetIfEligible,
  townReputationTier,
} from "./reputation.ts";
import {
  bindClerkThroughWindow,
  createTownStealthState,
  isClerkPacifiedForStealth,
  stepClocktowerScry,
  stepTownStealth,
  triggerBellLure,
  tryDashBreakWindow,
  type StealthEvent,
  type TownStealthState,
} from "./stealth.ts";
import {
  applyHeroStrikeToEastRift,
  createEastSlopeAssistState,
  getDynamicNpcOverride,
  stepEastSlopeAssist,
  syncEastSlopeAssist,
  type AssistEvent,
  type EastSlopeAssistState,
} from "./vanguard-schedule.ts";
import {
  WEST_ASSASSIN_TOTAL_SLASHES,
  createWestAssassinState,
  isWestAssassinActive,
  recordWestAssassinSlashResult,
  resetWestAssassin,
  resolveWestAssassinHeroSlain,
  stepWestAssassin,
  type WestAssassinEvent,
  type WestAssassinState,
} from "./west-assassin.ts";
import {
  applyHeroStrikeToTown,
  bindTownCombatant,
  consumeTownProjectile,
  createTownWantedState,
  parryTownUnit,
  payWantedFine,
  reflectTownProjectile,
  registerStreetAggression,
  resolveTownDefeat,
  setWantedLevel,
  startLookoutDuel,
  stepTownCombat,
  townUnitLabel,
  wantedFineCost,
  type TownCombatEvent,
  type TownWantedLevel,
  type TownWantedState,
} from "./wanted.ts";

export interface TownArtUpdateParams {
  dt: number;
  timeSec: number;
  heroX: number;
  heroY: number;
  cam: Phaser.Cameras.Scene2D.Camera;
  vw: number;
  vh: number;
  plane: TownPlane;
  gateOpenRatio: number;
  bellRingAt: number;
  hasMoonMirror: boolean;
  manholeOpened: boolean;
  sewerGrateOpened: boolean;
  wanted?: TownWantedState;
  intelStance?: TownIntelStance;
  save?: Save;
  etiquette?: TownEtiquetteState;
  stealth?: TownStealthState;
  cellar?: TownCellarState;
  eastAssist?: EastSlopeAssistState;
  westAssassin?: WestAssassinState;
}

export interface TownArtLike {
  triggerScryFx(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    timeSec: number,
  ): void;
  update(params: TownArtUpdateParams): void;
  destroy(): void;
  setVisible?(visible: boolean): void;
}

export type TownInteractResult =
  | { type: "open-gate"; sfx: SfxKind; message: string }
  | { type: "npc"; npcId: string; npcName: string }
  | { type: "scry"; spot: TownScrySpot; intelAdded: boolean }
  | { type: "open-bounties" }
  | {
      type: "portal";
      x: number;
      y: number;
      plane: TownPlane;
      sfx: SfxKind;
      message: string;
    }
  | {
      type: "landmark";
      title: string;
      message: string;
      sfx?: SfxKind;
      bellRung?: boolean;
      healHero?: boolean;
    }
  | { type: "wanted-fine"; paid: number; reason?: string; ok: boolean };

export class TownController {
  private readonly art: TownArtLike | null;
  public plane: TownPlane = "exterior";
  public readonly wanted = createTownWantedState();
  public readonly etiquette = createTownEtiquetteState();
  public readonly stealth = createTownStealthState();
  public cellar = createTownCellarState(false);
  public eastAssist = createEastSlopeAssistState(fresh());
  public readonly westAssassin = createWestAssassinState();
  private clockSec = 0;
  private bellRingAt = -999;
  private gateOpenRatio = 0;
  private canopyBouncedAt = -999;

  constructor(art?: TownArtLike | null) {
    this.art = art ?? null;
  }

  reset(plane: TownPlane = "exterior", gateOpened = false, save?: Save): void {
    this.clockSec = 0;
    this.plane = plane;
    this.bellRingAt = -999;
    this.canopyBouncedAt = -999;
    this.gateOpenRatio = gateOpened ? 1 : 0;
    this.stealth.clerkState = "dozing";
    this.stealth.suspicion = 0;
    this.stealth.scrySpotId = null;
    this.stealth.scryProgress = 0;
    this.stealth.scryBeamActive = false;
    this.stealth.scryTargetX = 0;
    this.stealth.scryTargetY = 0;
    this.stealth.missingMirrorNotifiedAt = -999;
    this.stealth.glassBreakAt = -999;
    this.stealth.bellLuredUntil = -999;
    this.stealth.clerkBoundUntil = -999;
    sheathSword(this.etiquette);
    this.etiquette.lastLeftClickAt = -999;
    this.etiquette.drawnAt = -999;
    this.etiquette.sheathNoticeShown = false;
    this.etiquette.drawNoticeAt = -999;
    this.cellar = createTownCellarState(!!save?.town?.cellarCleared);
    this.eastAssist = createEastSlopeAssistState(save ?? fresh());
    this.wanted.gateSlammedUntil = -999;
    this.wanted.escapeTimer = 0;
    this.wanted.aggressionCount = 0;
    this.wanted.lastAggressionAt = -999;
    this.wanted.tavernBurstAt = -999;
    this.wanted.defeatedNonCaptains = 0;
    this.wanted.lastSwingAt = -999;
    this.wanted.duelStake = 0;
    this.wanted.ballista.phaseAt = 0;
    resetWestAssassin(this.westAssassin, 0, 0);
    if (save) {
      setWantedLevel(this.wanted, 0, -1400, 0, save);
    } else {
      this.wanted.level = 0;
      this.wanted.duelActive = false;
      this.wanted.units.length = 0;
      this.wanted.projectiles.length = 0;
    }
  }

  /** Clear transient town plane, wanted/duel pursuit, stealth suspicion, and west-assassin state on boss/zone transitions. */
  clearTransientCombat(save?: Save, now = this.clockSec): void {
    this.plane = "exterior";
    if (save?.town) save.town.plane = "exterior";
    this.stealth.suspicion = 0;
    this.stealth.scryProgress = 0;
    this.stealth.scryBeamActive = false;
    this.stealth.scrySpotId = null;
    sheathSword(this.etiquette);
    this.wanted.escapeTimer = 0;
    this.wanted.gateSlammedUntil = -999;
    this.wanted.aggressionCount = 0;
    this.wanted.lastAggressionAt = -999;
    this.wanted.lastSwingAt = -999;
    this.wanted.duelStake = 0;
    resetWestAssassin(this.westAssassin, now, 0);
    if (save) {
      setWantedLevel(this.wanted, 0, -1400, now, save);
    } else {
      this.wanted.level = 0;
      this.wanted.duelActive = false;
      this.wanted.units.length = 0;
      this.wanted.projectiles.length = 0;
    }
  }

  get wantedLevel(): TownWantedLevel {
    return this.wanted.level;
  }

  get duelActive(): boolean {
    return this.wanted.duelActive;
  }

  hasActiveCombat(): boolean {
    return (
      this.wanted.level > 0 ||
      this.wanted.duelActive ||
      isWestAssassinActive(this.westAssassin)
    );
  }

  setVisible(visible: boolean): void {
    this.art?.setVisible?.(visible);
  }

  getWantedHud(save: Save): {
    level: TownWantedLevel;
    fineCost: number;
    sewerEscapePct: number;
    shopClosed: boolean;
  } | null {
    if (this.wanted.level === 0) return null;
    return {
      level: this.wanted.level,
      fineCost: wantedFineCost(this.wanted, save),
      sewerEscapePct:
        this.plane === "sewer"
          ? Math.max(0, Math.min(100, (this.wanted.escapeTimer / 5) * 100))
          : 0,
      shopClosed: this.wanted.level >= 2,
    };
  }

  getDuelHud(): {
    name: string;
    hp: number;
    maxHp: number;
    stake: number;
  } | null {
    if (!this.wanted.duelActive) return null;
    const boss = this.wanted.units.find((u) => u.isDuel);
    if (!boss) return null;
    return {
      name: townUnitLabel(boss),
      hp: boss.hp,
      maxHp: boss.maxHp,
      stake: this.wanted.duelStake,
    };
  }

  registerAttackSwing(heroX: number, heroY: number, save: Save): TownCombatEvent[] {
    forceDrawSword(this.etiquette, this.clockSec);
    const eastAssistAlive =
      this.eastAssist.phase === "east-assist" &&
      this.eastAssist.mobs.some((m) => m.hp > 0);
    if (eastAssistAlive && heroX >= -1180) {
      return [];
    }
    return registerStreetAggression(
      this.wanted,
      heroX,
      heroY,
      this.plane,
      this.clockSec,
      save,
    );
  }

  applyHeroAttackHit(
    hitRect: { left: number; right: number; top: number; bottom: number },
    damage: number,
    facing: 1 | -1,
    save: Save,
    armorBreak = false,
    claim?: (targetId: string) => boolean,
  ): {
    hits: number;
    damageHits: number;
    boundHits: number;
    events: TownCombatEvent[];
    cellarEvents: CellarEvent[];
    assistEvents: AssistEvent[];
  } {
    const wantedRes = applyHeroStrikeToTown(
      this.wanted,
      hitRect,
      damage,
      facing,
      this.plane,
      this.clockSec,
      save,
      armorBreak,
      claim,
    );
    const cellarRes = applyHeroStrikeToCellar(
      this.cellar,
      hitRect,
      damage,
      facing,
      this.plane,
      this.clockSec,
      save,
      claim,
    );
    const assistRes = applyHeroStrikeToEastRift(
      this.eastAssist,
      hitRect,
      damage,
      facing,
      this.plane,
      this.clockSec,
      save,
      claim,
    );
    return {
      hits: wantedRes.hits + cellarRes.hits + assistRes.hits,
      damageHits: wantedRes.damageHits + cellarRes.hits + assistRes.hits,
      boundHits: wantedRes.boundHits,
      events: wantedRes.events,
      cellarEvents: cellarRes.events,
      assistEvents: assistRes.events,
    };
  }

  reflectProjectile(projId: string): boolean {
    return reflectTownProjectile(this.wanted, projId, this.clockSec);
  }

  consumeProjectile(projId: string): boolean {
    return consumeTownProjectile(this.wanted, projId);
  }

  parryUnit(instanceId: string) {
    return parryTownUnit(this.wanted, instanceId, this.clockSec);
  }

  bindWantedUnit(
    heroX: number,
    heroY: number,
    facing: 1 | -1,
    extraDamage = 0,
    save?: Save,
  ) {
    return bindTownCombatant(
      this.wanted,
      heroX,
      heroY,
      facing,
      this.plane,
      this.clockSec,
      extraDamage,
      save,
    );
  }

  payFine(save: Save, heroX?: number, heroY?: number) {
    if (
      this.wanted.level === 1 &&
      heroX !== undefined &&
      heroY !== undefined
    ) {
      const near = this.wanted.units.some(
        (u) =>
          u.hp > 0 &&
          u.plane === this.plane &&
          Math.abs(u.x - heroX) < 160 &&
          Math.abs(u.y - heroY) < 130,
      );
      if (!near) {
        return {
          ok: false,
          paid: 0,
          reason: t("town.wanted.fineNeedNear"),
        };
      }
    }
    return payWantedFine(this.wanted, save);
  }

  startDuel(save: Save): { x: number; y: number; facing: 1 | -1 } | null {
    if (this.wanted.level > 0) return null;
    const spawn = startLookoutDuel(this.wanted, this.clockSec, save);
    if (!spawn) return null;
    this.plane = "exterior";
    return spawn;
  }

  setWantedPreview(level: TownWantedLevel, heroX: number, save: Save): void {
    setWantedLevel(this.wanted, level, heroX, this.clockSec, save);
  }

  handleDefeat(save: Save) {
    resetWestAssassin(this.westAssassin, this.clockSec, 2.0);
    const res = resolveTownDefeat(this.wanted, save);
    this.plane = res.plane;
    return res;
  }

  stepCombat(
    dt: number,
    timeSec: number,
    heroX: number,
    heroY: number,
    save: Save,
    freezeAi = false,
  ): TownCombatEvent[] {
    this.clockSec = timeSec;
    return stepTownCombat(
      this.wanted,
      dt,
      timeSec,
      heroX,
      heroY,
      this.plane,
      save,
      freezeAi,
    );
  }

  getPlatforms(save?: Save): TownPlatform[] {
    return townPlatformsForPlane(this.plane, !!save?.town?.manholeOpened);
  }

  getStealthHud() {
    if (
      this.plane !== "manor" &&
      this.stealth.suspicion <= 1 &&
      !this.stealth.scryBeamActive
    ) {
      return null;
    }
    return {
      suspicion: Math.round(this.stealth.suspicion),
      clerkState: this.stealth.clerkState,
      scryProgress: Math.round(this.stealth.scryProgress * 100),
      scryBeamActive: this.stealth.scryBeamActive,
    };
  }

  getEtiquetteHud(save: Save) {
    return {
      swordDrawn: this.etiquette.swordDrawn,
      portableAleFlask: save.town?.portableAleFlask ?? 0,
      pendingTemper: save.town?.pendingTemper === true,
      boonFuse: save.town?.boonFuse === true,
      bellRepairPass: save.town?.bellRepairPass === true,
    };
  }

  handleLeftClickDown() {
    return handleTownLeftClickDown(this.etiquette, this.clockSec);
  }

  handleLeftHold(dt: number, holdingLeft: boolean) {
    return handleTownLeftHold(this.etiquette, dt, holdingLeft, this.clockSec);
  }

  bindThroughWindow(heroX: number, heroY: number): boolean {
    return bindClerkThroughWindow(
      this.stealth,
      heroX,
      heroY,
      this.plane,
      this.clockSec,
    );
  }

  tryDashWindowBreak(
    heroX: number,
    heroY: number,
    save: Save,
  ): StealthEvent | null {
    if (this.wanted.duelActive) return null;
    const ev = tryDashBreakWindow(
      this.stealth,
      heroX,
      heroY,
      this.plane,
      this.clockSec,
      save,
    );
    if (ev && ev.type === "windowShatter") {
      this.plane = ev.targetPlane;
    }
    return ev;
  }

  stepAllSystems(
    dt: number,
    now: number,
    heroX: number,
    heroY: number,
    holdingLeft: boolean,
    lastAttackAt: number,
    slowWalk: boolean,
    channelingScry: boolean,
    save: Save,
    freezeAi = false,
    heroParryWhiffing = false,
  ): {
    combatEvents: TownCombatEvent[];
    cellarEvents: CellarEvent[];
    stealthEvents: StealthEvent[];
    assistEvents: AssistEvent[];
    westAssassinEvents: WestAssassinEvent[];
    etiquetteToast?: string;
  } {
    this.clockSec = now;
    const westAssassinEvents =
      isWestAssassinActive(this.westAssassin) ||
      (this.wanted.level === 0 && !this.wanted.duelActive)
        ? stepWestAssassin(
            this.westAssassin,
            dt,
            now,
            heroX,
            heroY,
            this.plane,
            save,
            freezeAi,
            heroParryWhiffing,
          )
        : [];
    if (isWestAssassinActive(this.westAssassin)) {
      forceDrawSword(this.etiquette, now);
    }
    const cellarAlive = this.cellar.mobs.some(
      (m) => m.hp > 0 && m.phase !== "defeated",
    );
    const loc = syncEtiquetteOnLocation(
      this.etiquette,
      isInTown(heroX),
      this.plane,
      this.wanted.level,
      this.wanted.duelActive,
      cellarAlive,
    );
    let etiquetteToast = loc.autoSheathed
      ? t("town.etiquette.autoSheathed")
      : undefined;

    const hold = handleTownLeftHold(this.etiquette, dt, holdingLeft, now);
    if (hold.justDrew && hold.toast) etiquetteToast = hold.toast;

    const autoSheath = stepEtiquette(
      this.etiquette,
      now,
      lastAttackAt,
      this.wanted.level,
      this.wanted.duelActive,
      slowWalk,
      (this.plane === "sewer" && cellarAlive) ||
        isWestAssassinActive(this.westAssassin),
    );
    if (autoSheath.sheathedNow && !etiquetteToast) {
      etiquetteToast = t("town.etiquette.sheathedCalm");
    }

    const combatEvents = this.stepCombat(
      dt,
      now,
      heroX,
      heroY,
      save,
      freezeAi,
    );
    const cellarEvents = stepCellarMobs(
      this.cellar,
      dt,
      now,
      heroX,
      heroY,
      this.plane,
      freezeAi,
    );
    const stealthEvents = stepTownStealth(
      this.stealth,
      dt,
      now,
      heroX,
      heroY,
      this.plane,
      save,
      this.wanted.level,
    );
    if (stealthEvents.some((e) => e.type === "suspicionAlarm")) {
      const nextLv: TownWantedLevel =
        this.wanted.level >= 2 ? 2 : ((this.wanted.level + 1) as TownWantedLevel);
      setWantedLevel(this.wanted, nextLv, -4030, now, save);
    }
    const scryEv =
      freezeAi && this.stealth.scryBeamActive
        ? null
        : stepClocktowerScry(
            this.stealth,
            dt,
            now,
            heroX,
            heroY,
            this.plane,
            channelingScry,
            save,
          );
    if (scryEv) stealthEvents.push(scryEv);

    const assistEvents = stepEastSlopeAssist(
      this.eastAssist,
      dt,
      now,
      heroX,
      this.plane,
      save,
      freezeAi,
    );

    return {
      combatEvents,
      cellarEvents,
      stealthEvents,
      assistEvents,
      westAssassinEvents,
      etiquetteToast,
    };
  }

  getBounds(gateOpened: boolean): {
    minX: number;
    maxX: number;
    floorY: number;
  } {
    return townBoundsForPlane(this.plane, gateOpened);
  }

  getDistrict(heroX: number): TownDistrictInfo {
    return townDistrictAt(heroX);
  }

  getCameraLimits(gateOpened: boolean): {
    minX: number;
    worldWidth: number;
    floorY: number;
    boundsX: number;
    boundsY: number;
    boundsW: number;
    boundsH: number;
  } {
    if (this.plane === "tavern") {
      return {
        minX: -3320,
        worldWidth: -2400,
        floorY: TOWN_STREET_Y + 260,
        boundsX: -3460,
        boundsY: 540,
        boundsW: 1200,
        boundsH: 980,
      };
    }
    if (this.plane === "manor") {
      return {
        minX: -4540,
        worldWidth: -3520,
        floorY: TOWN_STREET_Y + 420,
        boundsX: -4680,
        boundsY: 320,
        boundsW: 1300,
        boundsH: 1380,
      };
    }
    if (this.plane === "sewer") {
      return {
        minX: -4220,
        worldWidth: -700,
        floorY: TOWN_FLOOR_LIMIT_Y,
        boundsX: -4220,
        boundsY: 1220,
        boundsW: 3520,
        boundsH: 760,
      };
    }
    const rightEdge = gateOpened ? 6000 : 1200;
    return {
      minX: TOWN_MIN_X,
      worldWidth: rightEdge,
      floorY: TOWN_FLOOR_LIMIT_Y,
      boundsX: TOWN_MIN_X - 120,
      boundsY: -360,
      boundsW: rightEdge - TOWN_MIN_X + 240,
      boundsH: TOWN_FLOOR_LIMIT_Y + 620,
    };
  }

  private excludedNpcIds(): ReadonlySet<string> | undefined {
    if (!this.wanted.duelActive && this.wanted.level < 3) return undefined;
    const excluded = new Set<string>();
    if (this.wanted.duelActive || this.wanted.level >= 3) {
      excluded.add("hero-captain");
    }
    if (this.wanted.level >= 3) {
      excluded.add("hero-mage");
    }
    return excluded;
  }

  private hasNearbyWantedGuard(heroX: number, heroY: number): boolean {
    if (this.wanted.level !== 1) return false;
    return this.wanted.units.some(
      (u) =>
        u.hp > 0 &&
        u.plane === this.plane &&
        Math.abs(u.x - heroX) < 120 &&
        Math.abs(u.y - heroY) < 110,
    );
  }

  private findNearbyNpc(
    heroX: number,
    heroY: number,
    save: Save,
  ): TownNpcPlacement | null {
    const excluded = this.excludedNpcIds();
    let best: TownNpcPlacement | null = null;
    let bestDist = Infinity;
    for (const npc of TOWN_NPC_PLACEMENTS) {
      if (excluded?.has(npc.id)) continue;
      const dyn = getDynamicNpcOverride(npc.id, save);
      const plane = dyn?.plane ?? npc.plane;
      if (plane !== this.plane) continue;
      const nx = dyn?.x ?? npc.x;
      const ny = dyn?.y ?? npc.y;
      const d = Math.hypot(heroX - nx, heroY - ny);
      if (d <= 80 && d < bestDist) {
        best = { ...npc, x: nx, y: ny, plane };
        bestDist = d;
      }
    }
    return best;
  }

  private hasManorAccess(save: Save, allowStealth = false): boolean {
    if (
      hasTownItem(save, "shadow-lockpick") ||
      save.town?.bellRepairPass === true ||
      save.town?.tobyDrunk === true ||
      (save.town?.reputation ?? 0) >= 10 ||
      this.wanted.level >= 2 ||
      save.town?.captainRepelled === true
    ) {
      return true;
    }
    return allowStealth && isClerkPacifiedForStealth(this.stealth);
  }

  private pickClosestCandidate(
    heroX: number,
    heroY: number,
    save: Save,
  ):
    | { kind: "npc"; dist: number; npc: TownNpcPlacement }
    | { kind: "scry"; dist: number; scry: NonNullable<ReturnType<typeof findNearbyScrySpot>> }
    | { kind: "portal"; dist: number; portal: NonNullable<ReturnType<typeof findNearbyTownPortal>> }
    | { kind: "landmark"; dist: number; lm: NonNullable<ReturnType<typeof findNearbyTownLandmark>> }
    | null {
    const candidates: (
      | { kind: "npc"; dist: number; npc: TownNpcPlacement }
      | { kind: "scry"; dist: number; scry: NonNullable<ReturnType<typeof findNearbyScrySpot>> }
      | { kind: "portal"; dist: number; portal: NonNullable<ReturnType<typeof findNearbyTownPortal>> }
      | { kind: "landmark"; dist: number; lm: NonNullable<ReturnType<typeof findNearbyTownLandmark>> }
    )[] = [];
    const npc = this.findNearbyNpc(heroX, heroY, save);
    if (npc) {
      candidates.push({ kind: "npc", dist: Math.hypot(heroX - npc.x, heroY - npc.y), npc });
    }
    const scry = findNearbyScrySpot(heroX, heroY, this.plane);
    if (scry && (save.moonMirror || scry.id === "clocktower-overlook")) {
      candidates.push({
        kind: "scry",
        dist: Math.hypot(heroX - scry.x, heroY - scry.y),
        scry,
      });
    }
    const portal = findNearbyTownPortal(heroX, heroY, this.plane);
    if (portal) {
      const px =
        portal.portal.a.plane === this.plane ? portal.portal.a.x : portal.portal.b.x;
      const py =
        portal.portal.a.plane === this.plane ? portal.portal.a.y : portal.portal.b.y;
      candidates.push({ kind: "portal", dist: Math.hypot(heroX - px, heroY - py), portal });
    }
    const lm = findNearbyTownLandmark(heroX, heroY, this.plane);
    if (lm) {
      candidates.push({
        kind: "landmark",
        dist: Math.hypot(heroX - lm.x, heroY - lm.y),
        lm,
      });
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0];
  }

  getInteractPrompt(
    heroX: number,
    heroY: number,
    save: Save,
  ): string | null {
    const gateOpened = !!save.town?.gateOpened;
    if (!gateOpened && isNearTownGate(heroX, heroY)) {
      return t("town.prompt.openGate");
    }
    if (this.hasNearbyWantedGuard(heroX, heroY)) {
      return t("town.prompt.payFine", { cost: wantedFineCost(this.wanted, save) });
    }
    const best = this.pickClosestCandidate(heroX, heroY, save);
    if (!best) return null;
    if (best.kind === "npc") {
      return t("town.prompt.talkNpc", {
        name: tNpcName(best.npc.id, best.npc.name),
      });
    }
    if (best.kind === "scry") {
      const spotLabel = tScryLabel(best.scry.id, best.scry.label);
      return save.moonMirror
        ? t("town.prompt.scry", { label: spotLabel })
        : t("town.prompt.scryNoMirror", { spot: spotLabel });
    }
    if (best.kind === "portal") {
      if (this.wanted.duelActive) return null;
      const { portal } = best;
      if (
        portal.portal.id === "street-manhole" &&
        (this.plane === "exterior" || this.plane === "sewer") &&
        !save.town?.manholeOpened &&
        !hasTownItem(save, "iron-grate-crowbar")
      ) {
        return this.plane === "exterior"
          ? t("town.prompt.manholeExt")
          : t("town.prompt.manholeSewer");
      }
      if (
        portal.portal.id === "manor-grate" &&
        (this.plane === "sewer" || this.plane === "manor") &&
        !save.town?.sewerGrateOpened &&
        !hasTownItem(save, "iron-grate-crowbar")
      ) {
        return t("town.prompt.grate");
      }
      const pLabel = tPortalLabel(portal.portal.id, portal.portal.label);
      const isEntering = portal.target === portal.portal.b;
      return t(isEntering ? "town.prompt.portalEnter" : "town.prompt.portalReturn", {
        label: pLabel,
      });
    }
    const { lm } = best;
    if (lm.id === "manor-archive" && !this.hasManorAccess(save, true)) {
      return t("town.prompt.archiveLocked");
    }
    if (lm.id === "manor-basement-vault" && !this.hasManorAccess(save, false)) {
      return t("town.prompt.vaultLocked");
    }
    return t("town.prompt.landmark", { title: tLandmark(lm).title });
  }

  tryInteract(
    heroX: number,
    heroY: number,
    save: Save,
  ): TownInteractResult | null {
    const gateOpened = !!save.town?.gateOpened;
    if (!gateOpened && isNearTownGate(heroX, heroY)) {
      return {
        type: "open-gate",
        sfx: "gateCreak",
        message: t("town.interact.gateOpen"),
      };
    }
    if (this.hasNearbyWantedGuard(heroX, heroY)) {
      const res = this.payFine(save, heroX, heroY);
      return {
        type: "wanted-fine",
        ok: res.ok,
        paid: res.paid,
        reason: res.reason,
      };
    }
    const best = this.pickClosestCandidate(heroX, heroY, save);
    if (!best) return null;
    if (best.kind === "npc") {
      const { npc } = best;
      if (this.wanted.level >= 2 && npc.plane === "exterior") {
        return {
          type: "landmark",
          title: t("town.interact.curfewTitle"),
          message: t("town.interact.curfewMsg"),
        };
      }
      const town = ensureTownState(save);
      if (!town.talkedNpcs.includes(npc.id)) town.talkedNpcs.push(npc.id);
      return {
        type: "npc",
        npcId: npc.id,
        npcName: tNpcName(npc.id, npc.name),
      };
    }
    if (best.kind === "scry") {
      const { scry } = best;
      if (save.moonMirror) {
        if (scry.id === "clocktower-overlook") {
          return {
            type: "landmark",
            title: t("town.interact.overlookTitle"),
            message: t("town.interact.overlookMirror"),
          };
        }
        this.triggerScryFx(heroX, heroY, scry.targetX, scry.targetY);
        const intelAdded = grantTownIntel(save, scry.intelId);
        return { type: "scry", spot: scry, intelAdded };
      }
      if (scry.id === "clocktower-overlook") {
        return {
          type: "landmark",
          title: t("town.interact.overlookTitle"),
          message: t("town.interact.overlookNoMirror"),
        };
      }
      const spotLabel = tScryLabel(scry.id, scry.label);
      return {
        type: "landmark",
        title: spotLabel,
        message: t("town.toast.missingMirror", { spot: spotLabel }),
      };
    }
    if (best.kind === "portal") {
      const { portal } = best;
      if (this.wanted.duelActive) {
        return {
          type: "landmark",
          title: t("town.interact.duelTitle"),
          message: t("town.interact.duelMsg"),
        };
      }
      const town = ensureTownState(save);
      if (
        portal.portal.id === "street-manhole" &&
        (this.plane === "exterior" || this.plane === "sewer") &&
        !town.manholeOpened
      ) {
        if (hasTownItem(save, "iron-grate-crowbar")) {
          town.manholeOpened = true;
        } else {
          return {
            type: "landmark",
            title: t("town.interact.manholeTitle"),
            message:
              this.plane === "exterior"
                ? t("town.interact.manholeExtMsg")
                : t("town.interact.manholeSewerMsg"),
          };
        }
      }
      if (
        portal.portal.id === "manor-grate" &&
        (this.plane === "sewer" || this.plane === "manor") &&
        !town.sewerGrateOpened
      ) {
        if (hasTownItem(save, "iron-grate-crowbar")) {
          town.sewerGrateOpened = true;
        } else {
          return {
            type: "landmark",
            title: t("town.interact.grateTitle"),
            message: t("town.interact.grateMsg"),
          };
        }
      }
      this.plane = portal.target.plane;
      return {
        type: "portal",
        x: portal.target.x,
        y: portal.target.y,
        plane: portal.target.plane,
        sfx: "doorOpen",
        message: tPortalLabel(portal.portal.id, portal.portal.label),
      };
    }
    if (best.kind === "landmark") {
      const { lm } = best;
      const locLm = tLandmark(lm);
      if (lm.id === "bounty-board") {
        return { type: "open-bounties" };
      }
      if (lm.id === "manor-archive") {
        if (this.hasManorAccess(save, true)) {
          const gainedLedger = grantTownIntel(save, "manor-tariff-ledger");
          const gainedRoute = grantTownIntel(save, "vanguard-route-memo");
          const message =
            gainedLedger && gainedRoute
              ? t("town.interact.archiveGain")
              : gainedLedger
                ? t("town.interact.archiveGainLedgerOnly")
                : gainedRoute
                  ? t("town.interact.archiveGainRouteOnly")
                  : t("town.interact.archiveDone");
          return {
            type: "landmark",
            title: t("town.interact.archiveTitle"),
            message,
            sfx: gainedLedger || gainedRoute ? "boon" : undefined,
          };
        }
        return {
          type: "landmark",
          title: locLm.title,
          message: t("town.interact.archiveBlocked"),
        };
      }
      if (lm.id === "manor-silverware") {
        const stolen = grantStolenLoot(save, "royal-silverware");
        if (stolen && !save.town?.bellRepairPass) {
          this.stealth.suspicion = Math.min(100, this.stealth.suspicion + 22);
        }
        return {
          type: "landmark",
          title: locLm.title,
          message: stolen
            ? t("town.interact.silverGain")
            : t("town.interact.silverDone"),
          sfx: stolen ? "bead" : undefined,
        };
      }
      if (lm.id === "manor-basement-vault") {
        if (this.hasManorAccess(save, false)) {
          const gained = grantTownIntel(save, "sivi-dragon-edict");
          const gainedRoute = grantTownIntel(save, "vanguard-route-memo");
          const message =
            gained && gainedRoute
              ? t("town.interact.vaultGain")
              : gained
                ? t("town.interact.vaultGainEdictOnly")
                : gainedRoute
                  ? t("town.interact.vaultGainRouteOnly")
                  : t("town.interact.vaultDone");
          return {
            type: "landmark",
            title: locLm.title,
            message,
            sfx: gained || gainedRoute ? "boon" : undefined,
          };
        }
        return {
          type: "landmark",
          title: locLm.title,
          message: t("town.interact.vaultBlocked"),
        };
      }
      if (lm.id === "tavern-inn-desk") {
        const town = ensureTownState(save);
        const firstNote = !town.discoveredSpots.includes("tavern-inn-stash");
        if (firstNote) {
          town.discoveredSpots.push("tavern-inn-stash");
          grantBeadCoins(save, 2);
          const legacyMemo =
            "酒馆二楼客栈暗号残页：先遣队长罗兰写着『主车队尚滞于大公路东段，若见门后持灯者勿轻易交锋』。";
          const encodedMemo = encodeLog("log.tavernInnStash");
          if (!save.logs.includes(legacyMemo) && !save.logs.includes(encodedMemo)) {
            save.logs.push(encodedMemo);
          }
        }
        if (hasTownItem(save, "inn-key")) {
          return {
            type: "landmark",
            title: locLm.title,
            message: firstNote
              ? t("town.interact.innRestFirst")
              : t("town.interact.innRest"),
            sfx: "heal",
            healHero: true,
          };
        }
        return {
          type: "landmark",
          title: locLm.title,
          message: firstNote
            ? t("town.interact.innLockedFirst")
            : t("town.interact.innLocked"),
          sfx: firstNote ? "bead" : undefined,
        };
      }
      if (lm.id === "sewer-stash") {
        const town = ensureTownState(save);
        const firstFind = !town.discoveredSpots.includes("sewer-stash");
        if (firstFind) {
          town.discoveredSpots.push("sewer-stash");
          grantBeadCoins(save, 5);
        }
        return {
          type: "landmark",
          title: locLm.title,
          message: firstFind
            ? t("town.interact.sewerStashFirst")
            : t("town.interact.sewerStashDone"),
          sfx: firstFind ? "bead" : undefined,
        };
      }
      if (lm.id === "clocktower-bell") {
        this.bellRingAt = this.clockSec;
        ensureTownState(save).bellRung = true;
        triggerBellLure(this.stealth, this.clockSec);
        return {
          type: "landmark",
          title: locLm.title,
          message: t("town.interact.bellRung"),
          sfx: "bellToll",
          bellRung: true,
        };
      }
      return {
        type: "landmark",
        title: locLm.title,
        message: locLm.note,
      };
    }
    return null;
  }

  tryStrikeBell(
    heroX: number,
    heroY: number,
    save?: Save,
    facing?: 1 | -1,
    bothSides = false,
  ): boolean {
    if (this.plane !== "exterior") return false;
    if (this.clockSec - this.bellRingAt < 0.35) return false;
    if (facing !== undefined && !bothSides && (-4230 - heroX) * facing < -28) {
      return false;
    }
    if (Math.hypot(heroX - -4230, heroY - TOWN_CLOCK_BELFRY_Y) <= 135) {
      this.bellRingAt = this.clockSec;
      triggerBellLure(this.stealth, this.clockSec);
      if (save) ensureTownState(save).bellRung = true;
      return true;
    }
    return false;
  }

  trySmashManhole(
    heroX: number,
    heroY: number,
    save: Save,
    facing?: 1 | -1,
    bothSides = false,
  ): boolean {
    if (this.plane !== "exterior") return false;
    const town = ensureTownState(save);
    if (town.manholeOpened) return false;
    if (facing !== undefined && !bothSides && (-3350 - heroX) * facing < -28) {
      return false;
    }
    if (Math.hypot(heroX - -3350, heroY - TOWN_STREET_Y) <= 105) {
      town.manholeOpened = true;
      return true;
    }
    return false;
  }

  tryYankSewerGrate(heroX: number, heroY: number, save: Save): boolean {
    if (this.plane !== "sewer" && this.plane !== "manor") return false;
    const town = ensureTownState(save);
    if (town.sewerGrateOpened) return false;
    const targetY =
      this.plane === "manor" ? TOWN_MANOR_BASEMENT_Y : TOWN_SEWER_Y;
    if (Math.hypot(heroX - -3950, heroY - targetY) <= 135) {
      town.sewerGrateOpened = true;
      return true;
    }
    return false;
  }

  noteCanopyBounce(): void {
    this.canopyBouncedAt = this.clockSec;
  }

  checkRoofChallenge(heroX: number, heroY: number, save: Save): boolean {
    if (this.plane !== "exterior") return false;
    const town = ensureTownState(save);
    if (town.roofChallengeDone) return false;
    if (
      heroY <= TOWN_CLOCK_BELFRY_Y + 25 &&
      Math.abs(heroX - -4230) < 220 &&
      this.clockSec - this.canopyBouncedAt < 45
    ) {
      town.roofChallengeDone = true;
      return true;
    }
    return false;
  }

  trackDiscovery(
    heroX: number,
    save: Save,
  ): { spot: string; completedAll: boolean; signetGranted: boolean } | null {
    if (!isInTown(heroX)) return null;
    const town = ensureTownState(save);
    const key =
      this.plane === "sewer" ? "sewer" : townDistrictAt(heroX).id;
    if (town.discoveredSpots.includes(key)) return null;
    town.discoveredSpots.push(key);
    const allFound = TOWN_DISCOVERY_KEYS.every((k) =>
      town.discoveredSpots.includes(k),
    );
    let completedAll = false;
    let signetGranted = false;
    if (allFound && !town.discoveredSpots.includes("town-explorer-done")) {
      town.discoveredSpots.push("town-explorer-done");
      completedAll = true;
      grantBeadCoins(save, 5);
      town.reputation += 5;
      signetGranted = grantSiviStarSignetIfEligible(save);
    }
    return { spot: key, completedAll, signetGranted };
  }

  triggerScryFx(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
  ): void {
    this.art?.triggerScryFx(fromX, fromY, toX, toY, this.clockSec);
  }

  step(
    dt: number,
    timeSec: number,
    heroX: number,
    heroY: number,
    cam: Phaser.Cameras.Scene2D.Camera,
    vw: number,
    vh: number,
    save: Save,
  ): void {
    this.clockSec = timeSec;
    const town = save.town ?? defaultTownSave();
    const targetOpen = town.gateOpened ? 1 : 0;
    this.gateOpenRatio += (targetOpen - this.gateOpenRatio) * Math.min(1, dt * 6);
    this.art?.update({
      dt,
      timeSec,
      heroX,
      heroY,
      cam,
      vw,
      vh,
      plane: this.plane,
      gateOpenRatio: this.gateOpenRatio,
      bellRingAt: this.bellRingAt,
      hasMoonMirror: save.moonMirror === true,
      manholeOpened: town.manholeOpened,
      sewerGrateOpened: town.sewerGrateOpened,
      wanted: this.wanted,
      intelStance: town.intelStance,
      save,
      etiquette: this.etiquette,
      stealth: this.stealth,
      cellar: this.cellar,
      eastAssist: this.eastAssist,
      westAssassin: this.westAssassin,
    });
  }

  isWestAssassinActive(): boolean {
    return isWestAssassinActive(this.westAssassin);
  }

  recordWestAssassinSlash(parried: boolean, save: Save): WestAssassinEvent | null {
    return recordWestAssassinSlashResult(
      this.westAssassin,
      parried,
      this.clockSec,
      save,
    );
  }

  handleWestAssassinDefeat(save: Save) {
    this.plane = "exterior";
    this.wanted.escapeTimer = 0;
    this.wanted.duelStake = 0;
    setWantedLevel(this.wanted, 0, -1400, this.clockSec, save);
    return resolveWestAssassinHeroSlain(this.westAssassin, this.clockSec, save);
  }

  getWestAssassinHud(): {
    active: boolean;
    phase: WestAssassinState["phase"];
    slashIndex: number;
    total: number;
    parries: number;
    isFinalIncoming: boolean;
  } | null {
    if (this.westAssassin.phase === "idle") return null;
    return {
      active: isWestAssassinActive(this.westAssassin),
      phase: this.westAssassin.phase,
      slashIndex: this.westAssassin.slashIndex,
      total: WEST_ASSASSIN_TOTAL_SLASHES,
      parries: this.westAssassin.parryCount,
      isFinalIncoming:
        this.westAssassin.phase === "active" &&
        this.westAssassin.slashIndex === WEST_ASSASSIN_TOTAL_SLASHES - 1,
    };
  }

  resolvePreviewSpot(spot: string | null): {
    x: number;
    y: number;
    plane: TownPlane;
    facing: 1 | -1;
  } {
    switch (spot) {
      case "west-assassin":
        return { x: -6260, y: 1220, plane: "exterior", facing: -1 };
      case "west-road":
        return { x: -5920, y: 1220, plane: "exterior", facing: -1 };
      case "market":
      case "outpost":
        return { x: -1650, y: TOWN_STREET_Y, plane: "exterior", facing: 1 };
      case "tavern":
        return { x: -2740, y: TOWN_STREET_Y, plane: "tavern", facing: 1 };
      case "tavern-2f":
        return { x: -2960, y: TOWN_SECOND_Y, plane: "tavern", facing: -1 };
      case "manor":
        return { x: -3970, y: TOWN_STREET_Y, plane: "manor", facing: 1 };
      case "manor-2f":
        return { x: -4140, y: TOWN_SECOND_Y, plane: "manor", facing: 1 };
      case "manor-basement":
        return { x: -4200, y: TOWN_MANOR_BASEMENT_Y, plane: "manor", facing: -1 };
      case "clocktower":
      case "belfry-scry":
        return { x: -4220, y: TOWN_CLOCK_BELFRY_Y, plane: "exterior", facing: 1 };
      case "sewer":
        return { x: -3020, y: 1580, plane: "sewer", facing: 1 };
      case "cellar":
        return { x: -2990, y: TOWN_SEWER_Y, plane: "sewer", facing: 1 };
      case "carriage":
        return { x: -4840, y: TOWN_STREET_Y, plane: "exterior", facing: 1 };
      case "cliff":
        return { x: -5040, y: 1244, plane: "exterior", facing: -1 };
      case "gate":
      default:
        return { x: -220, y: 1121, plane: "exterior", facing: -1 };
    }
  }

  destroy(): void {
    this.art?.destroy();
  }
}
