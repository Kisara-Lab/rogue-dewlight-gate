import {
  clamp,
  type BoneMask,
  type Clip,
  type CombatMotionDefinition,
  type MovePose,
  type Point,
  type Track,
  type WeightedMask,
} from "@kisara-lab/action-a";

/** Shoulder-relative Hermite weapon IK paths for the Demon Lord Rift Scout Duo. */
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

export const RIFT_SCOUT_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> =
  {
    // Swordsman: abyssal thrust, dark crescent wave, cross-guard stance
    "rift-sword-lunge-warn": makeMotion(
      [0, 0.26, 0.52],
      NO_TRAIL,
      [10, -11, -16],
      [4, 8, 9],
      [-1.4, -2.35, -2.62],
    ),
    "rift-sword-lunge": makeMotion(
      [0, 0.08, 0.19, 0.28],
      [0.01, 0.24],
      [-16, 36, 34, 22],
      [9, -2, -1, 4],
      [-2.5, 0.04, 0.08, 0.2],
      { gripX: 2, gripY: -1, counter: 0.16 },
    ),
    "rift-sword-wave-warn": makeMotion(
      [0, 0.31, 0.62],
      NO_TRAIL,
      [10, -10, -14],
      [-8, -23, -26],
      [-1.25, -2.05, -2.28],
    ),
    "rift-sword-wave": makeMotion(
      [0, 0.08, 0.18, 0.28],
      [0.01, 0.22],
      [-14, 30, 28, 18],
      [-26, 2, 10, 12],
      [-2.2, 0.26, 0.78, 0.92],
    ),
    "rift-sword-guard": makeMotion(
      [0, 0.32, 0.65],
      NO_TRAIL,
      [18, 19, 18],
      [2, 1, 2],
      [-0.22, -0.26, -0.22],
    ),

    // Saberman: low iai crouch, horizontal flash-cut, acrobatic leap slam, backstep crescent
    "rift-saber-iai-warn": makeMotion(
      [0, 0.29, 0.58],
      NO_TRAIL,
      [4, -8, -11],
      [10, 13, 14],
      [-2.25, -2.84, -2.92],
    ),
    "rift-saber-iai": makeMotion(
      [0, 0.06, 0.15, 0.26],
      [0.01, 0.24],
      [-11, 38, 35, 24],
      [14, -7, -13, -4],
      [-2.88, -0.18, 0.54, 0.88],
      { gripX: 2, gripY: -2, counter: 0.18 },
    ),
    "rift-saber-leap-warn": makeMotion(
      [0, 0.32, 0.64],
      NO_TRAIL,
      [6, -7, -12],
      [2, -14, -19],
      [-1.6, -2.15, -2.35],
    ),
    "rift-saber-leap": makeMotion(
      [0, 0.16, 0.36, 0.52],
      [0.08, 0.44],
      [-12, 16, 32, 24],
      [-19, -28, 12, 14],
      [-2.35, -0.85, 0.95, 1.15],
      { gripX: 0, gripY: -4, counter: 0.2 },
    ),
    "rift-saber-fade": makeMotion(
      [0, 0.1, 0.22, 0.36],
      [0.02, 0.28],
      [10, 28, 20, 12],
      [0, -6, 3, 7],
      [-0.95, 0.42, 0.85, 0.35],
      { gripX: -2, gripY: -2, counter: 0.12 },
    ),

    // Shared vulnerability states
    "rift-stagger": makeMotion(
      [0, 0.45, 0.9],
      NO_TRAIL,
      [-7, -10, -7],
      [12, 14, 12],
      [1.62, 1.84, 1.62],
    ),
    "rift-bound": makeMotion(
      [0, 0.4, 0.8],
      NO_TRAIL,
      [4, 2, 4],
      [11, 13, 11],
      [1.1, 1.24, 1.1],
    ),
  };

const COMBAT_MASK: WeightedMask = {
  arm: 1,
  fore: 1,
  weapon: 1,
  torso: 0.48,
  hip: 0.38,
  head: 0.35,
  armBack: 0.68,
  foreBack: 0.58,
};

