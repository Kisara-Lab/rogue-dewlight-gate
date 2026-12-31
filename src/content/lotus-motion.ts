import {
  clamp,
  type BoneMask,
  type Clip,
  type CombatMotionDefinition,
  type MovePose,
  type Track,
  type WeightedMask,
} from "@kisara-lab/action-a";

/** Shoulder-relative Hermite recurve-bow IK paths for Crimson-Lotus Ranger (`lotus`). */
function makeMotion(
  ts: number[],
  trail: readonly [number, number],
  xs: number[],
  ys: number[],
  angles: number[],
  airborne = { gripX: 0, gripY: 0, counter: 0 },
): CombatMotionDefinition {
  const make = (values: number[], channel: Track["channel"]): Track => ({
    bone: "weapon",
    channel,
    unwrapped: true,
    interpolation: "hermite",
    keys: values.map((value, i) => {
      const tangent =
        i === 0 || i === values.length - 1
          ? 0
          : (values[i + 1] - values[i - 1]) / (ts[i + 1] - ts[i - 1]);
      return { time: ts[i], value, tangentIn: tangent, tangentOut: tangent };
    }),
  });
  return {
    gripX: make(xs, "x"),
    gripY: make(ys, "y"),
    blade: make(angles, "rotation"),
    duration: ts[ts.length - 1],
    trail,
    contact: ts[Math.min(2, ts.length - 1)],
    airborne,
  };
}

const NO_TRAIL: readonly [number, number] = [1, -1];

export const LOTUS_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  // Agile low-ready hunter bow carry
  "lotus-idle": makeMotion(
    [0, 0.75, 1.5],
    NO_TRAIL,
    [16, 17, 16],
    [9, 7.5, 9],
    [0.34, 0.3, 0.34],
  ),
  // Crisp target acquisition: snaps bow up to chest level
  "lotus-alert": makeMotion(
    [0, 0.1, 0.22],
    NO_TRAIL,
    [16, 21, 22],
    [8, -2, -3],
    [0.32, 0.02, 0],
  ),

  // Volley (triple lotus spread): upright quick-draw -> sharp twang recoil
  "lotus-volley-warn": makeMotion(
    [0, 0.22, 0.44, 0.66],
    NO_TRAIL,
    [17, 22, 24, 24],
    [4, -4, -6, -6],
    [0.18, 0.02, 0, 0],
  ),
  "lotus-volley": makeMotion(
    [0, 0.04, 0.1, 0.16],
    [0.01, 0.15],
    [24, 23, 19, 18],
    [-6, -14, -9, -1],
    [0, -0.44, -0.26, 0.1],
    { gripX: -1, gripY: -1, counter: 0.12 },
  ),

  // Snipe (laser railshot): anchored low kneel locking solid at 0.45s -> heavy kickback
  "lotus-snipe-warn": makeMotion(
    [0, 0.22, 0.45, 0.58, 0.72],
    NO_TRAIL,
    [18, 23, 25, 25, 25],
    [2, -3, -4, -4, -4],
    [0.14, 0.02, 0, 0, 0],
  ),
  "lotus-snipe": makeMotion(
    [0, 0.04, 0.1, 0.16],
    [0.01, 0.15],
    [25, 21, 18, 17],
    [-4, -15, -10, -2],
    [0, -0.48, -0.32, 0.08],
    { gripX: -2, gripY: -2, counter: 0.2 },
  ),

  // Close-range ember-mine backhop: bow keeps covering the pursuer downward
  "lotus-hop": makeMotion(
    [0, 0.1, 0.22, 0.34],
    NO_TRAIL,
    [15, 21, 22, 18],
    [10, 4, 2, 7],
    [0.42, 0.24, 0.2, 0.3],
    { gripX: 0, gripY: -2, counter: -0.14 },
  ),

  // Acrobatic corner vault: tucks recurve bow neatly close to chest
  "lotus-pass": makeMotion(
    [0, 0.14, 0.3, 0.45],
    NO_TRAIL,
    [12, 8, 10, 16],
    [8, 12, 10, 8],
    [0.55, 0.85, 0.65, 0.32],
    { gripX: 0, gripY: -2, counter: -0.18 },
  ),

  // Poised lower & arrow nock after shot
  "lotus-recover": makeMotion(
    [0, 0.18, 0.36],
    NO_TRAIL,
    [19, 14, 16],
    [-2, 8, 9],
    [-0.08, 0.36, 0.32],
  ),

  // Broken-bow stagger after player parries lotus arrow ("破弓反弹!")
  "lotus-stagger": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [10, 9, 10],
    [21, 23, 21],
    [1.15, 1.28, 1.15],
  ),

  // Restrained tremor
  "lotus-bound": makeMotion(
    [0, 0.3, 0.6],
    NO_TRAIL,
    [14, 13, 14],
    [8, 10, 8],
    [0.4, 0.48, 0.4],
  ),
};

