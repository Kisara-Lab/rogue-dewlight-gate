import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type PlayerView,
} from "./types.ts";

export function isRiftScout(e: Pick<Enemy, "elite">): boolean {
  return e.elite === "rift-sword" || e.elite === "rift-saber";
}

/** Clear active Demon Lord Rift Scout combat state on stagger, bind, or reset. */
export function resetRiftScoutState(e: Enemy) {
  e.riftSkill = undefined;
  e.riftChain = 0;
  e.riftGuardUntil = undefined;
  e.riftGuardCounterPending = false;
  e.riftLeapArc = false;
  if (e.liftVy === undefined) e.liftOffset = undefined;
}

export function riftScoutWindupDuration(e: Enemy): number | undefined {
  if (!isRiftScout(e)) return undefined;
  if (e.elite === "rift-sword") {
    if (e.riftSkill === "guard") return 0.65;
    if (e.riftSkill === "wave") return 0.62;
    if (e.riftSkill === "lunge") return (e.riftChain ?? 0) === 0 ? 0.52 : 0.4;
  }
  if (e.elite === "rift-saber") {
    if (e.riftSkill === "iai") return 0.58;
    if (e.riftSkill === "leap") return 0.64;
    if (e.riftSkill === "fade") return 0.38;
  }
  return undefined;
}

/** Pick and begin one of the 3 signature skills for Rift Swordsman or Rift Saberman. */
export function tryStartRiftScoutWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isRiftScout(e)) return false;
  e.attackDir = toward;
  e.dir = toward;
  e.riftGuardCounterPending = false;
  e.riftLeapArc = false;

  if (e.elite === "rift-sword") {
    const canGuard =
      distance < 150 &&
      e.riftLastSkill !== "guard" &&
      time >= (e.riftCooldown ?? -999) &&
      (player.attacking || (player.casting ?? 0) > 0 || distance < 95);
    const canWave =
      distance >= 155 &&
      e.riftLastSkill !== "wave" &&
      time >= (e.riftCooldown ?? -999);

    if (canGuard) {
      e.riftSkill = "guard";
      e.riftChain = 0;
      e.riftGuardUntil = time + 0.65;
      e.riftCooldown = time + 2.8;
      enter("windup");
      e.windupDur = 0.65;
      e.warn = 0.65;
      e.token = true;
      return true;
    }
    if (canWave) {
      e.riftSkill = "wave";
      e.riftChain = 0;
      e.riftCooldown = time + 2.1;
      enter("windup");
      e.windupDur = 0.62;
      e.warn = 0.62;
      e.token = true;
      return true;
    }
    e.riftSkill = "lunge";
    e.riftChain = 0;
    e.riftFromX = e.x;
    e.riftToX = clamp(e.x + toward * 190, lo, hi);
    enter("windup");
    e.windupDur = 0.52;
    e.warn = 0.52;
    e.token = true;
    return true;
  }

  // rift-saber
  const canFade =
    distance < 95 &&
    e.riftLastSkill !== "fade" &&
    time >= (e.riftCooldown ?? -999);
  const canLeap =
    distance >= 135 && distance <= 340 && e.riftLastSkill !== "leap";

  if (canFade) {
    e.riftSkill = "fade";
    e.riftChain = 0;
    e.riftFromX = e.x;
    e.riftToX = clamp(e.x - toward * 115, lo, hi);
    e.riftCooldown = time + 2.4;
    enter("windup");
    e.windupDur = 0.38;
    e.warn = 0.38;
    e.token = true;
    return true;
  }
  if (canLeap) {
    e.riftSkill = "leap";
    e.riftChain = 0;
    e.riftFromX = e.x;
    e.riftToX = clamp(player.x - toward * 24, lo, hi);
    e.riftLeapArc = true;
    e.riftLastSkill = "leap";
    enter("windup");
    e.windupDur = 0.64;
    e.warn = 0.64;
    e.token = true;
    return true;
  }
  e.riftSkill = "iai";
  e.riftChain = 0;
  e.riftFromX = e.x;
  e.riftToX = clamp(e.x + toward * 240, lo, hi);
  enter("windup");
  e.windupDur = 0.58;
  e.warn = 0.58;
  e.token = true;
  return true;
}

