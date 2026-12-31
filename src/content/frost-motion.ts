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

export const FROST_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "frost-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [13, 14, 13],
    [10, 8, 10],
    [-0.36, -0.3, -0.36],
  ),
  "frost-sweep-warn": makeMotion(
    [0, 0.28, 0.56],
    NO_TRAIL,
    [10, -4, -10],
    [4, -8, -12],
    [-0.5, -1.25, -1.45],
  ),
  "frost-sweep": makeMotion(
    [0, 0.08, 0.19, 0.28],
    [0.02, 0.22],
    [-10, 29, 32, 18],
    [-10, 4, 8, 10],
    [-1.4, 1.48, 1.72, 0.3],
  ),
  "frost-pillar-warn": makeMotion(
    [0, 0.32, 0.65],
    NO_TRAIL,
    [14, 12, 10],
    [-8, -28, -32],
    [-0.12, -0.02, 0.04],
  ),
  "frost-pillar": makeMotion(
    [0, 0.08, 0.18, 0.26],
    [0.01, 0.2],
    [12, 16, 15, 13],
    [-30, 14, 16, 10],
    [0.04, 0.12, 0.08, -0.25],
  ),
  "frost-slam-warn": makeMotion(
    [0, 0.42, 0.82],
    NO_TRAIL,
    [8, -6, -12],
    [-12, -30, -34],
    [-0.6, -1.85, -2.15],
  ),
  "frost-slam": makeMotion(
    [0, 0.07, 0.17, 0.34],
    [0.01, 0.24],
    [-10, 28, 26, 18],
    [-32, 18, 22, 14],
    [-2.1, 1.65, 1.82, 0.5],
  ),
  "frost-stagger": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [-4, -7, -4],
    [14, 17, 14],
    [-1.1, -1.25, -1.1],
  ),
  "frost-bound": makeMotion(
    [0, 0.4, 0.8],
    NO_TRAIL,
    [6, 4, 6],
    [14, 16, 14],
    [0.35, 0.46, 0.35],
  ),
};

const COMBAT_MASK: WeightedMask = {
  arm: 1,
  fore: 1,
  weapon: 1,
  torso: 0.45,
  hip: 0.35,
  head: 0.35,
  armBack: 0.9,
  foreBack: 0.85,
};

export function frostCombatMotion(action: string) {
  return FROST_COMBAT_MOTIONS[action];
}

export function frostCombatMask(): BoneMask {
  return COMBAT_MASK;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "frost-idle": 1.8,
  "frost-sweep-warn": 0.56,
  "frost-sweep": 0.28,
  "frost-pillar-warn": 0.65,
  "frost-pillar": 0.26,
  "frost-slam-warn": 0.82,
  "frost-slam": 0.34,
  "frost-stagger": 0.9,
  "frost-bound": 0.8,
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

export function frostClip(action: string, hipRest: number): Clip | undefined {
  if (action === "walk" || action === "run") {
    const fast = action === "run";
    const d = fast ? 0.52 : 0.76;
    const tracks: Track[] = [];
    const add = (bone: string, channel: Track["channel"], values: number[]) =>
      tracks.push(makeTrack(bone, channel, d, values));
    add("hip", "y", [hipRest + 2, hipRest - 1, hipRest + 2]);
    add("torso", "rotation", [
      fast ? 0.14 : 0.07,
      fast ? 0.19 : 0.1,
      fast ? 0.14 : 0.07,
    ]);
    add("head", "rotation", [-0.06, -0.09, -0.06]);
    return {
      name: `frost:${action}`,
      duration: d,
      loop: true,
      tracks,
      transition: 0.08,
    };
  }
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("frost-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "frost-idle") {
    add("hip", "y", [hipRest, hipRest + 2, hipRest]);
    add("torso", "rotation", [0.04, 0.08, 0.04]);
    add("head", "rotation", [-0.03, -0.05, -0.03]);
  } else if (action === "frost-sweep-warn") {
    add("hip", "x", [-2, -7, -9]);
    add("hip", "y", [hipRest, hipRest + 4, hipRest + 6]);
    add("torso", "rotation", [0.02, -0.22, -0.3]);
    add("head", "rotation", [0.04, 0.14, 0.18]);
  } else if (action === "frost-sweep") {
    add("hip", "x", [-8, 10, 8, 2]);
    add("hip", "y", [hipRest + 5, hipRest + 2, hipRest + 3, hipRest]);
    add("torso", "rotation", [-0.26, 0.36, 0.28, 0.06]);
    add("head", "rotation", [0.12, -0.16, -0.1, 0]);
  } else if (action === "frost-pillar-warn") {
    add("hip", "y", [hipRest, hipRest - 4, hipRest - 6]);
    add("torso", "rotation", [-0.04, -0.14, -0.18]);
    add("head", "rotation", [-0.04, -0.1, -0.12]);
  } else if (action === "frost-pillar") {
    add("hip", "y", [hipRest - 5, hipRest + 8, hipRest + 4, hipRest]);
    add("torso", "rotation", [-0.14, 0.22, 0.16, 0.04]);
    add("head", "rotation", [0.06, -0.1, 0]);
  } else if (action === "frost-slam-warn") {
    add("hip", "y", [hipRest, hipRest - 5, hipRest - 7]);
    add("torso", "rotation", [-0.06, -0.28, -0.36]);
    add("head", "rotation", [0.04, 0.16, 0.2]);
  } else if (action === "frost-slam") {
    add("hip", "y", [hipRest - 6, hipRest + 11, hipRest + 8, hipRest + 2]);
    add("torso", "rotation", [-0.34, 0.48, 0.36, 0.1]);
    add("head", "rotation", [0.16, -0.2, -0.12, 0]);
  } else if (action === "frost-stagger") {
    add("hip", "y", [hipRest + 5, hipRest + 8, hipRest + 5]);
    add("torso", "rotation", [-0.28, -0.38, -0.28]);
    add("head", "rotation", [0.24, 0.32, 0.24]);
  } else if (action === "frost-bound") {
    add("hip", "y", [hipRest + 4, hipRest + 6, hipRest + 4]);
    add("torso", "rotation", [0.16, 0.22, 0.16]);
  }
  return {
    name: `frost:${action}`,
    duration: d,
    loop:
      action === "frost-idle" ||
      action === "frost-stagger" ||
      action === "frost-bound",
    tracks,
    transition:
      action === "frost-sweep" ||
      action === "frost-pillar" ||
      action === "frost-slam"
        ? 0.025
        : 0.075,
  };
}

/** Heavy bronze-ice automaton chassis poise & chilling impact shudder. */
export function frostBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const velocity = clamp((input.vx * input.facing) / 280, -1, 1);
  pose.hip.y += Math.sin(input.clock * 2.2) * 1.3 * (1 - combat.weight * 0.5);
  pose.torso.rotation += velocity * 0.14 * (1 - reaction);
  pose.head.rotation -= velocity * 0.05;
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.1 * side;
  }
}
