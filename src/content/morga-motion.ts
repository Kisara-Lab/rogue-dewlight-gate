import type { Pose } from "@kisara-lab/action-a";
import {
  clamp,
  type ActorInput,
  type ActorState,
  type BoneMask,
  type Clip,
  type CombatMotionDefinition,
  type MovePose,
  type Track,
  type WeightedMask,
} from "@kisara-lab/action-a";

/** Zero-Phaser Action-A combat IK paths, clips, Titan body dynamics, and
 *  heavy footwork for B2 Boss Forge Lord Morga (`morga`). */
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

export const MORGA_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  "morga-sleep": makeMotion(
    [0, 1.2, 2.4],
    NO_TRAIL,
    [16, 16, 16],
    [22, 24, 22],
    [0.24, 0.28, 0.24],
  ),
  "morga-intro": makeMotion(
    [0, 0.45, 0.95],
    NO_TRAIL,
    [16, 20, 18],
    [22, 6, 12],
    [0.25, -0.35, -0.32],
  ),
  "morga-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [18, 20, 18],
    [14, 11, 14],
    [-0.38, -0.32, -0.38],
  ),
  "morga-march": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [16, 20, 16],
    [12, 8, 12],
    [-0.44, -0.3, -0.44],
  ),
  "morga-hammer-warn": makeMotion(
    [0, 0.38, 0.78],
    NO_TRAIL,
    [14, -8, -16],
    [-8, -42, -48],
    [-0.5, -2.15, -2.42],
  ),
  "morga-hammer-slam": makeMotion(
    [0, 0.08, 0.2, 0.34],
    [0.01, 0.26],
    [-14, 38, 34, 22],
    [-44, 26, 30, 18],
    [-2.35, 1.75, 1.92, 0.48],
  ),
  "morga-sweep-warn": makeMotion(
    [0, 0.36, 0.72],
    NO_TRAIL,
    [12, -16, -24],
    [6, 12, 16],
    [-0.4, 2.15, 2.38],
  ),
  "morga-chain-sweep": makeMotion(
    [0, 0.08, 0.19, 0.32],
    [0.02, 0.25],
    [-22, 42, 46, 22],
    [14, 8, 12, 14],
    [2.32, -1.68, -1.85, -0.32],
  ),
  "morga-pillars-warn": makeMotion(
    [0, 0.42, 0.85],
    NO_TRAIL,
    [18, 14, 12],
    [-12, -40, -46],
    [-0.12, -0.04, 0.05],
  ),
  "morga-pillars-cast": makeMotion(
    [0, 0.09, 0.22, 0.42],
    [0.02, 0.24],
    [12, 22, 20, 18],
    [-42, 24, 28, 16],
    [0.04, 0.14, 0.1, -0.25],
  ),
  "morga-meteor-warn": makeMotion(
    [0, 0.36, 0.74],
    NO_TRAIL,
    [12, -10, -16],
    [-10, -40, -48],
    [-0.6, -2.18, -2.48],
  ),
  "morga-meteor-cleave": makeMotion(
    [0, 0.18, 0.4, 0.56],
    [0.04, 0.46],
    [-14, 12, 40, 24],
    [-46, -42, 28, 18],
    [-2.42, -1.6, 1.85, 0.45],
    { gripX: 4, gripY: -8, counter: -0.22 },
  ),
  "morga-beam-warn": makeMotion(
    [0, 0.45, 0.92],
    NO_TRAIL,
    [18, 28, 32],
    [-4, -12, -14],
    [0.45, 1.42, 1.56],
  ),
  "morga-rift-beam": makeMotion(
    [0, 0.3, 0.62, 0.92],
    [0.02, 0.86],
    [32, 36, 36, 26],
    [-14, -12, -12, -4],
    [1.56, 1.58, 1.55, 1.2],
  ),
  "morga-awaken": makeMotion(
    [0, 0.4, 0.75, 1.05],
    [0.12, 0.75],
    [14, -18, 22, 18],
    [10, -34, -18, 12],
    [-0.4, -2.1, -0.75, -0.36],
  ),
  "morga-chain-broken": makeMotion(
    [0, 0.65, 1.3],
    NO_TRAIL,
    [4, 2, 4],
    [28, 32, 28],
    [0.95, 1.08, 0.95],
  ),
  "morga-bound": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [10, 8, 10],
    [20, 22, 20],
    [0.35, 0.45, 0.35],
  ),
  "morga-recover": makeMotion(
    [0, 0.3, 0.62],
    NO_TRAIL,
    [24, 16, 18],
    [22, 16, 14],
    [0.48, -0.15, -0.38],
  ),
};

