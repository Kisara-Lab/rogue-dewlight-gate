import type { CreatureTuning } from "../content/creatures.ts";
import {
  elfWindupDuration,
  emitElfWindupEvents,
  resetElfCombatState,
  tryStartElfWindup,
} from "./elf-legion.ts";
import {
  emitRiftScoutWindupEvents,
  resetRiftScoutState,
  riftScoutWindupDuration,
  tryStartRiftScoutWindup,
} from "./rift-scouts.ts";
import {
  emitRiftWitchWindupEvents,
  resetRiftWitchCast,
  tryStartRiftWitchWindup,
  witchWindupDuration,
} from "./rift-witch.ts";
import {
  emitFrostWardenWindupEvents,
  frostWardenWindupDuration,
  resetFrostWardenState,
  tryStartFrostWardenWindup,
} from "./frost-warden.ts";
import {
  chimeSylphWindupDuration,
  emitChimeSylphWindupEvents,
  resetChimeSylphState,
  tryStartChimeSylphWindup,
} from "./chime-sylph.ts";
import {
  emitPrismWeaverWindupEvents,
  prismWeaverWindupDuration,
  resetPrismWeaverState,
  tryStartPrismWeaverWindup,
} from "./prism-weaver.ts";
import {
  emitOutlandWindupEvents,
  outlandWindupDuration,
  resetOutlandState,
  tryStartOutlandWindup,
} from "./outland-vanguard.ts";
import {
  clamp,
  computeBallisticLead,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type PlayerView,
} from "./types.ts";

export { computeBallisticLead };

/** Clear active windup/chain state across elite archetypes when stunned, bound, or cancelled. */
export function resetEliteCombatState(e: Enemy) {
  e.thunderSlash = false;
  e.thunderChain = 0;
  e.lotusMode = undefined;
  e.knightSkill = undefined;
  e.knightFollowup = false;
  e.windupDur = undefined;
  resetElfCombatState(e);
  resetRiftScoutState(e);
  resetRiftWitchCast(e);
  resetFrostWardenState(e);
  resetChimeSylphState(e);
  resetPrismWeaverState(e);
  resetOutlandState(e);
}

/** Return the windup duration overridden by active elite attacks. */
export function eliteWindupDuration(e: Enemy, fallback: number): number {
  if (e.windupDur !== undefined) return e.windupDur;
  const elfDur = elfWindupDuration(e);
  if (elfDur !== undefined) return elfDur;
  const riftDur = riftScoutWindupDuration(e);
  if (riftDur !== undefined) return riftDur;
  const witchDur = witchWindupDuration(e);
  if (witchDur !== undefined) return witchDur;
  const frostDur = frostWardenWindupDuration(e);
  if (frostDur !== undefined) return frostDur;
  const chimeDur = chimeSylphWindupDuration(e);
  if (chimeDur !== undefined) return chimeDur;
  const prismDur = prismWeaverWindupDuration(e);
  if (prismDur !== undefined) return prismDur;
  const outlandDur = outlandWindupDuration(e);
  if (outlandDur !== undefined) return outlandDur;
  if (e.thunderSlash) return (e.thunderChain ?? 0) === 0 ? 0.52 : 0.62;
  if (e.elite === "lotus") return e.lotusMode === "snipe" ? 0.72 : 0.66;
  if (e.elite === "knight") return e.knightSkill === "snare" ? 0.56 : 0.78;
  return fallback;
}

