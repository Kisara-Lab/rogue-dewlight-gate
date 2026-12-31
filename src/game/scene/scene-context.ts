import type Phaser from "phaser";
import type { DollHitController, DollHitState, IntentSelector, IntentTarget, StatusInput } from "@kisara-lab/action-a";
import type { SkillHit, SkillInput, SkillPose as ActionSkillPose, SkillRuntime } from "@kisara-lab/action-skill";
import type { ArtDirector } from "../../art.ts";
import type { BgmStateSnapshot } from "../../bgm.ts";
import type { BoonStats } from "../../boons.ts";
import type { DewGuardian } from "../../boss.ts";
import type { GuardianArt } from "../../boss-art.ts";
import type { ActionCamera } from "@kisara-lab/action-camera";
import type { BossId } from "../../content/bosses.ts";
import type { Hit as HitContext, HitKind } from "../../content/hits.ts";
import type { MoveId, SkillId, SkillPose } from "../../content/skills.ts";
import type { Enemy, PlayerView } from "../../creature.ts";
import type { CreatureDirector } from "../../creature-art.ts";
import type { CombatDrop } from "../../drops.ts";
import type { Effects } from "../../effects.ts";
import {
  elvenGatePlatforms,
} from "../../elven-gate.ts";
import type { GuideArt } from "../../guide-art.ts";
import type { HeroPose } from "../../hero-aura.ts";
import {
  encounters,
  platforms,
  wildSpawns,
  type Encounter,
  type Platform,
  type Prism,
} from "../../level.ts";
import type { MorgaArt } from "../../morga-art.ts";
import type { MorgaBoss } from "../../morga-boss.ts";
import type { GuideObjective } from "../../navigation.ts";
import {
  outlandEncounters,
  outlandPlatforms,
  outlandWildSpawns,
} from "../../outland-level.ts";
import type { ElvenPrincess, PrincessEvent } from "../../princess.ts";
import type { PrincessArt } from "../../princess-art.ts";
import type { EnemyProjectile, GroundWave, VenomPool } from "../../projectiles.ts";
import type { SkillArt } from "../../skill-art.ts";
import type { CellarEvent } from "../../town/cellar.ts";
import type { TownController } from "../../town/controller.ts";
import type { StealthEvent } from "../../town/stealth.ts";
import type { AssistEvent } from "../../town/vanguard-schedule.ts";
import type { TownCombatEvent } from "../../town/wanted.ts";
import type { WestAssassinEvent } from "../../town/west-assassin.ts";
import type { WindArt } from "../../wind-art.ts";
import type { AbyssPrism } from "../abyss-prisms.ts";
import type { ChimeBell, ChimePulse, ChimeUpdraft } from "../chime-bells.ts";
import type { FrostPillar } from "../frost-pillars.ts";
import type {
  ElfHazard,
  KnightSnare,
  LotusMine,
  ThunderBolt,
  WitchHazard,
} from "../hazards.ts";
import type { PrismBeamEffect, PrismMirror } from "../prism-mirrors.ts";

export const allPlatforms: Platform[] = [
  ...platforms,
  ...outlandPlatforms,
  ...elvenGatePlatforms,
];
export const allEncounters: Encounter[] = [...encounters, ...outlandEncounters];
export const allWildSpawns = [...wildSpawns, ...outlandWildSpawns];

