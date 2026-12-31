import type { DollHitController } from "@kisara-lab/action-a";
import {
  CREATURES,
  creatureKind,
  type CreatureTuning,
} from "../content/creatures.ts";
import { ELITES, type EliteKind } from "../content/elites.ts";
import type { HitKind } from "../content/hits.ts";

/** patrol: unaware, pacing at home. alert: just noticed the player.
 *  engage: fighting for position. windup, strike, recover: one attack.
 *  hop, pass: harmless repositioning. return: walking home. */
export type CreaturePhase =
  | "patrol"
  | "alert"
  | "engage"
  | "windup"
  | "strike"
  | "recover"
  | "hop"
  | "pass"
  | "return";
/** What a creature can know about the player. */
export interface PlayerView {
  x: number;
  y: number;
  vx?: number;
  onGround?: boolean;
  hp?: number;
  /** A sword swing or skill is winding up or hitting right now. */
  attacking?: boolean;
  /** Instance of the skill being wound up, while it can still be read. */
  casting?: number;
  /** Whether the player is currently bound by the Runeblade Knight's snare chains. */
  snared?: boolean;
  /** Whether the player is chilled or frozen by the Frost Warden. */
  frozen?: boolean;
  chilled?: boolean;
  /** Whether the player is actively inside a parry guard window. */
  parrying?: boolean;
  /** Player facing direction (-1 | 1). */
  facing?: number;
}
/** A defeated creature's body, knocked away and left to settle; fast flings bowl living foes. */
export interface Corpse {
  doll: DollHitController<HitKind>;
  vx: number;
  vy: number;
  /** Where it was defeated; reduced motion keeps the body there. */
  x: number;
  y: number;
  /** Time the body came to rest; it fades from then on. */
  restAt?: number;
  /** Living enemies already bowled over during this fling. */
  struck?: Set<string>;
}
export interface Enemy {
  x: number;
  y: number;
  home: number;
  floor: number;
  type: number;
  hp: number;
  /** Hit points it was created with, for the health pips in the HUD layer. */
  maxHp?: number;
  dir: number;
  bound: number;
  warn: number;
  cool: number;
  id: string;
  guard?: string;
  phase: CreaturePhase;
  phaseAt: number;
  hurtAt: number;
  hitDirection?: number;
  diedAt: number;
  attackDir: number;
  attackHit: boolean;
  /** The stretch it paces while unaware. */
  minX: number;
  maxX: number;
  gait: number;
  vx?: number;
  vy?: number;
  liftVy?: number;
  liftOffset?: number;
  /** How far a knocked-out body may travel on its platform. */
  edgeMin?: number;
  edgeMax?: number;
  corpse?: Corpse;
  /** Remaining knock-back speed. */
  shove?: number;
  /** Slammed while airborne: bounces once on landing. */
  rebound?: boolean;
  /** When it last saw the player. */
  seenAt?: number;
  /** Since when the player has been inside its strike box. */
  inRangeAt?: number;
  /** Squad coordination: holds an attack slot / may begin its telegraph this
   *  frame. Undefined while nobody coordinates it. */
  token?: boolean;
  go?: boolean;
  /** Altitude slot among flying creatures sharing a fight. */
  slot?: number;
  /** Current height offset easing toward that slot. */
  stackY?: number;
  /** The last skill wind-up it noticed, and when it will act on it. */
  sawCast?: number;
  dodgeAt?: number;
  /** A companion just fell nearby. */
  scareAt?: number;
  mourned?: boolean;
  hopAt?: number;
  hopDir?: number;
  passAt?: number;
  passTo?: number;
  /** Ambient and wave creatures never award a collectible bead. */
  wild?: boolean;
  /** Ambient creatures return after a rest; authored shadows stay defeated. */
  ambient?: boolean;
  /** Elite modifier reusing the base rig. */
  elite?: EliteKind;
  eliteName?: string;
  /** A warden's light shield, spent on the next hit. */
  wardShield?: number;
  wardedBy?: string;
  wardAt?: number;
  /** Last time a thorn shell or light shield turned a blade aside. */
  blockedAt?: number;
  /** Last wound whose alarm this creature already passed on. */
  heardAt?: number;
  /** Held out of sight and fight until its encounter is entered. */
  dormant?: boolean;
  /** Encounter that wakes this creature. */
  arena?: string;
  /** World room index used for late-region scaling. */
  room?: number;
  /** Cooldown timestamp before major/legion elites may be bound again. */
  bindReadyAt?: number;
  /** Which wave of the encounter it belongs to. */
  wave?: number;
  /** Simulated time at which an ambient creature may come back. */
  respawnAt?: number;
  /** Stalker blink origin & timestamp for trail visuals. */
  blinkFromX?: number;
  blinkAt?: number;
  /** Spore self-destruct fuse start time & completion flag. */
  fuseAt?: number;
  exploded?: boolean;
  /** Mirage split tracking & parent link for summoned clones. */
  splitDone?: boolean;
  miragePending?: boolean;
  mirageOf?: string;
  /** Squad flanking & separation hints assigned by coordinateCreatures. */
  flankSide?: -1 | 1;
  sepPush?: number;
  supportX?: number;
  altOffset?: number;
  /** Thunder assassin cross-slash skill state & paired coordination. */
  thunderSlash?: boolean;
  thunderChain?: number;
  thunderFromX?: number;
  thunderToX?: number;
  thunderSlashAt?: number;
  thunderCooldown?: number;
  thunderSide?: -1 | 1;
  /** Crimson Lotus archer burst/snipe state, mine cooldown & paired flank. */
  lotusShotCount?: number;
  lotusMode?: "volley" | "snipe";
  lotusLastMode?: "volley" | "snipe";
  lotusStaggerUntil?: number;
  lotusAimX?: number;
  lotusAimY?: number;
  lotusMineCooldown?: number;
  lotusSide?: -1 | 1;
  /** Runeblade Knight snare+cleave state. */
  knightSkill?: "snare" | "cleave";
  knightLastSkill?: "snare" | "cleave";
  knightStaggerUntil?: number;
  knightSnareCooldown?: number;
  knightSnareX?: number;
  knightFollowup?: boolean;
  /** Flank commitment hold timestamp to prevent side-swap jitter. */
  flankHoldUntil?: number;
  /** Consecutive light hits & temporary poise/escape state for high-tier elites. */
  poiseHits?: number;
  poiseAt?: number;
  poiseArmorUntil?: number;
  poiseEscape?: boolean;
  /** Thorn counter-pressure window after turning aside a frontal light attack. */
  counterUntil?: number;
  /** Active windup duration override (allows subtle parry bait variation). */
  windupDur?: number;
  /** Elven Legion tactical & enchantment states. */
  elfShieldBrokenUntil?: number;
  elfBash?: boolean;
  elfArcherMode?: "double" | "rain";
  elfArcherBurst?: number;
  elfArcherShotCount?: number;
  elfChantMode?: "buff" | "orbs";
  elfChantLastMode?: "buff" | "orbs";
  elfChantInterruptedUntil?: number;
  elfChantCooldown?: number;
  elfBuffUntil?: number;
  elfHealedOnce?: boolean;
  elfEnchant?: ElfEnchantKind;
  elfEnchantUntil?: number;
  elfEnchantCooldown?: number;
  elfLastEnchant?: ElfEnchantKind;
  elfBladeSkill?: "enchant" | "thrust" | "rising";
  elfBladeChain?: number;
  elfBladeStartX?: number;
  elfFormationX?: number;
  elfHasAllies?: boolean;
  /** Demon Lord Rift Scout Duo telemetry. */
  riftSkill?: RiftScoutSkill;
  riftLastSkill?: RiftScoutSkill;
  riftChain?: number;
  riftFromX?: number;
  riftToX?: number;
  riftCooldown?: number;
  riftGuardUntil?: number;
  riftGuardCounterPending?: boolean;
  riftStaggerUntil?: number;
  riftLeapArc?: boolean;
  /** Rift Witch Shamu sequential spell & floating Aegis telemetry. */
  witchStep?: 0 | 1 | 2;
  witchSpell?: RiftWitchSpell;
  witchLastSpell?: RiftWitchSpell;
  witchTargetX?: number;
  witchTargetY?: number;
  witchAegisCharges?: number;
  witchAegisCooldownUntil?: number;
  witchAegisDeflectAt?: number;
  witchAegisDeflectSide?: -1 | 1;
  witchAegisShatterAt?: number;
  witchStaggerUntil?: number;
  witchCastReleaseAt?: number;
  /** Frost Warden automaton telemetry. */
  frostSkill?: FrostWardenSkill;
  frostLastSkill?: FrostWardenSkill;
  frostPillarCooldown?: number;
  frostStaggerUntil?: number;
  frostTargetX?: number;
  frostStepCount?: number;
  /** Chime Sylph aerial acoustic telemetry. */
  chimeSkill?: ChimeSylphSkill;
  chimeLastSkill?: ChimeSylphSkill;
  chimeStepCount?: number;
  chimeBellCooldown?: number;
  chimeDiveFromX?: number;
  chimeDiveFromY?: number;
  chimeDiveToX?: number;
  chimeUpdraftEmitted?: boolean;
  chimeCrashUntil?: number;
  chimeResonanceCount?: number;
  chimeResonanceAt?: number;
  /** Prism Weaver optical mirror & beam telemetry. */
  prismSkill?: PrismWeaverSkill;
  prismLastSkill?: PrismWeaverSkill;
  prismStepCount?: number;
  prismMirrorCooldown?: number;
  prismBlinkCooldown?: number;
  prismStaggerUntil?: number;
  prismTargetX?: number;
  prismTargetY?: number;
  prismBlinkFromX?: number;
  prismBlinkAt?: number;
  /** Outland Demon Vanguard combat telemetry. */
  outlandSkill?: OutlandVanguardSkill;
  outlandLastSkill?: OutlandVanguardSkill;
  outlandPrismCooldown?: number;
  outlandStaggerUntil?: number;
  outlandAimX?: number;
  outlandAimY?: number;
}

