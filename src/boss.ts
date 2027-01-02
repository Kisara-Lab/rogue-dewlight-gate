// The first guardian is a short duel: read the crown, dodge, punish recovery.
// All deadlines use game time, so menus and browser blur freeze the encounter.
import type { Hit as HitContext } from "./content/hits.ts";
import { BOSSES, type BossId, type BossProfile } from "./content/bosses.ts";

export type Difficulty = "normal" | "challenge";
export interface DifficultyProfile {
  id: Difficulty;
  hp: number;
  warningScale: number;
  recovery: number;
  comboGap: number;
  /** How strongly move choice leans on the player's habits, 0..1. */
  read: number;
  /** Seconds of player movement the aim leads by. */
  lead: number;
}
export const DIFFICULTIES: Record<string, DifficultyProfile> = {
  normal: {
    id: "normal",
    hp: 60,
    warningScale: 0.8,
    recovery: 1.05,
    comboGap: 0.32,
    read: 0.8,
    lead: 0.22,
  },
  challenge: {
    id: "challenge",
    hp: 80,
    warningScale: 0.68,
    recovery: 0.8,
    comboGap: 0.28,
    read: 1,
    lead: 0.36,
  },
};
/** How far a telegraph has progressed, 0..1. */
export function warningProgress(now: number, start: number, at: number) {
  return at <= start
    ? 1
    : Math.max(0, Math.min(1, (now - start) / (at - start)));
}
export function projectileAngle(vx: number, vy: number) {
  return Math.atan2(vy, vx);
}
/** No telegraph is ever shorter than this, however hard the fight. */
export const WARN_FLOOR = 0.6;
export type BossPhase =
  | "sleep"
  | "intro"
  | "stalk"
  | "warn"
  | "charge"
  | "slam-warn"
  | "slam"
  | "crystal-warn"
  | "crystal"
  | "garden-warn"
  | "garden"
  | "radiance-warn"
  | "radiance"
  | "leap-warn"
  | "leap"
  | "sweep-warn"
  | "sweep"
  | "rage"
  | "combo-gap"
  | "recover"
  | "bound"
  | "defeated";
export type BossMove =
  "charge" | "slam" | "crystal" | "garden" | "radiance" | "leap" | "sweep";
type Cast = "crystal" | "garden" | "radiance";
/** Seconds before the guardian can be bound again. */
export const BIND_COOLDOWN = 7;
/** How far the sweep reaches to either side. */
export const SWEEP_REACH = 165;
const LEAP_TIME = 0.55;
/** What the guardian can know about the player. */
export interface GuardianTarget {
  x: number;
  y: number;
  vx?: number;
  onGround?: boolean;
}
/** How the player has been answering telegraphs lately; each fades with time. */
export interface PlayerHabit {
  jump: number;
  /** Crossed to the guardian's other side. */
  through: number;
  retreat: number;
  stay: number;
  parry?: number;
}
/** The distance the guardian wants before starting each move. */
const IDEAL: Record<BossMove, number> = {
  charge: 260,
  slam: 110,
  crystal: 300,
  garden: 200,
  radiance: 200,
  leap: 330,
  sweep: 100,
};
/** What each cast chains into. */
const FOLLOW: Record<Cast, Cast> = {
  garden: "crystal",
  crystal: "radiance",
  radiance: "garden",
};
/** Repeatable 0..1 noise so equal fights do not play out identically. */
function noise(b: DewGuardian, n: number) {
  const v = Math.sin((b.attacks + 1) * 12.9898 + b.hp * 78.233 + n * 37.719);
  return v * 43758.5453 - Math.floor(v * 43758.5453);
}
/** Pick the next move from the situation: distance, whether the player is in
 *  the air or against a wall, what was just used, and what the player tends
 *  to do. Telegraphs and damage are untouched; only the choice is smarter. */
