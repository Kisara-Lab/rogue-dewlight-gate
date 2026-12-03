import type { HeroPose } from "./art.ts";
import { creatureTuning, type Enemy } from "./creature.ts";
import type { DewGuardian } from "./boss.ts";
import {
  hasPrincessEnchant,
  PRINCESS_ELEMENTS,
  type ElvenPrincess,
} from "./princess.ts";
import type { ActorInput } from "@dewlight/action-a";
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
    p.parryGuardAge !== undefined && p.parryGuardAge < 0.18;
  const dashFlow =
    (since(p.dashAt) >= 0 && since(p.dashAt) < 0.22) ||
    (since(p.dashLungeAt) >= 0 && since(p.dashLungeAt) < 0.2);
  let trailColor: number | undefined;
  let trailEdgeColor: number | undefined;
  let echoColor: number | undefined;
  if (p.riposteActive) {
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
  return {
    skillPose: p.skillPose,
    intentTarget: p.intentTarget,
    x: p.x,
    doll: p.dollPose ?? undefined,
    dollFloor: p.dollFloor,

    y: p.y,
    instance: p.movePose ? `move:${p.movePose.instance}` : undefined,
    support: p.support,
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

    hitDirection: p.hitDirection,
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
  target?: import("@dewlight/action-a").IntentTarget,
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
  else if (e.elite === "lotus")
    tint =
      e.phase === "windup" && !(e.bound > clock)
        ? e.lotusMode === "snipe"
          ? 0xffe69c
          : 0xffaa88
        : 0xff9a8a;
  else if (e.elite === "knight") {
    scaleX = 1.24;
    scaleY = 1.22;
    tint =
      e.phase === "windup" && !(e.bound > clock)
        ? e.knightSkill === "snare"
          ? 0xd69cff
          : 0xffe2a8
        : 0xb985ff;
  } else if (e.elite === "elf-shield") {
    scaleX = 1.08;
    scaleY = 1.08;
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
    (kind === "stalker" ||
      e.elite === "thunder" ||
      e.elite === "lotus" ||
      e.elite === "knight" ||
      e.elite === "elf-blade") &&
    (e.phase === "strike" ||
      ((e.elite === "thunder" ||
        e.elite === "lotus" ||
        e.elite === "knight" ||
        e.elite === "elf-blade") &&
        e.phase === "windup") ||
      ((e.elite === "lotus" || e.elite === "elf-blade") &&
        (e.phase === "hop" || e.phase === "pass")) ||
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
        : e.elite === "lotus"
          ? 0xff7866
          : e.elite === "knight"
            ? 0xb77cff
            : e.elite === "elf-blade"
              ? elfBladeCol
              : (vis.echoColor ?? tint),
    weaponGlow:
      e.elite === "thunder"
        ? e.phase === "windup" || e.phase === "strike"
          ? 0.95
          : 0.45
        : e.elite === "lotus"
          ? e.phase === "windup" || e.phase === "strike"
            ? 0.92
            : 0.42
          : e.elite === "knight"
            ? e.phase === "windup" || e.phase === "strike"
              ? 0.95
              : 0.45
            : e.elite === "elf-blade"
              ? e.phase === "windup" ||
                e.phase === "strike" ||
                !!activeElfEnchant
                ? 0.92
                : 0.42
              : undefined,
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
  target?: import("@dewlight/action-a").IntentTarget,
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
  target?: import("@dewlight/action-a").IntentTarget,
): ActorInput {
  const map: Record<string, Action> = {
    dialog: "idle",
    stalk: Math.abs(p.vx) > 20 ? "walk" : "idle",
    chant: "slam-warn",
    "flurry-warn": "windup",
    flurry: "strike",
    "rise-warn": "slam-warn",
    rise: "slam",
    "dash-warn": "windup",
    dash: "strike",
    blink: "dash",
    awaken: "slam-warn",
    "verdict-warn": "slam-warn",
    verdict: "strike",
    recover: "recover",
    bound: "bound",
    defeated: "defeat",
  };
  const u = (clock - p.flinchAt) / 0.22;
  const flinch =
    reduced || u < 0 || u >= 1
      ? 0
      : p.flinchDir * 8 * p.flinchPower * Math.sin(Math.PI * u) * (1 - u);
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
  const stormOn = hasPrincessEnchant(p, "storm", clock);
  const frostOn = hasPrincessEnchant(p, "frost", clock);
  const starOn = hasPrincessEnchant(p, "starlight", clock);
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
    p.phase === "chant" ||
    p.phase === "flurry-warn" ||
    p.phase === "flurry" ||
    p.phase === "dash" ||
    p.phase === "verdict-warn" ||
    p.phase === "verdict";
  return {
    intentTarget:
      p.phase !== "dialog" && p.phase !== "defeated" ? target : undefined,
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
    x: p.x + flinch,
    y: p.y - p.lift,
    clock,
    facing: p.facing,
    action: map[p.phase] ?? "idle",
    instance: `princess:${p.phase}:${p.phaseAt}:${p.comboStep}:${p.verdictStep}`,
    age: clock - p.phaseAt,
    vx: p.vx,
    grounded: p.lift < 4,
    support: {
      id: `${p.id}-floor`,
      x: p.arena.left,
      y: p.floorY,
      left: p.arena.left,
      right: p.arena.right,
    },
    reduced,
    visible: visible && p.phase !== "blink",
    scaleX: p.phase2 ? 1.06 : 1,
    scaleY: p.phase2 ? 1.06 : 1,
    hitFlash,
    echo:
      p.phase === "dash" ||
      p.phase === "flurry" ||
      p.phase === "verdict" ||
      stormOn,
    echoColor,
    weaponGlow: glowOn ? (p.phase2 ? 0.96 : 0.85) : 0.42,
  };
}
