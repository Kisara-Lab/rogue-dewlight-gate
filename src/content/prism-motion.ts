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

export const PRISM_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "prism-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [14, 15, 14],
    [7, 4, 7],
    [-0.18, -0.1, -0.18],
  ),
  "prism-glide": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [12, 14, 12],
    [6, 3, 6],
    [-0.36, -0.44, -0.36],
  ),
  "prism-deploy-warn": makeMotion(
    [0, 0.27, 0.54],
    NO_TRAIL,
    [10, 14, 15],
    [-12, -24, -28],
    [-0.22, 0.04, 0.12],
  ),
  "prism-deploy": makeMotion(
    [0, 0.08, 0.19, 0.28],
    [0.02, 0.22],
    [14, 26, 23, 14],
    [-26, 2, 7, 5],
    [0.12, 1.05, 0.72, -0.05],
  ),
  "prism-beam-warn": makeMotion(
    [0, 0.44, 0.88],
    NO_TRAIL,
    [12, 19, 22],
    [-14, -18, -20],
    [0.85, 1.38, 1.48],
  ),
  "prism-beam": makeMotion(
    [0, 0.07, 0.18, 0.28],
    [0.01, 0.22],
    [22, 30, 28, 16],
    [-20, -14, -10, 4],
    [1.48, 1.56, 1.5, 0.1],
  ),
  "prism-blink": makeMotion(
    [0, 0.12, 0.24],
    [0.01, 0.2],
    [10, 24, 14],
    [-8, 6, 4],
    [-0.45, 0.85, -0.15],
  ),
  "prism-stagger": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [-4, -7, -4],
    [15, 18, 15],
    [-0.95, -1.1, -0.95],
  ),
  "prism-bound": makeMotion(
    [0, 0.4, 0.8],
    NO_TRAIL,
    [6, 4, 6],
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
  armBack: 0.65,
  foreBack: 0.55,
};

export function prismCombatMotion(action: string) {
  return PRISM_COMBAT_MOTIONS[action];
}

export function prismCombatMask(): BoneMask {
  return COMBAT_MASK;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "prism-idle": 1.8,
  "prism-glide": 0.9,
  "prism-deploy-warn": 0.54,
  "prism-deploy": 0.28,
  "prism-beam-warn": 0.88,
  "prism-beam": 0.28,
  "prism-blink": 0.24,
  "prism-stagger": 0.9,
  "prism-bound": 0.8,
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

export function prismClip(action: string, hipRest: number): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("prism-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "prism-idle" || action === "prism-glide") {
    const tilt = action === "prism-glide" ? 0.14 : 0.04;
    add("hip", "y", [hipRest, hipRest - 3, hipRest]);
    add("torso", "rotation", [tilt, tilt + 0.04, tilt]);
    add("head", "rotation", [-0.03, -0.06, -0.03]);
  } else if (action === "prism-deploy-warn") {
    add("hip", "y", [hipRest, hipRest - 5, hipRest - 7]);
    add("torso", "rotation", [0.02, -0.14, -0.18]);
    add("armBack", "rotation", [0.3, 1.15, 1.38]);
  } else if (action === "prism-deploy") {
    add("hip", "y", [hipRest - 6, hipRest + 2, hipRest, hipRest]);
    add("torso", "rotation", [-0.14, 0.22, 0.12, 0.04]);
  } else if (action === "prism-beam-warn") {
    add("hip", "x", [-2, -6, -8]);
    add("hip", "y", [hipRest, hipRest - 3, hipRest - 4]);
    add("torso", "rotation", [-0.04, -0.16, -0.22]);
    add("head", "rotation", [0.02, 0.08, 0.1]);
  } else if (action === "prism-beam") {
    add("hip", "x", [-7, 4, 2, 0]);
    add("hip", "y", [hipRest - 3, hipRest + 3, hipRest + 1, hipRest]);
    add("torso", "rotation", [-0.18, 0.28, 0.16, 0.04]);
  } else if (action === "prism-blink") {
    add("torso", "rotation", [0.24, 0.42, 0.12]);
    add("hip", "y", [hipRest - 4, hipRest - 8, hipRest]);
  } else if (action === "prism-stagger") {
    add("hip", "y", [hipRest + 5, hipRest + 8, hipRest + 5]);
    add("torso", "rotation", [-0.32, -0.4, -0.32]);
    add("head", "rotation", [0.26, 0.34, 0.26]);
  } else if (action === "prism-bound") {
    add("hip", "y", [hipRest + 4, hipRest + 6, hipRest + 4]);
    add("torso", "rotation", [0.16, 0.22, 0.16]);
  }
  return {
    name: `prism:${action}`,
    duration: d,
    loop:
      action === "prism-idle" ||
      action === "prism-glide" ||
      action === "prism-stagger" ||
      action === "prism-bound",
    tracks,
    transition:
      action === "prism-deploy" ||
      action === "prism-beam" ||
      action === "prism-blink"
        ? 0.025
        : 0.075,
  };
}

/** Graceful optical hover float and overheat shudder. */
export function prismBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const velocity = clamp((input.vx * input.facing) / 260, -1, 1);
  pose.hip.y += Math.sin(input.clock * 2.6) * 2.1 * (1 - combat.weight * 0.45);
  pose.torso.rotation += velocity * 0.18 * (1 - reaction);
  pose.head.rotation -= velocity * 0.07;
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.13 * side;
  }
}