export function chooseMove(b: DewGuardian, player: GuardianTarget): BossMove {
  // The duel always opens with the charge it teaches (or crystal cover for the rear twin).
  if (!b.attacks) return b.partnerRole === "ranged" ? "crystal" : "charge";
  const moves: BossMove[] =
    b.hp <= b.maxHp / 2
      ? ["charge", "garden", "slam", "radiance", "crystal", "leap", "sweep"]
      : ["charge", "slam", "crystal", "garden", "leap", "sweep"];
  const d = Math.abs(player.x - b.x),
    air = player.onGround === false,
    walled = Math.min(player.x - b.arena.left, b.arena.right - player.x) < 140;
  const h = b.habit,
    parry = h.parry ?? 0;
  let w = DIFFICULTIES[b.difficulty].read;
  if (b.bossId === "final") w *= 1.3;
  const last = b.recent[b.recent.length - 1];
  let best = moves[0],
    bestScore = -Infinity;
  moves.forEach((move, i) => {
    // Never the same move twice in a row.
    if (move === last) return;
    // The more a move was used lately, the less tempting it is.
    let score = noise(b, i) * 1.5;
    for (const used of b.recent) if (used === move) score -= 1.4;
    if (move === "charge")
      score +=
        (d > 200 ? 2 : d < 120 ? -1 : 0.5) -
        (air ? 0.5 : 0) +
        w * (h.retreat - 0.3 * h.jump);
    else if (move === "slam")
      score +=
        (d < 170 ? 2 : 0) + w * (0.8 * h.stay + h.through - 0.8 * h.jump);
    else if (move === "crystal")
      score += (d > 260 ? 2 : d > 160 ? 0.8 : -0.5) + w * 0.8 * h.retreat;
    else if (move === "garden")
      score += 0.8 + (walled ? 1.2 : 0) + w * (h.stay + 0.5 * h.through);
    else if (move === "leap")
      // Punishes distance and standing still.
      score +=
        (d > 280 ? 2.2 : d > 180 ? 1 : -0.6) +
        w * (0.8 * h.retreat + 0.6 * h.stay);
    else if (move === "sweep")
      // Only up close; the answer to being crossed again and again.
      score += (d < 150 ? 2 : -3) + w * (1.2 * h.through + 0.4 * h.stay);
    else score += 0.6 + (air ? 1.5 : 0) + w * 1.2 * h.jump;

    // Act Boss personality & current tactical state weighting.
    if (b.bossId === "dew-crown") {
      if (move === "slam") score += 0.35;
      else if (move === "garden") score += 0.3;
    } else if (b.bossId === "twin") {
      if (b.partnerRole === "ranged") {
        if (move === "crystal") score += 2.4;
        else if (move === "garden") score += 1.6;
        else if (move === "radiance") score += 1.2;
        else if (move === "charge" || move === "sweep") score -= 1.5;
      } else if (b.partnerRole === "melee") {
        if (move === "charge" || move === "leap" || move === "sweep")
          score += 1.8;
        else if (move === "crystal") score -= 1.2;
      } else if (!b.id.endsWith("-right")) {
        if (move === "charge" || move === "sweep" || move === "leap")
          score += 0.8;
      } else {
        if (move === "crystal" || move === "garden") score += 0.8;
      }
    } else if (b.bossId === "mirror") {
      if ((b.shield ?? 0) > 0) {
        if (move === "crystal") score += 2.8;
        else if (move === "leap" || move === "radiance") score += 0.8;
        else if (move === "slam") score -= 1.2;
      } else {
        if (move === "sweep" || move === "charge" || move === "garden")
          score += 1.1;
      }
    } else if (b.bossId === "final") {
      if (
        move === "leap" ||
        move === "radiance" ||
        move === "sweep" ||
        move === "crystal"
      )
        score += 0.7;
    }

    // Mix in unparryable jumps/hazards when a non-shielded player keeps parrying cleanly.
    if (parry > 1.2 && !(b.bossId === "mirror" && (b.shield ?? 0) > 0)) {
      if (move === "slam" || move === "garden" || move === "radiance")
        score += w * 0.7 * parry;
      else if (move === "charge") score -= w * 0.35 * parry;
    }

    if (score > bestScore) {
      best = move;
      bestScore = score;
    }
  });
  return best;
}
export interface DewGuardian {
  id: string;
  bossId: BossId;
  name: string;
  arena: BossProfile;
  profile: BossProfile;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  difficulty: Difficulty;
  /** Telegraph multiplier for this boss variant. */
  warningScale: number;
  /** Mirror layers left before it can be wounded. */
  shield?: number;
  /** Visual flash when a mirror layer turns a blade aside. */
  shieldAt?: number;
  hazards: GuardianHazard[];
  nextCombo?: Cast;
  /** Casts still to chain after the current one. */
  comboLeft: number;
  /** Past half health: faster, with bigger patterns and longer chains. */
  enraged: boolean;
  /** Height above the floor while leaping. */
  lift: number;
  leapFrom: number;
  leapTo: number;
  /** The second charge of a pair has been used. */
  recharged: boolean;
  /** Already turned on a player behind it during this attack. */
  countered: boolean;
  /** The move it is positioning for. */
  plan?: BossMove;
  /** Moves used so far, oldest first. */
  recent: BossMove[];
  habit: PlayerHabit;
  /** Where the player stood when the current telegraph began. */
  read?: { x: number; side: number; jumped?: boolean };
  phase: BossPhase;
  until: number;
  facing: number;
  attacks: number;
  struck: boolean;
  hurtUntil: number;
  /** When and from which side a blade last landed; visual recoil only. */
  flinchAt: number;
  flinchDir: number;
  flinchPower: number;
  boundUntil: number;
  bindReadyAt: number;
  phaseAt: number;
  chargeEnd: number;
  wave: { x: number; dir: number; hit: boolean }[];
  lastDamage: number;
  partnerRole?: "melee" | "ranged";
  flankSide?: -1 | 1;
  shieldRebuilt?: boolean;
}
export interface GuardianHazard {
  id: string;
  kind: Cast;
  /** Parried back at the guardian. */
  reflected?: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  at: number;
  end: number;
  hit: boolean;
}
export const GUARDIAN = { left: 2380, right: 3160, x: 2940, y: 1100, hp: 60 };
export function createGuardian(
  defeated = false,
  difficulty: Difficulty = "normal",
  bossId: BossId = "dew-crown",
  xOffset = 0,
): DewGuardian {
  const profile = BOSSES[bossId];
  const hp =
    difficulty === "challenge" ? profile.challengeHp : profile.normalHp;
  const x = profile.x + xOffset;
  return {
    id: xOffset ? `${bossId}-${xOffset > 0 ? "right" : "left"}` : bossId,
    bossId,
    name: profile.name,
    arena: profile,
    profile,
    x,
    y: profile.y,
    hp: defeated ? 0 : hp,
    maxHp: hp,
    difficulty,
    warningScale: profile.warningScale,
    shield: defeated ? 0 : profile.shield,
    shieldAt: -999,
    hazards: [],
    recent: [],
    habit: { jump: 0, through: 0, retreat: 0, stay: 0, parry: 0 },
    phase: defeated ? "defeated" : "sleep",
    until: 0,
    facing: -1,
    attacks: 0,
    struck: false,
    hurtUntil: -1,
    flinchAt: -999,
    flinchDir: 1,
    flinchPower: 1,
    boundUntil: -1,
    bindReadyAt: -1,
    phaseAt: 0,
    chargeEnd: x,
    comboLeft: 0,
    enraged: profile.alwaysEnraged === true,
    lift: 0,
    leapFrom: x,
    leapTo: x,
    recharged: false,
    countered: false,
    wave: [],
    lastDamage: 0,
  };
}
export function bindGuardian(b: DewGuardian, now: number, rootQuake = false): boolean {
  if (now < b.bindReadyAt) return false;
  if (["sleep", "intro", "defeated", "bound"].includes(b.phase)) return false;
  b.bindReadyAt = now + BIND_COOLDOWN;
  b.phaseAt = now;
  b.wave = [];
  b.hazards.length = 0;
  if (b.shield && b.shield > 0) {
    // The vine squeezes a mirror layer until it cracks.
    b.shield--;
    b.shieldAt = now;
    b.phase = "recover";
    b.until = now + 1.15;
  } else {
    b.phase = "bound";
    b.boundUntil = now + 2.1;
    b.lift = 0;
    b.until = b.boundUntil;
    b.nextCombo = undefined;
  }
  // Root Quake bypasses remaining armor without breaking a second layer.
  if (rootQuake) damageGuardian(b, now, 1);
  return true;
}
export function hitGuardian(
  b: DewGuardian,
  now: number,
  skill = false,
  pierceShield = false,
  amount?: number,
): boolean {
  if (
    ["sleep", "intro", "defeated"].includes(b.phase) ||
    (!skill && now < b.hurtUntil)
  )
    return false;
  if (b.shield && b.shield > 0 && !pierceShield) {
    // A mirror layer turns the blade aside; reflected blades and vines break it.
    b.shieldAt = now;
    b.lastDamage = 0;
    b.hurtUntil = now + 0.16;
    b.flinchAt = now;
    b.flinchDir = 1;
    b.flinchPower = 1.4;
    return true;
  }
  if (b.shield && b.shield > 0 && pierceShield) {
    b.shield--;
    b.shieldAt = now;
    b.phase = "recover";
    b.phaseAt = now;
    b.until = now + 1.15;
    b.hazards.length = 0;
    b.wave = [];
  }
  const damage =
    amount !== undefined && Number.isFinite(amount) && amount > 0
      ? Math.max(1, Math.round(amount))
      : !skill && (b.phase === "recover" || b.phase === "bound")
        ? 2
        : 1;
  damageGuardian(b, now, damage);
  return true;
}