export function lotusCombatMotion(action: string) {
  return LOTUS_COMBAT_MOTIONS[action];
}

export function lotusCombatMask(
  age: number,
  _moving: boolean,
  out: WeightedMask,
  action = "lotus-idle",
): BoneMask {
  const pulse = Math.sin(clamp(age / 0.2) * Math.PI);
  const hip = typeof out.hip === "object" ? out.hip : (out.hip = {});
  const isStagger = action === "lotus-stagger";
  const isRelease = action === "lotus-volley" || action === "lotus-snipe";
  const isAcrobatic = action === "lotus-hop" || action === "lotus-pass";

  hip.x = isRelease || isAcrobatic ? 0.85 : 0.68;
  hip.y =
    isStagger || action === "lotus-snipe-warn" ? 0.95 : 0.78 + pulse * 0.16;
  hip.rotation = isRelease || isAcrobatic ? 0.85 : 0.65;
  hip.scaleX = hip.scaleY = hip.alpha = 1;
  out.root = 1;
  out.torso = isRelease || isAcrobatic ? 0.94 : 0.86;
  out.head = isStagger ? 0.96 : 0.8;
  out.arm = 0.94;
  out.fore = 0.94;
  out.weapon = 1;
  out.armBack = isRelease ? 0.96 : isAcrobatic ? 0.9 : 0.84;
  out.foreBack = isRelease ? 0.94 : 0.82;
  return out;
}

const CLIP_DURATIONS: Record<string, number> = {
  "lotus-idle": 1.5,
  "lotus-alert": 0.22,
  "lotus-volley-warn": 0.66,
  "lotus-volley": 0.16,
  "lotus-snipe-warn": 0.72,
  "lotus-snipe": 0.16,
  "lotus-hop": 0.34,
  "lotus-pass": 0.45,
  "lotus-recover": 0.36,
  "lotus-stagger": 0.9,
  "lotus-bound": 0.6,
};

function makeTrack(
  bone: string,
  channel: Track["channel"],
  duration: number,
  values: number[],
): Track {
  return {
    bone,
    channel,
    interpolation: "hermite",
    keys: values.map((value, n) => {
      const t = (duration * n) / (values.length - 1);
      const tPrev = n === 0 ? t : (duration * (n - 1)) / (values.length - 1);
      const tNext =
        n === values.length - 1
          ? t
          : (duration * (n + 1)) / (values.length - 1);
      const slope =
        n === 0 || n === values.length - 1
          ? 0
          : (values[n + 1] - values[n - 1]) / Math.max(1e-6, tNext - tPrev);
      return { time: t, value, tangentIn: slope, tangentOut: slope };
    }),
  };
}