export function riftScoutCombatMotion(action: string) {
  return RIFT_SCOUT_COMBAT_MOTIONS[action];
}

export function riftScoutCombatMask(): BoneMask {
  return COMBAT_MASK;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "rift-sword-lunge-warn": 0.52,
  "rift-sword-lunge": 0.28,
  "rift-sword-wave-warn": 0.62,
  "rift-sword-wave": 0.28,
  "rift-sword-guard": 0.65,
  "rift-saber-iai-warn": 0.58,
  "rift-saber-iai": 0.26,
  "rift-saber-leap-warn": 0.64,
  "rift-saber-leap": 0.52,
  "rift-saber-fade": 0.36,
  "rift-stagger": 0.9,
  "rift-bound": 0.8,
};

function makeTrack(
  bone: string,
  channel: Track["channel"],
  duration: number,
  values: number[],
): Track {
  const nMax = Math.max(1, values.length - 1);
  return {
    bone,
    channel,
    interpolation: "hermite",
    keys: values.map((value, n) => {
      const t = (duration * n) / nMax;
      const tPrev = (duration * Math.max(0, n - 1)) / nMax;
      const tNext = (duration * Math.min(nMax, n + 1)) / nMax;
      const slope =
        n === 0 || n === values.length - 1
          ? 0
          : (values[n + 1] - values[n - 1]) / Math.max(1e-6, tNext - tPrev);
      return { time: t, value, tangentIn: slope, tangentOut: slope };
    }),
  };
}

