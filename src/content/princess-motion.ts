import {
  clamp,
  type BoneMask,
  type Clip,
  type CombatMotionDefinition,
  type MovePose,
  type Track,
  type WeightedMask,
} from "@kisara-lab/action-a";

/** Shoulder-relative Hermite sword-arm IK motion for Morning-Star Princess Elenoa. */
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

export const PRINCESS_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  // Courtly dialog & serene hover stances (zero face/tiara intersection)
  "princess-dialog": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [16, 18, 16],
    [14, 12, 14],
    [2.22, 2.16, 2.22],
  ),
  "princess-chant": makeMotion(
    [0, 0.35, 0.7, 1.0],
    NO_TRAIL,
    [21, 24, 23, 21],
    [4, 1, 2, 4],
    [1.62, 1.54, 1.58, 1.62],
  ),
  // Twin-Chant 1: Dual Enchantment — diagonal front blade + left-palm infusion trace
  "princess-chant-enchant": makeMotion(
    [0, 0.32, 0.65, 0.95],
    NO_TRAIL,
    [2, 4, 3, 2],
    [11, 9, 10, 11],
    [0.4, 0.32, 0.36, 0.4],
  ),
  "princess-enchant-release": makeMotion(
    [0, 0.08, 0.2, 0.3],
    [0.01, 0.24],
    [16, 22, 24, 20],
    [9, -11, -14, -4],
    [0.52, -0.18, 0.12, 0.42],
    { gripX: 0, gripY: -2, counter: -0.14 },
  ),
  // Twin-Chant 2: Hybrid Spell-Sword — poised guard + forward off-hand cast aim
  "princess-chant-hybrid": makeMotion(
    [0, 0.32, 0.65, 0.95],
    NO_TRAIL,
    [19, 21, 20, 19],
    [10, 7, 8, 10],
    [1.28, 1.16, 1.22, 1.28],
  ),
  "princess-hybrid-release": makeMotion(
    [0, 0.08, 0.2, 0.32],
    [0.01, 0.24],
    [19, 27, 24, 18],
    [8, 2, 6, 11],
    [1.22, 1.56, 1.44, 1.65],
    { gripX: 1, gripY: 0, counter: 0.14 },
  ),
  // Twin-Chant 3: Dual Spell — sword lifted skyward + sovereign wing spread
  "princess-chant-spell": makeMotion(
    [0, 0.32, 0.65, 0.95],
    NO_TRAIL,
    [15, 17, 16, 15],
    [-11, -15, -13, -11],
    [0.34, 0.22, 0.28, 0.34],
  ),
  "princess-spell-release": makeMotion(
    [0, 0.08, 0.2, 0.32],
    [0.01, 0.26],
    [16, 26, 24, 18],
    [-14, 3, 12, 14],
    [0.25, 1.28, 1.85, 1.72],
    { gripX: 1, gripY: 1, counter: 0.18 },
  ),
  "princess-awaken": makeMotion(
    [0, 0.28, 0.65, 1.05],
    NO_TRAIL,
    [14, 21, 23, 21],
    [6, -13, -16, -14],
    [1.3, 0.36, 0.28, 0.32],
    { gripX: 0, gripY: -2, counter: -0.15 },
  ),

  // Flurry 1: coiled hip draw -> crisp forward crescent cut
  "princess-flurry1-warn": makeMotion(
    [0, 0.18, 0.42, 0.62],
    NO_TRAIL,
    [12, 4, -7, -9],
    [12, 8, 5, 6],
    [1.7, 0.3, -1.05, -1.2],
  ),
  "princess-flurry1": makeMotion(
    [0, 0.05, 0.11, 0.17, 0.22],
    [0.01, 0.2],
    [-8, 16, 27, 22, 14],
    [6, 2, 7, 14, 15],
    [-1.15, 0.4, 1.55, 2.38, 2.15],
    { gripX: -1, gripY: -1, counter: 0.12 },
  ),

  // Flurry 2: low dipped coil -> graceful reverse ascending slash
  "princess-flurry2-warn": makeMotion(
    [0, 0.18, 0.4, 0.56],
    NO_TRAIL,
    [14, 6, -4, -6],
    [14, 18, 20, 19],
    [2.1, 2.45, 2.65, 2.6],
  ),
  "princess-flurry2": makeMotion(
    [0, 0.05, 0.11, 0.17, 0.22],
    [0.01, 0.2],
    [-5, 14, 25, 17, 11],
    [19, 10, -4, -14, -6],
    [2.58, 1.15, 0.18, -0.95, -0.55],
    { gripX: 1, gripY: -2, counter: -0.16 },
  ),

  // Flurry 3: spun overhead crown raise -> sovereign downward finisher
  "princess-flurry3-warn": makeMotion(
    [0, 0.18, 0.42, 0.62],
    NO_TRAIL,
    [11, 4, -2, -4],
    [-4, -16, -21, -20],
    [-0.5, -0.85, -1.05, -0.98],
  ),
  "princess-flurry3": makeMotion(
    [0, 0.05, 0.12, 0.19, 0.24],
    [0.01, 0.22],
    [-3, 18, 26, 22, 15],
    [-20, -8, 11, 20, 18],
    [-0.95, 0.45, 1.75, 2.68, 2.45],
    { gripX: 0, gripY: 2, counter: 0.2 },
  ),

  // Piercing high-speed fencing thrust
  "princess-dash-warn": makeMotion(
    [0, 0.18, 0.42, 0.6],
    NO_TRAIL,
    [12, 2, -10, -12],
    [10, 6, 4, 4],
    [1.65, 1.58, 1.56, 1.57],
  ),
  "princess-dash": makeMotion(
    [0, 0.05, 0.14, 0.22, 0.28],
    [0.01, 0.26],
    [-10, 26, 28, 25, 18],
    [4, 2, 2, 4, 8],
    [1.56, 1.58, 1.59, 1.62, 1.75],
    { gripX: 2, gripY: 0, counter: 0.15 },
  ),

  // Anti-air spiralling moon rise
  "princess-rise-warn": makeMotion(
    [0, 0.18, 0.4, 0.6],
    NO_TRAIL,
    [14, 7, 2, 1],
    [14, 19, 22, 21],
    [2.1, 2.45, 2.7, 2.65],
  ),
  "princess-rise": makeMotion(
    [0, 0.06, 0.14, 0.22, 0.28],
    [0.01, 0.26],
    [6, 20, 25, 19, 17],
    [20, 8, -8, -18, -15],
    [2.5, 1.45, 0.55, -0.35, -0.25],
    { gripX: 0, gripY: -3, counter: -0.22 },
  ),

  // Phase 2 Sovereign Verdict: royal pronouncement -> 3 cross-arena slashes
  "princess-verdict-warn": makeMotion(
    [0, 0.24, 0.5, 0.72],
    NO_TRAIL,
    [14, 16, 17, 16],
    [10, -15, -19, -18],
    [1.45, 0.25, 0.08, 0.1],
  ),
  "princess-verdict1": makeMotion(
    [0, 0.06, 0.16, 0.28, 0.36],
    [0.01, 0.32],
    [-4, 17, 26, 21, 15],
    [-19, -6, 12, 20, 17],
    [-1.05, 0.5, 1.85, 2.65, 2.45],
    { gripX: 1, gripY: 1, counter: 0.2 },
  ),
  "princess-verdict2": makeMotion(
    [0, 0.06, 0.16, 0.28, 0.36],
    [0.01, 0.32],
    [-4, 16, 25, 16, 11],
    [20, 8, -7, -18, -10],
    [2.65, 1.1, -0.1, -1.15, -0.7],
    { gripX: 1, gripY: -2, counter: -0.18 },
  ),
  "princess-verdict3": makeMotion(
    [0, 0.07, 0.18, 0.3, 0.38],
    [0.01, 0.34],
    [-9, 14, 27, 23, 16],
    [2, -6, 6, 16, 15],
    [-1.35, 0.35, 1.7, 2.8, 2.4],
    { gripX: 2, gripY: 1, counter: 0.22 },
  ),

  // Blink, composed recover, and heavy parry/interrupted stagger
  "princess-blink": makeMotion(
    [0, 0.12, 0.24],
    NO_TRAIL,
    [14, 9, 14],
    [12, 14, 12],
    [1.85, 2.1, 1.95],
  ),
  "princess-recover": makeMotion(
    [0, 0.22, 0.48],
    NO_TRAIL,
    [16, 17, 15],
    [15, 13, 14],
    [2.25, 2.15, 2.05],
  ),
  "princess-stagger": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [10, 8, 10],
    [21, 22, 21],
    [2.85, 2.94, 2.85],
  ),
};

