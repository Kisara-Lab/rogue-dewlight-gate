import {
  clamp,
  type ActionTraits,
  type BoneMask,
  type Clip,
  type CombatMotionDefinition,
  type MovePose,
  type Point,
  type Pose,
  type RigDefinition,
  type Track,
  type WeightedMask,
  type ActorInput,
  type ActorState,
} from "@kisara-lab/action-a";
import { ACTION_TRAITS } from "./actions.ts";
import { createCivicRig, type CivicActorKind } from "./civic-registry.ts";

/** Action-A traits for Morning Mist Town civic NPCs and Sivi force moves. */
export const CIVIC_ACTION_TRAITS: Record<string, ActionTraits> = {
  // Roland (Sivi Captain — two-handed greatsword)
  "civic-captain-combo1-warn": { layer: "combat", stage: "anticipation", upperBody: false },
  "civic-captain-combo1": { layer: "combat", stage: "release", impulse: 1, latched: true },
  "civic-captain-combo2-warn": { layer: "combat", stage: "anticipation", upperBody: false },
  "civic-captain-combo2": { layer: "combat", stage: "release", impulse: 1, latched: true },
  "civic-captain-lunge-warn": { layer: "combat", stage: "anticipation", upperBody: false },
  "civic-captain-lunge": { layer: "combat", stage: "release", impulse: 1, echo: true, latched: true },
  "civic-captain-slam-warn": { layer: "combat", stage: "anticipation", upperBody: false },
  "civic-captain-slam": { layer: "combat", stage: "release", impulse: 1, echo: true, latched: true },
  "civic-captain-recover": { layer: "combat", upperBody: false },

  // Sivi Guard (Tower shield + halberd)
  "civic-guard-patrol": { layer: "combat", upperBody: true },
  "civic-guard-advance": { layer: "combat", upperBody: true },
  "civic-guard-brace": { layer: "combat", upperBody: true },
  "civic-guard-thrust-warn": { layer: "combat", stage: "anticipation", upperBody: false },
  "civic-guard-thrust": { layer: "combat", stage: "release", impulse: 1, latched: true },
  "civic-guard-break": {
    layer: "reaction",
    gaitFrozen: true,
    stepBlocked: true,
    impulse: "hit",
  },

  // Sivi Archer & Vena Scout (Longbow)
  "civic-archer-draw": { layer: "combat", stage: "anticipation", upperBody: true },
  "civic-archer-shoot": { layer: "combat", stage: "release", impulse: -1, latched: true },

  // Sivi Court Mage (Floating staff caster)
  "civic-mage-chant": { layer: "combat", stage: "anticipation", upperBody: true },
  "civic-mage-cast": { layer: "combat", stage: "release", impulse: 1, echo: true, latched: true },

  // Town NPC civic states & occupational idles
  "civic-alert": { layer: "combat", upperBody: true },
  "civic-flee": {},
  "civic-smith-work": { layer: "combat", upperBody: true },
  "civic-clerk-doze": {},
  "civic-bartender-pour": {},
  "civic-smuggler-lantern": {},
  "civic-bound": { layer: "reaction", gaitFrozen: true, stepBlocked: true },
};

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

export const CAPTAIN_MOTIONS: Record<string, CombatMotionDefinition> = {
  idle: makeMotion([0, 1.1, 2.2], NO_TRAIL, [13, 14, 13], [8, 6.5, 8], [0.46, 0.42, 0.46]),
  "civic-captain-combo1-warn": makeMotion(
    [0, 0.22, 0.44],
    NO_TRAIL,
    [11, 2, -3],
    [4, -14, -18],
    [0.42, -0.82, -1.28],
  ),
  "civic-captain-combo1": makeMotion(
    [0, 0.06, 0.14, 0.24],
    [0.01, 0.22],
    [-3, 18, 25, 20],
    [-16, -2, 14, 15],
    [-1.28, 0.72, 1.88, 1.72],
    { gripX: 0, gripY: 1, counter: 0.14 },
  ),
  "civic-captain-combo2-warn": makeMotion(
    [0, 0.16, 0.34],
    NO_TRAIL,
    [18, 4, -4],
    [14, 16, 14],
    [1.72, 2.24, 2.42],
  ),
  "civic-captain-combo2": makeMotion(
    [0, 0.06, 0.14, 0.24],
    [0.01, 0.22],
    [-4, 18, 25, 19],
    [14, 0, -11, -8],
    [2.42, 1.12, -0.46, -0.25],
    { gripX: 0, gripY: -1, counter: 0.14 },
  ),
  "civic-captain-lunge-warn": makeMotion(
    [0, 0.24, 0.48],
    NO_TRAIL,
    [12, 2, -5],
    [6, 5, 4],
    [0.45, 1.38, 1.54],
  ),
  "civic-captain-lunge": makeMotion(
    [0, 0.05, 0.16, 0.26],
    [0.01, 0.24],
    [-5, 24, 28, 20],
    [4, 1, 2, 5],
    [1.54, 1.57, 1.57, 1.24],
    { gripX: 1, gripY: 0, counter: 0.12 },
  ),
  "civic-captain-slam-warn": makeMotion(
    [0, 0.28, 0.58],
    NO_TRAIL,
    [10, -2, -6],
    [0, -18, -22],
    [0.32, -1.08, -1.44],
  ),
  "civic-captain-slam": makeMotion(
    [0, 0.06, 0.14, 0.26],
    [0.01, 0.24],
    [-6, 17, 25, 21],
    [-20, -6, 17, 18],
    [-1.44, 0.96, 2.08, 1.92],
    { gripX: 0, gripY: 1, counter: 0.2 },
  ),
  "civic-captain-recover": makeMotion(
    [0, 0.2, 0.4],
    NO_TRAIL,
    [21, 16, 13],
    [15, 11, 8],
    [1.72, 0.98, 0.46],
  ),
  stagger: makeMotion([0, 0.35, 0.7], NO_TRAIL, [10, 12, 10], [14, 16, 14], [1.9, 2.02, 1.9]),
};

