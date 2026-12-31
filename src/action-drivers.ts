import type { HeroPose } from "./art.ts";
import { creatureTuning, type Enemy } from "./creature.ts";
import type { DewGuardian } from "./boss.ts";
import { isOutlandVanguard } from "./ai/outland-vanguard.ts";
import type { MorgaBoss } from "./morga-boss.ts";
import {
  hasPrincessEnchant,
  PRINCESS_ELEMENTS,
  type ElvenPrincess,
} from "./princess.ts";
import { clamp, type ActorInput, type StatusInput } from "@kisara-lab/action-a";
import { TIMING, type Action } from "./content/actions.ts";
import type { BossId } from "./content/bosses.ts";
import { creatureKind, type CreatureKind } from "./content/creatures.ts";
import { MOVES } from "./content/skills.ts";

export function heroAction(p: HeroPose, reduced = false): ActorInput {
  let action: string = "idle",
    age = p.clock;
  const since = (at = -999) => p.clock - at;
  const choose = (name: Action, at: number) => {
    action = name;
    age = since(at);
  };
  if (p.dollPose?.active) choose("hurt", p.hurtAt);
  else if (since(p.hurtAt) >= 0 && since(p.hurtAt) < TIMING.hurtHero)
    choose("hurt", p.hurtAt);
  else if (p.deflectedUntil !== undefined && p.clock < p.deflectedUntil)
    choose("deflected", p.deflectedAt ?? p.clock - 0.04);
  else if (p.movePose) {
    // Sword attacks and skills are both moves; each names its own action.
    action = MOVES[p.movePose.id].action;
    age = p.movePose.age;
  } else if (since(p.dashAt) >= 0 && since(p.dashAt) < TIMING.dash)
    choose("dash", p.dashAt);
  else if (since(p.bindAt) >= 0 && since(p.bindAt) < TIMING.bind)
    choose("bind", p.bindAt);
  else if (!p.onGround && since(p.launchAt) < TIMING.launch)
    choose("launch", p.launchAt!);
  else if (!p.onGround && p.wallContact) action = "wall-slide";
  else if (!p.onGround)
    action = p.vy < -80 ? "rise" : p.vy > 80 ? "fall" : "apex";
  else if (since(p.landAt) < TIMING.land && Math.abs(p.vx) < 80)
    choose("land", p.landAt!);
  else if (since(p.turnAt) < TIMING.turn) choose("turn", p.turnAt!);
  else if (since(p.brakeAt) < TIMING.brake) choose("brake", p.brakeAt!);
  else if (Math.abs(p.vx) > 5) action = Math.abs(p.vx) > 180 ? "run" : "walk";
  const hurtElapsed = since(p.hurtAt);
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const alpha =
    hurtElapsed >= 0.14 && hurtElapsed < 1.5 && !p.dollPose?.active
      ? reduced
        ? 0.74
        : 0.56 + 0.44 * (Math.floor(p.clock * 16) % 2)
      : 1;
  const moveId = p.movePose?.id;
  const parryWindowActive =
    p.parryGuardAge !== undefined &&
    p.parryGuardAge < (p.parryWindow ?? 0.18);
  const dashFlow =
    (since(p.dashAt) >= 0 && since(p.dashAt) < 0.22) ||
    (since(p.dashLungeAt) >= 0 && since(p.dashLungeAt) < 0.2);
  let trailColor: number | undefined;
  let trailEdgeColor: number | undefined;
  let echoColor: number | undefined;
  if (action === "deflected") {
    trailColor = 0xe8b8ff;
    trailEdgeColor = 0xfff8dc;
    echoColor = 0xc084fc;
  } else if (p.riposteActive) {
    trailColor = 0xffe494;
    trailEdgeColor = 0xfffbe0;
    echoColor = 0xffe494;
  } else if (moveId === "parry") {
    trailColor = parryWindowActive ? 0xaaf7e8 : 0x7bd3c4;
    trailEdgeColor = 0xffffff;
    if (parryWindowActive) echoColor = 0xb8fff0;
  } else if (moveId === "slash3" || moveId === "bloom") {
    trailColor = 0xffe08a;
    trailEdgeColor = 0xfffbe0;
    echoColor = 0xffd97d;
  } else if (moveId === "slash2") {
    trailColor = 0xc2f6b8;
    trailEdgeColor = 0xfffce0;
    if (dashFlow) echoColor = 0xaaf5cc;
  } else if (moveId === "slash1" || moveId === "air") {
    trailColor = 0x9cf0dc;
    trailEdgeColor = 0xeafff9;
    if (dashFlow) echoColor = 0x9ef5dc;
  } else if (moveId === "branch" || moveId === "branch2") {
    trailColor = 0x8fe9ff;
    trailEdgeColor = 0xeaffff;
    echoColor = 0x8fe9ff;
  } else if (moveId === "rise" || moveId === "rise2" || moveId === "pogo") {
    trailColor = 0xb8f5a8;
    trailEdgeColor = 0xf2ffd8;
    echoColor = 0xb8f5a8;
  } else if (dashFlow) {
    echoColor = 0x9ef5dc;
  }
  const weaponGlow = p.riposteActive
    ? 0.95
    : parryWindowActive
      ? 0.85
      : p.streakActive
        ? 0.48
        : moveId === "slash3"
          ? 0.55
          : 0;
  const status: StatusInput | undefined = p.statusPreview
    ? p.statusPreview
    : p.snared
      ? {
          kind: "snared",
          remaining: p.snareRemaining,
          struggle:
            p.snareStruggleAt !== undefined &&
            p.clock - p.snareStruggleAt >= 0 &&
            p.clock - p.snareStruggleAt < 0.28
              ? clamp(1 - (p.clock - p.snareStruggleAt) / 0.28, 0, 1)
              : 0,
        }
      : p.snareBreakAt !== undefined &&
          p.clock - p.snareBreakAt >= 0 &&
          p.clock - p.snareBreakAt < 0.35
        ? {
            kind: "snared",
            intensity: 0,
            breakoutAge: p.clock - p.snareBreakAt,
          }
        : p.frozen
          ? {
              kind: "frozen",
              remaining: p.frozenRemaining,
              struggle:
                p.freezeStruggleAt !== undefined &&
                p.clock - p.freezeStruggleAt >= 0 &&
                p.clock - p.freezeStruggleAt < 0.28
                  ? clamp(1 - (p.clock - p.freezeStruggleAt) / 0.28, 0, 1)
                  : 0,
            }
          : p.freezeBreakAt !== undefined &&
              p.clock - p.freezeBreakAt >= 0 &&
              p.clock - p.freezeBreakAt < 0.35
            ? {
                kind: "frozen",
                intensity: 0,
                breakoutAge: p.clock - p.freezeBreakAt,
              }
            : p.stunned
              ? { kind: "stunned", remaining: p.stunRemaining }
              : p.chilled
                ? { kind: "chilled", remaining: p.chillRemaining }
                : undefined;
  return {
    skillPose: p.skillPose,
    intentTarget: p.intentTarget,
    x: p.x,
    doll: p.dollPose ?? undefined,
    dollFloor: p.dollFloor,

    y: p.y,
    instance: p.movePose ? `move:${p.movePose.instance}` : undefined,
    support: p.support,
    wallContact: p.wallContact,
    landingSpeed: p.landingSpeed,
    clock: p.clock,
    facing: p.facing,
    action,
    age,
    vx: p.vx,
    vy: p.vy,
    grounded: p.onGround,
    reduced,
    alpha,
    teleport: p.blinkAt !== undefined && Math.abs(p.clock - p.blinkAt) < 0.03,
    hitFlash,
    trailColor,
    trailEdgeColor,
    weaponGlow,
    echoColor,
    status,

    hitDirection: p.hitDirection,
  };
}

