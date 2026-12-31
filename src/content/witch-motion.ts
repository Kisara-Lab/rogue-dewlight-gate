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

export const WITCH_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "witch-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [14, 15, 14],
    [8, 5, 8],
    [-0.16, -0.1, -0.16],
  ),
  "witch-float": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [11, 13, 11],
    [7, 4, 7],
    [-0.32, -0.4, -0.32],
  ),
  "witch-fireball-warn": makeMotion(
    [0, 0.31, 0.62],
    NO_TRAIL,
    [12, 18, 20],
    [-12, -16, -18],
    [-0.35, -0.48, -0.55],
  ),
  "witch-fireball-cast": makeMotion(
    [0, 0.08, 0.18, 0.28],
    [0.01, 0.22],
    [20, 29, 25, 16],
    [-18, -6, 0, 6],
    [-0.55, 0.72, 0.45, -0.1],
  ),
  "witch-bind-warn": makeMotion(
    [0, 0.42, 0.85],
    NO_TRAIL,
    [15, 17, 15],
    [-22, -26, -24],
    [-0.1, 0.04, -0.04],
  ),
  "witch-bind-cast": makeMotion(
    [0, 0.09, 0.2, 0.28],
    [0.01, 0.22],
    [15, 24, 22, 15],
    [-24, 4, 8, 6],
    [-0.04, 0.95, 0.75, 0.15],
  ),
  "witch-explosion-warn": makeMotion(
    [0, 0.72, 1.45],
    NO_TRAIL,
    [10, 12, 10],
    [-26, -32, -30],
    [0.02, -0.02, 0],
  ),
  "witch-explosion-cast": makeMotion(
    [0, 0.08, 0.2, 0.28],
    [0.01, 0.24],
    [10, 27, 25, 16],
    [-30, 8, 12, 6],
    [0, 1.25, 0.9, 0.1],
  ),
  "witch-stagger": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [-4, -7, -4],
    [14, 17, 14],
    [-0.85, -1.02, -0.85],
  ),
  "witch-bound": makeMotion(
    [0, 0.4, 0.8],
    NO_TRAIL,
    [6, 4, 6],
    [12, 14, 12],
    [0.45, 0.58, 0.45],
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

export function witchCombatMotion(action: string) {
  return WITCH_COMBAT_MOTIONS[action];
}

export function witchCombatMask(): BoneMask {
  return COMBAT_MASK;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "witch-idle": 1.8,
  "witch-float": 0.9,
  "witch-fireball-warn": 0.62,
  "witch-fireball-cast": 0.28,
  "witch-bind-warn": 0.85,
  "witch-bind-cast": 0.28,
  "witch-explosion-warn": 1.45,
  "witch-explosion-cast": 0.28,
  "witch-stagger": 0.9,
  "witch-bound": 0.8,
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

export function witchClip(action: string, hipRest: number): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("witch-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));
  if (action === "witch-idle") {
    add("hip", "y", [hipRest, hipRest - 2.5, hipRest]);
    add("torso", "rotation", [-0.04, 0.01, -0.04]);
    add("armBack", "rotation", [0.25, 0.36, 0.25]);
    add("foreBack", "rotation", [-0.45, -0.55, -0.45]);
  } else if (action === "witch-float") {
    add("hip", "y", [hipRest - 1, hipRest - 4, hipRest - 1]);
    add("torso", "rotation", [0.1, 0.16, 0.1]);
    add("head", "rotation", [-0.06, -0.1, -0.06]);
    add("armBack", "rotation", [0.55, 0.72, 0.55]);
  } else if (action === "witch-fireball-warn") {
    add("hip", "y", [hipRest - 2, hipRest - 5, hipRest - 2]);
    add("torso", "rotation", [-0.08, -0.2, -0.24]);
    add("head", "rotation", [0.06, 0.14, 0.16]);
    add("armBack", "rotation", [-0.85, -1.05, -1.1]);
  } else if (action === "witch-fireball-cast") {
    add("hip", "x", [-3, 6, 3, 0]);
    add("hip", "y", [hipRest - 3, hipRest + 1, hipRest]);
    add("torso", "rotation", [-0.2, 0.3, 0.16, 0]);
    add("armBack", "rotation", [-1.0, 0.55, 0.35, 0.2]);
  } else if (action === "witch-bind-warn") {
    add("hip", "y", [hipRest - 3, hipRest - 8, hipRest - 5]);
    add("torso", "rotation", [-0.1, -0.18, -0.14]);
    add("head", "rotation", [-0.1, -0.18, -0.14]);
    add("armBack", "rotation", [-1.25, -1.45, -1.35]);
    add("foreBack", "rotation", [-0.25, -0.18, -0.25]);
  } else if (action === "witch-bind-cast") {
    add("hip", "y", [hipRest - 5, hipRest + 3, hipRest]);
    add("torso", "rotation", [-0.12, 0.28, 0.14, 0]);
    add("head", "rotation", [0.06, -0.14, 0]);
  } else if (action === "witch-explosion-warn") {
    add("hip", "y", [hipRest - 4, hipRest - 11, hipRest - 9]);
    add("torso", "rotation", [-0.16, -0.28, -0.22]);
    add("head", "rotation", [-0.14, -0.24, -0.2]);
    add("armBack", "rotation", [-1.55, -1.85, -1.7]);
    add("foreBack", "rotation", [-0.2, -0.15, -0.2]);
  } else if (action === "witch-explosion-cast") {
    add("hip", "y", [hipRest - 9, hipRest + 6, hipRest + 2, hipRest]);
    add("torso", "rotation", [-0.22, 0.42, 0.22, 0.04]);
    add("head", "rotation", [-0.16, 0.2, 0.06, 0]);
    add("armBack", "rotation", [-1.7, 0.8, 0.5, 0.25]);
  } else if (action === "witch-stagger") {
    add("hip", "y", [hipRest + 4, hipRest + 7, hipRest + 4]);
    add("torso", "rotation", [-0.3, -0.4, -0.3]);
    add("head", "rotation", [0.24, 0.32, 0.24]);
    add("armBack", "rotation", [0.65, 0.85, 0.65]);
  } else if (action === "witch-bound") {
    add("hip", "y", [hipRest + 3, hipRest + 5, hipRest + 3]);
    add("torso", "rotation", [0.16, 0.22, 0.16]);
  }
  return {
    name: `witch:${action}`,
    duration: d,
    loop:
      action === "witch-idle" ||
      action === "witch-float" ||
      action === "witch-stagger" ||
      action === "witch-bound",
    tracks,
    transition:
      action === "witch-fireball-cast" ||
      action === "witch-bind-cast" ||
      action === "witch-explosion-cast"
        ? 0.03
        : 0.075,
  };
}

/** Rift Witch Shamu buoyant levitation, flowing cape sway, and astral spell elevation. */
export function witchBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const velocity = clamp((input.vx * input.facing) / 300, -1, 1);
  pose.hip.y += Math.sin(input.clock * 2.5) * 1.9 * (1 - combat.weight * 0.45);
  pose.torso.rotation += velocity * 0.12 * (1 - reaction);
  pose.head.rotation -= velocity * 0.06;
  const cast = clamp(input.castCharge ?? 0, 0, 1);
  if (cast > 0.04 && reaction < 0.35) {
    const wave = input.reduced ? 0 : Math.sin(input.clock * 6.4);
    pose.hip.y -= cast * 4.2 + wave * 1.4 * cast;
    pose.cape.rotation -= 0.14 * cast + wave * 0.08 * cast;
  }
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.12 * side;
  }
}
