import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  SHOVE_RATE,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type PlayerView,
  type PrismWeaverSkill,
} from "./types.ts";

export const PRISM_HOVER_HEIGHT = 68;
export const PRISM_MIRROR_MAX = 2;
export const PRISM_MIRROR_LIFETIME = 10.0;
export const PRISM_DEPLOY_WINDUP = 0.54;
export const PRISM_BEAM_WINDUP = 0.88;
export const PRISM_BLINK_WINDUP = 0.24;
export const PRISM_BLINK_COOLDOWN = 3.2;
export const PRISM_OVERHEAT_SINGLE = 1.8;
export const PRISM_OVERHEAT_DOUBLE = 2.4;
export const PRISM_PARRY_STAGGER = 1.9;

export function isPrismWeaver(e: Pick<Enemy, "elite">): boolean {
  return e.elite === "prism-weaver";
}

export function prismWeaverWindupDuration(e: Enemy): number | undefined {
  if (!isPrismWeaver(e)) return undefined;
  if (e.prismSkill === "deploy") return PRISM_DEPLOY_WINDUP;
  if (e.prismSkill === "beam") return PRISM_BEAM_WINDUP;
  if (e.prismSkill === "blink") return PRISM_BLINK_WINDUP;
  return undefined;
}

export function resetPrismWeaverState(e: Enemy) {
  e.prismSkill = undefined;
  e.prismTargetX = undefined;
  e.prismTargetY = undefined;
  e.windupDur = undefined;
}

/** Stagger & overheat the Prism Weaver when struck by reflected laser or parried beam. */
export function overheatPrismWeaver(
  e: Enemy,
  time: number,
  duration: number,
  direction: number,
) {
  if (e.hp <= 0) return;
  e.prismStaggerUntil = Math.max(e.prismStaggerUntil ?? -999, time + duration);
  e.cool = Math.max(e.cool, time + duration);
  e.phase = "recover";
  e.phaseAt = time;
  e.warn = 0;
  e.token = false;
  e.hurtAt = time;
  e.hitDirection = direction;
  e.seenAt = time;
  resetPrismWeaverState(e);
  e.shove = direction * 115 * SHOVE_RATE;
}

/** Smoothly track player position during the first 0.45s of beam charge, then lock aim. */
export function stepPrismWindupAim(
  e: Enemy,
  age: number,
  toward: number,
  player: PlayerView,
) {
  if (isPrismWeaver(e) && e.prismSkill === "beam" && age < 0.45) {
    e.attackDir = toward;
    e.dir = toward;
    e.prismTargetX = player.x;
    e.prismTargetY = player.y - 32;
  }
}

/** If the player closes into melee range while not staggered/bound, blink to the far flank and drop a mirror. */
export function tryPrismCloseBlink(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isPrismWeaver(e)) return false;
  if (distance >= 135) return false;
  if (time < (e.prismBlinkCooldown ?? -999)) return false;
  if (time < (e.prismStaggerUntil ?? -999)) return false;
  if (e.bound > time) return false;
  e.prismSkill = "blink";
  e.prismBlinkFromX = e.x;
  e.prismTargetX = clamp(
    e.x < (lo + hi) * 0.5 ? hi - 85 : lo + 85,
    lo + 60,
    hi - 60,
  );
  e.attackDir = toward;
  e.dir = toward;
  enter("windup");
  e.windupDur = PRISM_BLINK_WINDUP;
  e.warn = PRISM_BLINK_WINDUP;
  e.token = true;
  return true;
}

/** Cycle between deploying interactive Prism Mirrors + needles and firing the refracted Prism Beam. */
export function tryStartPrismWeaverWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  _distance: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isPrismWeaver(e)) return false;
  const step = e.prismStepCount ?? 0;
  let skill: PrismWeaverSkill;
  if (
    time >= (e.prismMirrorCooldown ?? -999) &&
    (step === 0 || step % 2 === 0 || e.prismLastSkill === "beam")
  ) {
    skill = "deploy";
  } else {
    skill = "beam";
  }
  const dur = skill === "deploy" ? PRISM_DEPLOY_WINDUP : PRISM_BEAM_WINDUP;
  e.prismStepCount = step + 1;
  e.prismSkill = skill;
  e.prismTargetX = clamp(player.x, lo + 32, hi - 32);
  e.prismTargetY = player.y - 32;
  e.attackDir = toward;
  e.dir = toward;
  enter("windup");
  e.windupDur = dur;
  e.warn = dur;
  e.token = true;
  return true;
}

export function emitPrismWeaverWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (!isPrismWeaver(e)) return false;
  const skill = e.prismSkill ?? "beam";
  if (skill === "deploy") {
    const center = clamp((e.x + player.x) * 0.5, lo + 120, hi - 120);
    events?.push({
      kind: "prism-mirror-deploy",
      enemy: e,
      x: center,
      floor: e.floor,
      count: 2,
      dir: e.attackDir,
    });
    const sx = e.x + e.attackDir * 24;
    const sy = e.y - 34;
    const tx = player.x - sx;
    const ty = clamp(player.y - 34 - sy, -180, 180);
    const len = Math.max(1, Math.hypot(tx, ty));
    const speed = 430;
    const vx = (tx / len) * speed;
    const vy = (ty / len) * speed;
    for (const spread of [-0.14, 0.14]) {
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      events?.push({
        kind: "prism-needle",
        enemy: e,
        x: sx,
        y: sy,
        vx: vx * cos - vy * sin,
        vy: vx * sin + vy * cos,
      });
    }
    e.prismMirrorCooldown = time + 5.8;
  } else if (skill === "blink") {
    const fromX = e.x;
    const leftDest = clamp(player.x - 270, lo + 60, hi - 60);
    const rightDest = clamp(player.x + 270, lo + 60, hi - 60);
    const leftScore =
      Math.abs(leftDest - player.x) +
      Math.min(220, Math.abs(leftDest - fromX)) * 0.65;
    const rightScore =
      Math.abs(rightDest - player.x) +
      Math.min(220, Math.abs(rightDest - fromX)) * 0.65;
    const toX = leftScore >= rightScore ? leftDest : rightDest;
    e.prismBlinkFromX = fromX;
    e.prismBlinkAt = time;
    e.prismBlinkCooldown = time + PRISM_BLINK_COOLDOWN;
    e.x = toX;
    const postDir = player.x < e.x ? -1 : 1;
    e.dir = postDir;
    e.attackDir = postDir;
    events?.push({
      kind: "prism-blink",
      enemy: e,
      fromX,
      toX,
      y: e.y - 28,
      floor: e.floor,
    });
  } else {
    events?.push({
      kind: "prism-beam-fire",
      enemy: e,
      fromX: e.x + e.attackDir * 24,
      fromY: e.y - 34,
      targetX: e.prismTargetX ?? player.x,
      targetY: e.prismTargetY ?? player.y - 32,
    });
  }
  e.windupDur = undefined;
  return true;
}

export function stepPrismWeaverStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  age: number,
  low: boolean,
  enter: (phase: CreaturePhase) => void,
): { handled: boolean; hit: boolean } {
  if (!isPrismWeaver(e)) return { handled: false, hit: false };
  const skill = e.prismSkill ?? "beam";
  const dur = skill === "blink" ? 0.18 : 0.28;
  if (age >= dur) {
    e.prismLastSkill = skill;
    resetPrismWeaverState(e);
    e.cool =
      time +
      (skill === "blink" ? 0.32 : t.cooldown * (low ? t.lowCooldown : 1));
    e.token = false;
    enter("recover");
  }
  return { handled: true, hit: false };
}
