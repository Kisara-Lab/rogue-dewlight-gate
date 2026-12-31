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

/** Shoulder-relative Hermite weapon IK paths for the three archetype classes. */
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

export const CHANTER_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "chanter-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [13, 14, 13],
    [10, 8, 10],
    [-0.18, -0.14, -0.18],
  ),
  "chanter-chant-buff": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [15, 16, 15],
    [-21, -24, -21],
    [-0.08, 0.04, -0.08],
  ),
  "chanter-chant-orbs": makeMotion(
    [0, 0.36, 0.72],
    NO_TRAIL,
    [18, 21, 18],
    [-16, -20, -16],
    [0.18, 0.05, 0.18],
  ),
  "chanter-cast-release": makeMotion(
    [0, 0.07, 0.16, 0.24],
    [0.01, 0.2],
    [18, 28, 26, 20],
    [-16, -8, -4, 4],
    [0.12, 0.78, 0.62, 0.2],
  ),
  "chanter-hover-retreat": makeMotion(
    [0, 0.35, 0.7],
    NO_TRAIL,
    [12, 10, 12],
    [6, 9, 6],
    [-0.36, -0.45, -0.36],
  ),
  "chanter-backlash": makeMotion(
    [0, 0.35, 0.7],
    NO_TRAIL,
    [8, 6, 8],
    [14, 17, 14],
    [-0.65, -0.78, -0.65],
  ),
};

export const KNIGHT_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "knight-idle": makeMotion(
    [0, 0.85, 1.7],
    NO_TRAIL,
    [12, 13, 12],
    [12, 10.5, 12],
    [0.52, 0.48, 0.52],
  ),
  "knight-march": makeMotion(
    [0, 0.32, 0.64],
    NO_TRAIL,
    [14, 15, 14],
    [11, 9, 11],
    [0.64, 0.58, 0.64],
  ),
  "knight-snare-prep": makeMotion(
    [0, 0.28, 0.56],
    NO_TRAIL,
    [16, 17, 17],
    [-10, -16, -18],
    [-0.12, -0.04, 0],
  ),
  "knight-snare-cast": makeMotion(
    [0, 0.06, 0.12, 0.18],
    [0.01, 0.15],
    [17, 19, 18, 16],
    [-18, 14, 16, 12],
    [0, 3.08, 3.12, 2.9],
  ),
  "knight-cleave-windup": makeMotion(
    [0, 0.36, 0.78],
    NO_TRAIL,
    [8, -1, -5],
    [-6, -20, -22],
    [0.35, -0.95, -1.36],
  ),
  "knight-cleave-slam": makeMotion(
    [0, 0.06, 0.14, 0.24],
    [0.01, 0.22],
    [-5, 18, 27, 23],
    [-21, -8, 16, 17],
    [-1.36, 0.9, 1.98, 1.85],
    { gripX: 0, gripY: 1, counter: 0.18 },
  ),
  "knight-recover": makeMotion(
    [0, 0.22, 0.45],
    NO_TRAIL,
    [22, 16, 12],
    [16, 14, 12],
    [1.65, 1.05, 0.55],
  ),
  "knight-stagger": makeMotion(
    [0, 0.5, 1.0],
    NO_TRAIL,
    [14, 16, 14],
    [16, 18, 16],
    [1.95, 2.08, 1.95],
  ),
};

export const SHIELD_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "shield-idle": makeMotion(
    [0, 0.85, 1.7],
    NO_TRAIL,
    [16, 16.5, 16],
    [2, 0.5, 2],
    [0.08, 0.05, 0.08],
  ),
  "shield-advance": makeMotion(
    [0, 0.3, 0.6],
    NO_TRAIL,
    [18, 19, 18],
    [-1, -2.5, -1],
    [0.04, 0.02, 0.04],
  ),
  "shield-brace": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [20, 20, 20],
    [-2, -2.5, -2],
    [0.02, 0.02, 0.02],
  ),
  "shield-impact": makeMotion(
    [0, 0.07, 0.16, 0.26],
    NO_TRAIL,
    [20, 12, 15, 18],
    [-2, 1, -1, -2],
    [0.02, -0.24, -0.1, 0.02],
  ),
  "shield-bash-windup": makeMotion(
    [0, 0.24, 0.48],
    NO_TRAIL,
    [18, 9, 6],
    [-1, -2, -3],
    [0.05, -0.14, -0.22],
  ),
  "shield-bash-strike": makeMotion(
    [0, 0.08, 0.18, 0.28],
    [0.01, 0.22],
    [6, 28, 30, 22],
    [-3, -2, 0, 1],
    [-0.2, 0.16, 0.18, 0.08],
    { gripX: 1, gripY: 0, counter: 0.14 },
  ),
  "shield-guard-break": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [10, -8, -10],
    [4, 10, 12],
    [0.1, 0.82, 0.95],
  ),
};