/** Authored ranger clips for Crimson-Lotus (`lotus`), including bow-ready locomotion. */
export function lotusClip(action: string, hipRest: number): Clip | undefined {
  if (action === "walk" || action === "run") {
    const fast = action === "run";
    const d = fast ? 0.42 : 0.6;
    const tracks: Track[] = [];
    const add = (bone: string, channel: Track["channel"], values: number[]) =>
      tracks.push(makeTrack(bone, channel, d, values));
    add("hip", "y", [
      hipRest + (fast ? 2 : 1),
      hipRest - (fast ? 1.5 : 0.8),
      hipRest + (fast ? 2 : 1),
      hipRest - (fast ? 1.5 : 0.8),
      hipRest + (fast ? 2 : 1),
    ]);
    add("torso", "rotation", [
      fast ? 0.14 : 0.06,
      fast ? 0.18 : 0.08,
      fast ? 0.14 : 0.06,
    ]);
    add("head", "rotation", [
      fast ? -0.1 : -0.04,
      fast ? -0.12 : -0.06,
      fast ? -0.1 : -0.04,
    ]);
    add("arm", "rotation", [-0.52, -0.58, -0.52]);
    add("fore", "rotation", [-0.36, -0.32, -0.36]);
    add("weapon", "rotation", [1.18, 1.22, 1.18]);
    add("armBack", "rotation", fast ? [0.7, 0.95, 0.7] : [0.42, 0.58, 0.42]);
    add("foreBack", "rotation", [-0.55, -0.68, -0.55]);
    return {
      name: `lotus:${action}`,
      duration: d,
      loop: true,
      tracks,
      transition: 0.09,
    };
  }

  const d = CLIP_DURATIONS[action];
  if (d === undefined) return undefined;
  const loop =
    action === "lotus-idle" ||
    action === "lotus-stagger" ||
    action === "lotus-bound";
  const transition =
    action === "lotus-volley" ||
    action === "lotus-snipe" ||
    action === "lotus-hop" ||
    action === "lotus-pass"
      ? 0.025
      : action === "lotus-stagger"
        ? 0.055
        : 0.075;

  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));

  if (action === "lotus-idle") {
    add("hip", "y", [hipRest, hipRest - 1.5, hipRest]);
    add("torso", "rotation", [0.05, 0.02, 0.05]);
    add("head", "rotation", [-0.04, -0.02, -0.04]);
    add("armBack", "rotation", [0.45, 0.55, 0.45]);
    add("foreBack", "rotation", [-0.65, -0.75, -0.65]);
  } else if (action === "lotus-alert") {
    add("hip", "y", [hipRest, hipRest + 3, hipRest + 2]);
    add("torso", "rotation", [0.04, -0.08, -0.06]);
    add("head", "rotation", [-0.02, 0.06, 0.04]);
    add("armBack", "rotation", [0.45, 0.75, 0.85]);
    add("foreBack", "rotation", [-0.6, -1.1, -1.25]);
  } else if (action === "lotus-volley-warn") {
    add("hip", "y", [hipRest + 1, hipRest + 3.5, hipRest + 4]);
    add("torso", "rotation", [0, -0.08, -0.1]);
    add("head", "rotation", [0, 0.05, 0.06]);
    add("armBack", "rotation", [0.5, 0.95, 1.15]);
    add("foreBack", "rotation", [-0.7, -1.35, -1.5]);
  } else if (action === "lotus-volley") {
    add("hip", "y", [hipRest + 4, hipRest + 1, hipRest + 2]);
    add("hip", "x", [0, -3.5, -1.5, 0]);
    add("torso", "rotation", [-0.08, -0.22, -0.14, 0.02]);
    add("head", "rotation", [0.04, 0.14, 0.08, 0]);
    add("armBack", "rotation", [1.15, 1.55, 1.25, 0.55]);
    add("foreBack", "rotation", [-1.45, -0.35, -0.45, -0.65]);
  } else if (action === "lotus-snipe-warn") {
    // Low-kneel braced stance that freezes dead-still for the final laser lock (0.45..0.72)
    add("hip", "y", [hipRest + 2, hipRest + 6.5, hipRest + 7.5, hipRest + 7.5]);
    add("hip", "x", [0, -2, -3, -3]);
    add("torso", "rotation", [0.04, 0.11, 0.08, 0.08]);
    add("head", "rotation", [-0.03, -0.08, -0.06, -0.06]);
    add("armBack", "rotation", [0.7, 1.15, 1.28, 1.28]);
    add("foreBack", "rotation", [-0.9, -1.45, -1.6, -1.6]);
  } else if (action === "lotus-snipe") {
    add("hip", "y", [hipRest + 7, hipRest + 2, hipRest + 1, hipRest + 2]);
    add("hip", "x", [-3, -6, -3, -1]);
    add("torso", "rotation", [0.08, -0.3, -0.18, -0.04]);
    add("head", "rotation", [-0.06, 0.18, 0.1, 0.02]);
    add("armBack", "rotation", [1.28, 1.8, 1.45, 0.7]);
    add("foreBack", "rotation", [-1.55, -0.2, -0.35, -0.6]);
  } else if (action === "lotus-hop") {
    // Plant fiery mine with back hand at t=0 -> spring back aloft -> poised landing prep
    add("hip", "y", [hipRest + 4.5, hipRest - 5, hipRest - 3, hipRest + 1]);
    add("hip", "x", [0, -2.5, -1.5, 0]);
    add("torso", "rotation", [0.2, -0.26, -0.16, 0.08]);
    add("head", "rotation", [-0.08, 0.18, 0.12, -0.04]);
    add("armBack", "rotation", [-0.45, 0.95, 1.15, 0.55]);
    add("foreBack", "rotation", [-0.25, -0.5, -0.6, -0.5]);
  } else if (action === "lotus-pass") {
    // Sleek forward dive vault overhead
    add("hip", "y", [hipRest + 3, hipRest - 4, hipRest - 2, hipRest + 1]);
    add("torso", "rotation", [0.1, 0.44, 0.36, 0.08]);
    add("head", "rotation", [-0.08, -0.32, -0.24, -0.02]);
    add("armBack", "rotation", [0.55, 1.2, 1.35, 0.5]);
    add("foreBack", "rotation", [-0.4, -0.7, -0.75, -0.5]);
  } else if (action === "lotus-recover") {
    add("hip", "y", [hipRest + 3, hipRest + 1.5, hipRest]);
    add("torso", "rotation", [-0.1, 0.02, 0.04]);
    add("head", "rotation", [0.06, 0, -0.02]);
    add("armBack", "rotation", [0.95, 0.35, 0.45]);
    add("foreBack", "rotation", [-0.55, -1.0, -0.65]);
  } else if (action === "lotus-stagger") {
    // Clear broken-bow hunched kneel silhouette after parry punish
    add("hip", "y", [hipRest + 8, hipRest + 10.5, hipRest + 8]);
    add("hip", "x", [-3, -4, -3]);
    add("torso", "rotation", [0.22, 0.28, 0.22]);
    add("head", "rotation", [0.26, 0.36, 0.26]);
    add("armBack", "rotation", [-0.32, -0.42, -0.32]);
    add("foreBack", "rotation", [-0.95, -1.1, -0.95]);
  } else if (action === "lotus-bound") {
    add("torso", "rotation", [-0.08, 0.06, -0.08]);
    add("head", "rotation", [0.1, -0.08, 0.1]);
    add("armBack", "rotation", [0.25, 0.38, 0.25]);
    add("foreBack", "rotation", [-0.95, -0.82, -0.95]);
  }

  return { name: `lotus:${action}`, duration: d, loop, tracks, transition };
}

