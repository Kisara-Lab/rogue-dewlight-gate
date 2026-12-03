import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type PlayerView,
} from "./types.ts";

/** Clear active windup/chain state across elite archetypes when stunned or bound. */
export function resetEliteCombatState(e: Enemy) {
  e.thunderSlash = false;
  e.thunderChain = 0;
  e.lotusMode = undefined;
  e.knightSkill = undefined;
  e.knightFollowup = false;
}

/** Return the windup duration overridden by active elite attacks. */
export function eliteWindupDuration(e: Enemy, fallback: number): number {
  if (e.thunderSlash) return (e.thunderChain ?? 0) === 0 ? 0.52 : 0.62;
  if (e.elite === "lotus") return e.lotusMode === "snipe" ? 0.72 : 0.66;
  if (e.elite === "knight") return e.knightSkill === "snare" ? 0.56 : 0.78;
  return fallback;
}

/** Update Crimson Lotus sniper live lock-on aim vector during early windup. */
export function stepLotusWindupAim(
  e: Enemy,
  age: number,
  toward: number,
  player: PlayerView,
) {
  const lotusSnipe = e.elite === "lotus" && e.lotusMode === "snipe";
  if (e.elite === "lotus" && (!lotusSnipe || age < 0.45)) {
    e.attackDir = toward;
    e.dir = toward;
    e.lotusAimX =
      player.x + (lotusSnipe ? 0 : clamp((player.vx ?? 0) * 0.16, -70, 70));
    e.lotusAimY = player.y - 34;
  }
}

/** Emit elite-specific events when a windup finishes into strike. */
export function emitEliteWindupEvents(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (e.thunderSlash) {
    e.thunderFromX = e.x;
    e.thunderSlashAt = time;
    const toX = e.thunderToX ?? clamp(e.x + e.attackDir * 290, lo, hi);
    e.thunderToX = toX;
    events?.push({
      kind: "thunder-slash",
      enemy: e,
      fromX: e.x,
      toX,
      y: e.y - 28,
    });
    return true;
  }
  if (e.elite === "lotus") {
    const snipe = e.lotusMode === "snipe";
    const sx = e.x + e.attackDir * 24;
    const sy = e.y - 34;
    const aimX = e.lotusAimX ?? player.x;
    const aimY = e.lotusAimY ?? player.y - 34;
    const tx = aimX - sx;
    const ty = clamp(aimY - sy, -170, 170);
    const len = Math.max(1, Math.hypot(tx, ty));
    const speed = snipe ? 740 : 470;
    const vx = (tx / len) * speed;
    const vy = (ty / len) * speed;
    if (snipe) {
      events?.push({
        kind: "lotus-shot",
        enemy: e,
        x: sx,
        y: sy,
        vx,
        vy,
        snipe: true,
      });
      events?.push({
        kind: "lotus-mine",
        enemy: e,
        x: clamp(aimX, lo, hi),
        y: e.floor,
        radius: 58,
      });
    } else {
      for (const spread of [-0.17, 0, 0.17]) {
        const cos = Math.cos(spread);
        const sin = Math.sin(spread);
        events?.push({
          kind: "lotus-shot",
          enemy: e,
          x: sx,
          y: sy,
          vx: vx * cos - vy * sin,
          vy: vx * sin + vy * cos,
          snipe: false,
        });
      }
    }
    e.lotusShotCount = (e.lotusShotCount ?? 0) + 1;
    e.lotusMode = undefined;
    return true;
  }
  if (t.attackMode === "slam" && e.elite === "knight") {
    if (e.knightSkill === "cleave") {
      events?.push({
        kind: "knight-cleave",
        enemy: e,
        x: e.x + e.attackDir * 42,
        y: e.floor,
        dir: e.attackDir,
      });
    }
    return true;
  }
  return false;
}