function enemyStatus(e: Enemy, clock: number): StatusInput | undefined {
  if (e.hp <= 0) return undefined;
  if (e.bound > clock) {
    return { kind: "snared", remaining: e.bound - clock };
  }
  if (
    clock < (e.knightStaggerUntil ?? -999) ||
    clock < (e.lotusStaggerUntil ?? -999) ||
    clock < (e.elfShieldBrokenUntil ?? -999) ||
    clock < (e.elfChantInterruptedUntil ?? -999) ||
    clock < (e.riftStaggerUntil ?? -999) ||
    clock < (e.witchStaggerUntil ?? -999) ||
    clock < (e.frostStaggerUntil ?? -999) ||
    clock < (e.chimeCrashUntil ?? -999) ||
    clock < (e.prismStaggerUntil ?? -999)
  ) {
    return { kind: "stunned" };
  }
  return undefined;
}

function chanterAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const interrupted = clock < (e.elfChantInterruptedUntil ?? -999) && e.hp > 0;
  const action =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "bound"
        : interrupted && hurtElapsed >= 0.14
          ? "chanter-backlash"
          : hurtElapsed < TIMING.hurt
            ? "chanter-hurt"
            : e.phase === "windup"
              ? e.elfChantMode === "buff"
                ? "chanter-chant-buff"
                : "chanter-chant-orbs"
              : e.phase === "strike"
                ? "chanter-cast-release"
                : e.phase === "hop"
                  ? "chanter-hover-retreat"
                  : "chanter-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "chanter-hurt"
        ? e.hurtAt
        : action === "chanter-backlash"
          ? Math.min(clock, (e.elfChantInterruptedUntil ?? clock) - 0.7)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const castCharge =
    action === "chanter-chant-buff" || action === "chanter-chant-orbs"
      ? clamp(0.42 + age / 0.65, 0.42, 1)
      : action === "chanter-cast-release"
        ? clamp(1 - age / 0.24, 0, 1) * 0.85
        : 0;
  const isBuff = (e.elfChantMode ?? e.elfChantLastMode) === "buff";
  const castColor = isBuff ? 0xffe488 : 0x9ef7ff;
  return {
    skillPose: action.startsWith("chanter-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    x: e.x,
    y: e.y,
    instance: action === "chanter-idle" ? undefined : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: false,
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1,
    scaleY: 1,
    hitFlash,
    trailColor: castColor,
    trailEdgeColor: 0xffffff,
    weaponGlow: castCharge > 0 ? 0.55 + castCharge * 0.45 : 0.35,
    castCharge,
    castColor,
    status: enemyStatus(e, clock),
  };
}

function knightAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const staggered = clock < (e.knightStaggerUntil ?? -999) && e.hp > 0;
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const action =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "bound"
        : staggered && hurtElapsed >= 0.14
          ? "knight-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? e.knightSkill === "snare"
                ? "knight-snare-prep"
                : "knight-cleave-windup"
              : e.phase === "strike"
                ? (e.knightSkill ?? e.knightLastSkill) === "snare"
                  ? "knight-snare-cast"
                  : "knight-cleave-slam"
                : e.phase === "recover"
                  ? "knight-recover"
                  : roaming && Math.abs(vx) > 8
                    ? "knight-march"
                    : "knight-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "knight-stagger"
          ? Math.min(clock, (e.knightStaggerUntil ?? clock) - 1.0)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const twoHandBlend =
    action === "defeat" ||
    action === "bound" ||
    action === "knight-stagger" ||
    action === "hurt"
      ? 0
      : 1;
  const isSnare =
    action === "knight-snare-prep" || action === "knight-snare-cast";
  const trailColor = isSnare ? 0xc878ff : 0xffe494;
  return {
    skillPose: action.startsWith("knight-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "knight-idle" || action === "knight-march"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx: action === "knight-cleave-slam" ? e.attackDir * 320 : vx,
    vy,
    grounded: e.y >= e.floor - 2,
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.06,
    scaleY: 1.06,
    hitFlash,
    echo: action === "knight-cleave-slam",
    echoColor: 0xb77cff,
    trailColor,
    trailEdgeColor: 0xffffff,
    weaponGlow:
      action === "knight-cleave-windup" ||
      action === "knight-cleave-slam" ||
      action === "knight-snare-cast"
        ? 0.9
        : 0.4,
    twoHandBlend,
    status: enemyStatus(e, clock),
  };
}

function shieldAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const guardBroken = clock < (e.elfShieldBrokenUntil ?? -999) && e.hp > 0;
  const blockElapsed = e.blockedAt !== undefined ? clock - e.blockedAt : 999;
  const guardImpact =
    blockElapsed >= 0 && blockElapsed < 0.28
      ? clamp(1 - blockElapsed / 0.28, 0, 1)
      : 0;
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const action =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "bound"
        : guardBroken
          ? "shield-guard-break"
          : guardImpact > 0.05
            ? "shield-impact"
            : hurtElapsed < TIMING.hurt
              ? "hurt"
              : e.phase === "windup"
                ? "shield-bash-windup"
                : e.phase === "strike"
                  ? "shield-bash-strike"
                  : e.phase === "recover"
                    ? "shield-idle"
                    : roaming && Math.abs(vx) > 10
                      ? "shield-advance"
                      : "shield-brace";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "shield-impact"
          ? (e.blockedAt ?? clock)
          : action === "shield-guard-break"
            ? Math.min(clock, (e.elfShieldBrokenUntil ?? clock) - 0.9)
            : e.phaseAt;
  const age = Math.max(0, clock - at);
  const guardBrace =
    guardBroken || action === "defeat" || action === "bound" ? 0 : 1;
  return {
    skillPose: action.startsWith("shield-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "shield-idle" ||
      action === "shield-advance" ||
      action === "shield-brace"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx: action === "shield-bash-strike" ? e.attackDir * 440 : vx,
    vy,
    grounded: e.y >= e.floor - 2,
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.04,
    scaleY: 1.04,
    hitFlash,
    echo: action === "shield-bash-strike",
    echoColor: 0xa2f5dc,
    trailColor: 0xbef9ea,
    trailEdgeColor: 0xffffff,
    weaponGlow: guardBroken
      ? 0.05
      : action === "shield-bash-strike"
        ? 0.85
        : 0.35,
    guardBrace,
    guardImpact,
    guardBroken,
    status: enemyStatus(e, clock),
  };
}

function lotusAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const staggered = clock < (e.lotusStaggerUntil ?? -999) && e.hp > 0;
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "lotus-bound"
        : staggered && hurtElapsed >= 0.14
          ? "lotus-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? e.lotusMode === "snipe"
                ? "lotus-snipe-warn"
                : "lotus-volley-warn"
              : e.phase === "strike"
                ? e.lotusLastMode === "snipe"
                  ? "lotus-snipe"
                  : "lotus-volley"
                : e.phase === "hop"
                  ? "lotus-hop"
                  : e.phase === "pass"
                    ? "lotus-pass"
                    : e.phase === "alert"
                      ? "lotus-alert"
                      : e.phase === "recover"
                        ? "lotus-recover"
                        : roaming
                          ? Math.abs(vx) > 130
                            ? "run"
                            : Math.abs(vx) > 12
                              ? "walk"
                              : "lotus-idle"
                          : "lotus-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "lotus-stagger"
          ? Math.min(clock, (e.lotusStaggerUntil ?? clock) - 1.15)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const aimX = e.lotusAimX ?? target?.x ?? e.x + e.dir * 300;
  const aimY = e.lotusAimY ?? (target ? target.y - 34 : e.y - 40);
  const aimActive =
    action === "lotus-volley-warn" ||
    action === "lotus-volley" ||
    action === "lotus-snipe-warn" ||
    action === "lotus-snipe" ||
    action === "lotus-alert";
  const aimPitch = aimActive
    ? clamp(
        Math.atan2(aimY - (e.y - 40), Math.max(85, Math.abs(aimX - e.x))),
        -0.46,
        0.28,
      )
    : action === "lotus-hop"
      ? 0.16
      : 0;
  const bowDraw =
    action === "lotus-volley-warn"
      ? clamp(age / 0.56, 0.08, 0.88)
      : action === "lotus-snipe-warn"
        ? clamp(age / 0.45, 0.1, 1.0)
        : action === "lotus-alert"
          ? 0.22
          : 0;
  const bowTwang =
    action === "lotus-volley" || action === "lotus-snipe"
      ? clamp(1 - age / 0.16, 0, 1)
      : 0;
  const isSnipe = action === "lotus-snipe-warn" || action === "lotus-snipe";
  const trailColor = isSnipe ? 0xffe28a : 0xff6e54;
  const weaponGlow =
    action === "lotus-snipe-warn"
      ? 0.55 + clamp(age / 0.45) * 0.45
      : action === "lotus-snipe"
        ? 1.0
        : action === "lotus-volley-warn"
          ? 0.45 + clamp(age / 0.66) * 0.4
          : action === "lotus-volley"
            ? 0.85
            : action === "lotus-stagger"
              ? 0.08
              : 0.28;
  const alpha = e.mirageOf ? 0.68 : 1;
  return {
    skillPose: action.startsWith("lotus-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "walk" || action === "run" || action === "lotus-idle"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: e.y >= e.floor - 2 && e.phase !== "hop" && e.phase !== "pass",
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha,
    scaleX: 1,
    scaleY: 1,
    hitFlash,
    echo:
      action === "lotus-snipe" ||
      action === "lotus-hop" ||
      action === "lotus-pass",
    echoColor: isSnipe ? 0xffdf80 : 0xff6852,
    trailColor,
    trailEdgeColor: 0xfff8dc,
    weaponGlow,
    aimPitch,
    bowDraw,
    bowTwang,
    status: enemyStatus(e, clock),
  };
}

function riftScoutAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const isSword = e.elite === "rift-sword";
  const staggered = clock < (e.riftStaggerUntil ?? -999) && e.hp > 0;
  const guarding = isSword && clock < (e.riftGuardUntil ?? -999) && e.hp > 0;
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const activeSkill = e.riftSkill ?? e.riftLastSkill;
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "rift-bound"
        : staggered && hurtElapsed >= 0.14
          ? "rift-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : guarding
              ? "rift-sword-guard"
              : e.phase === "windup"
                ? isSword
                  ? e.riftSkill === "wave"
                    ? "rift-sword-wave-warn"
                    : "rift-sword-lunge-warn"
                  : e.riftSkill === "leap"
                    ? "rift-saber-leap-warn"
                    : e.riftSkill === "fade"
                      ? "rift-saber-fade"
                      : "rift-saber-iai-warn"
                : e.phase === "strike"
                  ? isSword
                    ? activeSkill === "wave"
                      ? "rift-sword-wave"
                      : "rift-sword-lunge"
                    : activeSkill === "leap"
                      ? "rift-saber-leap"
                      : activeSkill === "fade"
                        ? "rift-saber-fade"
                        : "rift-saber-iai"
                  : roaming
                    ? Math.abs(vx) > 130
                      ? "run"
                      : Math.abs(vx) > 10
                        ? "walk"
                        : "idle"
                    : "idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "rift-stagger"
          ? Math.min(clock, (e.riftStaggerUntil ?? clock) - 0.9)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const blockAge = clock - (e.blockedAt ?? -999);
  const guardImpact =
    guarding && blockAge >= 0 && blockAge < 0.2
      ? clamp(1 - blockAge / 0.2, 0, 1)
      : 0;
  const isWarnOrStrike =
    e.phase === "windup" || e.phase === "strike" || guarding;
  return {
    skillPose: action.startsWith("rift-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "walk" || action === "run" || action === "idle"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx:
      action === "rift-sword-lunge" || action === "rift-saber-iai"
        ? e.attackDir * 440
        : vx,
    vy,
    grounded:
      e.y >= e.floor - 2 &&
      action !== "rift-saber-leap" &&
      action !== "rift-saber-fade",
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.04,
    scaleY: 1.04,
    hitFlash,
    echo:
      action === "rift-sword-lunge" ||
      action === "rift-saber-iai" ||
      action === "rift-saber-leap" ||
      action === "rift-saber-fade",
    echoColor: isSword ? 0x9333ea : 0xe11d48,
    trailColor: isSword ? 0xa855f7 : 0xf43f5e,
    trailEdgeColor: 0xffe8f0,
    weaponGlow: staggered ? 0.1 : isWarnOrStrike ? 0.95 : 0.42,
    guardBrace: guarding ? 1 : 0,
    guardImpact,
    status: enemyStatus(e, clock),
  };
}

function witchAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const staggered = clock < (e.witchStaggerUntil ?? -999) && e.hp > 0;
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const activeSpell = e.witchSpell ?? e.witchLastSpell;
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "witch-bound"
        : staggered && hurtElapsed >= 0.14
          ? "witch-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? e.witchSpell === "bind"
                ? "witch-bind-warn"
                : e.witchSpell === "explosion"
                  ? "witch-explosion-warn"
                  : "witch-fireball-warn"
              : e.phase === "strike"
                ? activeSpell === "bind"
                  ? "witch-bind-cast"
                  : activeSpell === "explosion"
                    ? "witch-explosion-cast"
                    : "witch-fireball-cast"
                : roaming && Math.abs(vx) > 20
                  ? "witch-float"
                  : "witch-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "witch-stagger"
          ? Math.min(clock, (e.witchStaggerUntil ?? clock) - 2.2)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const castCol =
    (e.witchSpell ?? e.witchLastSpell) === "fireball"
      ? 0xff8442
      : (e.witchSpell ?? e.witchLastSpell) === "explosion"
        ? 0xff4d7a
        : 0xc084fc;
  const castCharge =
    e.phase === "windup"
      ? clamp(
          0.42 +
            age /
              (e.witchSpell === "explosion"
                ? 1.2
                : e.witchSpell === "bind"
                  ? 0.72
                  : 0.55),
          0.42,
          1,
        )
      : e.phase === "strike"
        ? clamp(1 - age / 0.28, 0, 1) * 0.9
        : 0;
  const charges = e.witchAegisCharges ?? 2;
  const cdUntil = e.witchAegisCooldownUntil;
  const shieldActive =
    charges > 0 && (cdUntil === undefined || clock >= cdUntil);
  const rechargeProgress =
    !shieldActive && cdUntil !== undefined
      ? clamp(1 - Math.max(0, cdUntil - clock) / 8.0, 0, 1)
      : 0;
  return {
    skillPose: action.startsWith("witch-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "witch-idle" || action === "witch-float"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: false,
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.04,
    scaleY: 1.04,
    hitFlash,
    echo: e.phase === "strike",
    echoColor: castCol,
    trailColor: castCol,
    trailEdgeColor: 0xfff4d6,
    weaponGlow: staggered
      ? 0.08
      : castCharge > 0
        ? 0.55 + castCharge * 0.45
        : 0.4,
    castCharge,
    castColor: castCol,
    floatingShield:
      e.hp > 0
        ? {
            active: shieldActive,
            charges: shieldActive ? charges : 0,
            maxCharges: 2,
            rechargeProgress,
            deflectAt: e.witchAegisDeflectAt,
            deflectSide: e.witchAegisDeflectSide,
            shatterAt: e.witchAegisShatterAt,
            color: 0xc084fc,
            crackColor: 0xff5c8a,
          }
        : undefined,
    status: enemyStatus(e, clock),
  };
}

function frostWardenAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const staggered = clock < (e.frostStaggerUntil ?? -999) && e.hp > 0;
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const activeSkill = e.frostSkill ?? e.frostLastSkill;
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "frost-bound"
        : staggered && hurtElapsed >= 0.14
          ? "frost-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? e.frostSkill === "pillar"
                ? "frost-pillar-warn"
                : e.frostSkill === "slam"
                  ? "frost-slam-warn"
                  : "frost-sweep-warn"
              : e.phase === "strike"
                ? activeSkill === "pillar"
                  ? "frost-pillar"
                  : activeSkill === "slam"
                    ? "frost-slam"
                    : "frost-sweep"
                : roaming && Math.abs(vx) > 20
                  ? Math.abs(vx) > 120
                    ? "run"
                    : "walk"
                  : "frost-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "frost-stagger"
          ? Math.min(clock, (e.frostStaggerUntil ?? clock) - 1.9)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const isSlam = activeSkill === "slam";
  const trailColor = isSlam ? 0xff7088 : 0x8beeff;
  return {
    skillPose: action.startsWith("frost-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "walk" || action === "run" || action === "frost-idle"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: e.y >= e.floor - 2,
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.06,
    scaleY: 1.06,
    hitFlash,
    echo: e.phase === "strike" && isSlam,
    echoColor: 0x7ee8ff,
    trailColor,
    trailEdgeColor: 0xffffff,
    weaponGlow: staggered ? 0.08 : e.phase === "windup" ? 0.65 : 0.42,
    twoHandBlend: staggered ? 0.15 : 1,
    status: enemyStatus(e, clock),
  };
}

function chimeSylphAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const crashed = clock < (e.chimeCrashUntil ?? -999) && e.hp > 0;
  const activeSkill = e.chimeSkill ?? e.chimeLastSkill;
  const moving = Math.abs(vx) > 22 || Math.abs(vy) > 22;
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "chime-bound"
        : crashed && hurtElapsed >= 0.14
          ? "chime-crash"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? e.chimeSkill === "chime-drop"
                ? "chime-drop-warn"
                : e.chimeSkill === "chord"
                  ? "chime-chord-warn"
                  : "chime-dive-warn"
              : e.phase === "strike"
                ? activeSkill === "chime-drop"
                  ? "chime-drop"
                  : activeSkill === "chord"
                    ? "chime-chord"
                    : "chime-dive"
                : moving
                  ? "chime-hover"
                  : "chime-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "chime-crash"
          ? Math.min(clock, (e.chimeCrashUntil ?? clock) - 2.0)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  const isDive = activeSkill === "dive";
  const isChord = activeSkill === "chord";
  return {
    skillPose: action.startsWith("chime-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "chime-hover" || action === "chime-idle"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: crashed || e.y >= e.floor - 2,
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.02,
    scaleY: 1.02,
    hitFlash,
    echo: e.phase === "strike" && isDive,
    echoColor: 0x8ef7cd,
    trailColor: isChord ? 0xffd27a : 0x9efad4,
    trailEdgeColor: 0xffffff,
    weaponGlow: crashed ? 0.08 : e.phase === "windup" ? 0.72 : 0.45,
    status: enemyStatus(e, clock),
  };
}

function prismWeaverAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const staggered = clock < (e.prismStaggerUntil ?? -999) && e.hp > 0;
  const activeSkill = e.prismSkill ?? e.prismLastSkill;
  const moving = Math.abs(vx) > 20 || Math.abs(vy) > 20;
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "prism-bound"
        : staggered && hurtElapsed >= 0.14
          ? "prism-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? e.prismSkill === "deploy"
                ? "prism-deploy-warn"
                : e.prismSkill === "blink"
                  ? "prism-blink"
                  : "prism-beam-warn"
              : e.phase === "strike"
                ? activeSkill === "deploy"
                  ? "prism-deploy"
                  : activeSkill === "blink"
                    ? "prism-blink"
                    : "prism-beam"
                : moving
                  ? "prism-glide"
                  : "prism-idle";
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "prism-stagger"
          ? Math.min(clock, (e.prismStaggerUntil ?? clock) - 1.8)
          : e.phaseAt;
  const age = Math.max(0, clock - at);
  return {
    skillPose: action.startsWith("prism-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance:
      action === "prism-glide" || action === "prism-idle"
        ? undefined
        : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: false,
    support: { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: 1.02,
    scaleY: 1.02,
    hitFlash,
    echo: e.phase === "strike" && activeSkill === "blink",
    echoColor: 0x9ef4ff,
    trailColor: activeSkill === "beam" ? 0xffe48a : 0x9ef4ff,
    trailEdgeColor: 0xffffff,
    weaponGlow: staggered ? 0.08 : e.phase === "windup" ? 0.76 : 0.45,
    status: enemyStatus(e, clock),
  };
}

function outlandVanguardAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const vx = e.vx ?? 0;
  const vy = e.vy ?? 0;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const staggered = clock < (e.outlandStaggerUntil ?? -999) && e.hp > 0;
  const activeSkill = e.outlandSkill ?? e.outlandLastSkill;
  const moving = Math.abs(vx) > 20;
  const flying =
    e.elite === "abyss-imp" || e.elite === "abyss-forgemaster";
  const idleAction =
    e.elite === "abyss-imp"
      ? "abyss-imp-hover"
      : e.elite === "abyss-forgemaster"
        ? "abyss-forge-hover"
        : e.elite === "abyss-arbalest"
          ? "abyss-arbalest-idle"
          : e.elite === "abyss-brute"
            ? moving
              ? "abyss-brute-march"
              : "abyss-brute-idle"
            : moving
              ? "walk"
              : "abyss-halberd-idle";
  const warnAction =
    e.elite === "abyss-imp"
      ? "abyss-imp-bolt-warn"
      : e.elite === "abyss-arbalest"
        ? "abyss-arbalest-snipe-warn"
        : e.elite === "abyss-brute"
          ? "abyss-brute-slam-warn"
          : e.elite === "abyss-forgemaster"
            ? "abyss-forge-prism-warn"
            : "abyss-halberd-thrust-warn";
  const strikeAction =
    e.elite === "abyss-imp"
      ? "abyss-imp-bolt"
      : e.elite === "abyss-arbalest"
        ? "abyss-arbalest-snipe"
        : e.elite === "abyss-brute"
          ? "abyss-brute-slam"
          : e.elite === "abyss-forgemaster"
            ? "abyss-forge-prism"
            : activeSkill === "prism"
              ? "abyss-forge-prism"
              : "abyss-halberd-thrust";
  const recoverAction =
    e.elite === "abyss-brute"
      ? "abyss-brute-recover"
      : e.elite === "abyss-halberdier"
        ? "abyss-halberd-recover"
        : idleAction;
  const moveAction =
    e.elite === "abyss-arbalest" && moving ? "walk" : idleAction;
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "abyss-bound"
        : staggered && hurtElapsed >= 0.14
          ? "abyss-stagger"
          : hurtElapsed < TIMING.hurt
            ? "hurt"
            : e.phase === "windup"
              ? warnAction
              : e.phase === "strike"
                ? strikeAction
                : e.phase === "recover"
                  ? recoverAction
                  : moveAction;
  const at =
    action === "defeat"
      ? e.diedAt
      : action === "hurt"
        ? e.hurtAt
        : action === "abyss-stagger"
          ? Math.min(clock, (e.outlandStaggerUntil ?? clock) - 1.5)
          : e.phaseAt;
  const age = Math.max(0, clock - at);

  const isArbalest = e.elite === "abyss-arbalest";
  const aimX = e.outlandAimX ?? target?.x ?? e.x + e.dir * 300;
  const aimY = e.outlandAimY ?? (target ? target.y - 34 : e.y - 36);
  const aimActive =
    isArbalest && (e.phase === "windup" || e.phase === "strike");
  const aimPitch = aimActive
    ? clamp(
        Math.atan2(aimY - (e.y - 38), Math.max(85, Math.abs(aimX - e.x))),
        -0.46,
        0.28,
      )
    : undefined;
  const bowDraw =
    action === "abyss-arbalest-snipe-warn"
      ? clamp(age / 0.72, 0.1, 1)
      : 0;
  const bowTwang =
    action === "abyss-arbalest-snipe"
      ? clamp(1 - age / 0.2, 0, 1)
      : 0;

  const isHeavyTwoHand =
    e.elite === "abyss-halberdier" || e.elite === "abyss-brute";
  const scale =
    e.elite === "abyss-brute"
      ? { x: 1.12, y: 1.1 }
      : e.elite === "abyss-forgemaster"
        ? { x: 1.04, y: 1.04 }
        : e.elite === "abyss-halberdier"
          ? { x: 1.02, y: 1.02 }
          : e.elite === "abyss-arbalest"
            ? { x: 0.98, y: 0.98 }
            : { x: 0.96, y: 0.96 };
  const trailColor =
    e.elite === "abyss-brute"
      ? 0xff6e38
      : e.elite === "abyss-imp"
        ? 0xff7054
        : e.elite === "abyss-arbalest"
          ? 0xf28aff
          : e.elite === "abyss-forgemaster"
            ? 0xc978ff
            : 0xe94fa8;
  const castCharge =
    action === "abyss-forge-prism-warn" || action === "abyss-imp-bolt-warn"
      ? clamp(0.4 + age / 0.62, 0.4, 1)
      : action === "abyss-forge-prism" || action === "abyss-imp-bolt"
        ? clamp(1 - age / 0.24, 0, 1) * 0.85
        : undefined;
  const castColor =
    e.elite === "abyss-forgemaster"
      ? 0xd984ff
      : e.elite === "abyss-imp"
        ? 0xff6844
        : undefined;
  const idleLoop =
    action === "abyss-halberd-idle" ||
    action === "abyss-imp-hover" ||
    action === "abyss-arbalest-idle" ||
    action === "abyss-brute-idle" ||
    action === "abyss-brute-march" ||
    action === "abyss-forge-hover" ||
    action === "walk";

  return {
    skillPose: action.startsWith("abyss-")
      ? { instance: Math.floor(at * 100), id: action, phase: e.phase, age }
      : undefined,
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: e.x,
    y: e.y,
    instance: idleLoop ? undefined : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age,
    vx,
    vy,
    grounded: !flying && e.y >= e.floor - 2,
    support: flying ? undefined : { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX: scale.x,
    scaleY: scale.y,
    tint: undefined,
    hitFlash,
    echo: e.phase === "strike" && !staggered,
    echoColor: trailColor,
    trailColor,
    trailEdgeColor: 0xffffff,
    weaponGlow: staggered ? 0.08 : e.phase === "windup" ? 0.82 : 0.42,
    twoHandBlend: isHeavyTwoHand ? (staggered ? 0.15 : 1) : undefined,
    aimPitch,
    bowDraw,
    bowTwang,
    castCharge,
    castColor,
    status: enemyStatus(e, clock),
  };
}

const CREATURE_VISUALS: Record<
  CreatureKind,
  { scaleX: number; scaleY: number; tint?: number; echoColor?: number }
> = {
  moss: { scaleX: 1, scaleY: 1 },
  moth: { scaleX: 1, scaleY: 1 },
  spitter: { scaleX: 0.92, scaleY: 1.14, tint: 0x62e8a8 },
  crusher: { scaleX: 1.38, scaleY: 1.32, tint: 0xc99c6e },
  stalker: { scaleX: 0.92, scaleY: 1.15, tint: 0xe86fa0, echoColor: 0xf58ab8 },
  spore: { scaleX: 1.14, scaleY: 1.06, tint: 0xc6f065 },
};

export function creatureAction(
  e: Enemy,
  clock: number,
  reduced = false,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const kind = creatureKind(e.type);
  const vis = CREATURE_VISUALS[kind];
  let scaleX = vis.scaleX;
  let scaleY = vis.scaleY;
  let tint = vis.tint;
  if (kind === "crusher" && e.phase === "windup") tint = 0xffd27a;
  else if (kind === "spore" && e.phase === "windup") tint = 0xff7b66;
  if (e.elite === "thunder")
    tint = e.phase === "windup" && !(e.bound > clock) ? 0xfff2a8 : 0x7ceeff;
  else if (e.elite === "lotus") {
    scaleX = 1;
    scaleY = 1;
    tint = undefined;
  } else if (e.elite === "knight") {
    scaleX = 1.06;
    scaleY = 1.06;
    tint = undefined;
  } else if (e.elite === "elf-shield") {
    scaleX = 1.04;
    scaleY = 1.04;
    tint = undefined;
  } else if (e.elite === "elf-archer") {
    scaleX = 0.96;
    scaleY = 1.02;
    tint = undefined;
  } else if (e.elite === "elf-chanter") {
    scaleX = 1.02;
    scaleY = 1.04;
    tint = undefined;
  } else if (e.elite === "elf-blade") {
    scaleX = 1.02;
    scaleY = 1.06;
    tint = undefined;
  } else if (e.elite === "rift-sword" || e.elite === "rift-saber") {
    scaleX = 1.04;
    scaleY = 1.04;
    tint = undefined;
  } else if (e.elite === "rift-witch") {
    scaleX = 1.04;
    scaleY = 1.04;
    tint = undefined;
  } else if (e.elite === "frost-warden") {
    scaleX = 1.06;
    scaleY = 1.06;
    tint = undefined;
  } else if (e.elite === "chime-sylph") {
    scaleX = 1.02;
    scaleY = 1.02;
    tint = undefined;
  } else if (e.elite === "prism-weaver") {
    scaleX = 1.02;
    scaleY = 1.02;
    tint = undefined;
  } else if (isOutlandVanguard(e)) {
    scaleX =
      e.elite === "abyss-brute"
        ? 1.12
        : e.elite === "abyss-forgemaster"
          ? 1.04
          : e.elite === "abyss-halberdier"
            ? 1.02
            : e.elite === "abyss-arbalest"
              ? 0.98
              : 0.96;
    scaleY = e.elite === "abyss-brute" ? 1.1 : scaleX;
    tint = undefined;
  }
  if (e.mirageOf) tint = 0x7be0ff;

  const corpse = e.hp <= 0 ? e.corpse : undefined;
  if (corpse && !reduced) {
    const baseAlpha =
      corpse.restAt === undefined
        ? 1
        : Math.min(1, Math.max(0, 1 - (clock - corpse.restAt - 0.25) / 0.4));
    // Knocked out: the body tumbles as a ragdoll, then fades where it rests.
    return {
      x: e.x,
      y: e.y,
      clock,
      facing: e.dir,
      action: "hurt",
      age: clock - e.diedAt,
      instance: `${e.id}:defeat`,
      vx: corpse.vx,
      vy: corpse.vy,
      grounded: e.y >= e.floor,
      doll: corpse.doll.state,
      dollFloor: e.floor - e.y,
      hitDirection: e.hitDirection,
      alpha: e.mirageOf ? baseAlpha * 0.68 : baseAlpha,
      scaleX,
      scaleY,
      tint,
    };
  }
  if (e.elite === "lotus") {
    return lotusAction(e, clock, reduced, target);
  }
  if (e.elite === "elf-chanter") {
    return chanterAction(e, clock, reduced, target);
  }
  if (e.elite === "knight") {
    return knightAction(e, clock, reduced, target);
  }
  if (e.elite === "elf-shield") {
    return shieldAction(e, clock, reduced, target);
  }
  if (e.elite === "rift-sword" || e.elite === "rift-saber") {
    return riftScoutAction(e, clock, reduced, target);
  }
  if (e.elite === "rift-witch") {
    return witchAction(e, clock, reduced, target);
  }
  if (e.elite === "frost-warden") {
    return frostWardenAction(e, clock, reduced, target);
  }
  if (e.elite === "chime-sylph") {
    return chimeSylphAction(e, clock, reduced, target);
  }
  if (e.elite === "prism-weaver") {
    return prismWeaverAction(e, clock, reduced, target);
  }
  if (isOutlandVanguard(e)) {
    return outlandVanguardAction(e, clock, reduced, target);
  }
  const tune = creatureTuning(e);
  // Pacing, chasing and backing off are all locomotion; the gait follows
  // the real displacement.
  const roaming =
    e.phase === "patrol" || e.phase === "return" || e.phase === "engage";
  const action: string =
    e.hp <= 0
      ? "defeat"
      : e.bound > clock
        ? "bound"
        : clock - e.hurtAt < TIMING.hurt
          ? "hurt"
          : roaming
            ? "walk"
            : e.phase;
  const at =
    action === "defeat" ? e.diedAt : action === "hurt" ? e.hurtAt : e.phaseAt;
  const left = e.edgeMin ?? e.minX,
    right = e.edgeMax ?? e.maxX;
  const hurtElapsed = clock - e.hurtAt;
  const hitFlash =
    hurtElapsed >= 0 && hurtElapsed < 0.14
      ? Math.max(0, 1 - hurtElapsed / 0.14)
      : 0;
  const stalkerBlinked =
    (kind === "stalker" || e.elite === "elf-blade") &&
    e.blinkAt !== undefined &&
    Math.abs(clock - e.blinkAt) < 0.04;
  const stalkerEcho =
    (kind === "stalker" || e.elite === "thunder" || e.elite === "elf-blade") &&
    (e.phase === "strike" ||
      ((e.elite === "thunder" || e.elite === "elf-blade") &&
        e.phase === "windup") ||
      (e.elite === "elf-blade" && (e.phase === "hop" || e.phase === "pass")) ||
      (e.blinkAt !== undefined && clock - e.blinkAt < 0.25));
  const activeElfEnchant =
    clock < (e.elfEnchantUntil ?? -999) ? e.elfEnchant : undefined;
  const elfBladeCol =
    activeElfEnchant === "flame"
      ? 0xff8c48
      : activeElfEnchant === "frost"
        ? 0x78dcff
        : activeElfEnchant === "arcane"
          ? 0xf3d67a
          : 0x8ef5c8;
  return {
    intentTarget:
      e.phase !== "patrol" && e.phase !== "return" && e.hp > 0
        ? target
        : undefined,
    lockedDirection:
      e.phase === "windup" || e.phase === "strike" ? e.attackDir : undefined,
    x: corpse?.x ?? e.x,
    y: corpse?.y ?? e.y,
    instance: action === "walk" ? undefined : `${e.id}:${action}:${at}`,
    clock,
    facing: e.dir,
    action,
    age: clock - at,
    vx: action === "strike" ? e.attackDir * tune.strikeSpeed : 0,
    grounded: !tune.flying && e.liftVy === undefined && e.phase !== "hop",
    support: tune.flying
      ? undefined
      : { id: e.id, x: left, y: e.floor, left, right },
    hitDirection: e.hitDirection,
    reduced,
    alpha: e.mirageOf ? 0.68 : 1,
    scaleX,
    scaleY,
    tint,
    hitFlash,
    teleport: stalkerBlinked,
    echo: stalkerEcho,
    trailColor:
      e.elite === "elf-blade" && (e.phase === "windup" || e.phase === "strike")
        ? elfBladeCol
        : undefined,
    trailEdgeColor: e.elite === "elf-blade" ? 0xffffff : undefined,
    echoColor:
      e.elite === "thunder"
        ? 0x7ceeff
        : e.elite === "elf-blade"
          ? elfBladeCol
          : (vis.echoColor ?? tint),
    weaponGlow:
      e.elite === "thunder"
        ? e.phase === "windup" || e.phase === "strike"
          ? 0.95
          : 0.45
        : e.elite === "elf-blade"
          ? e.phase === "windup" || e.phase === "strike" || !!activeElfEnchant
            ? 0.92
            : 0.42
          : undefined,
    status: enemyStatus(e, clock),
  };
}

const BOSS_VISUALS: Record<
  BossId,
  { scaleX: number; scaleY: number; tint?: number; echoColor: number }
> = {
  "dew-crown": { scaleX: 1, scaleY: 1, echoColor: 0xaef2d4 },
  twin: { scaleX: 0.92, scaleY: 0.96, tint: 0x7ce0ff, echoColor: 0x9ee8ff },
  mirror: { scaleX: 1.05, scaleY: 1.05, tint: 0xaec8ff, echoColor: 0xc2d8ff },
  final: { scaleX: 1.16, scaleY: 1.16, tint: 0xffa870, echoColor: 0xffb880 },
};

export function guardianAction(
  b: DewGuardian,
  clock: number,
  reduced = false,
  visible = true,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const vis = BOSS_VISUALS[b.bossId];
  const isRightTwin = b.bossId === "twin" && b.id.endsWith("-right");
  const tint = isRightTwin ? 0xf29ec8 : vis.tint;
  const echoColor = isRightTwin ? 0xf5b8dc : vis.echoColor;
  const map: Record<string, Action> = {
    sleep: "idle",
    intro: "start",
    stalk: "walk",
    warn: "windup",
    charge: "strike",
    "slam-warn": "slam-warn",
    slam: "slam",
    recover: "recover",
    bound: "bound",
    defeated: "defeat",
    "crystal-warn": "crystal-warn",
    crystal: "crystal",
    "garden-warn": "garden-warn",
    garden: "garden",
    "radiance-warn": "radiance-warn",
    radiance: "radiance",
    "combo-gap": "recover",
    // The leap rears up like the slam and comes down as one.
    "leap-warn": "slam-warn",
    leap: "slam-warn",
    "sweep-warn": "windup",
    sweep: "slam",
    rage: "slam-warn",
  };
  // A landed blade rocks the body back over its planted feet.
  const u = (clock - b.flinchAt) / 0.24;
  const flinch =
    reduced || u < 0 || u >= 1
      ? 0
      : b.flinchDir * 9 * b.flinchPower * Math.sin(Math.PI * u) * (1 - u);
  const hitFlash =
    clock < b.hurtUntil
      ? Math.min(1, Math.max(0, (b.hurtUntil - clock) / 0.16))
      : 0;
  return {
    intentTarget: !["sleep", "defeated", "intro"].includes(b.phase)
      ? target
      : undefined,
    lockedDirection: [
      "warn",
      "charge",
      "slam-warn",
      "slam",
      "crystal-warn",
      "crystal",
      "garden-warn",
      "garden",
      "radiance-warn",
      "radiance",
      "leap-warn",
      "leap",
      "sweep-warn",
      "sweep",
      "rage",
    ].includes(b.phase)
      ? b.facing
      : undefined,
    x: b.x + flinch,
    y: b.y - b.lift,
    clock,
    facing: b.facing,
    action: map[b.phase],
    instance: `guardian:${b.phase}:${b.phaseAt}`,
    age: b.phase === "leap" ? 1 : clock - b.phaseAt,
    vx:
      b.phase === "charge"
        ? b.facing * 420
        : b.phase === "stalk"
          ? b.facing * 34
          : 0,
    grounded: b.lift < 1,
    support: {
      id: `${b.id}-floor`,
      x: b.arena.left,
      y: b.y,
      left: b.arena.left,
      right: b.arena.right,
    },
    reduced,
    visible,
    scaleX: vis.scaleX,
    scaleY: vis.scaleY,
    tint,
    hitFlash,
    echo: b.phase === "charge" || b.phase === "leap",
    echoColor,
  };
}

export function princessAction(
  p: ElvenPrincess,
  clock: number,
  reduced = false,
  visible = true,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const vulnerableFlinch =
    clock - p.flinchAt >= 0 &&
    clock - p.flinchAt < 0.15 &&
    (p.phase === "stalk" ||
      (p.phase === "recover" && !p.parryStagger && !p.chantInterrupted));

  const releaseAge = clock - p.chantReleaseAt;
  const releaseDur = p.lastChantMode === "dual-enchant" ? 0.3 : 0.32;
  const inRelease =
    p.phase === "stalk" &&
    p.lastChantMode !== undefined &&
    releaseAge >= 0 &&
    releaseAge < releaseDur &&
    !vulnerableFlinch;

  let action: string;
  if (p.phase === "defeated") {
    action = "defeat";
  } else if (p.phase === "bound") {
    action = "bound";
  } else if (vulnerableFlinch) {
    action = "hurt";
  } else {
    switch (p.phase) {
      case "dialog":
        action = "princess-dialog";
        break;
      case "stalk":
        action = inRelease
          ? p.lastChantMode === "dual-enchant"
            ? "princess-enchant-release"
            : p.lastChantMode === "hybrid"
              ? "princess-hybrid-release"
              : "princess-spell-release"
          : Math.abs(p.vx) > 20
            ? "walk"
            : "idle";
        break;
      case "chant":
        action =
          p.pendingChant?.mode === "dual-enchant"
            ? "princess-chant-enchant"
            : p.pendingChant?.mode === "hybrid"
              ? "princess-chant-hybrid"
              : p.pendingChant?.mode === "dual-spell"
                ? "princess-chant-spell"
                : "princess-chant";
        break;
      case "awaken":
        action = "princess-awaken";
        break;
      case "flurry-warn":
        action =
          p.comboStep === 1
            ? "princess-flurry2-warn"
            : p.comboStep === 2
              ? "princess-flurry3-warn"
              : "princess-flurry1-warn";
        break;
      case "flurry":
        action =
          p.comboStep === 1
            ? "princess-flurry2"
            : p.comboStep === 2
              ? "princess-flurry3"
              : "princess-flurry1";
        break;
      case "rise-warn":
        action = "princess-rise-warn";
        break;
      case "rise":
        action = "princess-rise";
        break;
      case "dash-warn":
        action = "princess-dash-warn";
        break;
      case "dash":
        action = "princess-dash";
        break;
      case "blink":
        action = "princess-blink";
        break;
      case "verdict-warn":
        action = "princess-verdict-warn";
        break;
      case "verdict":
        action =
          p.verdictStep <= 1
            ? "princess-verdict1"
            : p.verdictStep === 2
              ? "princess-verdict2"
              : "princess-verdict3";
        break;
      case "recover":
        action =
          p.parryStagger || p.chantInterrupted
            ? "princess-stagger"
            : "princess-recover";
        break;
      default:
        action = "idle";
    }
  }

  const age =
    action === "hurt"
      ? clock - p.flinchAt
      : inRelease
        ? releaseAge
        : p.phase === "verdict"
          ? Math.max(0, clock - p.verdictStepAt)
          : Math.max(0, clock - p.phaseAt);

  const u = (clock - p.flinchAt) / 0.22;
  const flinch =
    reduced || u < 0 || u >= 1
      ? 0
      : p.flinchDir * 7 * p.flinchPower * Math.sin(Math.PI * u) * (1 - u);
  const hitFlash =
    clock < p.hurtUntil
      ? Math.min(1, Math.max(0, (p.hurtUntil - clock) / 0.16))
      : 0;
  const activeSlot =
    p.slots.find(
      (s) => s !== null && s.mode === "enchant" && clock < s.expiresAt,
    ) ??
    p.pendingChant?.slots[0] ??
    null;
  const flameOn = hasPrincessEnchant(p, "flame", clock);
  const frostOn = hasPrincessEnchant(p, "frost", clock);
  const stormOn = hasPrincessEnchant(p, "storm", clock);
  const starOn = hasPrincessEnchant(p, "starlight", clock);

  let trailColor = p.phase2 ? 0xf7a4d6 : 0xd9b8ff;
  let trailEdgeColor = p.phase2 ? 0xfff4e0 : 0xfff6e0;
  if (flameOn) {
    trailColor = 0xff8c52;
    trailEdgeColor = 0xfff2c2;
  } else if (frostOn) {
    trailColor = 0x80e8ff;
    trailEdgeColor = 0xeaffff;
  } else if (stormOn) {
    trailColor = 0xc292ff;
    trailEdgeColor = 0xf4e8ff;
  } else if (starOn) {
    trailColor = 0xffe596;
    trailEdgeColor = 0xfffef0;
  }

  const echoColor = activeSlot
    ? PRINCESS_ELEMENTS[activeSlot.element].tint
    : p.phase2
      ? 0xf7a4d6
      : 0xffe49c;
  const glowOn =
    flameOn ||
    frostOn ||
    stormOn ||
    starOn ||
    inRelease ||
    p.phase === "chant" ||
    p.phase === "flurry-warn" ||
    p.phase === "flurry" ||
    p.phase === "dash" ||
    p.phase === "rise" ||
    p.phase === "awaken" ||
    p.phase === "verdict-warn" ||
    p.phase === "verdict";

  const bladeEnchants: [number?, number?] = [];
  for (const s of p.slots) {
    if (s && s.mode === "enchant" && clock < s.expiresAt) {
      bladeEnchants.push(PRINCESS_ELEMENTS[s.element].tint);
    }
  }
  if (!bladeEnchants.length && p.phase === "chant" && p.pendingChant) {
    for (const s of p.pendingChant.slots) {
      if (s.mode === "enchant")
        bladeEnchants.push(PRINCESS_ELEMENTS[s.element].tint);
    }
  }

  let offhandCast: import("@kisara-lab/action-a").OffhandCastInput | undefined;
  let dualCast: import("@kisara-lab/action-a").DualCastInput | undefined;
  if (p.phase === "chant" && p.pendingChant) {
    const mode = p.pendingChant.mode;
    const variant =
      mode === "dual-enchant"
        ? "enchant"
        : mode === "hybrid"
          ? "hybrid"
          : "spell";
    offhandCast =
      mode === "dual-enchant"
        ? {
            mode: "blade-trace",
            weight: 0.92,
            progress: (Math.sin(clock * 4.5) + 1) * 0.5,
          }
        : {
            mode: "cast-aim",
            weight: 0.92,
            progress: Math.min(1, Math.max(0.25, age / 0.8)),
          };
    dualCast = {
      colors: [
        PRINCESS_ELEMENTS[p.pendingChant.slots[0].element].tint,
        PRINCESS_ELEMENTS[p.pendingChant.slots[1].element].tint,
      ],
      charge: Math.min(1, Math.max(0.45, age / 0.65)),
      variant,
    };
  } else if (inRelease && p.chantReleaseColors) {
    const variant =
      p.lastChantMode === "dual-enchant"
        ? "enchant"
        : p.lastChantMode === "hybrid"
          ? "hybrid"
          : "spell";
    offhandCast = {
      mode: "cast-aim",
      weight: Math.max(0, 1 - releaseAge / releaseDur),
      progress: 1,
    };
    dualCast = {
      colors: p.chantReleaseColors,
      charge: 0,
      releaseAge,
      variant,
    };
  } else if (p.phase === "verdict-warn") {
    offhandCast = {
      mode: "dual-weave",
      weight: 0.78,
      progress: Math.min(1, age / 0.72),
    };
  } else if (
    p.phase === "recover" &&
    p.chantInterrupted &&
    clock - p.chantInterruptedAt >= 0 &&
    clock - p.chantInterruptedAt < 0.7
  ) {
    dualCast = {
      colors: p.chantReleaseColors ?? [0xffe49c, 0xa8e8ff],
      charge: 0,
      interrupted: true,
    };
  }

  let status: import("@kisara-lab/action-a").StatusInput | undefined;
  if (p.phase === "bound") {
    const rem = Math.max(0, p.until - clock);
    status = {
      kind: "snared",
      intensity: 1,
      struggle: Math.abs(Math.sin(clock * 9.5)) > 0.72 ? 0.65 : 0,
      breakoutAge: rem < 0.08 ? 0.08 - rem : undefined,
    };
  } else if (p.phase === "recover" && (p.parryStagger || p.chantInterrupted)) {
    status = { kind: "stunned", intensity: 0.9 };
  }

  const teleport =
    (clock - p.blinkAt >= 0 && clock - p.blinkAt < 0.04) ||
    (p.phase === "verdict" &&
      clock - p.verdictStepAt >= 0 &&
      clock - p.verdictStepAt < 0.04);

  const blinkAlpha =
    p.phase === "blink" ? Math.max(0, 1 - (clock - p.phaseAt) / 0.1) : 1;

  return {
    intentTarget:
      p.phase !== "dialog" &&
      p.phase !== "defeated" &&
      !(p.phase === "recover" && (p.parryStagger || p.chantInterrupted))
        ? target
        : undefined,
    lockedDirection: [
      "flurry-warn",
      "flurry",
      "dash-warn",
      "dash",
      "rise-warn",
      "rise",
      "verdict",
    ].includes(p.phase)
      ? p.facing
      : undefined,
    skillPose: {
      instance: p.comboStep + p.verdictStep * 10,
      id: action,
      phase: p.phase,
      age,
    },
    x: p.x + (action === "hurt" ? flinch * 0.45 : flinch),
    y: p.y - p.lift,
    clock,
    facing: p.facing,
    action,
    instance: `princess:${inRelease ? `release:${p.chantReleaseAt}` : p.phase}:${p.phaseAt}:${p.comboStep}:${p.verdictStep}`,
    age,
    vx: p.vx,
    vy: p.vy,
    grounded: p.lift < 4,
    support: {
      id: `${p.id}-floor`,
      x: p.arena.left,
      y: p.floorY,
      left: p.arena.left,
      right: p.arena.right,
    },
    hitDirection: p.flinchDir,
    teleport,
    reduced,
    visible: visible && (p.phase !== "blink" || clock - p.phaseAt < 0.1),
    alpha: blinkAlpha,
    scaleX: p.phase2 ? 1.06 : 1,
    scaleY: p.phase2 ? 1.06 : 1,
    hitFlash,
    echo:
      p.phase === "dash" ||
      p.phase === "flurry" ||
      p.phase === "verdict" ||
      p.phase === "blink" ||
      stormOn,
    echoColor,
    trailColor,
    trailEdgeColor,
    weaponGlow: glowOn ? (p.phase2 ? 0.98 : 0.88) : 0.45,
    offhandCast,
    dualCast,
    bladeEnchants: bladeEnchants.length ? bladeEnchants : undefined,
    status,
  };
}

export function morgaAction(
  b: MorgaBoss,
  clock: number,
  reduced = false,
  visible = true,
  target?: import("@kisara-lab/action-a").IntentTarget,
): ActorInput {
  const action: string =
    b.hp <= 0 || b.phase === "defeated"
      ? "defeat"
      : b.phase === "sleep"
        ? "morga-sleep"
        : b.phase === "intro"
          ? "morga-intro"
          : b.phase === "stalk"
            ? Math.abs(b.vx) > 20
              ? "morga-march"
              : "morga-idle"
            : b.phase === "hammer-warn"
              ? "morga-hammer-warn"
              : b.phase === "hammer-slam"
                ? "morga-hammer-slam"
                : b.phase === "sweep-warn"
                  ? "morga-sweep-warn"
                  : b.phase === "chain-sweep"
                    ? "morga-chain-sweep"
                    : b.phase === "pillars-warn"
                      ? "morga-pillars-warn"
                      : b.phase === "furnace-pillars"
                        ? "morga-pillars-cast"
                        : b.phase === "meteor-warn"
                          ? "morga-meteor-warn"
                          : b.phase === "meteor-cleave"
                            ? "morga-meteor-cleave"
                            : b.phase === "beam-warn"
                              ? "morga-beam-warn"
                              : b.phase === "rift-beam"
                                ? "morga-rift-beam"
                                : b.phase === "awaken"
                                  ? "morga-awaken"
                                  : b.phase === "chain-broken"
                                    ? "morga-chain-broken"
                                    : b.phase === "bound"
                                      ? "morga-bound"
                                      : "morga-recover";
  const age = Math.max(0, clock - b.phaseAt);
  const hitFlash =
    clock < b.hurtUntil
      ? Math.min(1, Math.max(0, (b.hurtUntil - clock) / 0.16))
      : 0;
  const broken = b.phase === "chain-broken" || b.phase === "bound";
  const beamPhase = b.phase === "beam-warn" || b.phase === "rift-beam";
  const pillarsPhase =
    b.phase === "pillars-warn" ||
    b.phase === "furnace-pillars" ||
    b.phase === "awaken";
  const strikePhase =
    b.phase === "hammer-slam" ||
    b.phase === "chain-sweep" ||
    b.phase === "furnace-pillars" ||
    b.phase === "meteor-cleave" ||
    b.phase === "rift-beam" ||
    b.phase === "awaken";
  const warnPhase =
    b.phase === "hammer-warn" ||
    b.phase === "sweep-warn" ||
    b.phase === "pillars-warn" ||
    b.phase === "meteor-warn" ||
    b.phase === "beam-warn";
  const scale = b.phase2 ? 1.22 : 1.16;
  const trailColor = beamPhase
    ? 0xd66eff
    : b.phase === "chain-sweep" || b.phase === "sweep-warn"
      ? 0xff5a6a
      : 0xff7842;
  const castCharge = beamPhase
    ? clamp(0.4 + age / 0.9, 0.4, 1)
    : pillarsPhase
      ? clamp(0.35 + age / 0.85, 0.35, 1)
      : undefined;
  const castColor = beamPhase ? 0xd06aff : pillarsPhase ? 0xff6a32 : undefined;

  let status: StatusInput | undefined;
  if (b.phase === "bound") {
    status = {
      kind: "snared",
      intensity: 1,
      struggle: Math.abs(Math.sin(clock * 8.2)) > 0.72 ? 0.6 : 0,
    };
  } else if (b.phase === "chain-broken") {
    status = { kind: "stunned", intensity: 1 };
  }

  return {
    skillPose: action.startsWith("morga-")
      ? { instance: Math.floor(b.phaseAt * 100), id: action, phase: b.phase, age }
      : undefined,
    intentTarget:
      !["sleep", "defeated", "chain-broken", "bound"].includes(b.phase) &&
      b.hp > 0
        ? target
        : undefined,
    lockedDirection:
      warnPhase || strikePhase ? b.facing : undefined,
    x: b.x,
    y: b.y,
    instance:
      action === "morga-sleep" ||
      action === "morga-idle" ||
      action === "morga-march"
        ? undefined
        : `${b.id}:${b.phase}:${b.phaseAt}`,
    clock,
    facing: b.facing,
    action,
    age,
    vx: b.vx,
    vy: b.vy,
    grounded: b.y >= b.arena.floor - 2,
    support: {
      id: b.id,
      x: b.arena.left,
      y: b.arena.floor,
      left: b.arena.left,
      right: b.arena.right,
    },
    reduced,
    visible,
    scaleX: scale,
    scaleY: scale,
    hitFlash,
    twoHandBlend: b.phase === "sleep" || broken ? 0.45 : 1,
    castCharge,
    castColor,
    echo:
      b.phase === "hammer-slam" ||
      b.phase === "chain-sweep" ||
      b.phase === "meteor-cleave" ||
      b.phase === "awaken",
    echoColor: b.phase2 ? 0xff7048 : 0xd66bff,
    trailColor,
    trailEdgeColor: 0xfff0cc,
    weaponGlow: broken ? 0.08 : b.parryOpen ? 1 : warnPhase ? 0.85 : 0.46,
    status,
  };
}