export function riftScoutClip(
  action: string,
  hipRest: number,
): Clip | undefined {
  if (action === "walk" || action === "run") {
    const fast = action === "run";
    const d = fast ? 0.42 : 0.64;
    const tracks: Track[] = [];
    const add = (bone: string, channel: Track["channel"], values: number[]) =>
      tracks.push(makeTrack(bone, channel, d, values));
    add("hip", "y", [hipRest + 1.5, hipRest - 1.5, hipRest + 1.5]);
    add("torso", "rotation", [
      fast ? 0.22 : 0.1,
      fast ? 0.27 : 0.13,
      fast ? 0.22 : 0.1,
    ]);
    add("head", "rotation", [fast ? -0.14 : -0.06, -0.1, fast ? -0.14 : -0.06]);
    add("armBack", "rotation", [0.45, 0.72, 0.45]);
    return {
      name: `rift:${action}`,
      duration: d,
      loop: true,
      tracks,
      transition: 0.06,
    };
  }
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("rift-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "rift-sword-lunge-warn") {
    add("hip", "x", [0, -5, -7]);
    add("hip", "y", [hipRest, hipRest + 4, hipRest + 6]);
    add("torso", "rotation", [0, -0.2, -0.26]);
    add("head", "rotation", [0, 0.14, 0.18]);
    add("armBack", "rotation", [0.3, -0.35, -0.48]);
  } else if (action === "rift-sword-lunge") {
    add("hip", "x", [-6, 9, 7, 1]);
    add("hip", "y", [hipRest + 5, hipRest + 2, hipRest + 3, hipRest]);
    add("torso", "rotation", [-0.2, 0.42, 0.3, 0.1]);
    add("head", "rotation", [0.14, -0.22, -0.14, -0.04]);
    add("armBack", "rotation", [-0.4, 0.85, 0.65, 0.3]);
  } else if (action === "rift-sword-wave-warn") {
    add("hip", "y", [hipRest, hipRest - 2, hipRest - 3]);
    add("torso", "rotation", [0, -0.24, -0.32]);
    add("head", "rotation", [0, 0.15, 0.2]);
    add("armBack", "rotation", [0.25, 0.55, 0.68]);
  } else if (action === "rift-sword-wave") {
    add("hip", "x", [-2, 6, 4, 0]);
    add("hip", "y", [hipRest - 2, hipRest + 4, hipRest + 3, hipRest]);
    add("torso", "rotation", [-0.28, 0.36, 0.24, 0.06]);
    add("head", "rotation", [0.16, -0.18, -0.1, -0.02]);
  } else if (action === "rift-sword-guard") {
    add("hip", "y", [hipRest + 2, hipRest + 3, hipRest + 2]);
    add("torso", "rotation", [0.05, 0.08, 0.05]);
    add("head", "rotation", [-0.04, -0.06, -0.04]);
    add("armBack", "rotation", [0.74, 0.8, 0.74]);
    add("foreBack", "rotation", [-1.1, -1.18, -1.1]);
  } else if (action === "rift-saber-iai-warn") {
    add("hip", "x", [0, -4, -6]);
    add("hip", "y", [hipRest + 2, hipRest + 7, hipRest + 8]);
    add("torso", "rotation", [0.12, 0.34, 0.4]);
    add("head", "rotation", [-0.08, -0.2, -0.24]);
    add("armBack", "rotation", [0.45, 0.58, 0.62]);
    add("foreBack", "rotation", [-0.85, -0.95, -1.0]);
  } else if (action === "rift-saber-iai") {
    add("hip", "x", [-5, 10, 7, 1]);
    add("hip", "y", [hipRest + 7, hipRest - 2, hipRest + 1, hipRest]);
    add("torso", "rotation", [0.36, 0.52, 0.24, 0.08]);
    add("head", "rotation", [-0.18, -0.26, -0.12, -0.02]);
    add("armBack", "rotation", [0.55, -0.7, -0.5, 0.25]);
  } else if (action === "rift-saber-leap-warn") {
    add("hip", "y", [hipRest + 2, hipRest + 8, hipRest + 9]);
    add("torso", "rotation", [0.1, 0.28, 0.34]);
    add("head", "rotation", [-0.06, -0.16, -0.2]);
  } else if (action === "rift-saber-leap") {
    add("hip", "y", [hipRest - 3, hipRest - 10, hipRest + 5, hipRest + 2]);
    add("torso", "rotation", [-0.26, -0.1, 0.44, 0.22]);
    add("head", "rotation", [0.14, 0.04, -0.2, -0.08]);
    add("armBack", "rotation", [-0.8, -0.5, 0.78, 0.4]);
  } else if (action === "rift-saber-fade") {
    add("hip", "x", [4, -7, -5, 0]);
    add("hip", "y", [hipRest + 2, hipRest - 7, hipRest - 3, hipRest]);
    add("torso", "rotation", [0.06, -0.32, -0.2, 0.04]);
    add("head", "rotation", [-0.04, 0.16, 0.1, -0.02]);
  } else if (action === "rift-stagger") {
    add("hip", "x", [-4, -7, -4]);
    add("hip", "y", [hipRest + 6, hipRest + 8, hipRest + 6]);
    add("torso", "rotation", [-0.28, -0.38, -0.28]);
    add("head", "rotation", [0.22, 0.3, 0.22]);
    add("armBack", "rotation", [0.6, 0.82, 0.6]);
  } else if (action === "rift-bound") {
    add("hip", "y", [hipRest + 4, hipRest + 6, hipRest + 4]);
    add("torso", "rotation", [0.18, 0.24, 0.18]);
    add("head", "rotation", [-0.12, -0.16, -0.12]);
  }
  return {
    name: `rift:${action}`,
    duration: d,
    loop:
      action === "rift-sword-guard" ||
      action === "rift-stagger" ||
      action === "rift-bound",
    tracks,
    transition:
      action === "rift-sword-lunge" ||
      action === "rift-sword-wave" ||
      action === "rift-saber-iai" ||
      action === "rift-saber-fade"
        ? 0.025
        : 0.06,
  };
}

export function riftScoutFootOffset(
  move: MovePose,
  side: number,
  weight: number,
  out: Point,
) {
  const act = move.id;
  const s = clamp(weight);
  if (act === "rift-sword-lunge" || act === "rift-saber-iai") {
    out.x += (side ? 11 : -9) * s;
    out.y += (side ? -3 : 3) * s;
  } else if (act === "rift-saber-leap") {
    out.x += (side ? 6 : -6) * s;
    out.y -= 5 * s;
  } else if (act === "rift-saber-fade") {
    out.x -= (side ? 8 : 5) * s;
    out.y -= 4 * s;
  }
}