/** Update Crimson Lotus aim vector during windup; snipe locks cleanly for the final 0.27s. */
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
    const speed = lotusSnipe ? 740 : 470;
    const lead = computeBallisticLead(
      e.x,
      player.x,
      player.vx,
      speed,
      lotusSnipe ? 0.38 : 0.65,
      lotusSnipe ? 65 : 110,
    );
    e.lotusAimX = player.x + lead;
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
  enter?: (phase: CreaturePhase) => void,
): boolean {
  if (emitElfWindupEvents(e, time, lo, hi, player, events)) return true;
  if (enter && emitRiftScoutWindupEvents(e, time, lo, hi, enter, events))
    return true;
  if (emitRiftWitchWindupEvents(e, time, lo, hi, player, events)) return true;
  if (emitFrostWardenWindupEvents(e, time, lo, hi, player, events)) return true;
  if (emitChimeSylphWindupEvents(e, time, lo, hi, player, events)) return true;
  if (emitPrismWeaverWindupEvents(e, time, lo, hi, player, events)) return true;
  if (emitOutlandWindupEvents(e, time, lo, hi, player, events)) return true;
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
    const sy = e.y - 40;
    const aimX = e.lotusAimX ?? player.x;
    const aimY = e.lotusAimY ?? player.y - 34;
    const tx = aimX - sx;
    const tyLimit = player.onGround === false ? 220 : 170;
    const ty = clamp(aimY - sy, -tyLimit, tyLimit);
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
    e.lotusLastMode = snipe ? "snipe" : "volley";
    e.lotusMode = undefined;
    e.windupDur = undefined;
    return true;
  }
  if (t.attackMode === "slam" && e.elite === "knight") {
    e.windupDur = undefined;
    if (e.knightSkill === "snare" || e.knightSkill === "cleave")
      e.knightLastSkill = e.knightSkill;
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
      e.windupDur = 0.52;
      e.warn = 0.52;
      e.token = true;
      events?.push({ kind: "thunder-charge", enemy: e, x: e.x, y: e.y - 30 });
    } else {
      e.thunderSlash = false;
      e.windupDur = undefined;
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

/** Trigger an anti-stunlock tactical disengage when mobile elites endure repeated light hits. */
export function tryElitePoiseEscape(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  lo: number,
  hi: number,
  toward: number,
  away: number,
  room: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): boolean {
  if (!e.poiseEscape) return false;
  e.poiseEscape = false;
  e.poiseHits = 0;
  if (e.elite === "elf-blade") {
    e.blinkFromX = e.x;
    e.blinkAt = time;
    const behindX = clamp(player.x + toward * 135, lo, hi);
    const frontX = clamp(player.x - toward * 135, lo, hi);
    e.x =
      Math.abs(behindX - player.x) < 70 &&
      Math.abs(frontX - player.x) > Math.abs(behindX - player.x)
        ? frontX
        : behindX;
    e.dir = player.x < e.x ? -1 : 1;
    enter("engage");
    return true;
  }
  if (e.elite === "lotus") {
    e.lotusMineCooldown = time + 2.2;
    events?.push({
      kind: "lotus-mine",
      enemy: e,
      x: e.x,
      y: e.floor,
      radius: 58,
    });
  }
  if (t.hop && room > 45) {
    e.dodgeAt = undefined;
    e.hopDir = away;
    enter("hop");
    return true;
  }
  const passDest = clamp(player.x + toward * (t.pass?.offset ?? 135), lo, hi);
  if (t.pass && Math.abs(passDest - e.x) > 70) {
    e.dodgeAt = undefined;
    e.passTo = passDest;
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
  if (
    tryStartElfWindup(e, time, lo, hi, distance, toward, player, enter, events)
  )
    return true;
  if (tryStartRiftScoutWindup(e, time, lo, hi, distance, toward, player, enter))
    return true;
  if (tryStartRiftWitchWindup(e, time, lo, hi, toward, player, enter))
    return true;
  if (
    tryStartFrostWardenWindup(e, time, lo, hi, distance, toward, player, enter)
  )
    return true;
  if (tryStartChimeSylphWindup(e, time, lo, hi, toward, player, enter))
    return true;
  if (
    tryStartPrismWeaverWindup(e, time, lo, hi, distance, toward, player, enter)
  )
    return true;
  if (tryStartOutlandWindup(e, time, lo, hi, distance, toward, player, enter))
    return true;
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
    const dur = player.parrying ? 0.7 : 0.62;
    enter("windup");
    e.windupDur = dur;
    e.warn = dur;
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
    const dur = mode === "snipe" ? 0.72 : 0.66;
    e.lotusMode = mode;
    e.attackDir = toward;
    e.dir = toward;
    const speed = mode === "snipe" ? 740 : 470;
    e.lotusAimX =
      player.x +
      computeBallisticLead(
        e.x,
        player.x,
        player.vx,
        speed,
        mode === "snipe" ? 0.38 : 0.65,
        mode === "snipe" ? 65 : 110,
      );
    e.lotusAimY = player.y - 34;
    enter("windup");
    e.windupDur = dur;
    e.warn = dur;
    e.token = true;
    events?.push({ kind: "lotus-charge", enemy: e, x: e.x, y: e.y - 34, mode });
    return true;
  }
  if (e.elite === "knight") {
    e.attackDir = toward;
    e.dir = toward;
    const canSnare =
      !player.snared &&
      !e.knightFollowup &&
      distance < 340 &&
      time >= (e.knightSnareCooldown ?? -999);
    if (canSnare) {
      const targetX = clamp(
        player.x + clamp((player.vx ?? 0) * 0.22, -65, 65),
        lo,
        hi,
      );
      e.knightSkill = "snare";
      e.knightSnareX = targetX;
      e.knightSnareCooldown = time + 5.2;
      e.knightFollowup = true;
      enter("windup");
      e.windupDur = 0.56;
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
      e.windupDur = 0.78;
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
