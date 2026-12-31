import type { Pose } from "@kisara-lab/action-a";
import {
  clamp,
  type ActorInput,
  type ActorState,
  type BoneMask,
  type Clip,
  type CombatMotionDefinition,
  type Track,
  type WeightedMask,
} from "@kisara-lab/action-a";

function makeMotion(
  ts: number[],
  trail: readonly [number, number],
  xs: number[],
  ys: number[],
  angles: number[],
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
    airborne: { gripX: 0, gripY: 0, counter: 0 },
  };
}

const NO_TRAIL: readonly [number, number] = [1, -1];

export const CHIME_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "chime-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [13, 15, 13],
    [6, 3, 6],
    [-0.28, -0.2, -0.28],
  ),
  "chime-hover": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [11, 13, 11],
    [5, 2, 5],
    [-0.42, -0.5, -0.42],
  ),
  "chime-drop-warn": makeMotion(
    [0, 0.28, 0.56],
    NO_TRAIL,
    [10, 8, 6],
    [-12, -24, -28],
    [-0.35, -0.1, 0.05],
  ),
  "chime-drop": makeMotion(
    [0, 0.08, 0.19, 0.3],
    [0.02, 0.22],
    [8, 26, 24, 14],
    [-24, 4, 8, 6],
    [0.05, 1.25, 0.9, 0.1],
  ),
  "chime-dive-warn": makeMotion(
    [0, 0.31, 0.62],
    NO_TRAIL,
    [8, -6, -12],
    [-14, -22, -26],
    [-0.75, -1.65, -1.85],
  ),
  "chime-dive": makeMotion(
    [0, 0.1, 0.26, 0.44],
    [0.02, 0.36],
    [-10, 28, 30, 16],
    [-20, 8, 6, 4],
    [-1.7, 0.45, 0.62, -0.2],
  ),
  "chime-chord-warn": makeMotion(
    [0, 0.39, 0.78],
    NO_TRAIL,
    [12, 14, 12],
    [-20, -32, -30],
    [-0.08, 0.04, 0],
  ),
  "chime-chord": makeMotion(
    [0, 0.08, 0.2, 0.3],
    [0.01, 0.24],
    [12, 24, 22, 14],
    [-28, 10, 12, 6],
    [0, 1.05, 0.78, -0.15],
  ),
  "chime-crash": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [-2, -6, -2],
    [16, 19, 16],
    [-1.15, -1.28, -1.15],
  ),
  "chime-bound": makeMotion(
    [0, 0.4, 0.8],
    NO_TRAIL,
    [7, 5, 7],
    [13, 15, 13],
    [0.42, 0.54, 0.42],
  ),
};

const COMBAT_MASK: WeightedMask = {
  arm: 1,
  fore: 1,
  weapon: 1,
  torso: 0.45,
  hip: 0.35,
  head: 0.35,
  armBack: 0.7,
  foreBack: 0.6,
};

export function chimeCombatMotion(action: string) {
  return CHIME_COMBAT_MOTIONS[action];
}