export const GUARD_MOTIONS: Record<string, CombatMotionDefinition> = {
  idle: makeMotion([0, 0.9, 1.8], NO_TRAIL, [16, 16.5, 16], [2, 0.5, 2], [0.16, 0.12, 0.16]),
  "civic-guard-patrol": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [15, 16, 15],
    [1, -0.5, 1],
    [0.16, 0.14, 0.16],
  ),
  "civic-guard-advance": makeMotion(
    [0, 0.32, 0.64],
    NO_TRAIL,
    [17, 18, 17],
    [-1, -2.5, -1],
    [0.22, 0.18, 0.22],
  ),
  "civic-guard-brace": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [18, 19, 18],
    [-1, -2.5, -1],
    [0.24, 0.2, 0.24],
  ),
  "civic-alert": makeMotion(
    [0, 0.45, 0.9],
    NO_TRAIL,
    [18, 19, 18],
    [-1, -2.5, -1],
    [0.24, 0.2, 0.24],
  ),
  "civic-guard-thrust-warn": makeMotion(
    [0, 0.22, 0.44],
    NO_TRAIL,
    [17, 7, 3],
    [-1, 1, 2],
    [0.24, 1.25, 1.48],
  ),
  "civic-guard-thrust": makeMotion(
    [0, 0.06, 0.15, 0.26],
    [0.01, 0.2],
    [3, 25, 27, 19],
    [2, -1, 0, 1],
    [1.48, 1.56, 1.56, 0.48],
  ),
  "civic-guard-break": makeMotion(
    [0, 0.35, 0.7],
    NO_TRAIL,
    [10, -4, -6],
    [5, 12, 13],
    [0.2, 0.92, 1.05],
  ),
  stagger: makeMotion(
    [0, 0.35, 0.7],
    NO_TRAIL,
    [10, -4, -6],
    [5, 12, 13],
    [0.2, 0.92, 1.05],
  ),
};

export const ARCHER_MOTIONS: Record<string, CombatMotionDefinition> = {
  idle: makeMotion([0, 0.85, 1.7], NO_TRAIL, [16, 17, 16], [-2, -3.5, -2], [0.14, 0.1, 0.14]),
  "civic-alert": makeMotion([0, 0.3, 0.6], NO_TRAIL, [19, 20, 19], [-1, -2, -1], [0.06, 0.02, 0.06]),
  "civic-archer-draw": makeMotion(
    [0, 0.18, 0.36, 0.54],
    NO_TRAIL,
    [17, 21, 23, 23],
    [2, -3, -4, -4],
    [0.12, 0.01, 0, 0],
  ),
  "civic-archer-shoot": makeMotion(
    [0, 0.05, 0.14, 0.24],
    [0.01, 0.16],
    [23, 21, 18, 16],
    [-4, -10, -6, 2],
    [0, -0.34, -0.18, 0.14],
  ),
};