/** Emit signature events when a Rift Scout transitions from windup into strike. */
export function emitRiftScoutWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): boolean {
  if (!isRiftScout(e) || !e.riftSkill) return false;
  if (e.riftSkill === "guard") {
    e.riftGuardUntil = undefined;
    if (e.riftGuardCounterPending) {
      // Blocked a frontal blow: immediately trigger a parryable counter-lunge windup!
      e.riftGuardCounterPending = false;
      e.riftSkill = "lunge";
      e.riftLastSkill = "guard";
      e.riftChain = 1;
      e.riftFromX = e.x;
      e.riftToX = clamp(e.x + e.attackDir * 175, lo, hi);
      enter("windup");
      e.windupDur = 0.36;
      e.warn = 0.36;
      e.token = true;
      events?.push({
        kind: "rift-guard-counter",
        enemy: e,
        x: e.x + e.attackDir * 22,
        y: e.y - 32,
      });
      return true;
    }
    // No hit landed on guard -> smoothly drop stance without attacking
    e.riftLastSkill = "guard";
    e.riftSkill = undefined;
    e.windupDur = undefined;
    e.token = false;
    e.cool = time + 0.55;
    enter("recover");
    return true;
  }

  e.riftGuardUntil = undefined;
  e.windupDur = undefined;
  e.riftLastSkill = e.riftSkill;

  if (e.riftSkill === "wave") {
    events?.push({
      kind: "rift-wave",
      enemy: e,
      x: e.x + e.attackDir * 26,
      y: e.y - 30,
      vx: e.attackDir * 520,
      vy: 0,
      fast: true,
    });
    return true;
  }
  if (e.riftSkill === "fade") {
    events?.push({
      kind: "rift-wave",
      enemy: e,
      x: e.x + e.attackDir * 22,
      y: e.y - 28,
      vx: e.attackDir * 390,
      vy: 0,
      fast: false,
    });
    return true;
  }
  if (e.riftSkill === "iai") {
    const toX = e.riftToX ?? clamp(e.x + e.attackDir * 240, lo, hi);
    e.riftFromX = e.x;
    e.riftToX = toX;
    events?.push({
      kind: "rift-iai",
      enemy: e,
      fromX: e.x,
      toX,
      y: e.y - 28,
    });
    return true;
  }
  return true;
}

/** Drive active strike motion, hitboxes, follow-up lunge chains & landing waves. */
export function stepRiftScoutStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  dt: number,
  age: number,
  lo: number,
  hi: number,
  low: boolean,
  player: PlayerView,
  move: (dir: number, speed: number) => void,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): { handled: boolean; hit: boolean } {
  if (!isRiftScout(e) || !e.riftSkill) return { handled: false, hit: false };
  const skill = e.riftSkill;
  let hit = false;

  if (skill === "wave" || skill === "fade") {
    if (skill === "fade") {
      const away = -e.attackDir;
      move(away, 310);
      e.liftOffset = -Math.sin(Math.min(1, age / 0.24) * Math.PI) * 18;
    } else {
      e.vx = 0;
    }
    if (age >= (skill === "fade" ? 0.24 : 0.22)) {
      e.liftOffset = 0;
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.token = false;
      e.riftSkill = undefined;
      enter("recover");
    }
    return { handled: true, hit };
  }

  if (skill === "leap") {
    const dur = 0.28;
    const u = Math.min(1, age / dur);
    const fromX = e.riftFromX ?? e.x;
    const toX = e.riftToX ?? e.x;
    const prevX = e.x;
    e.x = clamp(fromX + (toX - fromX) * u, lo, hi);
    e.vx = dt > 0 ? (e.x - prevX) / dt : 0;
    e.liftOffset = -Math.sin(u * Math.PI) * 46;
    if (u >= 0.72 && !e.attackHit) {
      if (Math.abs(player.x - e.x) < 76 && Math.abs(player.y - e.y) < 72) {
        hit = true;
        e.attackHit = true;
      }
    }
    if (age >= dur) {
      e.vx = 0;
      e.liftOffset = 0;
      e.riftLeapArc = false;
      events?.push({
        kind: "rift-leap-wave",
        enemy: e,
        x: e.x + e.attackDir * 20,
        y: e.floor,
        dir: e.attackDir,
      });
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.token = false;
      e.riftSkill = undefined;
      enter("recover");
    }
    return { handled: true, hit };
  }

  // Fast lunge (Swordsman) or 240px Iai draw-cut (Saberman)
  const isIai = skill === "iai";
  const strikeDur = isIai ? 0.2 : 0.22;
  const fromX = e.riftFromX ?? e.x;
  const toX =
    e.riftToX ?? clamp(fromX + e.attackDir * (isIai ? 240 : 190), lo, hi);
  const prevX = e.x;
  const u = Math.min(1, age / strikeDur);
  const eased = 1 - (1 - u) * (1 - u);
  e.x = clamp(fromX + (toX - fromX) * eased, lo, hi);
  e.vx = dt > 0 ? (e.x - prevX) / dt : 0;

  const minSeg = Math.min(prevX, e.x) - 34;
  const maxSeg = Math.max(prevX, e.x) + 34;
  if (
    !e.attackHit &&
    player.x >= minSeg &&
    player.x <= maxSeg &&
    Math.abs(player.y - e.y) < 68
  ) {
    hit = true;
    e.attackHit = true;
  }

  if (age >= strikeDur) {
    e.vx = 0;
    if (skill === "lunge" && (e.riftChain ?? 0) === 0 && e.hp > 0) {
      const toward = player.x < e.x ? -1 : 1;
      e.riftChain = 1;
      e.attackDir = toward;
      e.dir = toward;
      e.riftFromX = e.x;
      e.riftToX = clamp(e.x + toward * 175, lo, hi);
      enter("windup");
      e.windupDur = 0.42;
      e.warn = 0.42;
      e.token = true;
      return { handled: true, hit };
    }
    e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
    e.token = false;
    e.riftSkill = undefined;
    e.riftChain = 0;
    enter("recover");
  }
  return { handled: true, hit };
}
