import { installMirrorFont } from "./game/han-font.ts";
import { allPlatforms } from "./game/scene/scene-context.ts";
import { SkillRuntime } from "@kisara-lab/action-skill";
import { MOVES, PARRY_WINDOW, isSkill, type MoveId, type SkillId, type SkillPose } from "./content/skills.ts";
import type { SkillHit } from "@kisara-lab/action-skill";
import type { DewGuardian } from "./boss";
import { SkillArt } from "./skill-art";
import { IntentSelector, type IntentTarget } from "@kisara-lab/action-a";
import Phaser from "phaser";
import "./style.css";
import { WebGPUCompositor } from "./webgpu";
import { ArtDirector } from "./art";
import { worldXVisualTheme } from "./canopy-theme";
import { ActionCamera } from "@kisara-lab/action-camera";
import { WindArt } from "./wind-art";
import { sampleWind } from "./wind";
import { guideLanding, type GuideObjective } from "./navigation";
import { GuideArt } from "./guide-art";
import { getLocale, t, tBossName, term } from "./i18n/index.ts";
import { computeBoonStats } from "./boons";
import { GuardianArt } from "./boss-art";
import { PrincessArt } from "./princess-art";
import { type ElvenPrincess, type PrincessEvent } from "./princess";
import { createGuardian } from "./boss";
import { Effects } from "./effects";
import { DollHitController } from "@kisara-lab/action-a";
import { HIT_PROFILES, type Hit as HitContext } from "./content/hits.ts";
import { BOSSES, BOSS_ORDER, type BossId } from "./content/bosses.ts";
import { CreatureDirector } from "./creature-art";
import { type PlayerView, type Enemy } from "./creature";
import { platforms, samplePlatformHeight, stones, prisms, rooms, encounters, encounterBounds, WORLD_WIDTH, ROOM_WIDTH, GROUND_Y, routeGoals, type Encounter, type Prism, type Platform } from "./level";
import { type EnemyProjectile, type GroundWave, type VenomPool } from "./projectiles";
import { type CombatDrop } from "./drops";
import { type ElfHazard, type KnightSnare, type LotusMine, type ThunderBolt, type WitchHazard } from "./game/hazards.ts";
import { type FrostPillar } from "./game/frost-pillars.ts";
import { sampleChimeUpdrafts, type ChimeBell, type ChimePulse, type ChimeUpdraft } from "./game/chime-bells.ts";
import { type PrismBeamEffect, type PrismMirror } from "./game/prism-mirrors.ts";
import { type AbyssPrism } from "./game/abyss-prisms.ts";
import { isInOutland, OUTLAND_B1_Y, OUTLAND_B2_Y, OUTLAND_BOSS_ARENA, OUTLAND_ELEVATOR, OUTLAND_ENTRY, OUTLAND_SHAFT, RIFT_GATE_SURFACE, outlandPlatforms, outlandZoneAt } from "./outland-level.ts";
import { outlandVisualTheme } from "./outland-theme.ts";
import { createMorgaBoss, type MorgaBoss } from "./morga-boss.ts";
import { MorgaArt } from "./morga-art.ts";
import type { HeroPose } from "./hero-aura.ts";
import { currentDialogueNode, dialogueRate, isLineFullyRevealed, stepDialogueTyping } from "./dialogue.ts";
import { TownController } from "./town/controller.ts";
import { TownArt } from "./town/art.ts";
import { isWestAssassinActive, WEST_ASSASSIN_PARRY_WINDOW, type WestAssassinEvent } from "./town/west-assassin.ts";
import { grantStolenLoot, grantTownIntel } from "./town/economy.ts";
import { sheathSword } from "./town/etiquette.ts";
import type { CellarEvent } from "./town/cellar.ts";
import type { StealthEvent } from "./town/stealth.ts";
import type { AssistEvent } from "./town/vanguard-schedule.ts";
import { grantSiviStarSignetIfEligible, hasSiviStarSignet } from "./town/reputation.ts";
import { type TownCombatEvent, type TownWantedLevel } from "./town/wanted.ts";
import { findNearbyScrySpot, isInTown, TOWN_SCRY_SPOTS, TOWN_STREET_Y } from "./town/level.ts";
import { defaultTownSave } from "./state";
import { app, applyGraphics, bossCleared, persist, pixelRatio, start, syncBgm, toast } from "./game/app-state.ts";
import { startMoonDeerCutscene, stepMoonDeerCutscene } from "./game/cutscene-flow.ts";
import { openTownBounties, openTownFence, openTownIntel, openTownNpcDialog, openTownScryDialog, openTownShop } from "./game/town-modals.ts";
import { bindAppEvents, render } from "./game/ui-events.ts";
import { spawnBosses, spawnMorga, onMorgaDefeated, spawnPrincess, resolvePrincessChoice, finishBoss, stepMorga, stepBosses, retryGuardian, handlePrincessEvents, onPrincessDefeated, stepPrincess } from "./game/scene/boss-bridge.ts";
import { parried, spawnMirageClone, onEnemyDefeated, pulseWaveDamage, resolveSkillHit } from "./game/scene/combat-hit.ts";
import { applyEliteAuras, applyHeroFrost, triggerHeroDeflect, damageEnemiesInRadius, explodeAt, triggerProp, rescaleElitesForDifficulty, onChantInterrupted, stepCombatSystems, damage } from "./game/scene/combat-systems.ts";
import { applyTownCombatEvents, applyWestAssassinEvents, applyTownCellarEvents, applyTownStealthEvents, applyTownAssistEvents } from "./game/scene/town-bridge.ts";
import { clearTransientCombat, purgeMirageClones, resetTitleVisuals, warpToRoom, rematchEncounter, rematchPrincess, rematchBoss, resetWorld, returnToCheckpoint, encounterSeal, wakeEncounterWave, tickEncounters, tickRespawns, applyOutlandBounds } from "./game/scene/encounter-flow.ts";
import { recordVisitedSurfaceRoom, collectBead, checkBeadResonance, recordTrial, prismHint, activatePrism, notifyClosedGate, activePlatforms, stepWorldInteractions } from "./game/scene/world-interact.ts";
import { punch, skillCostScaleNow, skillInput, resetAnimations, clearInput, down, pressed, step } from "./game/scene/hero-physics.ts";
import { princessTrailPct, bossTrailPct, spawnFloatText, clearFloats, invalidateGuideCache, updateAttention, stepPreviewLotusPose, stepPreviewPrincessPose, draw, worldText } from "./game/scene/scene-draw.ts";