export const MAGE_MOTIONS: Record<string, CombatMotionDefinition> = {
  idle: makeMotion([0, 0.9, 1.8], NO_TRAIL, [14, 15, 14], [7, 5, 7], [0.08, 0.04, 0.08]),
  "civic-alert": makeMotion([0, 0.4, 0.8], NO_TRAIL, [16, 17, 16], [-6, -8, -6], [0.16, 0.12, 0.16]),
  "civic-mage-chant": makeMotion(
    [0, 0.3, 0.62],
    NO_TRAIL,
    [15, 17, 18],
    [2, -12, -16],
    [0.12, 0.22, 0.26],
  ),
  "civic-mage-cast": makeMotion(
    [0, 0.06, 0.16, 0.26],
    [0.01, 0.2],
    [18, 25, 24, 17],
    [-15, -4, 0, 6],
    [0.24, 0.92, 0.72, 0.16],
  ),
};

export const BLACKSMITH_MOTIONS: Record<string, CombatMotionDefinition> = {
  idle: makeMotion([0, 1.1, 2.2], NO_TRAIL, [14, 15, 14], [2, 0, 2], [-0.15, -0.22, -0.15]),
  "civic-smith-work": makeMotion(
    [0, 0.28, 0.48, 0.62, 0.92],
    NO_TRAIL,
    [13, 8, 21, 21, 13],
    [0, -14, 5, 4, 0],
    [-0.18, -0.92, 1.18, 1.12, -0.18],
  ),
};

function motionTableFor(kind: CivicActorKind): Record<string, CombatMotionDefinition> | null {
  switch (kind) {
    case "sivi-captain":
      return CAPTAIN_MOTIONS;
    case "sivi-guard":
      return GUARD_MOTIONS;
    case "sivi-archer":
    case "sivi-scout":
      return ARCHER_MOTIONS;
    case "sivi-mage":
      return MAGE_MOTIONS;
    case "blacksmith":
      return BLACKSMITH_MOTIONS;
    default:
      return null;
  }
}

function aliasMotionAction(kind: CivicActorKind, action: string): string {
  if (action === "windup") {
    if (kind === "sivi-captain") return "civic-captain-combo1-warn";
    if (kind === "sivi-guard") return "civic-guard-thrust-warn";
    if (kind === "sivi-archer" || kind === "sivi-scout") return "civic-archer-draw";
    if (kind === "sivi-mage") return "civic-mage-chant";
  } else if (action === "attack") {
    if (kind === "sivi-captain") return "civic-captain-combo1";
    if (kind === "sivi-guard") return "civic-guard-thrust";
    if (kind === "sivi-archer" || kind === "sivi-scout") return "civic-archer-shoot";
    if (kind === "sivi-mage") return "civic-mage-cast";
  }
  return action;
}

/** Resolve role-specific Hermite weapon trajectory for Action-A WeaponGrip IK. */
export function civicCombatMotion(
  kind: CivicActorKind,
  action: string,
): CombatMotionDefinition | undefined {
  const table = motionTableFor(kind);
  if (!table) return undefined;
  return table[aliasMotionAction(kind, action)];
}

/** Compute per-bone Action-A combat layer blend weights for civic roles. */
export function civicCombatMask(
  kind: CivicActorKind,
  age: number,
  movingUpperBodyOnly: boolean,
  out: WeightedMask,
  action = "idle",
): BoneMask {
  const pulse = Math.sin(clamp(age / 0.22) * Math.PI);
  const fullBody =
    !movingUpperBodyOnly &&
    (action.startsWith("civic-captain-") ||
      action === "civic-guard-thrust-warn" ||
      action === "civic-guard-thrust" ||
      action === "civic-guard-break");

  const hip = typeof out.hip === "object" ? out.hip : (out.hip = {});
  hip.x = fullBody ? 0.85 : 0.45;
  hip.y = fullBody ? 0.9 : 0.55 + pulse * 0.12;
  hip.rotation = fullBody ? 0.85 : 0.45;
  hip.scaleX = hip.scaleY = hip.alpha = 1;

  out.root = fullBody ? 1 : 0.6;
  out.torso = fullBody ? 0.94 : 0.72;
  out.head = fullBody ? 0.82 : 0.45;
  out.arm = 1;
  out.fore = 1;
  out.weapon = 1;
  out.armBack = kind === "sivi-captain" || kind === "sivi-guard" ? 0.88 : 0.7;
  out.foreBack = kind === "sivi-captain" || kind === "sivi-guard" ? 0.82 : 0.65;
  return out;
}

