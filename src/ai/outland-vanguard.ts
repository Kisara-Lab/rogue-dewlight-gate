import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  computeBallisticLead,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type OutlandVanguardSkill,
  type PlayerView,
} from "./types.ts";

export type OutlandVanguardKind =
  | "abyss-halberdier"
  | "abyss-imp"
  | "abyss-arbalest"
  | "abyss-brute"
  | "abyss-forgemaster";

export function isOutlandVanguard<T extends Pick<Enemy, "elite">>(
  e: T,
): e is T & { elite: OutlandVanguardKind } {
  return (
    e.elite === "abyss-halberdier" ||
    e.elite === "abyss-imp" ||
    e.elite === "abyss-arbalest" ||
    e.elite === "abyss-brute" ||
    e.elite === "abyss-forgemaster"
  );
}

export function outlandWindupDuration(e: Enemy): number | undefined {
  if (!isOutlandVanguard(e)) return undefined;
  if (e.elite === "abyss-halberdier") return 0.56;
  if (e.elite === "abyss-imp") return 0.64;
  if (e.elite === "abyss-arbalest") return 0.78;
  if (e.elite === "abyss-brute") return 0.86;
  if (e.elite === "abyss-forgemaster") {
    return e.outlandSkill === "prism" ? 0.66 : 0.62;
  }
  return undefined;
}

export function resetOutlandState(e: Enemy) {
  e.outlandSkill = undefined;
  e.outlandLastSkill = undefined;
  e.windupDur = undefined;
}

export function tryStartOutlandWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isOutlandVanguard(e)) return false;
  e.attackDir = toward;
  e.dir = toward;

  let skill: OutlandVanguardSkill = "thrust";
  let dur = 0.56;

  if (e.elite === "abyss-halberdier") {
    skill = "thrust";
    dur = 0.56;
  } else if (e.elite === "abyss-imp") {
    skill = "firebolt";
    dur = 0.64;
    e.outlandAimX =
      player.x +
      computeBallisticLead(e.x, player.x, player.vx, 420, 0.48, 85);
    e.outlandAimY = player.y - 32;
  } else if (e.elite === "abyss-arbalest") {
    skill = "snipe";
    dur = 0.78;
    e.outlandAimX =
      player.x +
      computeBallisticLead(e.x, player.x, player.vx, 740, 0.35, 65);
    e.outlandAimY = player.y - 34;
  } else if (e.elite === "abyss-brute") {
    skill = "slam";
    dur = 0.86;
    e.outlandAimX = clamp(e.x + toward * 52, lo + 24, hi - 24);
  } else if (e.elite === "abyss-forgemaster") {
    const canSummon =
      distance < 460 && time >= (e.outlandPrismCooldown ?? -999);
    skill = canSummon ? "prism" : "firebolt";
    dur = skill === "prism" ? 0.66 : 0.62;
    e.outlandAimX =
      skill === "prism"
        ? clamp(
            e.x + toward * clamp(distance * 0.48, 70, 160),
            lo + 40,
            hi - 40,
          )
        : clamp(
            player.x +
              computeBallisticLead(e.x, player.x, player.vx, 410, 0.3, 60),
            lo + 24,
            hi - 24,
          );
    e.outlandAimY = player.y - 32;
  }

  e.outlandSkill = skill;
  enter("windup");
  e.windupDur = dur;
  e.warn = dur;
  e.token = true;
  return true;
}

export function emitOutlandWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (!isOutlandVanguard(e) || !e.outlandSkill) return false;
  const skill = e.outlandSkill;
  e.outlandLastSkill = skill;
  e.windupDur = undefined;

  if (skill === "firebolt" || skill === "snipe") {
    const speed = skill === "snipe" ? 740 : 410;
    const sx = e.x + e.attackDir * 24;
    const sy = e.y - 38;
    const tx = (e.outlandAimX ?? player.x) - sx;
    const ty = clamp((e.outlandAimY ?? player.y - 32) - sy, -260, 260);
    const len = Math.max(1, Math.hypot(tx, ty));
    events?.push({
      kind: skill === "snipe" ? "abyss-bolt" : "abyss-fireball",
      enemy: e,
      x: sx,
      y: sy,
      vx: (tx / len) * speed,
      vy: (ty / len) * speed,
    });
    return true;
  }
  if (skill === "slam") {
    events?.push({
      kind: "abyss-magma-wave",
      enemy: e,
      x: clamp(e.outlandAimX ?? e.x + e.attackDir * 52, lo + 24, hi - 24),
      y: e.floor,
      dir: e.attackDir,
      radius: 145,
    });
    return true;
  }
  if (skill === "prism") {
    e.outlandPrismCooldown = time + 7.2;
    events?.push({
      kind: "abyss-prism-summon",
      enemy: e,
      x: clamp(e.outlandAimX ?? e.x + e.attackDir * 95, lo + 40, hi - 40),
      floor: e.floor,
    });
    return true;
  }
  return true;
}

export function stepOutlandStrike(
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
  if (!isOutlandVanguard(e) || !e.outlandSkill) {
    return { handled: false, hit: false };
  }
  const skill = e.outlandSkill;
  let hit = false;

  if (skill === "thrust") {
    if (age < 0.22) move(e.attackDir, 275);
    else e.vx = 0;
    const ahead = (player.x - e.x) * e.attackDir;
    if (
      !e.attackHit &&
      age >= 0.04 &&
      age <= 0.24 &&
      ahead > -24 &&
      ahead < 126 &&
      Math.abs(player.y - e.y) < 74
    ) {
      hit = true;
      e.attackHit = true;
    }
    if (age >= 0.28) {
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.outlandSkill = undefined;
      e.token = false;
      e.x = clamp(e.x, lo, hi);
      enter("recover");
    }
    return { handled: true, hit };
  }

  if (skill === "slam") {
    if (age < 0.18) move(e.attackDir, 190);
    else e.vx = 0;
    const ahead = (player.x - e.x) * e.attackDir;
    if (
      !e.attackHit &&
      age >= 0.02 &&
      age <= 0.2 &&
      ahead > -48 &&
      ahead < 138 &&
      Math.abs(player.y - e.y) < 82
    ) {
      hit = true;
      e.attackHit = true;
    }
    if (age >= 0.38) {
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1) * 1.05;
      e.outlandSkill = undefined;
      e.token = false;
      e.x = clamp(e.x, lo, hi);
      enter("recover");
    }
    return { handled: true, hit };
  }

  // Ranged & summon strikes finish smoothly
  e.vx = 0;
  if (age >= 0.24) {
    e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
    e.outlandSkill = undefined;
    e.token = false;
    enter("recover");
  }
  return { handled: true, hit: false };
}
