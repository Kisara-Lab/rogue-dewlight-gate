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

/** Zero-Phaser Action-A combat IK paths, keyframe clips, body motion, and footwork
 *  for all 5 Outland Demon Vanguard variants (`abyss-*`). */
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

export const OUTLAND_COMBAT_MOTIONS: Record<string, CombatMotionDefinition> = {
  // 1. 渊铁戟兵 — two-handed obsidian polearm
  "abyss-halberd-idle": makeMotion(
    [0, 0.85, 1.7],
    NO_TRAIL,
    [13, 14.5, 13],
    [8, 6, 8],
    [-0.32, -0.26, -0.32],
  ),
  "abyss-halberd-thrust-warn": makeMotion(
    [0, 0.28, 0.56],
    NO_TRAIL,
    [11, -10, -14],
    [4, 1, 0],
    [-0.2, 1.18, 1.38],
  ),
  "abyss-halberd-thrust": makeMotion(
    [0, 0.06, 0.17, 0.28],
    [0.01, 0.22],
    [-12, 34, 36, 18],
    [0, -1, 1, 6],
    [1.42, 1.56, 1.52, 0.2],
  ),
  "abyss-halberd-recover": makeMotion(
    [0, 0.2, 0.4],
    NO_TRAIL,
    [22, 11, 13],
    [4, 9, 8],
    [0.55, -0.45, -0.32],
  ),

  // 2. 裂隙灯翼魔 — hovering lantern caster
  "abyss-imp-hover": makeMotion(
    [0, 0.48, 0.96],
    NO_TRAIL,
    [11, 13, 11],
    [4, 0, 4],
    [-0.18, -0.06, -0.18],
  ),
  "abyss-imp-bolt-warn": makeMotion(
    [0, 0.32, 0.64],
    NO_TRAIL,
    [10, -4, -6],
    [2, -16, -20],
    [-0.25, -0.78, -0.95],
  ),
  "abyss-imp-bolt": makeMotion(
    [0, 0.06, 0.15, 0.24],
    [0.01, 0.18],
    [-4, 24, 22, 13],
    [-18, -2, 2, 4],
    [-0.88, 0.85, 0.92, 0.05],
  ),

  // 3. 窃光弩手 — braced void crossbow (paired with aimPitch + bowDraw)
  "abyss-arbalest-idle": makeMotion(
    [0, 0.75, 1.5],
    NO_TRAIL,
    [16, 17.5, 16],
    [7, 5.5, 7],
    [0.24, 0.2, 0.24],
  ),
  "abyss-arbalest-snipe-warn": makeMotion(
    [0, 0.24, 0.52, 0.78],
    NO_TRAIL,
    [17, 23, 25, 25],
    [2, -3, -4, -4],
    [0.12, 0.02, 0, 0],
  ),
  "abyss-arbalest-snipe": makeMotion(
    [0, 0.05, 0.13, 0.24],
    [0.01, 0.18],
    [25, 19, 16, 16],
    [-4, -12, -7, 2],
    [0, -0.4, -0.22, 0.14],
    { gripX: -2, gripY: -1, counter: 0.16 },
  ),

  // 4. 铸渊链锤重铠 — colossal two-handed chain-flail/maul
  "abyss-brute-idle": makeMotion(
    [0, 0.9, 1.8],
    NO_TRAIL,
    [14, 15, 14],
    [11, 9, 11],
    [-0.38, -0.32, -0.38],
  ),
  "abyss-brute-march": makeMotion(
    [0, 0.42, 0.84],
    NO_TRAIL,
    [13, 16, 13],
    [10, 7, 10],
    [-0.45, -0.3, -0.45],
  ),
  "abyss-brute-slam-warn": makeMotion(
    [0, 0.44, 0.86],
    NO_TRAIL,
    [10, -8, -14],
    [-8, -32, -38],
    [-0.55, -2.05, -2.32],
  ),
  "abyss-brute-slam": makeMotion(
    [0, 0.07, 0.19, 0.38],
    [0.01, 0.28],
    [-12, 30, 28, 17],
    [-34, 19, 24, 14],
    [-2.2, 1.72, 1.88, 0.42],
  ),
  "abyss-brute-recover": makeMotion(
    [0, 0.24, 0.48],
    NO_TRAIL,
    [20, 12, 14],
    [18, 12, 11],
    [0.65, -0.1, -0.38],
  ),

  // 5. 窃光铸司 — levitating elite prism conjurer
  "abyss-forge-hover": makeMotion(
    [0, 0.65, 1.3],
    NO_TRAIL,
    [14, 15.5, 14],
    [-2, -5, -2],
    [-0.14, -0.06, -0.14],
  ),
  "abyss-forge-prism-warn": makeMotion(
    [0, 0.32, 0.66],
    NO_TRAIL,
    [14, 10, 8],
    [-6, -26, -30],
    [-0.12, 0.05, 0.14],
  ),
  "abyss-forge-prism": makeMotion(
    [0, 0.07, 0.16, 0.24],
    [0.01, 0.18],
    [10, 24, 21, 15],
    [-26, 2, 4, 0],
    [0.18, 1.15, 0.92, -0.1],
  ),

  // Shared Outland stagger / bound
  "abyss-stagger": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [-4, -7, -4],
    [14, 18, 14],
    [0.95, 1.12, 0.95],
  ),
  "abyss-bound": makeMotion(
    [0, 0.35, 0.7],
    NO_TRAIL,
    [6, 4, 6],
    [12, 14, 12],
    [0.36, 0.46, 0.36],
  ),
};