/** Procedural Action-A secondary body expression shared across Sivi combatants & town NPCs. */
export function civicBodyMotion(kind: CivicActorKind) {
  return (pose: Pose, input: ActorInput, state: ActorState) => {
    const { rig, gait, layers } = state;
    const reaction = layers.reaction.weight;
    const combat = layers.combat;
    const phase = gait * Math.PI * 2;
    const moving = clamp(Math.abs(input.vx) / rig.motion.swaySpeed);
    const walkWeight = moving * (1 - reaction);
    const act = input.action;

    if (kind === "sivi-mage") {
      // Serene court-mage float and staff cast lean
      const cast = clamp(input.castCharge ?? 0, 0, 1);
      const dirVel = clamp((input.vx * input.facing) / 260, -1, 1);
      pose.hip.y += Math.sin(input.clock * 2.7) * 2.1 * (1 - combat.weight * 0.45);
      pose.torso.rotation += dirVel * 0.11 * (1 - reaction);
      pose.head.rotation -= dirVel * 0.05;
      if (cast > 0.05 && reaction < 0.35) {
        const hum = input.reduced ? 0 : Math.sin(input.clock * 8.4) * 0.05;
        pose.armBack.rotation -= 0.42 * cast + hum;
        pose.foreBack.rotation -= 0.32 * cast;
      }
    } else {
      // Grounded humanoid stride hip sway and torso counter-balance
      pose.hip.x += Math.sin(phase) * walkWeight * rig.motion.swayAmount;
      pose.torso.rotation -= Math.sin(phase - 0.3) * walkWeight * 0.048;
      pose.head.rotation += Math.sin(phase - 0.55) * walkWeight * 0.025;
    }

    // Sivi Captain heavy momentum + shoulder flinch resistance
    if (kind === "sivi-captain") {
      if (act === "civic-captain-lunge" || act === "civic-captain-slam") {
        const u = Math.sin(clamp(input.age / 0.26) * Math.PI) * combat.weight;
        pose.torso.rotation += u * 0.18;
        pose.hip.y += u * 3.5;
        pose.cape.rotation -= u * 0.28;
      } else if (act.endsWith("-warn")) {
        pose.cape.rotation += 0.12 * combat.weight;
      }
    }

    // Sivi Guard active tower-shield guard & guard-break recoil
    if (kind === "sivi-guard") {
      const brace = clamp(input.guardBrace ?? 0, 0, 1);
      if (input.guardBroken || act === "civic-guard-break") {
        pose.armBack.rotation += 0.65;
        pose.foreBack.rotation += 0.28;
        pose.torso.rotation -= 0.18;
      } else if (brace > 0.05 && reaction < 0.35) {
        pose.hip.y += 2.2 * brace;
        pose.torso.rotation += 0.08 * brace;
        pose.armBack.rotation -= 0.52 * brace;
        pose.foreBack.rotation -= 0.28 * brace;
      }
    }

    // Archer & Scout live aiming elevation tilt
    if ((kind === "sivi-archer" || kind === "sivi-scout") && input.aimPitch) {
      if (act === "civic-archer-draw" || act === "civic-archer-shoot" || act === "civic-alert") {
        pose.torso.rotation += input.aimPitch * 0.3 * (1 - reaction);
        pose.head.rotation += input.aimPitch * 0.42 * (1 - reaction);
      }
    }

    // Town NPC occupational micro-expressions
    if (kind === "clerk" && act === "civic-clerk-doze") {
      const nod = Math.sin(input.clock * 1.45);
      const jolt = Math.pow(Math.max(0, Math.sin(input.clock * 0.72)), 10);
      pose.head.rotation += 0.18 + nod * 0.06 - jolt * 0.14;
      pose.torso.rotation += 0.06 + nod * 0.02;
    } else if (kind === "bartender" && act === "civic-bartender-pour") {
      const stir = Math.sin(input.clock * 3.1);
      pose.armBack.rotation -= 0.28 + stir * 0.16;
      pose.foreBack.rotation -= 0.38 - stir * 0.12;
      pose.head.rotation += Math.sin(input.clock * 1.1) * 0.04;
    } else if (kind === "smuggler" && act === "civic-smuggler-lantern") {
      const swing = Math.sin(input.clock * 2.2);
      pose.armBack.rotation -= 0.35 + swing * 0.08;
      pose.foreBack.rotation -= 0.25;
      pose.head.rotation += Math.sin(input.clock * 1.3) * 0.09;
    } else if (act === "civic-flee" && !input.reduced) {
      pose.torso.rotation += 0.12;
      pose.head.rotation -= 0.08;
    }

    // Subtle non-interrupting skeletal hit flinch when armor/hyper-armor absorbs a blow
    if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
      const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
      const kick = (input.hitFlash ?? 0) * 0.1 * side;
      pose.torso.rotation += kick;
      pose.head.rotation += kick * 0.65;
    }
  };
}