export function chimeCombatMask(): BoneMask {
  return COMBAT_MASK;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "chime-idle": 1.8,
  "chime-hover": 0.9,
  "chime-drop-warn": 0.56,
  "chime-drop": 0.3,
  "chime-dive-warn": 0.62,
  "chime-dive": 0.44,
  "chime-chord-warn": 0.78,
  "chime-chord": 0.3,
  "chime-crash": 0.9,
  "chime-bound": 0.8,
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

export function chimeClip(action: string, hipRest: number): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("chime-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "chime-idle" || action === "chime-hover") {
    const sway = action === "chime-hover" ? 0.14 : 0.06;
    add("hip", "y", [hipRest, hipRest - 3, hipRest]);
    add("torso", "rotation", [sway, sway + 0.05, sway]);
    add("head", "rotation", [-0.04, -0.07, -0.04]);
    add("wingBack", "rotation", [-0.14, 0.2, -0.14]);
    add("wingFront", "rotation", [0.16, -0.18, 0.16]);
  } else if (action === "chime-drop-warn") {
    add("hip", "y", [hipRest, hipRest - 5, hipRest - 7]);
    add("torso", "rotation", [0.02, -0.14, -0.2]);
    add("armBack", "rotation", [0.3, 1.15, 1.4]);
    add("wingBack", "scaleX", [1, 1.16, 1.24]);
    add("wingFront", "scaleX", [1, 1.16, 1.24]);
  } else if (action === "chime-drop") {
    add("hip", "y", [hipRest - 6, hipRest + 2, hipRest, hipRest]);
    add("torso", "rotation", [-0.16, 0.24, 0.12, 0.04]);
    add("wingBack", "rotation", [0.22, -0.24, -0.08, 0]);
  } else if (action === "chime-dive-warn") {
    add("hip", "x", [-2, -8, -10]);
    add("hip", "y", [hipRest, hipRest - 6, hipRest - 8]);
    add("torso", "rotation", [-0.08, -0.34, -0.44]);
    add("head", "rotation", [0.06, 0.22, 0.26]);
    add("wingBack", "scaleX", [1, 0.84, 0.78]);
    add("wingFront", "scaleX", [1, 0.84, 0.78]);
  } else if (action === "chime-dive") {
    add("hip", "x", [-6, 12, 10, 2]);
    add("hip", "y", [hipRest - 4, hipRest + 4, hipRest + 2, hipRest]);
    add("torso", "rotation", [0.58, 0.76, 0.62, 0.16]);
    add("head", "rotation", [-0.28, -0.34, -0.24, -0.05]);
    add("wingBack", "rotation", [-0.42, -0.52, -0.35, -0.1]);
  } else if (action === "chime-chord-warn") {
    add("hip", "y", [hipRest, hipRest - 6, hipRest - 9]);
    add("torso", "rotation", [-0.06, -0.18, -0.22]);
    add("armBack", "rotation", [0.4, 1.5, 1.85]);
    add("wingBack", "scaleX", [1, 1.22, 1.32]);
    add("wingFront", "scaleX", [1, 1.22, 1.32]);
  } else if (action === "chime-chord") {
    add("hip", "y", [hipRest - 7, hipRest + 5, hipRest + 2, hipRest]);
    add("torso", "rotation", [-0.2, 0.34, 0.18, 0.04]);
    add("wingBack", "rotation", [0.3, -0.28, -0.1, 0]);
  } else if (action === "chime-crash") {
    add("hip", "y", [hipRest + 10, hipRest + 13, hipRest + 10]);
    add("torso", "rotation", [-0.36, -0.44, -0.36]);
    add("head", "rotation", [0.28, 0.36, 0.28]);
    add("wingBack", "rotation", [0.45, 0.55, 0.45]);
    add("wingBack", "scaleX", [0.76, 0.72, 0.76]);
    add("wingFront", "scaleX", [0.76, 0.72, 0.76]);
  } else if (action === "chime-bound") {
    add("hip", "y", [hipRest + 4, hipRest + 6, hipRest + 4]);
    add("torso", "rotation", [0.16, 0.22, 0.16]);
    add("wingBack", "scaleX", [0.82, 0.78, 0.82]);
  }
  return {
    name: `chime:${action}`,
    duration: d,
    loop:
      action === "chime-idle" ||
      action === "chime-hover" ||
      action === "chime-crash" ||
      action === "chime-bound",
    tracks,
    transition:
      action === "chime-drop" ||
      action === "chime-dive" ||
      action === "chime-chord"
        ? 0.025
        : 0.075,
  };
}

/** Graceful chime-wing beat and grounded crash compression. */
export function chimeBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const crashed = input.action === "chime-crash";
  const velocity = clamp((input.vx * input.facing) / 260, -1, 1);
  if (!crashed) {
    const flap = Math.sin(input.clock * 7.8) * 0.26 * (1 - combat.weight * 0.4);
    pose.hip.y +=
      Math.sin(input.clock * 3.1) * 2.1 * (1 - combat.weight * 0.45);
    pose.torso.rotation += velocity * 0.22 * (1 - reaction);
    pose.head.rotation -= velocity * 0.08;
    if (pose.wingBack) pose.wingBack.rotation += flap;
    if (pose.wingFront) pose.wingFront.rotation -= flap * 0.85;
  } else {
    pose.hip.y += Math.sin(input.clock * 6) * 0.8;
  }
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.14 * side;
  }
}
