import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  computeBallisticLead,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type PlayerView,
  type RiftWitchSpell,
} from "./types.ts";

export const WITCH_AEGIS_MAX_CHARGES = 2;
export const WITCH_AEGIS_COOLDOWN = 8.0;
export const WITCH_STAGGER_DUR = 2.2;
export const WITCH_BIND_DURATION = 3.0;

export function isRiftWitch(e: Pick<Enemy, "elite">): boolean {
  return e.elite === "rift-witch";
}

/** Initialize Aegis shield to 2 charges and regenerate after 8s shatter cooldown. */
export function ensureRiftWitchAegis(e: Enemy, time: number) {
  if (!isRiftWitch(e)) return;
  if (e.witchAegisCharges === undefined) {
    e.witchAegisCharges = WITCH_AEGIS_MAX_CHARGES;
  }
  if (
    e.witchAegisCharges <= 0 &&
    e.witchAegisCooldownUntil !== undefined &&
    time >= e.witchAegisCooldownUntil
  ) {
    e.witchAegisCharges = WITCH_AEGIS_MAX_CHARGES;
    e.witchAegisCooldownUntil = undefined;
  }
}

export function isRiftWitchAegisOnline(e: Enemy, time: number): boolean {
  if (!isRiftWitch(e)) return false;
  ensureRiftWitchAegis(e, time);
  return (e.witchAegisCharges ?? 0) > 0;
}

/** Clear active spell windup without resetting the strict 0->1->2 spell cadence pointer. */
export function resetRiftWitchCast(e: Enemy) {
  e.witchSpell = undefined;
  e.windupDur = undefined;
}

export type WitchAegisHitOutcome = "deflected" | "shattered" | "normal";

/** Resolve an incoming hit against Shamu's passive Aegis shield.
 *  - Normal light hits are deflected without consuming charges.
 *  - Skill / armor-break hits consume 1 charge (deflecting on 2->1, shattering on 1->0). */
export function resolveRiftWitchAegisHit(
  e: Enemy,
  time: number,
  hitDirection: number,
  isSkillOrHeavy: boolean,
  events?: CreatureEvent[],
): WitchAegisHitOutcome {
  if (!isRiftWitch(e)) return "normal";
  ensureRiftWitchAegis(e, time);
  const charges = e.witchAegisCharges ?? 0;
  if (charges <= 0) return "normal";

  // Shield surfaces facing the incoming blade (-hitDirection).
  const deflectSide: -1 | 1 = hitDirection >= 0 ? -1 : 1;
  e.dir = deflectSide;
  e.hurtAt = time;
  e.blockedAt = time;
  e.hitDirection = hitDirection;
  e.seenAt = time;

  if (!isSkillOrHeavy) {
    e.witchAegisDeflectAt = time;
    e.witchAegisDeflectSide = deflectSide;
    e.shove = hitDirection * 4;
    events?.push({
      kind: "witch-aegis-deflect",
      enemy: e,
      x: e.x + deflectSide * 26,
      y: e.y - 36,
      dir: deflectSide,
      remaining: charges,
    });
    return "deflected";
  }

  const nextCharges = Math.max(0, charges - 1);
  e.witchAegisCharges = nextCharges;
  if (nextCharges > 0) {
    e.witchAegisDeflectAt = time;
    e.witchAegisDeflectSide = deflectSide;
    e.shove = hitDirection * 8;
    events?.push({
      kind: "witch-aegis-deflect",
      enemy: e,
      x: e.x + deflectSide * 26,
      y: e.y - 36,
      dir: deflectSide,
      remaining: nextCharges,
    });
    return "deflected";
  }

  // Final charge broken: shatter shield, interrupt casting & stagger for 2.2s!
  e.witchAegisShatterAt = time;
  e.witchAegisCooldownUntil = time + WITCH_AEGIS_COOLDOWN;
  e.witchStaggerUntil = time + WITCH_STAGGER_DUR;
  e.witchSpell = undefined;
  e.windupDur = undefined;
  e.token = false;
  e.phase = "recover";
  e.phaseAt = time;
  e.cool = Math.max(e.cool, time + WITCH_STAGGER_DUR);
  e.shove = hitDirection * 32;
  events?.push({
    kind: "witch-aegis-shatter",
    enemy: e,
    x: e.x,
    y: e.y - 36,
  });
  return "shattered";
}

export function witchWindupDuration(e: Enemy): number | undefined {
  if (!isRiftWitch(e)) return undefined;
  if (e.witchSpell === "fireball") return 0.62;
  if (e.witchSpell === "bind") return 0.85;
  if (e.witchSpell === "explosion") return 1.45;
  return undefined;
}

/** Begin next spell strictly in order: 0 Fireball -> 1 Arcane Bind (3s CC) -> 2 Explosion. */
export function tryStartRiftWitchWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
): boolean {
  if (!isRiftWitch(e)) return false;
  ensureRiftWitchAegis(e, time);
  const step = ((e.witchStep ?? 0) % 3) as 0 | 1 | 2;
  const spell: RiftWitchSpell =
    step === 0 ? "fireball" : step === 1 ? "bind" : "explosion";
  const dur = spell === "fireball" ? 0.62 : spell === "bind" ? 0.85 : 1.45;

  e.attackDir = toward;
  e.dir = toward;
  e.witchSpell = spell;
  e.witchTargetX = clamp(
    player.x +
      (spell === "fireball"
        ? computeBallisticLead(e.x, player.x, player.vx, 370, 0.45, 70)
        : clamp((player.vx ?? 0) * 0.14, -40, 40)),
    lo + 20,
    hi - 20,
  );
  e.witchTargetY = spell === "fireball" ? player.y : e.floor;
  enter("windup");
  e.windupDur = dur;
  e.warn = dur;
  e.token = true;
  return true;
}

/** Fire the active sequential spell when windup finishes into strike, and advance witchStep. */
export function emitRiftWitchWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (!isRiftWitch(e) || !e.witchSpell) return false;
  const spell = e.witchSpell;
  e.windupDur = undefined;
  e.witchLastSpell = spell;
  e.witchCastReleaseAt = time;
  e.witchStep = (((e.witchStep ?? 0) + 1) % 3) as 0 | 1 | 2;

  if (spell === "fireball") {
    const sx = e.x + e.attackDir * 24;
    const sy = e.y - 34;
    const targetX = clamp(
      player.x + computeBallisticLead(sx, player.x, player.vx, 370, 0.5, 80),
      lo,
      hi,
    );
    const dx = targetX - sx;
    const dy = clamp(player.y - 32 - sy, -170, 170);
    const len = Math.max(1, Math.hypot(dx, dy));
    const speed = 370;
    events?.push({
      kind: "witch-fireball",
      enemy: e,
      x: sx,
      y: sy,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
    });
    return true;
  }

  const tx = clamp(e.witchTargetX ?? player.x, lo + 24, hi - 24);
  if (spell === "bind") {
    events?.push({
      kind: "witch-bind",
      enemy: e,
      x: tx,
      y: e.floor,
      radius: 68,
    });
    return true;
  }

  events?.push({
    kind: "witch-explosion",
    enemy: e,
    x: tx,
    y: e.floor,
    radius: 118,
  });
  return true;
}

export function stepRiftWitchStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  age: number,
  low: boolean,
  enter: (phase: CreaturePhase) => void,
): { handled: boolean; hit: boolean } {
  if (!isRiftWitch(e) || !e.witchSpell) return { handled: false, hit: false };
  e.vx = 0;
  if (age >= 0.28) {
    e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
    e.token = false;
    e.witchSpell = undefined;
    enter("recover");
  }
  return { handled: true, hit: false };
}