export function princessCombatMotion(action: string) {
  return PRINCESS_COMBAT_MOTIONS[action];
}

export function princessCombatMask(
  age: number,
  _moving: boolean,
  out: WeightedMask,
  action = "princess-dialog",
): BoneMask {
  const pulse = Math.sin(clamp(age / 0.26) * Math.PI);
  const hip = typeof out.hip === "object" ? out.hip : (out.hip = {});
  const isStagger = action === "princess-stagger";
  const isSlash =
    action === "princess-flurry1" ||
    action === "princess-flurry2" ||
    action === "princess-flurry3" ||
    action === "princess-dash" ||
    action === "princess-rise" ||
    action === "princess-verdict1" ||
    action === "princess-verdict2" ||
    action === "princess-verdict3" ||
    action === "princess-enchant-release" ||
    action === "princess-hybrid-release" ||
    action === "princess-spell-release";

  hip.x = isSlash ? 0.72 + pulse * 0.28 : 0.6;
  hip.y = isStagger ? 0.95 : 0.75 + pulse * 0.2;
  hip.rotation = isSlash ? 0.85 : 0.65;
  hip.scaleX = hip.scaleY = hip.alpha = 1;
  out.root = 1;
  out.torso = isSlash ? 0.9 + pulse * 0.1 : 0.82;
  out.head = isStagger ? 0.95 : 0.72 + pulse * 0.12;
  out.arm = 0.92;
  out.fore = 0.92;
  out.weapon = 1;
  out.armBack = isSlash ? 0.88 : 0.78;
  out.foreBack = isSlash ? 0.84 : 0.74;
  out.wingBack = 0.9;
  out.wingFront = 0.9;
  return out;
}