export function outlandCombatMotion(action: string) {
  return OUTLAND_COMBAT_MOTIONS[action];
}

export function outlandCombatMask(
  age: number,
  _moving: boolean,
  out: WeightedMask,
  action = "abyss-halberd-idle",
): BoneMask {
  const pulse = Math.sin(clamp(age / 0.22) * Math.PI);
  const hip = typeof out.hip === "object" ? out.hip : (out.hip = {});
  const isHeavy =
    action.startsWith("abyss-brute-") || action.startsWith("abyss-halberd-");
  hip.x = isHeavy ? 0.55 : 0.65;
  hip.y = 0.68 + pulse * 0.16;
  hip.rotation = 0.65;
  hip.scaleX = hip.scaleY = hip.alpha = 1;
  out.root = 1;
  out.torso = 0.84;
  out.head = 0.75;
  out.arm = 0.98;
  out.fore = 0.98;
  out.weapon = 1;
  out.armBack = isHeavy ? 0.95 : 0.88;
  out.foreBack = isHeavy ? 0.92 : 0.85;
  return out;
}

const CLIP_DURATIONS: Partial<Record<string, number>> = {
  "abyss-halberd-idle": 1.7,
  "abyss-halberd-thrust-warn": 0.56,
  "abyss-halberd-thrust": 0.28,
  "abyss-halberd-recover": 0.4,
  "abyss-imp-hover": 0.96,
  "abyss-imp-bolt-warn": 0.64,
  "abyss-imp-bolt": 0.24,
  "abyss-arbalest-idle": 1.5,
  "abyss-arbalest-snipe-warn": 0.78,
  "abyss-arbalest-snipe": 0.24,
  "abyss-brute-idle": 1.8,
  "abyss-brute-march": 0.84,
  "abyss-brute-slam-warn": 0.86,
  "abyss-brute-slam": 0.38,
  "abyss-brute-recover": 0.48,
  "abyss-forge-hover": 1.3,
  "abyss-forge-prism-warn": 0.66,
  "abyss-forge-prism": 0.24,
  "abyss-stagger": 0.9,
  "abyss-bound": 0.7,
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

export function outlandClip(action: string, hipRest: number): Clip | undefined {
  const d = CLIP_DURATIONS[action];
  if (!action.startsWith("abyss-") || d === undefined) return undefined;
  const tracks: Track[] = [];
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    tracks.push(makeTrack(bone, channel, d, values));

  if (action === "abyss-halberd-idle" || action === "abyss-brute-idle") {
    add("hip", "y", [hipRest, hipRest + 2, hipRest]);
    add("torso", "rotation", [0.04, 0.08, 0.04]);
    add("head", "rotation", [-0.03, -0.05, -0.03]);
  } else if (action === "abyss-brute-march") {
    add("hip", "y", [hipRest + 2, hipRest - 2, hipRest + 2]);
    add("torso", "rotation", [0.08, 0.14, 0.08]);
    add("head", "rotation", [-0.05, -0.09, -0.05]);
  } else if (action === "abyss-halberd-thrust-warn") {
    add("hip", "x", [-2, -8, -11]);
    add("hip", "y", [hipRest, hipRest + 4, hipRest + 6]);
    add("torso", "rotation", [-0.04, -0.28, -0.34]);
    add("head", "rotation", [0.04, 0.18, 0.22]);
  } else if (action === "abyss-halberd-thrust") {
    add("hip", "x", [-9, 13, 10, 3]);
    add("hip", "y", [hipRest + 5, hipRest + 3, hipRest + 4, hipRest]);
    add("torso", "rotation", [-0.24, 0.4, 0.3, 0.06]);
    add("head", "rotation", [0.14, -0.18, -0.12, 0]);
  } else if (action === "abyss-halberd-recover") {
    add("hip", "x", [6, 1, 0]);
    add("hip", "y", [hipRest + 3, hipRest + 2, hipRest]);
    add("torso", "rotation", [0.22, 0.08, 0.04]);
  } else if (action === "abyss-imp-hover") {
    add("hip", "y", [hipRest, hipRest - 3, hipRest]);
    add("torso", "rotation", [0.08, 0.14, 0.08]);
    add("head", "rotation", [-0.04, -0.08, -0.04]);
    add("wingBack", "rotation", [-0.18, 0.24, -0.18]);
    add("wingFront", "rotation", [0.2, -0.22, 0.2]);
  } else if (action === "abyss-imp-bolt-warn") {
    add("hip", "x", [-1, -6, -8]);
    add("hip", "y", [hipRest, hipRest - 5, hipRest - 7]);
    add("torso", "rotation", [-0.04, -0.26, -0.34]);
    add("wingBack", "scaleX", [1, 1.2, 1.28]);
    add("wingFront", "scaleX", [1, 1.2, 1.28]);
  } else if (action === "abyss-imp-bolt") {
    add("hip", "x", [-5, 7, 3, 0]);
    add("hip", "y", [hipRest - 5, hipRest + 2, hipRest + 1, hipRest]);
    add("torso", "rotation", [-0.22, 0.32, 0.18, 0.06]);
    add("wingBack", "rotation", [0.28, -0.3, -0.1, 0]);
  } else if (action === "abyss-arbalest-idle") {
    add("hip", "y", [hipRest, hipRest + 1.5, hipRest]);
    add("torso", "rotation", [0.04, 0.06, 0.04]);
    add("armBack", "rotation", [0.45, 0.54, 0.45]);
    add("foreBack", "rotation", [-0.68, -0.78, -0.68]);
  } else if (action === "abyss-arbalest-snipe-warn") {
    add("hip", "y", [hipRest + 2, hipRest + 6, hipRest + 7, hipRest + 7]);
    add("hip", "x", [0, -2, -3, -3]);
    add("torso", "rotation", [0.04, 0.1, 0.08, 0.08]);
    add("head", "rotation", [-0.03, -0.08, -0.06, -0.06]);
    add("armBack", "rotation", [0.72, 1.16, 1.32, 1.32]);
    add("foreBack", "rotation", [-0.9, -1.48, -1.62, -1.62]);
  } else if (action === "abyss-arbalest-snipe") {
    add("hip", "y", [hipRest + 7, hipRest + 2, hipRest + 1, hipRest + 2]);
    add("hip", "x", [-3, -7, -3, 0]);
    add("torso", "rotation", [0.08, -0.26, -0.14, 0]);
    add("head", "rotation", [-0.06, 0.16, 0.08, 0]);
    add("armBack", "rotation", [1.3, 1.75, 1.35, 0.68]);
    add("foreBack", "rotation", [-1.55, -0.25, -0.4, -0.65]);
  } else if (action === "abyss-brute-slam-warn") {
    add("hip", "y", [hipRest, hipRest - 5, hipRest - 8]);
    add("torso", "rotation", [-0.06, -0.32, -0.4]);
    add("head", "rotation", [0.05, 0.18, 0.24]);
  } else if (action === "abyss-brute-slam") {
    add("hip", "y", [hipRest - 6, hipRest + 12, hipRest + 9, hipRest + 2]);
    add("torso", "rotation", [-0.36, 0.5, 0.38, 0.12]);
    add("head", "rotation", [0.18, -0.22, -0.12, 0]);
  } else if (action === "abyss-brute-recover") {
    add("hip", "y", [hipRest + 8, hipRest + 4, hipRest]);
    add("torso", "rotation", [0.3, 0.14, 0.04]);
  } else if (action === "abyss-forge-hover") {
    add("hip", "y", [hipRest, hipRest - 3, hipRest]);
    add("torso", "rotation", [-0.03, 0.04, -0.03]);
    add("armBack", "rotation", [0.3, 0.45, 0.3]);
  } else if (action === "abyss-forge-prism-warn") {
    add("hip", "y", [hipRest, hipRest - 6, hipRest - 8]);
    add("torso", "rotation", [-0.04, -0.18, -0.22]);
    add("armBack", "rotation", [0.4, 1.25, 1.55]);
  } else if (action === "abyss-forge-prism") {
    add("hip", "y", [hipRest - 7, hipRest + 3, hipRest + 1, hipRest]);
    add("torso", "rotation", [-0.16, 0.24, 0.12, 0.02]);
    add("armBack", "rotation", [1.45, 0.55, 0.35, 0.3]);
  } else if (action === "abyss-stagger") {
    add("hip", "y", [hipRest + 6, hipRest + 9, hipRest + 6]);
    add("torso", "rotation", [-0.28, -0.38, -0.28]);
    add("head", "rotation", [0.24, 0.34, 0.24]);
  } else if (action === "abyss-bound") {
    add("hip", "y", [hipRest + 4, hipRest + 6, hipRest + 4]);
    add("torso", "rotation", [-0.08, 0.08, -0.08]);
  }

  return {
    name: `outland:${action}`,
    duration: d,
    loop:
      action === "abyss-halberd-idle" ||
      action === "abyss-imp-hover" ||
      action === "abyss-arbalest-idle" ||
      action === "abyss-brute-idle" ||
      action === "abyss-brute-march" ||
      action === "abyss-forge-hover" ||
      action === "abyss-stagger" ||
      action === "abyss-bound",
    tracks,
    transition:
      action === "abyss-halberd-thrust" ||
      action === "abyss-imp-bolt" ||
      action === "abyss-arbalest-snipe" ||
      action === "abyss-brute-slam" ||
      action === "abyss-forge-prism"
        ? 0.025
        : 0.075,
  };
}

/** Outland Vanguard procedural body motion: grounded weight vs hovering sigil sway. */
export function outlandBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const action = input.action;
  const hovering =
    action.startsWith("abyss-imp-") || action.startsWith("abyss-forge-");
  const velocity = clamp((input.vx * input.facing) / 260, -1, 1);

  if (hovering) {
    const bob =
      Math.sin(input.clock * 3.4) * 2.2 * (1 - combat.weight * 0.45);
    pose.hip.y += bob;
    pose.torso.rotation += velocity * 0.2 * (1 - reaction);
    pose.head.rotation -= velocity * 0.07;
    const flap =
      Math.sin(input.clock * 8.2) * 0.24 * (1 - combat.weight * 0.35);
    if (pose.wingBack) pose.wingBack.rotation += flap;
    if (pose.wingFront) pose.wingFront.rotation -= flap * 0.85;
  } else {
    pose.hip.y +=
      Math.sin(input.clock * 2.4) * 1.3 * (1 - combat.weight * 0.55);
    pose.torso.rotation += velocity * 0.14 * (1 - reaction);
    pose.head.rotation -= velocity * 0.05;
  }

  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.12 * side;
  }
}