export function morgaCombatMotion(action: string) {
  return MORGA_COMBAT_MOTIONS[action];
}

export function morgaCombatMask(
  age: number,
  _moving: boolean,
  out: WeightedMask,
  action = "morga-idle",
): BoneMask {
  const pulse = Math.sin(clamp(age / 0.25) * Math.PI);
  const hip = typeof out.hip === "object" ? out.hip : (out.hip = {});
  const stationary =
    action === "morga-sleep" || action === "morga-chain-broken";
  hip.x = stationary ? 0.85 : 0.62;
  hip.y = stationary ? 0.94 : 0.72 + pulse * 0.18;
  hip.rotation = 0.75;
  hip.scaleX = hip.scaleY = hip.alpha = 1;
  out.root = 1;
  out.torso = 0.88;
  out.head = 0.82;
  out.arm = 1;
  out.fore = 1;
  out.weapon = 1;
  out.armBack = 0.96;
  out.foreBack = 0.92;
  return out;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "morga-sleep": 2.4,
  "morga-intro": 0.95,
  "morga-idle": 1.8,
  "morga-march": 0.9,
  "morga-hammer-warn": 0.78,
  "morga-hammer-slam": 0.34,
  "morga-sweep-warn": 0.72,
  "morga-chain-sweep": 0.32,
  "morga-pillars-warn": 0.85,
  "morga-pillars-cast": 0.42,
  "morga-meteor-warn": 0.74,
  "morga-meteor-cleave": 0.56,
  "morga-beam-warn": 0.92,
  "morga-rift-beam": 0.92,
  "morga-awaken": 1.05,
  "morga-chain-broken": 1.3,
  "morga-bound": 0.9,
  "morga-recover": 0.62,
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

export function morgaClip(action: string, hipRest: number): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("morga-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));

  if (action === "morga-sleep") {
    add("hip", "y", [hipRest + 10, hipRest + 12, hipRest + 10]);
    add("torso", "rotation", [0.22, 0.25, 0.22]);
    add("head", "rotation", [0.34, 0.38, 0.34]);
  } else if (action === "morga-intro") {
    add("hip", "y", [hipRest + 10, hipRest - 2, hipRest]);
    add("torso", "rotation", [0.24, -0.18, 0.04]);
    add("head", "rotation", [0.34, -0.18, -0.02]);
  } else if (action === "morga-idle") {
    add("hip", "y", [hipRest, hipRest + 2.5, hipRest]);
    add("torso", "rotation", [0.05, 0.09, 0.05]);
    add("head", "rotation", [-0.03, -0.06, -0.03]);
  } else if (action === "morga-march") {
    add("hip", "y", [hipRest + 3, hipRest - 2, hipRest + 3]);
    add("torso", "rotation", [0.08, 0.14, 0.08]);
    add("head", "rotation", [-0.04, -0.08, -0.04]);
  } else if (action === "morga-hammer-warn" || action === "morga-meteor-warn") {
    add("hip", "y", [hipRest, hipRest - 6, hipRest - 10]);
    add("torso", "rotation", [-0.08, -0.34, -0.44]);
    add("head", "rotation", [0.06, 0.2, 0.24]);
  } else if (action === "morga-hammer-slam") {
    add("hip", "y", [hipRest - 8, hipRest + 14, hipRest + 10, hipRest + 3]);
    add("torso", "rotation", [-0.4, 0.52, 0.4, 0.12]);
    add("head", "rotation", [0.2, -0.24, -0.14, 0]);
  } else if (action === "morga-sweep-warn") {
    add("hip", "x", [-2, -10, -14]);
    add("hip", "y", [hipRest, hipRest + 5, hipRest + 7]);
    add("torso", "rotation", [-0.04, -0.28, -0.36]);
    add("head", "rotation", [0.04, 0.16, 0.2]);
  } else if (action === "morga-chain-sweep") {
    add("hip", "x", [-12, 16, 12, 4]);
    add("hip", "y", [hipRest + 6, hipRest + 2, hipRest + 4, hipRest]);
    add("torso", "rotation", [-0.32, 0.42, 0.32, 0.08]);
    add("head", "rotation", [0.16, -0.2, -0.12, 0]);
  } else if (action === "morga-pillars-warn") {
    add("hip", "y", [hipRest, hipRest - 6, hipRest - 9]);
    add("torso", "rotation", [-0.05, -0.16, -0.2]);
    add("head", "rotation", [-0.05, -0.14, -0.18]);
  } else if (action === "morga-pillars-cast") {
    add("hip", "y", [hipRest - 8, hipRest + 11, hipRest + 6, hipRest]);
    add("torso", "rotation", [-0.18, 0.28, 0.18, 0.04]);
    add("head", "rotation", [0.08, -0.14, 0]);
  } else if (action === "morga-meteor-cleave") {
    add("hip", "y", [hipRest - 10, hipRest - 14, hipRest + 14, hipRest + 4]);
    add("torso", "rotation", [-0.36, -0.1, 0.56, 0.16]);
    add("head", "rotation", [0.14, 0.04, -0.26, 0]);
  } else if (action === "morga-beam-warn") {
    add("hip", "x", [0, -6, -8]);
    add("hip", "y", [hipRest, hipRest + 4, hipRest + 6]);
    add("torso", "rotation", [0, -0.14, -0.18]);
  } else if (action === "morga-rift-beam") {
    add("hip", "x", [-6, -8, -7, -2]);
    add("hip", "y", [hipRest + 5, hipRest + 6, hipRest + 5, hipRest + 2]);
    add("torso", "rotation", [-0.14, -0.1, -0.12, 0]);
  } else if (action === "morga-awaken") {
    add("hip", "y", [hipRest + 6, hipRest - 10, hipRest - 6, hipRest]);
    add("torso", "rotation", [0.16, -0.38, -0.22, 0.04]);
    add("head", "rotation", [0.12, -0.34, -0.18, 0]);
  } else if (action === "morga-chain-broken") {
    add("hip", "y", [hipRest + 16, hipRest + 19, hipRest + 16]);
    add("torso", "rotation", [0.34, 0.4, 0.34]);
    add("head", "rotation", [0.36, 0.44, 0.36]);
  } else if (action === "morga-bound") {
    add("hip", "y", [hipRest + 6, hipRest + 8, hipRest + 6]);
    add("torso", "rotation", [-0.1, 0.1, -0.1]);
  } else if (action === "morga-recover") {
    add("hip", "y", [hipRest + 10, hipRest + 5, hipRest]);
    add("torso", "rotation", [0.32, 0.16, 0.04]);
  }

  return {
    name: `morga:${action}`,
    duration: d,
    loop:
      action === "morga-sleep" ||
      action === "morga-idle" ||
      action === "morga-march" ||
      action === "morga-chain-broken" ||
      action === "morga-bound",
    tracks,
    transition:
      action === "morga-hammer-slam" ||
      action === "morga-chain-sweep" ||
      action === "morga-pillars-cast" ||
      action === "morga-meteor-cleave"
        ? 0.025
        : 0.08,
  };
}

/** Titan Foundry Lord chassis poise, furnace pulse, and P2 agitation. */
export function morgaBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const velocity = clamp((input.vx * input.facing) / 260, -1, 1);
  const asleep = input.action === "morga-sleep";
  const broken = input.action === "morga-chain-broken";

  if (!asleep && !broken) {
    pose.hip.y +=
      Math.sin(input.clock * 2.1) * 1.6 * (1 - combat.weight * 0.55);
  }
  pose.torso.rotation += velocity * 0.14 * (1 - reaction);
  pose.head.rotation -= velocity * 0.05;

  if (input.action === "morga-awaken" && !input.reduced) {
    pose.hip.x += Math.sin(input.clock * 42) * 2.2;
  }
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.09 * side;
  }
}

/** Wide Titan foot planting for overhead slam, chain sweep, and knelt stagger. */
export function morgaFootOffset(
  move: MovePose | undefined,
  side: number,
  weight: number,
  out: { x: number; y: number },
) {
  out.x = out.y = 0;
  if (!move || weight <= 0) return;
  const front = side === 0 ? 1 : -1;
  if (move.id === "morga-hammer-warn" || move.id === "morga-meteor-warn") {
    const settle = clamp(move.age / 0.35);
    out.x = front * 14 * settle * weight;
  } else if (move.id === "morga-hammer-slam" || move.id === "morga-pillars-cast") {
    const plant = clamp(move.age / 0.16);
    out.x = front * 18 * plant * weight;
    out.y = plant * 2 * weight;
  } else if (move.id === "morga-chain-sweep") {
    const lunge = Math.sin(clamp(move.age / 0.28) * Math.PI);
    out.x = (front > 0 ? 22 : -18) * lunge * weight;
  } else if (move.id === "morga-chain-broken") {
    out.x = (front > 0 ? 14 : -14) * weight;
    out.y = 4 * weight;
  }
}