bindAppEvents();
class Journey extends Phaser.Scene {
  readonly skills = new SkillRuntime(MOVES);
  /** The move started most recently, for the sword combo. */
  lastMove: MoveId | undefined;
  lastMoveAt = -999;
  /** When a hit last landed; the camera and the light lean into it. */
  strikeAt = -999;
  /** When and from where the hero last blinked. */
  blinkAt = -999;
  blinkFrom = { x: 0, y: 0 };
  slamFor = -1;
  /** Real seconds of slow motion left. */
  slowLeft = 0;
  punchAt = -999;
  punchPower = 0;
  airJumps = 1;
  airJumpAt = -999;
  dashLungeAt = -999;
  healAt = -999;
  riposteUntil = -999;
  riposteSwingAt = -999;
  riposteSwingId?: string;
  speedBoostUntil = -999;
  dewShield = 0;
  postDashUntil = -999;
  wasDashing = false;
  springAt = new Map<string, number>();
  lastRoom = -1;
  roomBannerAt = -999;
  roomBannerIndex = 0;
  bossTrail = new Map<string, number>();
  projectiles: EnemyProjectile[] = [];
  groundWaves: GroundWave[] = [];
  venomPools: VenomPool[] = [];
  thunderBolts: ThunderBolt[] = [];
  snaredUntil = -999;
  snareBreakUntil = -999;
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
    return app.save.town?.cloakDye ?? "default";
  }
  get bladeDye(): HeroPose["bladeDye"] {
    return app.save.town?.bladeDye ?? "default";
  }
  get townSheathed(): boolean {
    return isInTown(this.x) && !this.town?.etiquette.swordDrawn;
  }
  lotusMines: LotusMine[] = [];
  knightSnares: KnightSnare[] = [];
  elfHazards: ElfHazard[] = [];
  witchHazards: WitchHazard[] = [];
  frostPillars: FrostPillar[] = [];
  chimeBells: ChimeBell[] = [];
  chimeUpdrafts: ChimeUpdraft[] = [];
  chimePulses: ChimePulse[] = [];
  prismMirrors: PrismMirror[] = [];
  prismBeams: PrismBeamEffect[] = [];
  abyssPrisms: AbyssPrism[] = [];
  morga: MorgaBoss | null = null;
  morgaArt?: MorgaArt;
  moonDeerG?: Phaser.GameObjects.Graphics;
  moonDeerAir?: Phaser.GameObjects.Graphics;
  wasInOutland = false;
  lastCameraRegion = "";
  assassinHurtAt = -999;
  assassinShadowStrikeUntil = -999;
  outlandMisdirectTriggered = false;
  town!: TownController;
  elevatorCooldownUntil = -999;
  drops: CombatDrop[] = [];
  brokenProps = new Set<string>();
  projSerial = 0;
  activeRematch?: BossId;
  princess: ElvenPrincess | null = null;
  princessArt?: PrincessArt;
  princessTrail = 100;
  princessTriggered = new Set<string>();
  princessDefeatOfferAt = -999;
  encounterMetrics?: {
    id: string;
    startedAt: number;
    hits: number;
    parries: number;
    maxStreak: number;
  };
  recordVisitedSurfaceRoom(roomIndex: number) {
    return recordVisitedSurfaceRoom.call(this, roomIndex);
  }
  collectBead(id: string) {
    return collectBead.call(this, id);
  }
  checkBeadResonance(beforeTier: number) {
    return checkBeadResonance.call(this, beforeTier);
  }
  princessTrailPct(): number {
    return princessTrailPct.call(this);
  }
  bossTrailPct(b: DewGuardian): number {
    return bossTrailPct.call(this, b);
  }
  clearTransientCombat() {
    return clearTransientCombat.call(this);
  }
  purgeMirageClones() {
    return purgeMirageClones.call(this);
  }
  floats: {
    text: Phaser.GameObjects.Text;
    born: number;
    x: number;
    y: number;
  }[] = [];
  get stats() {
    return computeBoonStats(app.save.boons, {
      beads: app.save.beads.length,
      prisms: app.save.lenses.length,
      seals: app.save.trials.filter((t) => t.startsWith("seal-")).length,
    });
  }
  get maxHp() {
    return (
      this.stats.maxHp +
      (app.save.outlandSeal ? 1 : 0) +
      (hasSiviStarSignet(app.save) ? 1 : 0)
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
    return spawnFloatText.call(this, label, x, y, color);
  }
  clearFloats() {
    return clearFloats.call(this);
  }
  invalidateGuideCache() {
    return invalidateGuideCache.call(this);
  }
  resetTitleVisuals() {
    return resetTitleVisuals.call(this);
  }
  warpToRoom(roomIndex: number) {
    return warpToRoom.call(this, roomIndex);
  }
  rematchEncounter(arenaId: string) {
    return rematchEncounter.call(this, arenaId);
  }
  rematchPrincess(
    encounterId?: string,
    preservedBoonSeed: number | null = null,
  ) {
    return rematchPrincess.call(this, encounterId, preservedBoonSeed);
  }
  spawnPrincess(
    encounterId: string,
    arena: { left: number; right: number },
    startInDialog: boolean,
    boonSeed: number | null,
  ) {
    return spawnPrincess.call(this, encounterId, arena, startInDialog, boonSeed);
  }
  resolvePrincessChoice(choice: "apologize" | "provoke") {
    return resolvePrincessChoice.call(this, choice);
  }
  rematchBoss(bossId: BossId) {
    return rematchBoss.call(this, bossId);
  }
  /** The camera jolts in toward the hero. */
  punch(power: number) {
    return punch.call(this, power);
  }
  bindInputAt = -999;
  /** Thrown by a blast: velocity held until the time given. */
  shoveVx = 0;
  shoveUntil = -999;
  /** When a blow was last turned aside. */
  parryAt = -999;
  /** A blow landed inside the parry window: nothing is lost, and the hero
   *  is free to answer at once. */
  parried(fastChain = false) {
    return parried.call(this, fastChain);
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
    return skillCostScaleNow.call(this, now);
  }
  skillInput() {
    return skillInput.call(this);
  }
  finishBoss(b: DewGuardian, bySword = false) {
    return finishBoss.call(this, b, bySword);
  }
  applyEliteAuras(now: number) {
    return applyEliteAuras.call(this, now);
  }

  stepMorga(now: number, dt: number) {
    return stepMorga.call(this, now, dt);
  }

  stepBosses(now: number, dt: number) {
    return stepBosses.call(this, now, dt);
  }

  applyHeroFrost(now: number) {
    return applyHeroFrost.call(this, now);
  }

  triggerHeroDeflect(enemy: Enemy, now: number) {
    return triggerHeroDeflect.call(this, enemy, now);
  }

  damageEnemiesInRadius(
    x: number,
    y: number,
    radius: number,
    hits: number,
    push: number,
    now: number,
    excludeId?: string,
  ) {
    return damageEnemiesInRadius.call(this, x, y, radius, hits, push, now, excludeId);
  }

  explodeAt(
    x: number,
    y: number,
    radius: number,
    now: number,
    sourceId?: string,
    hurtHero = true,
  ) {
    return explodeAt.call(this, x, y, radius, now, sourceId, hurtHero);
  }

  triggerProp(propId: string, now: number) {
    return triggerProp.call(this, propId, now);
  }

  spawnMirageClone(parent: Enemy, now: number) {
    return spawnMirageClone.call(this, parent, now);
  }

  onEnemyDefeated(e: Enemy, now: number) {
    return onEnemyDefeated.call(this, e, now);
  }

  pulseWaveDamage(x: number, y: number, radius: number, now: number) {
    return pulseWaveDamage.call(this, x, y, radius, now);
  }

  resolveSkillHit(hit: SkillHit<MoveId>) {
    return resolveSkillHit.call(this, hit);
  }

  intentSelector = new IntentSelector();
  intentTarget?: IntentTarget;
  updateAttention() {
    return updateAttention.call(this);
  }

  framing = new ActionCamera();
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
  guideEnabled = app.preferences.guide;
  pickupCount = 0;
  pickupAt = -999;
  killStreak = 0;
  lastKillAt = -999;
  streakToasted = 0;
  blockedToastAt = -999;
  gateToastAt = -999;
  elvenGatePulseAt = -999;
  elvenGazeUntil = -999;
  encountered = new Set<string>();
  secondWave = new Set<string>();
  encounterCleared = new Set<string>();
  lockedEncounter?: Encounter;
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
    return app.bgm.getState();
  }
  pickupSoundAt = -999;
  dashInputAt = -999;
  collectedStamp = -1;
  collectedIds = new Set<string>();
  guideChangedAt = 0;
  guideKey = "";
  windRide: { id: string; y: number } | null = null;
  guideCacheAt = -999;
  guideGround = -2;
  guidePoint = { x: 610, y: 1020, action: t("prompt.guideInit") };
  windTurns: Record<string, number> = {};
  g!: Phaser.GameObjects.Graphics;
  combatG!: Phaser.GameObjects.Graphics;
  bg!: Phaser.GameObjects.Graphics;
  label!: Phaser.GameObjects.Text;
  usedTexts = new Set<string>();
  jumpCuttable = false;
  downHoldAt = -1;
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
  previewLotusCycleAt = -999;
  terrainPreviewMode?: "steps" | "slope" | "edge" | "wall";
  terrainG?: Phaser.GameObjects.Graphics;
  support?: HeroPose["support"];
  wallContact?: HeroPose["wallContact"];
  hitDirection = 0;
  readonly doll = new DollHitController(HIT_PROFILES);
  hitSerial = 0;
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
  enemyView: PlayerView = { x: 0, y: 0 };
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
  notifyClosedGate(roomIndex: number, now: number) {
    return notifyClosedGate.call(this, roomIndex, now);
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
    return spawnMorga.call(this, phase2, force);
  }
  onMorgaDefeated(b: MorgaBoss, now: number) {
    return onMorgaDefeated.call(this, b, now);
  }
  activePlatforms(): Platform[] {
    return activePlatforms.call(this);
  }
  applyOutlandBounds(force = false) {
    return applyOutlandBounds.call(this, force);
  }
  guardianArt!: GuardianArt;
  resetAnimations() {
    return resetAnimations.call(this);
  }
  spawnBosses() {
    return spawnBosses.call(this);
  }
  rescaleElitesForDifficulty() {
    return rescaleElitesForDifficulty.call(this);
  }
  retryGuardian() {
    return retryGuardian.call(this);
  }
  get collected() {
    if (this.collectedStamp !== app.save.beads.length) {
      this.collectedIds = new Set(app.save.beads);
      this.collectedStamp = app.save.beads.length;
    }
    return this.collectedIds;
  }
  recordTrial(room: number, step: "rise" | "turn") {
    return recordTrial.call(this, room, step);
  }
  get guideObjective(): GuideObjective {
    if (isInOutland(this.x)) {
      if (!app.save.outlandSeal) {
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
          ? (this.town?.getPlatforms(app.save) ?? platforms)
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
      lenses: [...app.save.lenses],
      routeGoals: routeGoals.map((g) => ({ ...g })),
      angles: { ...app.save.angles },
      elapsed: app.save.elapsed,
    };
  }
  prismHint(p: Prism) {
    return prismHint.call(this, p);
  }
  activatePrism(p: Prism) {
    return activatePrism.call(this, p);
  }
  create() {
    app.scene = this;
    installMirrorFont(this);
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
        app.mode !== "play" ||
        app.boonChoices ||
        app.princessChoice ||
        app.moonDeerDialog ||
        app.townDialog ||
        app.townPanel ||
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
      if (app.mode === "play") event.preventDefault();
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
        app.mode !== "play" ||
        app.boonChoices ||
        app.princessChoice ||
        app.moonDeerDialog ||
        app.townDialog ||
        app.townPanel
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
    app.compositor = new WebGPUCompositor(this.game.canvas, () => {
      app.quality = "dream";
      try {
        localStorage.setItem("dewlight.graphics.v1", app.quality);
      } catch {
        /* Optional. */
      }
      toast(t("toast.webgpuFallback"));
      render();
    });
    this.game.events.on("postrender", () => {
      if (!app.compositor?.enabled) return;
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
      app.compositor?.draw({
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
        reduced: app.reduced,
        playerX: ((this.x - cam.scrollX) * cam.zoom) / this.scale.width,
        playerY: ((this.y - 30 - cam.scrollY) * cam.zoom) / this.scale.height,
        attack: Math.min(1, Math.max(0, (this.clock - this.attackAt) / 0.3)),
        dash: Math.max(0, 1 - (this.clock - this.dashAt) / 0.2),
      });
    });
    this.resetWorld();
    this.started = false;
    syncBgm(0);
    if (app.quality === "webgpu") void applyGraphics("webgpu");
    render();
    if (import.meta.env.DEV || import.meta.env.MODE === "verification") {
      const preview = new URLSearchParams(window.location.search).get("scene");
      if (preview) {
        void import("./game/preview-scenes.ts")
          .then(({ applyPreviewScene }) => {
            if (app.mode !== "title" || this.started || !this.sys.isActive()) {
              return;
            }
            applyPreviewScene(preview, this, {
        difficulty: app.save.difficulty ?? app.selectedDifficulty,
        startFresh: () => {
          // Only recognized previews reach this callback. Their entire
          // lifetime, including autosave and unload, uses in-memory progress.
          app.preview = true;
          app.stored = null;
          start(false);
        },
        clearToast: () => {
          app.toastUntil = 0;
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
            app.selectedDifficulty = diffOverride;
            app.save.difficulty = diffOverride;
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
          if (!app.save.stones.includes(0)) app.save.stones.push(0);
        },
        unlockOutlandGate: () => {
          app.save.outlandGateUnlocked = true;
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
          app.save.town = { ...(app.save.town ?? defaultTownSave()), gateOpened: true };
          if (opts?.mirror) app.save.moonMirror = true;
          if (typeof opts?.coins === "number") app.save.beadCoins = opts.coins;
          if (typeof opts?.rep === "number") {
            app.save.town.reputation = opts.rep;
            grantSiviStarSignetIfEligible(app.save);
          }
          if (opts?.dye === "crimson") {
            app.save.town.cloakDye = "crimson";
            app.save.town.bladeDye = "amber-flame";
          } else if (opts?.dye === "sivi-blue" || opts?.dye === "sivi") {
            app.save.town.cloakDye = "sivi-blue";
            app.save.town.bladeDye = "frost-azure";
          }
          if (
            opts?.stance === "honest" ||
            opts?.stance === "conceal" ||
            opts?.stance === "misdirect"
          ) {
            app.save.town.intelStance = opts.stance;
          }
          if (opts?.vanguard === "waystone") {
            if (!app.save.clearedBosses.includes("dew-crown")) {
              app.save.clearedBosses.push("dew-crown");
            }
          } else if (opts?.vanguard === "assist") {
            app.save.outlandGateUnlocked = true;
            app.save.town.eastSlopeDefended = false;
          }
          const resolved =
            opts?.ui === "duel"
              ? {
                  ...(this.town.startDuel(app.save) ?? {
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
            this.town.reset(resolved.plane, true, app.save);
          }
          if (opts?.sheathed) {
            sheathSword(this.town.etiquette);
            this.town.etiquette.sheathNoticeShown = true;
          }
          app.save.town.plane = resolved.plane;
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
              app.save,
            );
            if (opts.wanted === 3) {
              this.town.wanted.ballista.phase = "aim";
              this.town.wanted.ballista.phaseAt = this.clock - 0.85;
              this.town.wanted.ballista.targetX = this.x;
              this.town.wanted.ballista.targetY = this.y - 30;
            }
          }
          app.townDialog = null;
          app.townPanel = null;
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
            grantStolenLoot(app.save, "royal-silverware");
            openTownFence();
          } else if (opts?.ui === "stealth") {
            this.town.stealth.suspicion = 58;
            this.town.stealth.clerkState = "dozing";
          } else if (opts?.ui === "intel") {
            grantTownIntel(app.save, "manor-tariff-ledger");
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
            app.save.moonMirror = true;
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
            const added = grantTownIntel(app.save, scrySpot.intelId);
            openTownScryDialog(scrySpot, added);
          } else if (spot === "belfry-scry" && opts?.mirror) {
            app.save.moonMirror = true;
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
          app.save.town = {
            ...(app.save.town ?? defaultTownSave()),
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
            difficulty: app.save.difficulty ?? app.selectedDifficulty,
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
          app.save.bestiary["boss:elf-princess"] = Math.max(
            1,
            app.save.bestiary["boss:elf-princess"] ?? 0,
          );
          app.save.outlandSeal = true;
          this.elvenGatePulseAt = this.clock;
        },
        startMoonDeerPreview: (variant) => {
          if (variant === "princess" || variant === "both") {
            app.save.bestiary["boss:elf-princess"] = Math.max(
              1,
              app.save.bestiary["boss:elf-princess"] ?? 0,
            );
          }
          if (variant === "morga" || variant === "both") {
            app.save.outlandSeal = true;
          }
          if (variant === "outland-flee") {
            app.save.outlandGateUnlocked = true;
            app.save.outlandVisited = true;
            app.save.outlandSeal = false;
            app.save.beads = Array.from({ length: 52 }, (_, i) => `bead-prev-${i}`);
            app.save.bestGrades = { r0: "B", r1: "B" };
          } else if (variant === "elf-guards") {
            app.save.bestiary["elite:elf-shield"] = 2;
            app.save.bestiary["elite:elf-chanter"] = 1;
            app.save.logs.push(
              "拉法瑞尔山前残笺：铁门立于西维王国拉法瑞尔山前，六重庭园隐于山后。",
            );
            app.save.difficulty = "challenge";
          } else if (variant === "witch") {
            app.save.bestiary["elite:rift-witch"] = 1;
            app.save.lenses = Array.from({ length: 14 }, (_, i) => `lens-${Math.floor(i / 4)}-${i % 4}`);
            app.save.boons = ["wind-feather", "aerial-grace", "mirror-riposte", "flash-step"];
          } else if (variant === "final") {
            app.save.clearedBosses = ["dew-crown", "twin", "mirror", "final"];
            app.save.stones = [0, 1, 2];
            app.save.elapsed = 25 * 60_000;
          } else if (variant === "speedrun") {
            app.save.clearedBosses = ["dew-crown", "twin"];
            app.save.elapsed = 4 * 60_000;
          } else if (variant === "town") {
            app.save.town = {
              ...(app.save.town ?? defaultTownSave()),
              gateOpened: true,
              bellRung: true,
              talkedNpcs: ["guard-east-1", "bartender-bren"],
            };
          } else if (variant === "town-chaos") {
            app.save.town = {
              ...(app.save.town ?? defaultTownSave()),
              gateOpened: true,
              wantedPeak: 3,
              captainRepelled: true,
              rolandDuelWon: true,
              gateSlams: 1,
            };
          }
          app.save.moonDeerMet = false;
          app.save.moonMirror = false;
          startMoonDeerCutscene(this);
        },
        suppressRoomBanner: () => {
          this.lastRoom = 4;
          this.roomBannerAt = -999;
        },
        resetFraming: () => this.framing.reset(),
        renderHud: () => render(),
            });
          })
          .catch((err) => {
            console.warn("Preview scene load failed:", err);
          });
      }
    }
  }
  clearInput() {
    return clearInput.call(this);
  }
  resetWorld() {
    return resetWorld.call(this);
  }
  down(k: string) {
    return down.call(this, k);
  }
  pressed(k: string) {
    return pressed.call(this, k);
  }
  update(_t: number, delta: number) {
    if (document.hidden) {
      syncBgm(0);
      return;
    }
    const dialogueDt = Math.min(delta, 100) / 1000;
    syncBgm(dialogueDt);
    if (app.mode === "play" && app.moonDeerDialog) {
      stepMoonDeerCutscene(dialogueDt);
      this.draw(0);
      return;
    }
    if (app.mode === "play" && app.townDialog) {
      const wasRevealed = isLineFullyRevealed(app.townDialog.state);
      const typed = stepDialogueTyping(
        app.townDialog.state,
        dialogueDt,
        dialogueRate(getLocale(), 38),
      );
      if (typed.state !== app.townDialog.state) {
        app.townDialog = { ...app.townDialog, state: typed.state };
        const activeNode = currentDialogueNode(app.townDialog.state);
        const nowRevealed = isLineFullyRevealed(app.townDialog.state);
        if (!wasRevealed && nowRevealed && activeNode?.choices?.length) {
          render();
        } else if (activeNode) {
          const textEl = app.ui.querySelector<HTMLElement>(".cinema-text");
          if (textEl) {
            textEl.textContent = activeNode.text.slice(
              0,
              app.townDialog.state.revealedChars,
            );
          }
          if (nowRevealed) {
            const hintEl = app.ui.querySelector<HTMLElement>(".cinema-hint");
            if (hintEl) hintEl.textContent = t("cinema.hintContinue");
          }
        }
      }
      this.draw(0);
      return;
    }
    if (app.mode === "play" && app.townPanel) {
      this.draw(0);
      return;
    }
    if (
      app.mode === "play" &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.townDialog &&
      !app.townPanel &&
      !app.moonDeerDialog
    ) {
      const frameTime = Math.min(delta, 250) / 1000;
      const held = Math.min(frameTime, this.hitPause);
      this.hitPause -= held;
      const real = frameTime - held;
      // A kill plays out in slow motion for a moment.
      const elapsed = this.slowLeft > 0 ? real * 0.3 : real;
      this.slowLeft = Math.max(0, this.slowLeft - real);
      this.accumulator += elapsed;
      app.save.elapsed += elapsed * 1000;
      this.saveClock += elapsed;
      while (
        this.accumulator >= 1 / 120 &&
        app.mode === "play" &&
        !app.boonChoices &&
        !app.princessChoice &&
        !app.townDialog &&
        !app.townPanel &&
        !app.moonDeerDialog &&
        this.hitPause <= 0
      ) {
        this.clock += 1 / 120;
        this.step(1 / 120);
        this.accumulator -= 1 / 120;
      }
      if (app.townDialog || app.townPanel || app.moonDeerDialog) {
        this.accumulator = 0;
      }
      if (this.saveClock > 3) {
        persist();
        this.saveClock = 0;
      }
    }
    const activeFrameDt =
      app.mode === "play" &&
      !app.boonChoices &&
      !app.princessChoice &&
      !app.townDialog &&
      !app.townPanel &&
      !app.moonDeerDialog
        ? Math.min(0.05, delta / 1000)
        : 0;
    this.draw(activeFrameDt);
    app.uiClock += delta;
    if (app.uiClock > 150) {
      app.uiClock = 0;
      if (
        app.mode === "play" &&
        !app.boonChoices &&
        !app.princessChoice &&
        !app.moonDeerDialog &&
        !app.townDialog &&
        !app.townPanel
      ) {
        render();
      } else if (
        app.mode !== "play" &&
        app.toastUntil > 0 &&
        performance.now() >= app.toastUntil
      ) {
        app.toastUntil = 0;
        app.ui.querySelector(".toast")?.remove();
      }
    }
  }
  step(dt: number) {
    return step.call(this, dt);
  }
  stepWorldInteractions(
    now: number,
    dt: number,
    inOutNow: boolean,
    locked: boolean,
  ) {
    return stepWorldInteractions.call(this, now, dt, inOutNow, locked);
  }
  returnToCheckpoint() {
    return returnToCheckpoint.call(this);
  }
  encounterSeal() {
    return encounterSeal.call(this);
  }

  handlePrincessEvents(
    p: ElvenPrincess,
    events: readonly PrincessEvent[],
    now: number,
  ) {
    return handlePrincessEvents.call(this, p, events, now);
  }

  onPrincessDefeated(p: ElvenPrincess, now: number) {
    return onPrincessDefeated.call(this, p, now);
  }

  previewPrincessPose?: string;
  princessCycleAt = -999;
  heavyWaveFor = -1;
  cooldownRefundFor = -1;
  lastTextLocale = "";

  stepPreviewLotusPose(now: number) {
    return stepPreviewLotusPose.call(this, now);
  }

  stepPreviewPrincessPose(now: number) {
    return stepPreviewPrincessPose.call(this, now);
  }

  stepPrincess(now: number, dt: number) {
    return stepPrincess.call(this, now, dt);
  }

  onChantInterrupted(e: Enemy, now: number, dir: number) {
    return onChantInterrupted.call(this, e, now, dir);
  }

  stepCombatSystems(now: number, dt: number) {
    return stepCombatSystems.call(this, now, dt);
  }

  wakeEncounterWave(a: Encounter, wave: number, now: number) {
    return wakeEncounterWave.call(this, a, wave, now);
  }

  tickEncounters(now: number) {
    return tickEncounters.call(this, now);
  }

  applyTownCombatEvents(events: TownCombatEvent[]) {
    return applyTownCombatEvents.call(this, events);
  }

  applyWestAssassinEvents(events: WestAssassinEvent[], now: number) {
    return applyWestAssassinEvents.call(this, events, now);
  }

  applyTownCellarEvents(events: CellarEvent[]) {
    return applyTownCellarEvents.call(this, events);
  }

  applyTownStealthEvents(events: StealthEvent[]) {
    return applyTownStealthEvents.call(this, events);
  }

  applyTownAssistEvents(events: AssistEvent[]) {
    return applyTownAssistEvents.call(this, events);
  }

  tickRespawns(now: number) {
    return tickRespawns.call(this, now);
  }

  damage(
    fall: boolean,
    direction = 0,
    hit?: HitContext,
    parryable = true,
    amount = 1,
  ) {
    return damage.call(this, fall, direction, hit, parryable, amount);
  }
  draw(frameDt = 0) {
    return draw.call(this, frameDt);
  }
  // Text is rendered through a tiny cached pool, so scene redraws do not allocate objects.
  texts = new Map<string, Phaser.GameObjects.Text>();
  worldText(text: string, x: number, y: number, size: number, color: number) {
    return worldText.call(this, text, x, y, size, color);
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
  const ratio = pixelRatio();
  // At 1×, Phaser keeps the CSS size last written by setZoom.
  game.scale.resize(window.innerWidth * ratio, window.innerHeight * ratio);
  game.scale.setZoom(1 / ratio);
});

if (import.meta.env.DEV || import.meta.env.MODE === "verification")
  Object.defineProperty(window, "dewlight", {
    value: game,
    configurable: true,
  });