export type OutlandVanguardSkill =
  | "thrust"
  | "firebolt"
  | "snipe"
  | "slam"
  | "prism";

export type PrismWeaverSkill = "deploy" | "beam" | "blink";

export type ChimeSylphSkill = "chime-drop" | "dive" | "chord";

export type FrostWardenSkill = "sweep" | "pillar" | "slam";

export type ElfEnchantKind = "flame" | "frost" | "arcane";

export type RiftWitchSpell = "fireball" | "bind" | "explosion";

export type RiftScoutSkill =
  "lunge" | "wave" | "guard" | "iai" | "leap" | "fade";

export interface RiftScoutTelemetry {
  riftSkill?: RiftScoutSkill;
  riftLastSkill?: RiftScoutSkill;
  riftChain?: number;
  riftFromX?: number;
  riftToX?: number;
  riftCooldown?: number;
  riftGuardUntil?: number;
  riftGuardCounterPending?: boolean;
  riftStaggerUntil?: number;
  riftLeapArc?: boolean;
}

export type CreatureEvent =
  | {
      kind: "projectile";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | { kind: "shockwave"; enemy: Enemy; x: number; y: number }
  | { kind: "explode"; enemy: Enemy; x: number; y: number; radius: number }
  | { kind: "venom"; enemy: Enemy; x: number; y: number }
  | { kind: "mirage-split"; enemy: Enemy; x: number; y: number }
  | { kind: "thunder-charge"; enemy: Enemy; x: number; y: number }
  | {
      kind: "thunder-slash";
      enemy: Enemy;
      fromX: number;
      toX: number;
      y: number;
    }
  | {
      kind: "thunder-aftershock";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "lotus-charge";
      enemy: Enemy;
      x: number;
      y: number;
      mode: "volley" | "snipe";
    }
  | {
      kind: "lotus-shot";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
      snipe: boolean;
    }
  | {
      kind: "lotus-mine";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "knight-snare-cast";
      enemy: Enemy;
      x: number;
      y: number;
      targetX: number;
      radius: number;
    }
  | { kind: "knight-cleave-charge"; enemy: Enemy; x: number; y: number }
  | {
      kind: "knight-cleave";
      enemy: Enemy;
      x: number;
      y: number;
      dir: number;
    }
  | { kind: "elf-shield-bash"; enemy: Enemy; x: number; y: number; dir: number }
  | {
      kind: "elf-arrow";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
      rapid: boolean;
    }
  | {
      kind: "elf-arrow-rain";
      enemy: Enemy;
      targets: number[];
      y: number;
      radius: number;
    }
  | {
      kind: "elf-chant-start";
      enemy: Enemy;
      x: number;
      y: number;
      mode: "buff" | "orbs";
    }
  | { kind: "elf-chant-buff"; enemy: Enemy; allies: Enemy[] }
  | { kind: "elf-chant-interrupted"; enemy: Enemy; x: number; y: number }
  | {
      kind: "elf-arcane-orb";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | {
      kind: "elf-blade-enchant";
      enemy: Enemy;
      enchant: ElfEnchantKind;
      x: number;
      y: number;
    }
  | {
      kind: "elf-blade-wave";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
      enchant: ElfEnchantKind;
      ground: boolean;
    }
  | {
      kind: "elf-flame-trail";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "elf-frost-pulse";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "rift-wave";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
      fast: boolean;
    }
  | {
      kind: "rift-iai";
      enemy: Enemy;
      fromX: number;
      toX: number;
      y: number;
    }
  | {
      kind: "rift-leap-wave";
      enemy: Enemy;
      x: number;
      y: number;
      dir: number;
    }
  | { kind: "rift-guard-counter"; enemy: Enemy; x: number; y: number }
  | {
      kind: "witch-fireball";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | {
      kind: "witch-bind";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "witch-explosion";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "witch-aegis-deflect";
      enemy: Enemy;
      x: number;
      y: number;
      dir: number;
      remaining: number;
    }
  | { kind: "witch-aegis-shatter"; enemy: Enemy; x: number; y: number }
  | {
      kind: "frost-pillar-summon";
      enemy: Enemy;
      x: number;
      y: number;
      count: number;
      dir: number;
    }
  | {
      kind: "frost-slam-wave";
      enemy: Enemy;
      x: number;
      y: number;
      dir: number;
      radius: number;
    }
  | {
      kind: "chime-bell-summon";
      enemy: Enemy;
      x: number;
      floor: number;
      dir: number;
    }
  | {
      kind: "chime-wind-fan";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | { kind: "chime-updraft"; enemy: Enemy; x: number; floor: number }
  | {
      kind: "chime-chord-burst";
      enemy: Enemy;
      x: number;
      y: number;
      radius: number;
    }
  | {
      kind: "prism-mirror-deploy";
      enemy: Enemy;
      x: number;
      floor: number;
      count: number;
      dir: number;
    }
  | {
      kind: "prism-needle";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | {
      kind: "prism-beam-fire";
      enemy: Enemy;
      fromX: number;
      fromY: number;
      targetX: number;
      targetY: number;
    }
  | {
      kind: "prism-blink";
      enemy: Enemy;
      fromX: number;
      toX: number;
      y: number;
      floor: number;
    }
  | {
      kind: "abyss-fireball";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | {
      kind: "abyss-bolt";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | {
      kind: "abyss-magma-wave";
      enemy: Enemy;
      x: number;
      y: number;
      dir: number;
      radius: number;
    }
  | {
      kind: "abyss-prism-summon";
      enemy: Enemy;
      x: number;
      floor: number;
    };

export function creatureTuning(e: {
  type: number;
  elite?: EliteKind;
}): CreatureTuning {
  const base = CREATURES[creatureKind(e.type)];
  const spec = e.elite ? ELITES[e.elite] : undefined;
  if (!spec) return base;
  return {
    ...base,
    ...(e.elite === "rift-witch"
      ? { attackMode: "ranged" as const, hover: 56 }
      : {}),
    ...(e.elite === "chime-sylph"
      ? {
          flying: true,
          hover: 142,
          sight: Math.max(base.sight, 560),
          sightHeight: 340,
          strikeHeight: 260,
          band: [150, 340] as const,
        }
      : {}),
    ...(e.elite === "prism-weaver"
      ? {
          flying: true,
          hover: 68,
          attackMode: "ranged" as const,
          sight: Math.max(base.sight, 580),
          sightHeight: 320,
          strikeHeight: 240,
          band: [210, 410] as const,
        }
      : {}),
    ...(e.elite === "abyss-halberdier"
      ? {
          attackMode: "melee" as const,
          strikeRange: 122,
          band: [55, 112] as const,
        }
      : {}),
    ...(e.elite === "abyss-imp"
      ? {
          flying: true,
          hover: 88,
          attackMode: "ranged" as const,
          sight: Math.max(base.sight, 560),
          sightHeight: 340,
          strikeHeight: 260,
          band: [130, 310] as const,
        }
      : {}),
    ...(e.elite === "abyss-arbalest"
      ? {
          attackMode: "ranged" as const,
          sight: Math.max(base.sight, 640),
          sightHeight: 240,
          strikeRange: 520,
          band: [230, 420] as const,
        }
      : {}),
    ...(e.elite === "abyss-brute"
      ? {
          attackMode: "slam" as const,
          superArmorOnWindup: true,
          strikeRange: 132,
          band: [65, 118] as const,
        }
      : {}),
    ...(e.elite === "abyss-forgemaster"
      ? {
          flying: true,
          hover: 64,
          attackMode: "ranged" as const,
          sight: Math.max(base.sight, 600),
          sightHeight: 280,
          strikeRange: 440,
          strikeHeight: 260,
          band: [200, 390] as const,
        }
      : {}),
    walk: base.walk * spec.speed,
    chase: base.chase * spec.speed,
    cooldown: base.cooldown * spec.cooldown,
    lowCooldown: base.lowCooldown * spec.cooldown,
  };
}

export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

/** Flight-time scaled horizontal lead for projectiles and ranged casts. */
export function computeBallisticLead(
  shooterX: number,
  targetX: number,
  targetVx: number | undefined,
  speed: number,
  factor: number,
  maxLead: number,
): number {
  const flight = clamp(
    Math.abs(targetX - shooterX) / Math.max(120, speed),
    0.08,
    0.42,
  );
  return clamp((targetVx ?? 0) * flight * factor, -maxLead, maxLead);
}

export function roamMin(e: Enemy, t: CreatureTuning) {
  const edge = (e.edgeMin ?? e.minX - 16) + 16;
  return e.arena ? edge : Math.max(e.home - t.leash, edge);
}

export function roamMax(e: Enemy, t: CreatureTuning) {
  const edge = (e.edgeMax ?? e.maxX + 16) - 16;
  return e.arena ? edge : Math.min(e.home + t.leash, edge);
}

export const GRAVITY = 1350;
/** A shove decays at this rate per second; its travel is speed / rate. */
export const SHOVE_RATE = 10;

export type HurtResult = "hit" | "blocked" | "deflected" | "dead";