const COMBAT_MASK: WeightedMask = {
  arm: 1,
  fore: 1,
  weapon: 1,
  torso: 0.45,
  hip: 0.35,
  head: 0.35,
  armBack: 0.65,
  foreBack: 0.55,
};

export function chanterCombatMotion(action: string) {
  return CHANTER_COMBAT_MOTIONS[action];
}
export function chanterCombatMask(): BoneMask {
  return COMBAT_MASK;
}

export function knightCombatMotion(action: string) {
  return KNIGHT_COMBAT_MOTIONS[action];
}
export function knightCombatMask(): BoneMask {
  return COMBAT_MASK;
}

export function shieldCombatMotion(action: string) {
  return SHIELD_COMBAT_MOTIONS[action];
}
export function shieldCombatMask(): BoneMask {
  return COMBAT_MASK;
}

const CLIP_DURATIONS: Record<string, number> = {
  "chanter-idle": 1.8,
  "chanter-chant-buff": 0.9,
  "chanter-chant-orbs": 0.72,
  "chanter-cast-release": 0.24,
  "chanter-hover-retreat": 0.7,
  "chanter-backlash": 0.7,
  "chanter-hurt": 0.2,
  "knight-idle": 1.7,
  "knight-march": 0.64,
  "knight-snare-prep": 0.56,
  "knight-snare-cast": 0.18,
  "knight-cleave-windup": 0.78,
  "knight-cleave-slam": 0.24,
  "knight-recover": 0.45,
  "knight-stagger": 1.0,
  "shield-idle": 1.7,
  "shield-advance": 0.6,
  "shield-brace": 0.9,
  "shield-impact": 0.26,
  "shield-bash-windup": 0.48,
  "shield-bash-strike": 0.28,
  "shield-guard-break": 0.9,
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

export function chanterClip(action: string, hipRest: number): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("chanter-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "chanter-idle") {
    add("hip", "y", [hipRest, hipRest - 2, hipRest]);
    add("torso", "rotation", [-0.04, 0, -0.04]);
    add("armBack", "rotation", [0.25, 0.36, 0.25]);
    add("foreBack", "rotation", [-0.4, -0.5, -0.4]);
  } else if (action === "chanter-chant-buff") {
    add("hip", "y", [hipRest - 3, hipRest - 7, hipRest - 3]);
    add("torso", "rotation", [-0.1, -0.18, -0.1]);
    add("head", "rotation", [-0.14, -0.22, -0.14]);
    add("armBack", "rotation", [-1.15, -1.35, -1.15]);
    add("foreBack", "rotation", [-0.35, -0.25, -0.35]);
    add("wingBack", "scaleX", [1, 1.24, 1]);
    add("wingFront", "scaleX", [1, 1.24, 1]);
  } else if (action === "chanter-chant-orbs") {
    add("hip", "y", [hipRest - 2, hipRest - 5, hipRest - 2]);
    add("torso", "rotation", [0.06, -0.06, 0.06]);
    add("head", "rotation", [0.04, 0.08, 0.04]);
    add("armBack", "rotation", [-0.75, -0.98, -0.75]);
    add("foreBack", "rotation", [-0.5, -0.65, -0.5]);
    add("wingBack", "scaleX", [1.06, 1.22, 1.06]);
    add("wingFront", "scaleX", [1.06, 1.22, 1.06]);
  } else if (action === "chanter-cast-release") {
    add("hip", "y", [hipRest - 4, hipRest - 1, hipRest]);
    add("torso", "rotation", [-0.14, 0.24, 0.14, 0]);
    add("head", "rotation", [-0.06, -0.1, 0]);
    add("armBack", "rotation", [-0.85, 0.45, 0.35, 0.25]);
    add("foreBack", "rotation", [-0.35, -0.45, -0.4]);
  } else if (action === "chanter-hover-retreat") {
    add("hip", "y", [hipRest - 2, hipRest - 5, hipRest - 2]);
    add("torso", "rotation", [-0.16, -0.22, -0.16]);
    add("armBack", "rotation", [0.45, 0.65, 0.45]);
  } else if (action === "chanter-backlash") {
    add("hip", "y", [hipRest + 4, hipRest + 7, hipRest + 4]);
    add("torso", "rotation", [-0.28, -0.34, -0.28]);
    add("head", "rotation", [0.22, 0.28, 0.22]);
    add("armBack", "rotation", [0.65, 0.85, 0.65]);
  } else if (action === "chanter-hurt") {
    add("torso", "rotation", [-0.24, 0.14, 0]);
    add("head", "rotation", [-0.2, 0.12, 0]);
  }
  return {
    name: `chanter:${action}`,
    duration: d,
    loop:
      action === "chanter-idle" ||
      action === "chanter-chant-buff" ||
      action === "chanter-chant-orbs" ||
      action === "chanter-hover-retreat" ||
      action === "chanter-backlash",
    tracks,
    transition: action === "chanter-cast-release" ? 0.03 : 0.07,
  };
}