/** Drive thunder assassin cross-slash movement, aftershock, and chained return slash. */
export function stepThunderStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  age: number,
  lo: number,
  hi: number,
  aware: boolean,
  low: boolean,
  distance: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): boolean {
  let hit = false;
  const strikeDur = 0.22;
  const fromX = e.thunderFromX ?? e.x;
  const targetX = e.thunderToX ?? clamp(fromX + e.attackDir * 290, lo, hi);
  const prevX = e.x;
  const u = Math.min(1, age / strikeDur);
  e.x = clamp(fromX + (targetX - fromX) * u, lo, hi);
  if (
    !e.attackHit &&
    player.x >= Math.min(prevX, e.x) - 34 &&
    player.x <= Math.max(prevX, e.x) + 34 &&
    Math.abs(player.y - e.y) < 68
  ) {
    hit = true;
    e.attackHit = true;
  }
  if (age >= strikeDur) {
    const midX = (fromX + e.x) * 0.5;
    events?.push({
      kind: "thunder-aftershock",
      enemy: e,
      x: midX,
      y: e.floor,
      radius: 52,
    });
    if ((e.thunderChain ?? 0) > 0 && aware) {
      e.thunderChain = 0;
      const backToward = player.x < e.x ? -1 : 1;
      e.attackDir = backToward;
      e.dir = backToward;
      e.thunderFromX = e.x;
      const behindX = clamp(player.x + backToward * 145, lo, hi);
      const spanX = clamp(e.x + backToward * 260, lo, hi);
      e.thunderToX =
        Math.abs(behindX - player.x) < 40 &&
        Math.abs(spanX - e.x) > Math.abs(behindX - e.x)
          ? spanX
          : behindX;
      enter("windup");
      e.warn = 0.52;
      e.token = true;
      events?.push({ kind: "thunder-charge", enemy: e, x: e.x, y: e.y - 30 });
    } else {
      e.thunderSlash = false;
      e.thunderCooldown = time + 2.8;
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.token = false;
      const postAway = player.x < e.x ? 1 : -1;
      const postRoom = postAway < 0 ? e.x - lo : hi - e.x;
      if (
        t.hop &&
        distance < 130 &&
        postRoom > 45 &&
        time - (e.hopAt ?? -Infinity) > t.hop.cooldown
      ) {
        e.hopDir = postAway;
        enter("hop");
      } else {
        enter("recover");
      }
    }
  }
  return hit;
}

/** Drop a lotus mine and kite away (or pass overhead if cornered) when player closes in. */
export function tryLotusCloseEscape(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  away: number,
  room: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): boolean {
  if (
    e.elite !== "lotus" ||
    distance >= 155 ||
    time < (e.lotusMineCooldown ?? -999)
  ) {
    return false;
  }
  e.lotusMineCooldown = time + 2.6;
  events?.push({
    kind: "lotus-mine",
    enemy: e,
    x: e.x,
    y: e.floor,
    radius: 58,
  });
  if (t.hop && room > 45) {
    e.dodgeAt = undefined;
    e.hopDir = away;
    enter("hop");
    return true;
  }
  if (
    t.pass &&
    Math.abs(clamp(player.x + toward * t.pass.offset, lo, hi) - e.x) > 70
  ) {
    e.dodgeAt = undefined;
    e.passTo = clamp(player.x + toward * t.pass.offset, lo, hi);
    enter("pass");
    return true;
  }
  return false;
}

/** Start elite-specific windups (thunder cross-slash, lotus volley/snipe, knight snare/cleave). */
export function tryStartEliteWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): boolean {
  if (e.elite === "thunder" && time >= (e.thunderCooldown ?? -999)) {
    e.thunderSlash = true;
    e.thunderChain = 1;
    e.attackDir = toward;
    e.dir = toward;
    e.thunderFromX = e.x;
    const behindX = clamp(player.x + toward * 145, lo, hi);
    const spanX = clamp(e.x + toward * 280, lo, hi);
    e.thunderToX =
      Math.abs(behindX - player.x) < 40 &&
      Math.abs(spanX - e.x) > Math.abs(behindX - e.x)
        ? spanX
        : behindX;
    enter("windup");
    e.warn = 0.62;
    e.token = true;
    events?.push({ kind: "thunder-charge", enemy: e, x: e.x, y: e.y - 30 });
    return true;
  }
  if (e.elite === "lotus") {
    const shots = e.lotusShotCount ?? 0;
    const enraged = e.hp <= 3;
    const mode: "volley" | "snipe" =
      shots % 2 === 1 || (enraged && shots > 0 && shots % 3 === 2)
        ? "snipe"
        : "volley";
    e.lotusMode = mode;
    e.attackDir = toward;
    e.dir = toward;
    e.lotusAimX = player.x;
    e.lotusAimY = player.y - 34;
    enter("windup");
    e.warn = mode === "snipe" ? 0.72 : 0.66;
    e.token = true;
    events?.push({ kind: "lotus-charge", enemy: e, x: e.x, y: e.y - 34, mode });
    return true;
  }
  if (e.elite === "knight") {
    e.attackDir = toward;
    e.dir = toward;
    const canSnare =
      !e.knightFollowup &&
      distance < 340 &&
      time >= (e.knightSnareCooldown ?? -999);
    if (canSnare) {
      const targetX = clamp(player.x, lo, hi);
      e.knightSkill = "snare";
      e.knightSnareX = targetX;
      e.knightSnareCooldown = time + 5.2;
      e.knightFollowup = true;
      enter("windup");
      e.warn = 0.56;
      e.token = true;
      events?.push({
        kind: "knight-snare-cast",
        enemy: e,
        x: e.x + toward * 24,
        y: e.y - 32,
        targetX,
        radius: 68,
      });
    } else {
      e.knightSkill = "cleave";
      e.knightFollowup = false;
      enter("windup");
      e.warn = 0.78;
      e.token = true;
      events?.push({
        kind: "knight-cleave-charge",
        enemy: e,
        x: e.x + toward * 26,
        y: e.y - 36,
      });
    }
    return true;
  }
  return false;
}
