import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type FrostWardenSkill,
  type PlayerView,
} from "./types.ts";

export const FROST_CHILL_DURATION = 4.5;
export const FROST_FREEZE_DURATION = 2.4;
export const FROST_FREEZE_IMMUNE = 3.2;
export const FROST_STRUGGLE_HITS = 3;
export const FROST_PILLAR_MAX = 2;
export const FROST_PILLAR_LIFETIME = 8.0;
export const FROST_PILLAR_HP = 2;
export const FROST_SLIDE_SPEED = 560;
export const FROST_IMPACT_STAGGER = 1.9;

export function isFrostWarden(e: Pick<Enemy, "elite">): boolean {
  return e.elite === "frost-warden";
}

export function frostWardenWindupDuration(e: Enemy): number | undefined {
  if (!isFrostWarden(e)) return undefined;
  if (e.frostSkill === "sweep") return 0.56;
  if (e.frostSkill === "pillar") return 0.65;
  if (e.frostSkill === "slam") return 0.82;
  return undefined;
}

export function resetFrostWardenState(e: Enemy) {
  e.frostSkill = undefined;
  e.windupDur = undefined;
}

/** Choose next Frost Warden attack: punish frozen targets with heavy Slam,
 *  periodically summon launchable Frost Pillars, or cleave with Chill Halberd Sweep. */
export function tryStartFrostWardenWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isFrostWarden(e)) return false;
  const step = e.frostStepCount ?? 0;
  let skill: FrostWardenSkill;
  if (player.frozen) {
    skill = "slam";
  } else if (
    time >= (e.frostPillarCooldown ?? -999) &&
    (distance > 180 || step % 3 === 1)
  ) {
    skill = "pillar";
  } else if (e.frostLastSkill === "sweep" && distance < 195) {
    skill = time >= (e.frostPillarCooldown ?? -999) ? "pillar" : "slam";
  } else {
    skill = "sweep";
  }
  const dur = skill === "sweep" ? 0.56 : skill === "pillar" ? 0.65 : 0.82;
  e.frostStepCount = step + 1;
  e.frostSkill = skill;
  e.frostTargetX = clamp(
    player.x + clamp((player.vx ?? 0) * 0.12, -45, 45),
    lo + 36,
    hi - 36,
  );
  e.attackDir = toward;
  e.dir = toward;
  enter("windup");
  e.windupDur = dur;
  e.warn = dur;
  e.token = true;
  return true;
}

/** Emit Frost Warden pillar summon or heavy slam shockwave events at end of windup. */
export function emitFrostWardenWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (!isFrostWarden(e) || !e.frostSkill) return false;
  const skill = e.frostSkill;
  e.windupDur = undefined;
  e.frostLastSkill = skill;
  if (skill === "pillar") {
    e.frostPillarCooldown = time + 4.8;
    const dist = Math.abs(player.x - e.x);
    const sx = clamp(
      e.frostTargetX ?? e.x + e.attackDir * clamp(dist * 0.55, 85, 190),
      lo + 40,
      hi - 40,
    );
    events?.push({
      kind: "frost-pillar-summon",
      enemy: e,
      x: sx,
      y: e.floor,
      count: dist > 170 ? 2 : 1,
      dir: e.attackDir,
    });
    return true;
  }
  if (skill === "slam") {
    events?.push({
      kind: "frost-slam-wave",
      enemy: e,
      x: clamp(e.x + e.attackDir * 44, lo + 24, hi - 24),
      y: e.floor,
      dir: e.attackDir,
      radius: 135,
    });
    return true;
  }
  return true;
}

/** Step Frost Warden halberd sweep lunge, pillar summon pose, or heavy shatter slam. */
export function stepFrostWardenStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  age: number,
  lo: number,
  hi: number,
  low: boolean,
  player: PlayerView,
  move: (dir: number, speed: number) => void,
  enter: (phase: CreaturePhase) => void,
): { handled: boolean; hit: boolean } {
  if (!isFrostWarden(e) || !e.frostSkill) return { handled: false, hit: false };
  const skill = e.frostSkill;
  let hit = false;

  if (skill === "pillar") {
    e.vx = 0;
    if (age >= 0.26) {
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1) * 0.85;
      e.frostSkill = undefined;
      e.token = false;
      enter("recover");
    }
    return { handled: true, hit: false };
  }

  if (skill === "sweep") {
    if (age < 0.2) move(e.attackDir, 240);
    else e.vx = 0;
    const reach = 122;
    const ahead = (player.x - e.x) * e.attackDir;
    if (
      !e.attackHit &&
      age >= 0.04 &&
      age <= 0.24 &&
      ahead > -28 &&
      ahead < reach &&
      Math.abs(player.y - e.y) < 76
    ) {
      hit = true;
      e.attackHit = true;
    }
    if (age >= 0.28) {
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.frostSkill = undefined;
      e.token = false;
      e.x = clamp(e.x, lo, hi);
      enter("recover");
    }
    return { handled: true, hit };
  }

  // Heavy shatter slam: broad smash around landing point
  if (age < 0.14) move(e.attackDir, 260);
  else e.vx = 0;
  if (
    !e.attackHit &&
    age >= 0.05 &&
    age <= 0.22 &&
    Math.abs(player.x - e.x) < 128 &&
    Math.abs(player.y - e.y) < 88
  ) {
    hit = true;
    e.attackHit = true;
  }
  if (age >= 0.34) {
    e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
    e.frostSkill = undefined;
    e.token = false;
    e.x = clamp(e.x, lo, hi);
    enter("recover");
  }
  return { handled: true, hit };
}