/** Outland grounded foot planting & lunge/slam stance extensions. */
export function outlandFootOffset(
  move: MovePose | undefined,
  side: number,
  weight: number,
  out: { x: number; y: number },
) {
  out.x = out.y = 0;
  if (!move || weight <= 0) return;
  const front = side === 0 ? 1 : -1;
  if (move.id === "abyss-halberd-thrust-warn") {
    const settle = clamp(move.age / 0.28);
    out.x = (front > 0 ? 4 : -13) * settle * weight;
  } else if (move.id === "abyss-halberd-thrust") {
    const lunge = Math.sin(clamp(move.age / 0.24) * Math.PI);
    out.x = (front > 0 ? 18 : -16) * lunge * weight;
  } else if (move.id === "abyss-brute-slam-warn") {
    const settle = clamp(move.age / 0.35);
    out.x = front * 10 * settle * weight;
  } else if (move.id === "abyss-brute-slam") {
    const plant = clamp(move.age / 0.16);
    out.x = front * 14 * plant * weight;
    out.y = plant * 2 * weight;
  } else if (move.id === "abyss-arbalest-snipe-warn") {
    const settle = clamp(move.age / 0.3);
    out.x = (front > 0 ? 11 : -12) * settle * weight;
    out.y = (front > 0 ? 1 : 0) * settle * weight;
  } else if (move.id === "abyss-arbalest-snipe") {
    out.x = (front > 0 ? 8 : -13) * weight;
  } else if (move.id === "abyss-stagger") {
    out.x = front * 8 * weight;
  }
}