/** Grounded lunging/bracing stance foot offsets for armed civic combatants. */
export function civicFootOffset(
  kind: CivicActorKind,
  move: MovePose,
  side: number,
  weight: number,
  out: Point,
) {
  const act = move.id;
  const s = clamp(weight);
  if (kind === "sivi-captain") {
    if (act === "civic-captain-lunge" || act === "civic-captain-slam") {
      out.x += (side ? 11 : -9) * s;
      out.y += (side ? -4 : 4) * s;
    } else if (act === "civic-captain-combo1" || act === "civic-captain-combo2") {
      out.x += (side ? 8 : -6) * s;
    }
  } else if (kind === "sivi-guard") {
    if (act === "civic-guard-thrust") {
      out.x += (side ? 10 : -8) * s;
    } else if (act === "civic-guard-brace" || act === "civic-alert") {
      out.x += (side ? 5 : -5) * s;
      out.y += 2 * s;
    }
  } else if ((kind === "sivi-archer" || kind === "sivi-scout") && act === "civic-archer-draw") {
    out.x += (side ? 6 : -6) * s;
  }
}

const clipCache = new Map<string, Clip>();

function makeClipTrack(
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

function buildClip(
  name: string,
  duration: number,
  loop: boolean,
  specs: Array<[string, Track["channel"], number[]]>,
  transition = 0.07,
): Clip {
  return {
    name,
    duration,
    loop,
    transition,
    tracks: specs.map(([b, ch, vals]) => makeClipTrack(b, ch, duration, vals)),
  };
}

/** Generate authored multi-bone keyframes for all 11 town roles & Sivi combat moves. */
export function civicActionClip(
  kind: CivicActorKind,
  action: string,
  torsoY = -9,
): Clip {
  const key = `${kind}:${action}`;
  const cached = clipCache.get(key);
  if (cached) return cached;

  const canonical = aliasMotionAction(kind, action);
  const clipName = action;
  const heavy =
    kind === "sivi-guard" || kind === "sivi-captain" || kind === "blacksmith";
  const hipBase = heavy ? -39 : -35;
  const amp = heavy ? 1.2 : 1.5;
  let clip: Clip;

  switch (canonical) {
    case "run":
    case "walk": {
      const fast = canonical === "run";
      const dur = fast ? 0.44 : 0.64;
      const tracks: Array<[string, Track["channel"], number[]]> = [
        [
          "hip",
          "y",
          fast
            ? [hipBase, hipBase - 3, hipBase, hipBase - 3, hipBase]
            : [hipBase, hipBase - 1.5, hipBase, hipBase - 1.5, hipBase],
        ],
        [
          "torso",
          "rotation",
          kind === "sivi-guard" || kind === "sivi-captain"
            ? fast
              ? [0.11, 0.15, 0.11]
              : [0.02, 0.05, 0.02]
            : fast
              ? [0.12, 0.16, 0.12]
              : [0.03, 0.06, 0.03],
        ],
        ["head", "rotation", fast ? [-0.07, -0.1, -0.07] : [-0.02, -0.04, -0.02]],
      ];
      if (kind === "sivi-guard") {
        tracks.push(
          ["arm", "rotation", [-0.18, -0.14, -0.18]],
          ["fore", "rotation", [-0.28, -0.24, -0.28]],
          ["weapon", "rotation", [0.22, 0.18, 0.22]],
          ["armBack", "rotation", [-0.28, -0.24, -0.28]],
          ["foreBack", "rotation", [-0.34, -0.3, -0.34]],
        );
      } else if (kind === "sivi-captain") {
        tracks.push(
          ["arm", "rotation", [-0.2, -0.16, -0.2]],
          ["fore", "rotation", [-0.3, -0.26, -0.3]],
          ["cape", "rotation", fast ? [-0.26, -0.34, -0.26] : [-0.12, -0.16, -0.12]],
        );
      } else if (kind === "sivi-archer" || kind === "sivi-scout") {
        tracks.push(
          ["arm", "rotation", [-0.55, -0.5, -0.55]],
          ["fore", "rotation", [-0.48, -0.44, -0.48]],
          ["weapon", "rotation", [0.32, 0.28, 0.32]],
          ["armBack", "rotation", [0.22, 0.18, 0.22]],
        );
      } else if (kind === "sivi-mage") {
        tracks.push(
          ["arm", "rotation", [-0.24, -0.2, -0.24]],
          ["fore", "rotation", [-0.34, -0.3, -0.34]],
          ["armBack", "rotation", [0.2, 0.26, 0.2]],
        );
      } else {
        tracks.push(
          ["arm", "rotation", fast ? [-0.55, 0.48, -0.55] : [-0.32, 0.26, -0.32]],
          ["armBack", "rotation", fast ? [0.5, -0.45, 0.5] : [0.3, -0.24, 0.3]],
          ...(fast ? [["fore", "rotation", [-0.55, -0.38, -0.55]] as [string, Track["channel"], number[]]] : []),
          ["cape", "rotation", fast ? [-0.26, -0.34, -0.26] : [-0.1, -0.14, -0.1]],
        );
      }
      clip = buildClip(clipName, dur, true, tracks, 0.08);
      break;
    }
    case "civic-flee":
      clip = buildClip(
        clipName,
        0.46,
        true,
        [
          ["hip", "y", [hipBase + 1, hipBase - 3, hipBase + 1, hipBase - 3, hipBase + 1]],
          ["torso", "rotation", [0.18, 0.22, 0.18]],
          ["head", "rotation", [-0.14, -0.1, -0.14]],
          ["arm", "rotation", [-0.75, 0.55, -0.75]],
          ["armBack", "rotation", [-0.6, 0.52, -0.6]],
        ],
        0.06,
      );
      break;
    case "civic-captain-combo1-warn":
      clip = buildClip(clipName, 0.44, false, [
        ["hip", "y", [hipBase, hipBase + 2, hipBase + 3]],
        ["torso", "rotation", [0, -0.22, -0.3]],
        ["head", "rotation", [0, 0.12, 0.18]],
        ["cape", "rotation", [0, 0.14, 0.22]],
      ]);
      break;
    case "civic-captain-combo1":
      clip = buildClip(
        clipName,
        0.24,
        false,
        [
          ["hip", "y", [hipBase + 3, hipBase + 7, hipBase + 4]],
          ["torso", "rotation", [-0.28, 0.36, 0.26]],
          ["head", "rotation", [0.14, -0.18, -0.1]],
          ["cape", "rotation", [0.16, -0.26, -0.16]],
        ],
        0.025,
      );
      break;
    case "civic-captain-combo2-warn":
      clip = buildClip(clipName, 0.34, false, [
        ["hip", "y", [hipBase + 3, hipBase + 5, hipBase + 4]],
        ["torso", "rotation", [0.22, -0.16, -0.24]],
        ["head", "rotation", [-0.08, 0.1, 0.14]],
      ]);
      break;
    case "civic-captain-combo2":
      clip = buildClip(
        clipName,
        0.24,
        false,
        [
          ["hip", "y", [hipBase + 4, hipBase - 1, hipBase + 1]],
          ["torso", "rotation", [-0.2, 0.32, 0.18]],
          ["head", "rotation", [0.1, -0.14, -0.08]],
          ["cape", "rotation", [0.12, -0.3, -0.18]],
        ],
        0.025,
      );
      break;
    case "civic-captain-lunge-warn":
      clip = buildClip(clipName, 0.48, false, [
        ["hip", "x", [0, -4, -6]],
        ["hip", "y", [hipBase, hipBase + 4, hipBase + 6]],
        ["torso", "rotation", [0.04, -0.22, -0.26]],
        ["head", "rotation", [-0.04, 0.14, 0.18]],
      ]);
      break;
    case "civic-captain-lunge":
      clip = buildClip(
        clipName,
        0.26,
        false,
        [
          ["hip", "x", [-5, 7, 5, 1]],
          ["hip", "y", [hipBase + 5, hipBase + 3, hipBase + 4, hipBase + 2]],
          ["torso", "rotation", [-0.18, 0.38, 0.3, 0.16]],
          ["head", "rotation", [0.1, -0.22, -0.15, -0.06]],
          ["cape", "rotation", [0.1, -0.36, -0.28, -0.12]],
        ],
        0.025,
      );
      break;
    case "civic-captain-slam-warn":
      clip = buildClip(clipName, 0.58, false, [
        ["hip", "y", [hipBase, hipBase + 3, hipBase + 5]],
        ["torso", "rotation", [0, -0.24, -0.36]],
        ["head", "rotation", [0, 0.15, 0.22]],
        ["cape", "rotation", [0, 0.18, 0.28]],
      ]);
      break;
    case "civic-captain-slam":
      clip = buildClip(
        clipName,
        0.26,
        false,
        [
          ["hip", "y", [hipBase + 4, hipBase + 9, hipBase + 6]],
          ["torso", "rotation", [-0.32, 0.46, 0.38]],
          ["head", "rotation", [0.16, -0.22, -0.14]],
          ["cape", "rotation", [0.2, -0.34, -0.22]],
        ],
        0.025,
      );
      break;
    case "civic-captain-recover":
      clip = buildClip(clipName, 0.4, false, [
        ["hip", "y", [hipBase + 6, hipBase + 2, hipBase]],
        ["torso", "rotation", [0.34, 0.16, 0.05]],
      ]);
      break;
    case "civic-guard-patrol":
      clip = buildClip(
        clipName,
        0.66,
        true,
        [
          ["hip", "y", [hipBase, hipBase - 1.2, hipBase]],
          ["torso", "rotation", [0.02, 0.05, 0.02]],
          ["head", "rotation", [-0.02, -0.04, -0.02]],
          ["armBack", "rotation", [-0.24, -0.2, -0.24]],
          ["foreBack", "rotation", [-0.28, -0.24, -0.28]],
        ],
        0.08,
      );
      break;
    case "civic-guard-advance":
      clip = buildClip(
        clipName,
        0.62,
        true,
        [
          ["hip", "y", [hipBase + 1, hipBase - 1, hipBase + 1]],
          ["torso", "rotation", [0.06, 0.09, 0.06]],
          ["head", "rotation", [-0.04, -0.06, -0.04]],
          ["armBack", "rotation", [-0.36, -0.38, -0.36]],
          ["foreBack", "rotation", [-0.36, -0.38, -0.36]],
        ],
        0.08,
      );
      break;
    case "civic-guard-brace":
    case "civic-alert":
      clip = buildClip(clipName, 0.9, true, [
        ["hip", "y", [hipBase + 2, hipBase + 3.5, hipBase + 2]],
        ["torso", "rotation", [0.09, 0.13, 0.09]],
        ["head", "rotation", [-0.06, -0.08, -0.06]],
        ["armBack", "rotation", [-0.45, -0.48, -0.45]],
        ["foreBack", "rotation", [-0.4, -0.42, -0.4]],
      ]);
      break;
    case "civic-guard-thrust-warn":
      clip = buildClip(clipName, 0.44, false, [
        ["hip", "x", [0, -4, -6]],
        ["hip", "y", [hipBase + 2, hipBase + 5, hipBase + 6]],
        ["torso", "rotation", [0.08, -0.14, -0.2]],
      ]);
      break;
    case "civic-guard-thrust":
      clip = buildClip(
        clipName,
        0.26,
        false,
        [
          ["hip", "x", [-5, 7, 4, 0]],
          ["hip", "y", [hipBase + 5, hipBase + 2, hipBase + 3, hipBase + 2]],
          ["torso", "rotation", [-0.15, 0.34, 0.24, 0.1]],
          ["head", "rotation", [0.1, -0.18, -0.12, -0.04]],
        ],
        0.025,
      );
      break;
    case "civic-guard-break":
      clip = buildClip(
        clipName,
        0.7,
        true,
        [
          ["hip", "x", [-3, -7, -3]],
          ["hip", "y", [hipBase + 4, hipBase + 7, hipBase + 4]],
          ["torso", "rotation", [-0.26, -0.36, -0.26]],
          ["head", "rotation", [0.22, 0.3, 0.22]],
          ["armBack", "rotation", [0.6, 0.78, 0.6]],
        ],
        0.03,
      );
      break;
    case "civic-archer-draw":
      clip = buildClip(clipName, 0.54, false, [
        ["hip", "y", [hipBase, hipBase + 2, hipBase + 3]],
        ["torso", "rotation", [-0.04, -0.1, -0.12]],
        ["head", "rotation", [0.02, 0.06, 0.08]],
      ]);
      break;
    case "civic-archer-shoot":
      clip = buildClip(
        clipName,
        0.24,
        false,
        [
          ["hip", "x", [0, -4, -1]],
          ["torso", "rotation", [-0.1, -0.22, -0.08]],
          ["head", "rotation", [0.06, 0.14, 0.04]],
        ],
        0.025,
      );
      break;
    case "civic-mage-chant":
      clip = buildClip(clipName, 0.62, false, [
        ["hip", "y", [hipBase - 2, hipBase - 6, hipBase - 4]],
        ["torso", "rotation", [-0.08, -0.18, -0.14]],
        ["head", "rotation", [-0.08, -0.16, -0.12]],
        ["armBack", "rotation", [-0.95, -1.18, -1.08]],
        ["foreBack", "rotation", [-0.4, -0.28, -0.35]],
      ]);
      break;
    case "civic-mage-cast":
      clip = buildClip(
        clipName,
        0.26,
        false,
        [
          ["hip", "y", [hipBase - 4, hipBase - 1, hipBase]],
          ["torso", "rotation", [-0.14, 0.24, 0.12, 0]],
          ["head", "rotation", [-0.06, -0.1, 0]],
          ["armBack", "rotation", [-0.85, 0.42, 0.3, 0.22]],
        ],
        0.03,
      );
      break;
    case "civic-smith-work":
      clip = buildClip(clipName, 0.92, true, [
        ["hip", "y", [hipBase, hipBase - 2, hipBase + 4, hipBase + 3, hipBase]],
        ["torso", "rotation", [0.04, -0.16, 0.24, 0.18, 0.04]],
        ["head", "rotation", [0.05, -0.08, 0.16, 0.12, 0.05]],
      ]);
      break;
    case "civic-clerk-doze":
      clip = buildClip(clipName, 2.6, true, [
        ["hip", "y", [hipBase, hipBase + 1.4, hipBase]],
        ["torso", "rotation", [0.04, 0.11, 0.04]],
        ["head", "rotation", [0.16, 0.28, 0.16]],
      ]);
      break;
    case "civic-bartender-pour":
      clip = buildClip(clipName, 2.0, true, [
        ["hip", "y", [hipBase, hipBase + 1.2, hipBase]],
        ["torso", "rotation", [-0.02, 0.04, -0.02]],
        ["arm", "rotation", [-0.25, -0.35, -0.25]],
        ["armBack", "rotation", [-0.35, -0.52, -0.35]],
      ]);
      break;
    case "civic-smuggler-lantern":
      clip = buildClip(clipName, 2.2, true, [
        ["hip", "y", [hipBase, hipBase + 1.1, hipBase]],
        ["torso", "rotation", [0.03, -0.03, 0.03]],
        ["armBack", "rotation", [-0.42, -0.58, -0.42]],
      ]);
      break;
    case "stagger":
    case "civic-bound":
      clip = buildClip(
        clipName,
        0.34,
        canonical === "civic-bound",
        [
          ["torso", "rotation", [-0.32, -0.12, -0.22]],
          ["head", "rotation", [-0.26, 0.04, -0.14]],
          ["armBack", "rotation", [0.45, 0.62, 0.45]],
        ],
        0.025,
      );
      break;
    case "defeated":
      clip = buildClip(clipName, 0.4, false, [
        ["hip", "y", [hipBase, hipBase + 16]],
        ["torso", "rotation", [0, 0.58]],
      ]);
      break;
    default: {
      const idleTracks: Array<[string, Track["channel"], number[]]> = [
        ["hip", "y", [hipBase, hipBase + amp, hipBase]],
        ["torso", "y", [torsoY, torsoY + 0.6, torsoY]],
        ["head", "rotation", [-0.02, 0.04, -0.02]],
      ];
      if (kind === "sivi-archer" || kind === "sivi-scout") {
        idleTracks.push(
          ["arm", "rotation", [-0.58, -0.52, -0.58]],
          ["fore", "rotation", [-0.52, -0.48, -0.52]],
          ["weapon", "rotation", [0.35, 0.31, 0.35]],
          ["armBack", "rotation", [0.22, 0.28, 0.22]],
        );
      } else if (kind === "sivi-guard") {
        idleTracks.push(
          ["arm", "rotation", [-0.16, -0.13, -0.16]],
          ["fore", "rotation", [-0.26, -0.23, -0.26]],
          ["armBack", "rotation", [-0.22, -0.18, -0.22]],
        );
      } else {
        idleTracks.push(
          ["arm", "rotation", [-0.18, -0.12, -0.18]],
          ["armBack", "rotation", [0.22, 0.28, 0.22]],
        );
      }
      clip = buildClip(clipName, 2.2, true, idleTracks);
      break;
    }
  }

  clipCache.set(key, clip);
  return clip;
}

const civicDefinitions = new Map<CivicActorKind, RigDefinition>();

/** Build or reuse a cached RigDefinition for a civic town actor with full Action-A hooks. */
export function civicActorDefinition(kind: CivicActorKind): RigDefinition {
  const existing = civicDefinitions.get(kind);
  if (existing) return existing;
  const rig = createCivicRig(kind);
  const torsoY = rig.bones.find((b) => b.name === "torso")?.rest.y ?? -9;
  const def: RigDefinition = {
    ...rig,
    actions: { ...ACTION_TRAITS, ...CIVIC_ACTION_TRAITS },
    clip: (action) => civicActionClip(kind, action, torsoY),
    combat: rig.armed
      ? {
          motion: (action) => civicCombatMotion(kind, action),
          mask: (age, masked, out, action) =>
            civicCombatMask(kind, age, masked, out, action),
        }
      : undefined,
    bodyMotion: civicBodyMotion(kind),
    footOffset: rig.armed
      ? (move, side, weight, out) => civicFootOffset(kind, move, side, weight, out)
      : undefined,
  };
  civicDefinitions.set(kind, def);
  return def;
}