export function knightClip(action: string, hipRest: number): Clip | undefined {
  if (action === "walk" || action === "run") {
    const fast = action === "run";
    const d = fast ? 0.5 : 0.72;
    const tracks: Track[] = [];
    const add = (bone: string, channel: Track["channel"], values: number[]) =>
      tracks.push(makeTrack(bone, channel, d, values));
    add("hip", "y", [hipRest + 2, hipRest - 1, hipRest + 2]);
    add("torso", "rotation", [
      fast ? 0.16 : 0.08,
      fast ? 0.2 : 0.1,
      fast ? 0.16 : 0.08,
    ]);
    add("head", "rotation", [fast ? -0.1 : -0.05, -0.08, fast ? -0.1 : -0.05]);
    return {
      name: `knight:${action}`,
      duration: d,
      loop: true,
      tracks,
      transition: 0.08,
    };
  }
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("knight-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "knight-idle") {
    add("hip", "y", [hipRest, hipRest + 1.5, hipRest]);
    add("torso", "rotation", [0.06, 0.09, 0.06]);
    add("head", "rotation", [-0.04, -0.06, -0.04]);
  } else if (action === "knight-march") {
    add("hip", "y", [hipRest + 2, hipRest - 1, hipRest + 2]);
    add("torso", "rotation", [0.12, 0.16, 0.12]);
  } else if (action === "knight-snare-prep") {
    add("hip", "y", [hipRest, hipRest - 4, hipRest - 6]);
    add("torso", "rotation", [-0.08, -0.18, -0.2]);
    add("head", "rotation", [0.06, 0.1, 0.12]);
  } else if (action === "knight-snare-cast") {
    add("hip", "y", [hipRest - 5, hipRest + 7, hipRest + 4]);
    add("torso", "rotation", [-0.15, 0.36, 0.24]);
    add("head", "rotation", [0.08, -0.16, -0.1]);
  } else if (action === "knight-cleave-windup") {
    add("hip", "y", [hipRest, hipRest + 3, hipRest + 5]);
    add("torso", "rotation", [0, -0.22, -0.34]);
    add("head", "rotation", [0, 0.14, 0.2]);
  } else if (action === "knight-cleave-slam") {
    add("hip", "y", [hipRest + 4, hipRest + 9, hipRest + 6]);
    add("torso", "rotation", [-0.32, 0.44, 0.36]);
    add("head", "rotation", [0.16, -0.2, -0.14]);
  } else if (action === "knight-recover") {
    add("hip", "y", [hipRest + 6, hipRest + 3, hipRest]);
    add("torso", "rotation", [0.34, 0.18, 0.06]);
  } else if (action === "knight-stagger") {
    add("hip", "y", [hipRest + 5, hipRest + 7, hipRest + 5]);
    add("torso", "rotation", [-0.24, -0.32, -0.24]);
    add("head", "rotation", [0.22, 0.28, 0.22]);
    add("armBack", "rotation", [0.55, 0.72, 0.55]);
  }
  return {
    name: `knight:${action}`,
    duration: d,
    loop:
      action === "knight-idle" ||
      action === "knight-march" ||
      action === "knight-stagger",
    tracks,
    transition:
      action === "knight-cleave-slam" || action === "knight-snare-cast"
        ? 0.025
        : 0.07,
  };
}