const CLIP_DURATIONS: Record<string, number> = {
  "princess-dialog": 1.8,
  "princess-chant": 1.0,
  "princess-chant-enchant": 0.95,
  "princess-chant-hybrid": 0.95,
  "princess-chant-spell": 0.95,
  "princess-enchant-release": 0.3,
  "princess-hybrid-release": 0.32,
  "princess-spell-release": 0.32,
  "princess-awaken": 1.05,
  "princess-flurry1-warn": 0.62,
  "princess-flurry1": 0.22,
  "princess-flurry2-warn": 0.56,
  "princess-flurry2": 0.22,
  "princess-flurry3-warn": 0.62,
  "princess-flurry3": 0.24,
  "princess-dash-warn": 0.6,
  "princess-dash": 0.28,
  "princess-rise-warn": 0.6,
  "princess-rise": 0.28,
  "princess-verdict-warn": 0.72,
  "princess-verdict1": 0.36,
  "princess-verdict2": 0.36,
  "princess-verdict3": 0.38,
  "princess-blink": 0.24,
  "princess-recover": 0.48,
  "princess-stagger": 0.9,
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

/** Authored upper-body/wing/hip clips for every Princess combat & cinematic state. */
export function princessClip(
  action: string,
  hipRest: number,
): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (d === undefined) return undefined;
  const loop =
    action === "princess-dialog" ||
    action === "princess-chant" ||
    action === "princess-chant-enchant" ||
    action === "princess-chant-hybrid" ||
    action === "princess-chant-spell" ||
    action === "princess-stagger";
  const transition =
    action === "princess-flurry1" ||
    action === "princess-flurry2" ||
    action === "princess-flurry3" ||
    action === "princess-dash" ||
    action === "princess-rise" ||
    action === "princess-verdict1" ||
    action === "princess-verdict2" ||
    action === "princess-verdict3" ||
    action === "princess-enchant-release" ||
    action === "princess-hybrid-release" ||
    action === "princess-spell-release"
      ? 0.025
      : action === "princess-stagger"
        ? 0.055
        : action === "princess-blink"
          ? 0.02
          : 0.075;

  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));

  if (action === "princess-dialog") {
    add("hip", "y", [hipRest, hipRest - 2, hipRest]);
    add("torso", "rotation", [-0.03, -0.06, -0.03]);
    add("head", "rotation", [0.02, 0.04, 0.02]);
    add("armBack", "rotation", [0.28, 0.42, 0.28]);
    add("foreBack", "rotation", [-0.45, -0.58, -0.45]);
    add("wingBack", "scaleX", [1, 1.05, 1]);
    add("wingFront", "scaleX", [1, 1.05, 1]);
  } else if (action === "princess-chant") {
    add("hip", "y", [hipRest - 3, hipRest - 7, hipRest - 3]);
    add("torso", "rotation", [-0.08, -0.14, -0.08]);
    add("head", "rotation", [0.04, 0.08, 0.04]);
    add("armBack", "rotation", [0.75, 1.12, 0.75]);
    add("foreBack", "rotation", [-0.85, -1.05, -0.85]);
    add("wingBack", "scaleX", [1.08, 1.24, 1.08]);
    add("wingFront", "scaleX", [1.08, 1.24, 1.08]);
  } else if (action === "princess-chant-enchant") {
    add("hip", "y", [hipRest - 2, hipRest - 5, hipRest - 2]);
    add("torso", "rotation", [-0.04, -0.07, -0.04]);
    add("head", "rotation", [0.06, 0.09, 0.06]);
    add("armBack", "rotation", [0.42, 0.64, 0.42]);
    add("foreBack", "rotation", [-0.92, -1.12, -0.92]);
    add("wingBack", "scaleX", [1.06, 1.18, 1.06]);
    add("wingFront", "scaleX", [1.06, 1.18, 1.06]);
  } else if (action === "princess-enchant-release") {
    add("hip", "y", [hipRest - 3, hipRest - 7, hipRest - 2]);
    add("torso", "rotation", [-0.06, -0.18, -0.06]);
    add("head", "rotation", [0.04, -0.08, 0]);
    add("armBack", "rotation", [0.65, -0.45, -0.15]);
    add("foreBack", "rotation", [-0.8, -0.35, -0.25]);
    add("wingBack", "scaleX", [1.1, 1.32, 1.12]);
    add("wingFront", "scaleX", [1.1, 1.32, 1.12]);
  } else if (action === "princess-chant-hybrid") {
    add("hip", "y", [hipRest - 3, hipRest - 6, hipRest - 3]);
    add("torso", "rotation", [0.05, 0.02, 0.05]);
    add("head", "rotation", [-0.03, 0, -0.03]);
    add("armBack", "rotation", [0.85, 1.08, 0.85]);
    add("foreBack", "rotation", [-0.75, -0.92, -0.75]);
    add("wingBack", "scaleX", [1.1, 1.24, 1.1]);
    add("wingFront", "scaleX", [1.1, 1.24, 1.1]);
  } else if (action === "princess-hybrid-release") {
    add("hip", "x", [0, 5, 2]);
    add("hip", "y", [hipRest - 4, hipRest - 2, hipRest - 1]);
    add("torso", "rotation", [0.04, 0.18, 0.08]);
    add("head", "rotation", [-0.02, -0.06, -0.02]);
    add("armBack", "rotation", [0.95, 1.32, 0.85]);
    add("foreBack", "rotation", [-0.65, -0.25, -0.4]);
    add("wingBack", "scaleX", [1.14, 1.3, 1.08]);
    add("wingFront", "scaleX", [1.14, 1.3, 1.08]);
  } else if (action === "princess-chant-spell") {
    add("hip", "y", [hipRest - 5, hipRest - 10, hipRest - 5]);
    add("torso", "rotation", [-0.1, -0.17, -0.1]);
    add("head", "rotation", [-0.05, -0.1, -0.05]);
    add("armBack", "rotation", [1.05, 1.34, 1.05]);
    add("foreBack", "rotation", [-0.95, -1.15, -0.95]);
    add("wingBack", "scaleX", [1.16, 1.36, 1.16]);
    add("wingFront", "scaleX", [1.16, 1.36, 1.16]);
  } else if (action === "princess-spell-release") {
    add("hip", "y", [hipRest - 9, hipRest - 3, hipRest - 1]);
    add("torso", "rotation", [-0.16, 0.2, 0.08]);
    add("head", "rotation", [-0.08, 0.06, 0.02]);
    add("armBack", "rotation", [1.12, 1.48, 0.92]);
    add("foreBack", "rotation", [-0.7, -0.18, -0.35]);
    add("wingBack", "scaleX", [1.34, 1.06, 1.16]);
    add("wingFront", "scaleX", [1.34, 1.06, 1.16]);
  } else if (action === "princess-awaken") {
    add("hip", "y", [hipRest + 2, hipRest - 10, hipRest - 12, hipRest - 9]);
    add("torso", "rotation", [0.08, -0.2, -0.26, -0.2]);
    add("head", "rotation", [0.06, -0.1, -0.14, -0.1]);
    add("armBack", "rotation", [0.3, 1.25, 1.48, 1.35]);
    add("foreBack", "rotation", [-0.4, -0.95, -1.1, -0.9]);
    add("wingBack", "scaleX", [0.95, 1.34, 1.42, 1.3]);
    add("wingFront", "scaleX", [0.95, 1.34, 1.42, 1.3]);
    add("torso", "scaleY", [0.95, 1.07, 1.08, 1.04]);
  } else if (action === "princess-flurry1-warn") {
    add("hip", "y", [hipRest, hipRest + 3, hipRest + 5]);
    add("hip", "x", [0, -3, -5]);
    add("torso", "rotation", [0, -0.16, -0.24]);
    add("head", "rotation", [0, 0.1, 0.14]);
    add("armBack", "rotation", [0.25, 0.68, 0.88]);
  } else if (action === "princess-flurry1") {
    add("hip", "y", [hipRest + 4, hipRest, hipRest + 1]);
    add("hip", "x", [-3, 5, 2]);
    add("torso", "rotation", [-0.15, 0.24, 0.1]);
    add("head", "rotation", [0.06, -0.1, -0.04]);
    add("armBack", "rotation", [0.85, -0.55, 0.25]);
    add("torso", "scaleX", [0.96, 1.05, 1]);
  } else if (action === "princess-flurry2-warn") {
    add("hip", "y", [hipRest + 2, hipRest + 7, hipRest + 8]);
    add("hip", "x", [0, -2, -4]);
    add("torso", "rotation", [0.05, 0.16, 0.22]);
    add("head", "rotation", [-0.02, -0.08, -0.1]);
    add("armBack", "rotation", [0.3, -0.45, -0.65]);
  } else if (action === "princess-flurry2") {
    add("hip", "y", [hipRest + 6, hipRest - 5, hipRest - 2]);
    add("hip", "x", [-2, 4, 1]);
    add("torso", "rotation", [0.18, -0.22, -0.08]);
    add("head", "rotation", [-0.08, 0.08, 0.02]);
    add("armBack", "rotation", [-0.6, 0.85, 0.3]);
    add("torso", "scaleY", [0.95, 1.07, 1]);
  } else if (action === "princess-flurry3-warn") {
    add("hip", "y", [hipRest, hipRest - 5, hipRest - 8]);
    add("hip", "x", [0, -5, -7]);
    add("torso", "rotation", [-0.06, -0.24, -0.3]);
    add("head", "rotation", [0.02, 0.12, 0.16]);
    add("armBack", "rotation", [0.3, 1.05, 1.25]);
    add("wingBack", "scaleX", [1, 1.18, 1.24]);
  } else if (action === "princess-flurry3") {
    add("hip", "y", [hipRest - 6, hipRest + 5, hipRest + 2]);
    add("hip", "x", [-5, 7, 3]);
    add("torso", "rotation", [-0.25, 0.34, 0.16]);
    add("head", "rotation", [0.1, -0.14, -0.06]);
    add("armBack", "rotation", [1.15, -0.85, -0.1]);
    add("torso", "scaleY", [1.06, 0.93, 0.99]);
  } else if (action === "princess-dash-warn") {
    add("hip", "y", [hipRest, hipRest + 6, hipRest + 8]);
    add("hip", "x", [0, -5, -8]);
    add("torso", "rotation", [0.04, 0.2, 0.28]);
    add("head", "rotation", [-0.02, -0.1, -0.15]);
    add("armBack", "rotation", [0.3, 0.95, 1.15]);
    add("wingBack", "scaleX", [1, 0.82, 0.76]);
    add("wingFront", "scaleX", [1, 0.82, 0.76]);
  } else if (action === "princess-dash") {
    add("hip", "y", [hipRest + 5, hipRest + 2, hipRest + 3]);
    add("hip", "x", [-4, 8, 4]);
    add("torso", "rotation", [0.24, 0.36, 0.2]);
    add("head", "rotation", [-0.1, -0.18, -0.08]);
    add("armBack", "rotation", [1.1, 1.35, 0.6]);
    add("wingBack", "scaleX", [0.85, 0.68, 0.88]);
    add("wingFront", "scaleX", [0.85, 0.68, 0.88]);
  } else if (action === "princess-rise-warn") {
    add("hip", "y", [hipRest + 2, hipRest + 8, hipRest + 9]);
    add("torso", "rotation", [0.06, 0.16, 0.2]);
    add("head", "rotation", [-0.04, -0.1, -0.12]);
    add("armBack", "rotation", [0.3, -0.4, -0.6]);
    add("wingBack", "scaleX", [1, 1.16, 1.22]);
  } else if (action === "princess-rise") {
    add("hip", "y", [hipRest + 6, hipRest - 9, hipRest - 5]);
    add("torso", "rotation", [0.16, -0.24, -0.1]);
    add("head", "rotation", [-0.08, 0.08, 0.02]);
    add("armBack", "rotation", [-0.55, -1.15, -0.4]);
    add("wingBack", "scaleX", [1.15, 1.32, 1.1]);
    add("wingFront", "scaleX", [1.15, 1.32, 1.1]);
    add("torso", "scaleY", [0.94, 1.09, 1.02]);
  } else if (action === "princess-verdict-warn") {
    add("hip", "y", [hipRest - 2, hipRest - 8, hipRest - 10]);
    add("torso", "rotation", [-0.04, -0.14, -0.18]);
    add("head", "rotation", [0.02, 0.08, 0.1]);
    add("armBack", "rotation", [0.45, 1.05, 1.22]);
    add("wingBack", "scaleX", [1.05, 1.3, 1.36]);
    add("wingFront", "scaleX", [1.05, 1.3, 1.36]);
  } else if (action === "princess-verdict1") {
    add("hip", "y", [hipRest - 6, hipRest + 4, hipRest + 1]);
    add("hip", "x", [-4, 6, 2]);
    add("torso", "rotation", [-0.2, 0.3, 0.14]);
    add("head", "rotation", [0.08, -0.12, -0.04]);
    add("armBack", "rotation", [1.0, -0.6, 0.2]);
    add("wingBack", "scaleX", [1.15, 0.78, 0.96]);
  } else if (action === "princess-verdict2") {
    add("hip", "y", [hipRest + 5, hipRest - 6, hipRest - 2]);
    add("hip", "x", [-3, 5, 2]);
    add("torso", "rotation", [0.18, -0.24, -0.08]);
    add("head", "rotation", [-0.08, 0.1, 0.04]);
    add("armBack", "rotation", [-0.5, 0.95, 0.3]);
    add("wingBack", "scaleX", [1.1, 1.26, 1.05]);
  } else if (action === "princess-verdict3") {
    add("hip", "y", [hipRest - 3, hipRest + 4, hipRest]);
    add("hip", "x", [-6, 8, 3]);
    add("torso", "rotation", [-0.22, 0.34, 0.14]);
    add("head", "rotation", [0.1, -0.14, -0.04]);
    add("armBack", "rotation", [1.15, -0.85, 0.1]);
    add("wingBack", "scaleX", [1.25, 0.82, 1.08]);
    add("wingFront", "scaleX", [1.25, 0.82, 1.08]);
  } else if (action === "princess-blink") {
    add("hip", "y", [hipRest, hipRest - 3, hipRest]);
    add("torso", "rotation", [-0.14, -0.2, -0.08]);
    add("armBack", "rotation", [0.4, 0.75, 0.35]);
    add("wingBack", "scaleX", [1, 0.75, 0.95]);
  } else if (action === "princess-recover") {
    add("hip", "y", [hipRest + 3, hipRest + 2, hipRest]);
    add("torso", "rotation", [0.12, 0.06, 0]);
    add("head", "rotation", [-0.04, -0.02, 0]);
    add("armBack", "rotation", [0.4, 0.3, 0.24]);
  } else if (action === "princess-stagger") {
    add("hip", "y", [hipRest + 8, hipRest + 10, hipRest + 8]);
    add("hip", "x", [-3, -1, -3]);
    add("torso", "rotation", [0.22, 0.27, 0.22]);
    add("head", "rotation", [0.14, 0.18, 0.14]);
    add("armBack", "rotation", [0.05, -0.08, 0.05]);
    add("foreBack", "rotation", [-0.15, -0.08, -0.15]);
    add("wingBack", "rotation", [-0.36, -0.44, -0.36]);
    add("wingFront", "rotation", [-0.3, -0.38, -0.3]);
    add("wingBack", "scaleX", [0.84, 0.8, 0.84]);
    add("wingFront", "scaleX", [0.84, 0.8, 0.84]);
  }

  return {
    name: `elf-princess:${action}`,
    duration: d,
    loop,
    tracks,
    transition,
  };
}