export interface JourneySceneContext extends Phaser.Scene {
  readonly skills: SkillRuntime<MoveId>;
  lastMove: MoveId | undefined;
  lastMoveAt: number;
  strikeAt: number;
  blinkAt: number;
  blinkFrom: { x: number; y: number };
  slamFor: number;
  slowLeft: number;
  punchAt: number;
  punchPower: number;
  airJumps: number;
  airJumpAt: number;
  dashLungeAt: number;
  healAt: number;
  riposteUntil: number;
  riposteSwingAt: number;
  riposteSwingId?: string;
  speedBoostUntil: number;
  dewShield: number;
  postDashUntil: number;
  wasDashing: boolean;
  springAt: Map<string, number>;
  lastRoom: number;
  roomBannerAt: number;
  roomBannerIndex: number;
  bossTrail: Map<string, number>;
  projectiles: EnemyProjectile[];
  groundWaves: GroundWave[];
  venomPools: VenomPool[];
  thunderBolts: ThunderBolt[];
  snaredUntil: number;
  snareBreakUntil: number;
  snareStruggleAt: number;
  snareBreakAt: number;
  chilledUntil: number;
  deflectedUntil: number;
  deflectedAt: number;
  stunnedUntil: number;
  stunImmuneUntil: number;
  frozenUntil: number;
  freezeImmuneUntil: number;
  freezeStruggleAt: number;
  freezeBreakAt: number;
  freezeStruggleCount: number;
  statusPreview?: HeroPose["statusPreview"];
  readonly cloakDye: HeroPose["cloakDye"];
  readonly bladeDye: HeroPose["bladeDye"];
  readonly townSheathed: boolean;
  lotusMines: LotusMine[];
  knightSnares: KnightSnare[];
  elfHazards: ElfHazard[];
  witchHazards: WitchHazard[];
  frostPillars: FrostPillar[];
  chimeBells: ChimeBell[];
  chimeUpdrafts: ChimeUpdraft[];
  chimePulses: ChimePulse[];
  prismMirrors: PrismMirror[];
  prismBeams: PrismBeamEffect[];
  abyssPrisms: AbyssPrism[];
  morga: MorgaBoss | null;
  morgaArt?: MorgaArt;
  moonDeerG?: Phaser.GameObjects.Graphics;
  moonDeerAir?: Phaser.GameObjects.Graphics;
  wasInOutland: boolean;
  lastCameraRegion: string;
  assassinHurtAt: number;
  assassinShadowStrikeUntil: number;
  outlandMisdirectTriggered: boolean;
  town: TownController;
  elevatorCooldownUntil: number;
  drops: CombatDrop[];
  brokenProps: Set<string>;
  projSerial: number;
  activeRematch?: BossId;
  princess: ElvenPrincess | null;
  princessArt?: PrincessArt;
  princessTrail: number;
  princessTriggered: Set<string>;
  princessDefeatOfferAt: number;
  encounterMetrics?: {
    id: string;
    startedAt: number;
    hits: number;
    parries: number;
    maxStreak: number;
  };
  floats: Array<{
    text: Phaser.GameObjects.Text;
    born: number;
    x: number;
    y: number;
  }>;
  readonly stats: BoonStats;
  readonly maxHp: number;
  readonly encounterStatus: { wave: number; remaining: number } | undefined;
  bindInputAt: number;
  shoveVx: number;
  shoveUntil: number;
  parryAt: number;
  skillArt: SkillArt;
  skillSpentAt: number;
  training: boolean;
  trainingHits: Set<SkillId>;
  readonly riposteActive: boolean;
  readonly snared: boolean;
  readonly snareRemaining: number;
  readonly chilled: boolean;
  readonly chillRemaining: number;
  readonly frozen: boolean;
  readonly frozenRemaining: number;
  readonly stunned: boolean;
  readonly stunRemaining: number;
  readonly parryGuardAge: number | undefined;
  readonly parryWindow: number;
  readonly streakActive: boolean;
  readonly movePose: ActionSkillPose<MoveId> | undefined;
  readonly skillPose: SkillPose | undefined;
  intentSelector: IntentSelector;
  intentTarget?: IntentTarget;
  framing: ActionCamera;
  art: ArtDirector;
  creatures: CreatureDirector;
  hitPause: number;
  attackStyle: number;
  stride: number;
  turnAt: number;
  brakeAt: number;
  previousMove: number;
  launchAt: number;
  pendingKeys: Set<string>;
  endingAt: number;
  effects: Effects;
  windArt: WindArt;
  guideArt: GuideArt;
  guideEnabled: boolean;
  pickupCount: number;
  pickupAt: number;
  killStreak: number;
  lastKillAt: number;
  streakToasted: number;
  blockedToastAt: number;
  gateToastAt: number;
  elvenGatePulseAt: number;
  elvenGazeUntil: number;
  encountered: Set<string>;
  secondWave: Set<string>;
  encounterCleared: Set<string>;
  lockedEncounter?: Encounter;
  readonly inEncounter: boolean;
  readonly bgmState: BgmStateSnapshot;
  pickupSoundAt: number;
  dashInputAt: number;
  collectedStamp: number;
  collectedIds: Set<string>;
  guideChangedAt: number;
  guideKey: string;
  windRide: { id: string; y: number } | null;
  guideCacheAt: number;
  guideGround: number;
  guidePoint: { x: number; y: number; action: string };
  windTurns: Record<string, number>;
  g: Phaser.GameObjects.Graphics;
  combatG: Phaser.GameObjects.Graphics;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  usedTexts: Set<string>;
  jumpCuttable: boolean;
  downHoldAt: number;
  keys: Record<string, Phaser.Input.Keyboard.Key>;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  hp: number;
  energy: number;
  region: number;
  started: boolean;
  clock: number;
  lastGround: number;
  jumpAt: number;
  dropUntil: number;
  dropIndex: number;
  dashAt: number;
  attackAt: number;
  bindAt: number;
  bindTarget: { x: number; y: number };
  landingSpeed: number;
  hurtAt: number;
  invulnUntil: number;
  freezePreviewAi: boolean;
  previewLotusPose: string | null;
  previewLotusCycleAt: number;
  terrainPreviewMode?: "steps" | "slope" | "edge" | "wall";
  terrainG?: Phaser.GameObjects.Graphics;
  support?: {
    id: string | number;
    x: number;
    y: number;
    left?: number;
    right?: number;
    slope?: number;
    heightAt?: (worldX: number) => number;
  };
  wallContact?: { side: -1 | 1; x: number; slideSpeed?: number };
  hitDirection: number;
  readonly doll: DollHitController<HitKind>;
  hitSerial: number;
  readonly dollPose: DollHitState | null;
  readonly dollFloor: number | undefined;
  safe: { x: number; y: number };
  onGround: boolean;
  groundIndex: number;
  enemies: Enemy[];
  enemyView: PlayerView;
  beads: Array<{ x: number; y: number; id: string }>;
  totalBeads: number;
  saveClock: number;
  regionSeen: Set<number>;
  accumulator: number;
  guardian: DewGuardian;
  bosses: DewGuardian[];
  guardianArts: GuardianArt[];
  readonly arenaBoss: DewGuardian | undefined;
  readonly arena: { left: number; right: number; floor: number } | undefined;
  guardianArt: GuardianArt;
  readonly collected: Set<string>;
  readonly guideObjective: GuideObjective;
  readonly nextGuideStep: { x: number; y: number; action: string };
  readonly lensObjective: string;
  readonly layout: {
    platforms: Platform[];
    stones: { x: number; y: number }[];
    prisms: Prism[];
    rooms: { name: string; x: number; gate: number; region: number }[];
    lenses: string[];
    routeGoals: {
      x: number;
      y: number;
      kind: "land" | "drop" | "lens" | "stone";
      room: number;
      id?: string;
    }[];
    angles: Record<string, number>;
    elapsed: number;
  };
  previewPrincessPose?: string;
  princessCycleAt: number;
  heavyWaveFor: number;
  cooldownRefundFor: number;
  lastTextLocale: string;
  texts: Map<string, Phaser.GameObjects.Text>;