function damageGuardian(b: DewGuardian, now: number, damage: number) {
  b.lastDamage = damage;
  b.hp = Math.max(0, b.hp - damage);
  b.hurtUntil = now + 0.25;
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
/** The hero turned a blow aside. A parried charge or sweep leaves the
 *  guardian open; a parried crystal flies back at it. */
export function parryGuardian(
  b: DewGuardian,
  now: number,
  impact?: HitContext,
) {
  if (!impact || b.phase === "defeated") return;
  b.habit.parry = (b.habit.parry ?? 0) + 1;
  if (impact.kind === "charge") {
    b.phase = "recover";
    b.phaseAt = now;
    b.until = now + DIFFICULTIES[b.difficulty].recovery + 0.5;
    b.nextCombo = undefined;
    b.comboLeft = 0;
    b.lift = 0;
    b.flinchAt = now;
    b.flinchDir = -b.facing;
    b.flinchPower = 3;
    return;
  }
  const h = b.hazards.find((h) => h.id === impact.instance);
  if (!h || h.kind !== "crystal") return;
  const dx = b.x - h.x,
    dy = b.y - 55 - h.y,
    d = Math.hypot(dx, dy) || 1;
  h.reflected = true;
  h.vx = (dx / d) * 620;
  h.vy = (dy / d) * 620;
  h.end = now + 1.6;
}
/** Coordinate Twin Guardians: stagger telegraphs (>= 0.75s), assign opposite
 *  flanking sides & complementary melee/ranged roles, and trigger lone-survivor rage. */
export function coordinateTwins(
  bosses: readonly DewGuardian[],
  now: number,
  player: GuardianTarget,
): { survivorEnraged?: DewGuardian } {
  const twins = bosses.filter((b) => b.bossId === "twin");
  if (twins.length < 2) return {};
  for (const b of twins) {
    b.partnerRole = undefined;
    b.flankSide = undefined;
  }
  const alive = twins.filter((b) => b.hp > 0 && b.phase !== "defeated");
  if (alive.length === 1 && twins.some((b) => b.phase === "defeated")) {
    const survivor = alive[0];
    if (
      survivor.phase !== "sleep" &&
      !survivor.enraged &&
      ["stalk", "recover", "combo-gap"].includes(survivor.phase)
    ) {
      survivor.enraged = true;
      survivor.nextCombo = undefined;
      survivor.comboLeft = 0;
      survivor.wave = [];
      survivor.hazards.length = 0;
      survivor.phase = "rage";
      survivor.phaseAt = now;
      survivor.until = now + 1.1;
      return { survivorEnraged: survivor };
    }
    return {};
  }
  if (alive.length < 2) return {};
  const [a, b] = alive;
  if (a.x <= b.x) {
    a.flankSide = -1;
    b.flankSide = 1;
  } else {
    a.flankSide = 1;
    b.flankSide = -1;
  }
  const isMeleeMove = (phase: BossPhase, plan?: BossMove) =>
    [
      "warn",
      "charge",
      "slam",
      "slam-warn",
      "leap",
      "leap-warn",
      "sweep",
      "sweep-warn",
    ].includes(phase) ||
    plan === "charge" ||
    plan === "slam" ||
    plan === "leap" ||
    plan === "sweep";
  const activeCast = (other: DewGuardian) =>
    other.phase.endsWith("warn") ||
    other.phase === "warn" ||
    ([
      "charge",
      "slam",
      "leap",
      "sweep",
      "crystal",
      "garden",
      "radiance",
    ].includes(other.phase) &&
      now - other.phaseAt < 0.75);

  const syncPair = (me: DewGuardian, other: DewGuardian) => {
    if (other.phase === "sleep" || me.phase === "sleep") return;
    if (activeCast(other)) {
      me.partnerRole = isMeleeMove(other.phase, other.plan)
        ? "ranged"
        : "melee";
      if (me.phase === "stalk") {
        me.until = Math.max(me.until, now + 0.55, other.phaseAt + 0.78);
      }
    }
  };
  syncPair(a, b);
  syncPair(b, a);

  // Opening stagger: the closer twin opens; the farther delays & provides ranged cover.
  if (
    a.attacks === 0 &&
    b.attacks === 0 &&
    a.phase !== "sleep" &&
    b.phase !== "sleep" &&
    !activeCast(a) &&
    !activeCast(b)
  ) {
    const distA = Math.abs(a.x - player.x);
    const distB = Math.abs(b.x - player.x);
    const far = distB >= distA ? b : a;
    const near = far === b ? a : b;
    if (far.phase === "stalk" || far.phase === "intro") {
      far.partnerRole = "ranged";
      far.until = Math.max(far.until, near.until + 0.85, now + 0.85);
    }
  }
  return {};
}

export function stepGuardian(
  b: DewGuardian,
  now: number,
  dt: number,
  player: GuardianTarget,
): {
  damage: boolean;
  started: boolean;
  impact?: HitContext;
  /** It just passed half health and burst into its second form. */
  enraged?: boolean;
  /** Parried crystals that struck it this step. */
  returned?: number;
} {
  const change = (phase: BossPhase, duration: number) => {
    b.phase = phase;
    b.phaseAt = now;
    b.until = now + duration;
    // While stalking it already knows what it will do and positions for it.
    if (phase === "stalk") b.plan = chooseMove(b, player);
    // A telegraph begins: remember where the player stood to read the answer.
    if (phase.endsWith("warn"))
      b.read = { x: player.x, side: player.x < b.x ? -1 : 1 };
  };
  /** The telegraph is over: note how the player answered it. */
  const learn = () => {
    const from = b.read;
    b.read = undefined;
    if (!from) return;
    const h = b.habit;
    h.jump *= 0.7;
    h.through *= 0.7;
    h.retreat *= 0.7;
    h.stay *= 0.7;
    h.parry = (h.parry ?? 0) * 0.7;
    const side = player.x < b.x ? -1 : 1;
    if (from.jumped || player.onGround === false) h.jump++;
    else if (side !== from.side) h.through++;
    else if ((player.x - from.x) * from.side > 80) h.retreat++;
    else h.stay++;
  };
  // Aim a little ahead of a moving player. Locked once the telegraph starts.
  const lead = Math.max(
    -90,
    Math.min(90, (player.vx ?? 0) * DIFFICULTIES[b.difficulty].lead),
  );
  const aim = player.x + lead;
  let damage = false,
    started = false,
    enraged = false,
    returned = 0;
  const haste = b.enraged ? 1.15 : 1;
  let impact: HitContext | undefined;
  const profile = DIFFICULTIES[b.difficulty];
  const warningScale = profile.warningScale * b.warningScale;
  const behind = () =>
    (player.x - b.x) * b.facing < -20 &&
    Math.abs(player.x - b.x) < SWEEP_REACH + 20 &&
    Math.abs(player.y - b.y) < 120;
  const recover = () => {
    // A player who slipped behind it gets the sweep instead of a free opening.
    if (
      !b.countered &&
      (b.enraged || b.difficulty === "challenge") &&
      !b.nextCombo &&
      behind()
    ) {
      b.countered = true;
      change("sweep-warn", Math.max(WARN_FLOOR, 0.7 * warningScale));
      return;
    }
    if (b.nextCombo) change("combo-gap", profile.comboGap);
    else change("recover", profile.recovery);
  };
  /** A charge ends. Enraged (or on challenge) it turns and charges once more. */
  const afterCharge = () => {
    if ((b.enraged || b.difficulty === "challenge") && !b.recharged) {
      b.recharged = true;
      b.facing = player.x < b.x ? -1 : 1;
      b.chargeEnd = Math.max(
        b.arena.left + 55,
        Math.min(b.arena.right - 55, aim + b.facing * 95),
      );
      change("warn", WARN_FLOOR);
    } else recover();
  };
  const prepare = (kind: Cast) => {
    b.facing = player.x < b.x ? -1 : 1;
    const warning = Math.max(
      WARN_FLOOR,
      { crystal: 1, garden: 1.1, radiance: 1.25 }[kind] * warningScale,
    );
    change(`${kind}-warn`, warning);
    const at = now + warning;
    const id = `guardian:${kind}:${now}`;
    // Fixed targets from this instant. Telegraph geometry is the hit geometry.
    if (kind === "crystal") {
      // Three blades, or a fan of five once enraged.
      const n = b.enraged ? 2 : 1,
        spread = b.enraged ? 0.3 : 0.4;
      for (let i = -n; i <= n; i++)
        b.hazards.push({
          id: `${id}:${i}`,
          kind,
          x: b.x,
          y: b.y - 55,
          vx: b.facing * 330 * haste * Math.cos(i * spread),
          vy: 330 * haste * Math.sin(i * spread),
          radius: 12,
          at,
          end: at + 2.2,
          hit: false,
        });
    } else if (kind === "garden") {
      // Fixed 70px zones separated by 170px gaps, never covering the entire floor.
      // Enraged: four zones 200px apart, still with standing room between.
      const offsets = b.enraged ? [-300, -100, 100, 300] : [-240, 0, 240];
      const half = -offsets[0];
      const center = Math.max(
        b.arena.left + half,
        Math.min(b.arena.right - half, aim),
      );
      offsets.forEach((offset, i) =>
        b.hazards.push({
          id: `${id}:${i}`,
          kind,
          x: center + offset,
          y: b.y,
          vx: 0,
          vy: 0,
          radius: 35,
          at: at + i * 0.18,
          end: at + i * 0.18 + 0.25,
          hit: false,
        }),
      );
    } else {
      const x = Math.max(b.arena.left + 45, Math.min(b.arena.right - 45, aim));
      // Enraged: two more pillars fall beside the first, a beat later.
      for (const i of b.enraged ? [0, -1, 1] : [0]) {
        const px = x + i * 150;
        if (px < b.arena.left + 45 || px > b.arena.right - 45) continue;
        b.hazards.push({
          id: `${id}:${i}`,
          kind,
          x: px,
          y: b.y,
          vx: 0,
          vy: 0,
          radius: 45,
          at: at + (i ? 0.45 : 0),
          end: at + (i ? 0.45 : 0) + 0.32,
          hit: false,
        });
      }
    }
  };
  if (b.phase === "defeated") return { damage, started };
  // A jump counts even if the player lands before the telegraph ends.
  if (b.read && player.onGround === false) b.read.jumped = true;
  if (b.phase === "sleep") {
    if (
      player.x > b.arena.left + 40 &&
      player.x <= b.arena.right &&
      Math.abs(player.y - b.y) < 100
    ) {
      change("intro", 1.5);
      started = true;
    }
    return { damage, started };
  }
  for (const h of b.hazards) {
    const beforeX = h.x,
      beforeY = h.y;
    if (h.reflected) {
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      if (Math.hypot(h.x - b.x, h.y - (b.y - 55)) < 60) {
        h.end = -1;
        if (hitGuardian(b, now, true, true)) {
          returned++;
          b.flinchAt = now;
          b.flinchDir = Math.sign(h.vx) || 1;
          b.flinchPower = 1.6;
        }
      }
      continue;
    }
    if (now >= h.at && now <= h.end) {
      const activeDt = Math.min(dt, Math.max(0, now - h.at));
      h.x += h.vx * activeDt;
      h.y += h.vy * activeDt;
      const px = player.x,
        py = player.y - 24;
      const dx = h.x - beforeX,
        dy = h.y - beforeY;
      const t = Math.max(
        0,
        Math.min(
          1,
          ((px - beforeX) * dx + (py - beforeY) * dy) /
            (dx * dx + dy * dy || 1),
        ),
      );
      const contact =
        h.kind === "crystal"
          ? Math.hypot(px - beforeX - dx * t, py - beforeY - dy * t) <
            h.radius + 20
          : Math.abs(px - h.x) < h.radius + 12 &&
            (h.kind === "radiance"
              ? player.y > b.y - 380
              : player.y > b.y - 90);
      if (!h.hit && contact) {
        h.hit = true;
        damage = true;
        impact = {
          kind: h.kind === "crystal" ? "flying" : "wave",
          sourceX: h.x,
          sourceY: h.y,
          direction: h.vx ? Math.sign(h.vx) : player.x < h.x ? -1 : 1,
          instance: h.id,
        };
      }
    }
  }
  b.hazards = b.hazards.filter((h) => h.end >= now);
  if ((b.phase as BossPhase) === "defeated")
    return { damage, started, impact, returned };
  // Half health: once it is between moves, the thorn shell bursts.
  if (
    !b.enraged &&
    b.hp <= b.maxHp / 2 &&
    ["stalk", "recover", "combo-gap"].includes(b.phase)
  ) {
    b.enraged = enraged = true;
    b.nextCombo = undefined;
    b.comboLeft = 0;
    b.wave = [];
    b.hazards.length = 0;
    if (b.bossId === "mirror" && !b.shieldRebuilt && (b.shield ?? 0) === 0) {
      b.shield = 1;
      b.shieldRebuilt = true;
      b.shieldAt = now;
    }
    change("rage", 1.2);
  }
  if (b.phase === "leap") {
    const u = Math.min(1, (now - b.phaseAt) / LEAP_TIME);
    b.x = b.leapFrom + (b.leapTo - b.leapFrom) * u;
    b.lift = Math.sin(Math.PI * u) * 190;
  }
  if (b.phase === "sweep" && !b.struck) {
    if (
      Math.abs(player.x - b.x) < SWEEP_REACH &&
      Math.abs(player.y - b.y) < 70
    ) {
      b.struck = true;
      damage = true;
      impact = {
        kind: "charge",
        sourceX: b.x,
        sourceY: b.y,
        direction: player.x < b.x ? -1 : 1,
        instance: `guardian:sweep:${b.phaseAt}`,
      };
    }
  }
  for (const wave of b.wave) {
    const before = wave.x;
    wave.x += wave.dir * 300 * dt;
    if (
      !wave.hit &&
      player.x >= Math.min(before, wave.x) - 22 &&
      player.x <= Math.max(before, wave.x) + 22 &&
      Math.abs(player.y - b.y) < 32
    ) {
      wave.hit = true;
      damage = true;
      impact = {
        kind: "wave",
        sourceX: wave.x,
        sourceY: b.y,
        direction: wave.dir,
        instance: `guardian:wave:${b.phaseAt}:${wave.dir}`,
      };
    }
  }
  b.wave = b.wave.filter(
    (w) => w.x > b.arena.left - 100 && w.x < b.arena.right + 100,
  );
  if (b.phase === "charge") {
    const before = b.x;
    b.x += b.facing * Math.min(Math.abs(b.chargeEnd - b.x), 600 * haste * dt);
    if (
      !b.struck &&
      player.x >= Math.min(before, b.x) - 48 &&
      player.x <= Math.max(before, b.x) + 48 &&
      Math.abs(player.y - b.y) < 48
    ) {
      b.struck = true;
      damage = true;
      impact = {
        kind: "charge",
        sourceX: b.x,
        sourceY: b.y,
        direction: b.facing,
        instance: `guardian:charge:${b.phaseAt}`,
      };
    }
    if (Math.abs(b.x - b.chargeEnd) < 1) afterCharge();
  }
  if (b.phase === "stalk") {
    b.facing = player.x < b.x ? -1 : 1;
    // Close in, give ground, or hold opposite twin flank toward the ideal distance.
    const ideal = IDEAL[b.plan ?? "slam"];
    if (b.flankSide !== undefined) {
      const targetX = Math.max(
        b.arena.left + 45,
        Math.min(b.arena.right - 45, player.x + b.flankSide * ideal),
      );
      const diff = targetX - b.x;
      if (Math.abs(diff) > 22) b.x += (diff < 0 ? -1 : 1) * 115 * haste * dt;
    } else {
      const gap = Math.abs(player.x - b.x);
      if (gap > ideal + 20) b.x += b.facing * 115 * haste * dt;
      else if (gap < ideal - 60) b.x -= b.facing * 60 * dt;
    }
    b.x = Math.max(b.arena.left + 45, Math.min(b.arena.right - 45, b.x));
  }
  if (now >= b.until) {
    if (["intro", "recover", "bound", "rage"].includes(b.phase)) {
      b.recharged = b.countered = false;
      change("stalk", b.bossId === "final" ? 0.32 : b.enraged ? 0.4 : 0.5);
    } else if (b.phase === "stalk") {
      b.facing = player.x < b.x ? -1 : 1;
      const planMismatch =
        (b.partnerRole === "ranged" &&
          (!b.attacks ||
            (b.plan &&
              ["charge", "slam", "leap", "sweep"].includes(b.plan)))) ||
        (b.partnerRole === "melee" &&
          b.plan &&
          ["crystal", "garden", "radiance"].includes(b.plan));
      const next = !b.plan || planMismatch ? chooseMove(b, player) : b.plan;
      b.plan = undefined;
      b.recent.push(next);
      if (b.recent.length > 4) b.recent.shift();
      if (["crystal", "garden", "radiance"].includes(next)) {
        // Every guardian chains moves; the challenge one from the start.
        if (b.difficulty === "challenge" || b.enraged) {
          b.comboLeft = b.enraged ? 2 : 1;
          b.nextCombo = FOLLOW[next as Cast];
        }
        prepare(next as Cast);
      } else if (next === "leap") {
        b.leapTo = Math.max(
          b.arena.left + 55,
          Math.min(b.arena.right - 55, aim),
        );
        change("leap-warn", Math.max(WARN_FLOOR, 0.85 * warningScale));
      } else if (next === "sweep") {
        change("sweep-warn", Math.max(WARN_FLOOR, 0.8 * warningScale));
      } else if (next === "slam")
        change("slam-warn", Math.max(WARN_FLOOR, 1.05 * warningScale));
      else {
        b.chargeEnd = Math.max(
          b.arena.left + 55,
          Math.min(b.arena.right - 55, aim + b.facing * 95),
        );
        change("warn", Math.max(WARN_FLOOR, 0.95 * warningScale));
      }
    } else if (b.phase === "warn") {
      learn();
      change("charge", 1.15);
      b.struck = false;
      b.attacks++;
    } else if (b.phase === "slam-warn") {
      learn();
      change("slam", 0.22);
      b.attacks++;
      b.wave = [
        { x: b.x, dir: -1, hit: false },
        { x: b.x, dir: 1, hit: false },
      ];
    } else if (b.phase === "leap-warn") {
      learn();
      b.leapFrom = b.x;
      change("leap", LEAP_TIME);
      b.attacks++;
    } else if (b.phase === "leap") {
      // It lands: a blow where it comes down and a root wave to each side.
      b.x = b.leapTo;
      b.lift = 0;
      b.facing = player.x < b.x ? -1 : 1;
      if (Math.abs(player.x - b.x) < 75 && Math.abs(player.y - b.y) < 60) {
        damage = true;
        impact = {
          kind: "wave",
          sourceX: b.x,
          sourceY: b.y,
          direction: player.x < b.x ? -1 : 1,
          instance: `guardian:leap:${b.phaseAt}`,
        };
      }
      b.wave = [
        { x: b.x - 60, dir: -1, hit: false },
        { x: b.x + 60, dir: 1, hit: false },
      ];
      change("slam", 0.22);
    } else if (b.phase === "sweep-warn") {
      learn();
      change("sweep", 0.25);
      b.struck = false;
      b.attacks++;
    } else if (b.phase === "sweep") {
      recover();
    } else if (b.phase === "charge") {
      afterCharge();
    } else if (b.phase === "slam") {
      recover();
    } else if (b.phase === "combo-gap") {
      const next = b.nextCombo!;
      b.comboLeft--;
      b.nextCombo = b.comboLeft > 0 ? FOLLOW[next] : undefined;
      b.recent.push(next);
      if (b.recent.length > 4) b.recent.shift();
      prepare(next);
    } else if (b.phase.endsWith("-warn")) {
      learn();
      change(
        b.phase.replace("-warn", "") as BossPhase,
        b.phase === "garden-warn"
          ? 0.65
          : b.phase === "crystal-warn"
            ? 2.2
            : 0.4,
      );
      b.attacks++;
    } else if (["crystal", "garden", "radiance"].includes(b.phase)) {
      recover();
    }
  }
  return { damage, started, impact, enraged, returned };
}
