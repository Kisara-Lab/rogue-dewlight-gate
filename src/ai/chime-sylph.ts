import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  SHOVE_RATE,
  type ChimeSylphSkill,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type PlayerView,
} from "./types.ts";

export const CHIME_HOVER_HEIGHT = 142;
export const CHIME_BELL_MAX = 2;
export const CHIME_BELL_LIFETIME = 9.0;
export const CHIME_BELL_RING_WINDOW = 3.2;
export const CHIME_UPDRAFT_DURATION = 2.8;
export const CHIME_UPDRAFT_WIDTH = 140;
export const CHIME_UPDRAFT_HEIGHT = 290;
export const CHIME_UPDRAFT_LIFT = 1850;
export const CHIME_CRASH_PARRY_STAGGER = 2.1;
export const CHIME_CRASH_RESONANCE_STAGGER = 2.2;
export const CHIME_DIVE_DURATION = 0.44;

export function isChimeSylph(e: Pick<Enemy, "elite">): boolean {
  return e.elite === "chime-sylph";
}

export function chimeSylphWindupDuration(e: Enemy): number | undefined {
  if (!isChimeSylph(e)) return undefined;
  if (e.chimeSkill === "chime-drop") return 0.56;
  if (e.chimeSkill === "dive") return 0.62;
  if (e.chimeSkill === "chord") return 0.78;
  return undefined;
}

export function resetChimeSylphState(e: Enemy) {
  e.chimeSkill = undefined;
  e.chimeDiveFromX = undefined;
  e.chimeDiveFromY = undefined;
  e.chimeDiveToX = undefined;
  e.chimeUpdraftEmitted = false;
  e.windupDur = undefined;
}

/** Force an airborne Chime Sylph to crash to the ground in extended stagger. */
export function crashChimeSylph(
  e: Enemy,
  time: number,
  duration: number,
  direction: number,
) {
  if (e.hp <= 0) return;
  e.y = e.floor;
  e.chimeCrashUntil = Math.max(e.chimeCrashUntil ?? -999, time + duration);
  e.cool = Math.max(e.cool, time + duration);
  e.phase = "recover";
  e.phaseAt = time;
  e.warn = 0;
  e.token = false;
  e.hurtAt = time;
  e.hitDirection = direction;
  e.seenAt = time;
  resetChimeSylphState(e);
  e.shove = direction * 115 * SHOVE_RATE;
}

/** Choose next aerial attack in the Sylph's 3-move cycle:
 *  hang resonance bells + wind fan -> swooping dive (+updft trail) -> harmonic chord burst. */
export function tryStartChimeSylphWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isChimeSylph(e)) return false;
  const step = e.chimeStepCount ?? 0;
  let skill: ChimeSylphSkill;
  if (time >= (e.chimeBellCooldown ?? -999) && (step === 0 || step % 3 === 0)) {
    skill = "chime-drop";
  } else if (e.chimeLastSkill === "dive" && step % 3 === 2) {
    skill = "chord";
  } else {
    skill = "dive";
  }
  const dur = skill === "chime-drop" ? 0.56 : skill === "dive" ? 0.62 : 0.78;
  e.chimeStepCount = step + 1;
  e.chimeSkill = skill;
  e.chimeDiveFromX = e.x;
  e.chimeDiveFromY = e.y;
  e.chimeDiveToX = clamp(player.x + toward * 155, lo + 40, hi - 40);
  e.chimeUpdraftEmitted = false;
  e.attackDir = toward;
  e.dir = toward;
  enter("windup");
  e.windupDur = dur;
  e.warn = dur;
  e.token = true;
  return true;
}

export function emitChimeSylphWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (!isChimeSylph(e)) return false;
  const skill = e.chimeSkill ?? "dive";
  if (skill === "chime-drop") {
    const center = clamp((e.x + player.x) * 0.5, lo + 110, hi - 110);
    events?.push({
      kind: "chime-bell-summon",
      enemy: e,
      x: center,
      floor: e.floor,
      dir: e.attackDir,
    });
    const sx = e.x + e.attackDir * 24;
    const sy = e.y - 18;
    const tx = player.x - sx;
    const ty = clamp(player.y - 34 - sy, -220, 240);
    const len = Math.max(1, Math.hypot(tx, ty));
    const speed = 410;
    const vx = (tx / len) * speed;
    const vy = (ty / len) * speed;
    for (const spread of [-0.24, 0, 0.24]) {
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      events?.push({
        kind: "chime-wind-fan",
        enemy: e,
        x: sx,
        y: sy,
        vx: vx * cos - vy * sin,
        vy: vx * sin + vy * cos,
      });
    }
    e.chimeBellCooldown = time + 5.6;
  } else if (skill === "dive") {
    e.chimeDiveFromX = e.x;
    e.chimeDiveFromY = e.y;
    e.chimeUpdraftEmitted = false;
  } else {
    events?.push({
      kind: "chime-chord-burst",
      enemy: e,
      x: e.x,
      y: e.y - 24,
      radius: 175,
    });
  }
  e.windupDur = undefined;
  return true;
}

export function stepChimeSylphStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  age: number,
  lo: number,
  hi: number,
  low: boolean,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): { handled: boolean; hit: boolean } {
  if (!isChimeSylph(e)) return { handled: false, hit: false };
  const skill = e.chimeSkill ?? "dive";
  let hit = false;
  if (skill === "dive") {
    const fromX = e.chimeDiveFromX ?? e.x;
    const fromY = e.chimeDiveFromY ?? e.floor - CHIME_HOVER_HEIGHT;
    const toX = e.chimeDiveToX ?? clamp(fromX + e.attackDir * 280, lo, hi);
    const u = Math.min(1, age / CHIME_DIVE_DURATION);
    e.x = clamp(fromX + (toX - fromX) * u, lo, hi);
    const hoverY = e.floor - CHIME_HOVER_HEIGHT;
    const dip = Math.max(40, e.floor - 28 - fromY);
    e.y = fromY + (hoverY - fromY) * u + Math.sin(u * Math.PI) * dip;
    if (u >= 0.45 && !e.chimeUpdraftEmitted) {
      e.chimeUpdraftEmitted = true;
      events?.push({
        kind: "chime-updraft",
        enemy: e,
        x: clamp((fromX + toX) * 0.5, lo + 60, hi - 60),
        floor: e.floor,
      });
    }
    if (
      !e.attackHit &&
      Math.abs(player.x - e.x) < 52 &&
      Math.abs(player.y - 28 - (e.y - 26)) < 58
    ) {
      hit = true;
      e.attackHit = true;
    }
    if (age >= CHIME_DIVE_DURATION) {
      e.chimeLastSkill = "dive";
      resetChimeSylphState(e);
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.token = false;
      enter("recover");
    }
    return { handled: true, hit };
  }
  if (age >= 0.3) {
    e.chimeLastSkill = skill;
    resetChimeSylphState(e);
    e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
    e.token = false;
    enter("recover");
  }
  return { handled: true, hit };
}