  // Methods invoked across scene modules
  recordVisitedSurfaceRoom(roomIndex: number): void;
  collectBead(id: string): boolean;
  checkBeadResonance(beforeTier: number): boolean;
  princessTrailPct(): number;
  bossTrailPct(b: DewGuardian): number;
  clearTransientCombat(): void;
  purgeMirageClones(): void;
  spawnFloatText(label: string, x: number, y: number, color?: string): void;
  clearFloats(): void;
  invalidateGuideCache(): void;
  resetTitleVisuals(): void;
  warpToRoom(roomIndex: number): void;
  rematchEncounter(arenaId: string): void;
  rematchPrincess(encounterId?: string, preservedBoonSeed?: number | null): void;
  spawnPrincess(
    encounterId: string,
    arena: { left: number; right: number },
    startInDialog: boolean,
    boonSeed: number | null,
  ): void;
  resolvePrincessChoice(choice: "apologize" | "provoke"): void;
  rematchBoss(bossId: BossId): void;
  punch(power: number): void;
  parried(fastChain?: boolean): void;
  skillCostScaleNow(now?: number): number;
  skillInput(): SkillInput;
  finishBoss(b: DewGuardian, bySword?: boolean): void;
  applyEliteAuras(now: number): void;
  stepMorga(now: number, dt: number): void;
  stepBosses(now: number, dt: number): void;
  applyHeroFrost(now: number): void;
  triggerHeroDeflect(enemy: Enemy, now: number): void;
  damageEnemiesInRadius(
    x: number,
    y: number,
    radius: number,
    hits: number,
    push: number,
    now: number,
    excludeId?: string,
  ): void;
  explodeAt(
    x: number,
    y: number,
    radius: number,
    now: number,
    sourceId?: string,
    hurtHero?: boolean,
  ): void;
  triggerProp(propId: string, now: number): void;
  spawnMirageClone(parent: Enemy, now: number): void;
  onEnemyDefeated(e: Enemy, now: number): void;
  pulseWaveDamage(x: number, y: number, radius: number, now: number): void;
  resolveSkillHit(hit: SkillHit<MoveId>): void;
  updateAttention(): void;
  notifyClosedGate(roomIndex: number, now: number): void;
  spawnMorga(phase2?: boolean, force?: boolean): void;
  onMorgaDefeated(b: MorgaBoss, now: number): void;
  activePlatforms(): Platform[];
  applyOutlandBounds(force?: boolean): void;
  resetAnimations(): void;
  spawnBosses(): void;
  rescaleElitesForDifficulty(): void;
  retryGuardian(): void;
  recordTrial(room: number, step: "rise" | "turn"): void;
  prismHint(p: Prism): string;
  activatePrism(p: Prism): void;
  clearInput(): void;
  resetWorld(): void;
  down(k: string): boolean;
  pressed(k: string): boolean;
  step(dt: number): void;
  stepWorldInteractions(now: number, dt: number, inOutNow: boolean, locked: boolean): void;
  returnToCheckpoint(): void;
  encounterSeal(): { left: number; right: number } | undefined;
  handlePrincessEvents(
    p: ElvenPrincess,
    events: readonly PrincessEvent[],
    now: number,
  ): void;
  onPrincessDefeated(p: ElvenPrincess, now: number): void;
  stepPreviewLotusPose(now: number): void;
  stepPreviewPrincessPose(now: number): void;
  stepPrincess(now: number, dt: number): void;
  onChantInterrupted(e: Enemy, now: number, dir: number): void;
  stepCombatSystems(now: number, dt: number): void;
  wakeEncounterWave(a: Encounter, wave: number, now: number): void;
  tickEncounters(now: number): void;
  applyTownCombatEvents(events: TownCombatEvent[]): void;
  applyWestAssassinEvents(events: WestAssassinEvent[], now: number): void;
  applyTownCellarEvents(events: CellarEvent[]): void;
  applyTownStealthEvents(events: StealthEvent[]): void;
  applyTownAssistEvents(events: AssistEvent[]): void;
  tickRespawns(now: number): void;
  damage(
    fall: boolean,
    direction?: number,
    hit?: HitContext,
    parryable?: boolean,
    amount?: number,
  ): true | undefined;
  draw(frameDt?: number): void;
  worldText(text: string, x: number, y: number, size: number, color: number): void;
}