/** Airborne leg & slipper choreography for `SupportController` on `elf-princess`. */
export function princessFootOffset(
  move: MovePose | undefined,
  side: number,
  weight: number,
  out: { x: number; y: number },
) {
  out.x = out.y = 0;
  if (!move) return out;
  const w = Math.max(0.25, weight);
  const id = move.id;
  if (
    id === "princess-dash" ||
    id === "princess-verdict1" ||
    id === "princess-verdict2" ||
    id === "princess-verdict3"
  ) {
    out.x = (side ? -16 : -26) * w;
    out.y = (side ? -6 : -12) * w;
  } else if (id === "princess-rise" || id === "princess-awaken") {
    out.x = (side === 0 ? 8 : -8) * w;
    out.y = (side === 0 ? -18 : -4) * w;
  } else if (
    id === "princess-flurry1" ||
    id === "princess-flurry2" ||
    id === "princess-flurry3"
  ) {
    out.x = (side === 0 ? 11 : -14) * w;
    out.y = (side === 0 ? -4 : -9) * w;
  } else if (id === "princess-stagger" || id === "princess-recover") {
    out.x = (side === 0 ? 5 : -5) * w;
    out.y = (side === 0 ? 4 : 2) * w;
  } else {
    out.x = (side === 0 ? 4 : -5) * w;
    out.y = (side === 0 ? -4 : -9) * w;
  }
  return out;
}