export function shieldClip(action: string, hipRest: number): Clip | undefined {
  if (action === "walk" || action === "run") {
    const fast = action === "run";
    const d = fast ? 0.52 : 0.7;
    const tracks: Track[] = [];
    const add = (bone: string, channel: Track["channel"], values: number[]) =>
      tracks.push(makeTrack(bone, channel, d, values));
    add("hip", "y", [hipRest + 2, hipRest, hipRest + 2]);
    add("torso", "rotation", [
      fast ? 0.16 : 0.1,
      fast ? 0.2 : 0.12,
      fast ? 0.16 : 0.1,
    ]);
    add("head", "rotation", [-0.08, -0.1, -0.08]);
    return {
      name: `shield:${action}`,
      duration: d,
      loop: true,
      tracks,
      transition: 0.08,
    };
  }
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("shield-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "shield-idle" || action === "shield-brace") {
    add("hip", "y", [hipRest + 2, hipRest + 3.5, hipRest + 2]);
    add("torso", "rotation", [0.1, 0.13, 0.1]);
    add("head", "rotation", [-0.06, -0.08, -0.06]);
  } else if (action === "shield-advance") {
    add("hip", "y", [hipRest + 3, hipRest + 1, hipRest + 3]);
    add("torso", "rotation", [0.15, 0.19, 0.15]);
  } else if (action === "shield-impact") {
    add("hip", "x", [0, -6, -3, 0]);
    add("hip", "y", [hipRest + 2, hipRest + 5, hipRest + 3, hipRest + 2]);
    add("torso", "rotation", [0.1, -0.16, -0.06, 0.08]);
    add("head", "rotation", [-0.06, 0.12, 0.04, -0.05]);
  } else if (action === "shield-bash-windup") {
    add("hip", "x", [0, -4, -6]);
    add("hip", "y", [hipRest + 2, hipRest + 5, hipRest + 6]);
    add("torso", "rotation", [0.06, -0.14, -0.2]);
  } else if (action === "shield-bash-strike") {
    add("hip", "x", [-5, 7, 5, 0]);
    add("hip", "y", [hipRest + 5, hipRest + 2, hipRest + 3]);
    add("torso", "rotation", [-0.15, 0.34, 0.24, 0.1]);
    add("head", "rotation", [0.1, -0.18, -0.12, -0.04]);
  } else if (action === "shield-guard-break") {
    add("hip", "x", [-4, -8, -4]);
    add("hip", "y", [hipRest + 4, hipRest + 7, hipRest + 4]);
    add("torso", "rotation", [-0.28, -0.38, -0.28]);
    add("head", "rotation", [0.24, 0.32, 0.24]);
    add("armBack", "rotation", [0.65, 0.85, 0.65]);
  }
  return {
    name: `shield:${action}`,
    duration: d,
    loop:
      action === "shield-idle" ||
      action === "shield-advance" ||
      action === "shield-brace" ||
      action === "shield-guard-break",
    tracks,
    transition:
      action === "shield-bash-strike" || action === "shield-impact"
        ? 0.025
        : 0.065,
  };
}

export function archetypeFootOffset(
  move: MovePose,
  side: number,
  weight: number,
  out: Point,
) {
  const act = move.id;
  if (act === "knight-cleave-slam" || act === "shield-bash-strike") {
    const s = clamp(weight);
    out.x += (side ? 10 : -8) * s;
    out.y += (side ? -4 : 4) * s;
  }
}