/** Acrobatic leg poses for sniper brace, backhop knee-tuck, vault sweep, and broken stagger. */
export function lotusFootOffset(
  move: MovePose | undefined,
  side: number,
  weight: number,
  out: { x: number; y: number },
) {
  out.x = out.y = 0;
  if (!move || weight <= 0) return;
  const front = side === 0 ? 1 : -1;
  if (move.id === "lotus-snipe-warn") {
    const settle = clamp(move.age / 0.28);
    out.x = (front > 0 ? 11 : -12) * settle * weight;
    out.y = (front > 0 ? 1 : 0) * settle * weight;
  } else if (move.id === "lotus-snipe") {
    out.x = (front > 0 ? 8 : -13) * weight;
    out.y = (front > 0 ? -2 : 1) * weight;
  } else if (move.id === "lotus-hop") {
    const arc = Math.sin(clamp(move.age / 0.34) * Math.PI);
    out.x = (front > 0 ? 6 : -11) * arc * weight;
    out.y = (front > 0 ? -11 : -5) * arc * weight;
  } else if (move.id === "lotus-pass") {
    const arc = Math.sin(clamp(move.age / 0.45) * Math.PI);
    out.x = (front > 0 ? -12 : -18) * arc * weight;
    out.y = (front > 0 ? -9 : -6) * arc * weight;
  } else if (move.id === "lotus-stagger") {
    out.x = (front > 0 ? 4 : -8) * weight;
    out.y = 0;
  }
}
