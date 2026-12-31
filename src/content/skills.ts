import type {
  SkillBlock,
  SkillDefinition,
  SkillPose as Pose,
} from "@kisara-lab/action-skill";

export type AttackId = "slash1" | "slash2" | "slash3" | "air" | "pogo";
export type SkillId = "branch" | "rise" | "bloom";
export type BlinkId = "branch2" | "rise2";
export type MoveId = AttackId | SkillId | BlinkId | "parry";
export type MovePose = Pose<MoveId>;
export type SkillPose = Pose<SkillId>;

/** What landing a hit feels like. */
export interface HitFeel {
  /** Seconds the simulation freezes. */
  hitstop: number;
  /** Camera shake intensity. */
  shake: number;
  /** Light energy returned per target hit. */
  energy: number;
  /** How far a creature is shoved, in pixels. */
  push: number;
  /** Draws creatures toward the caster until the last or killing hit,
   *  which flings them away. */
  pull?: boolean;
  /** Drives airborne creatures into the ground. */
  slam?: boolean;
  /** Tosses creatures into the air. */
  lift?: boolean;
  /** Pitch of the contact sound. */
  sound: number;
  /** Size of the spark at the point of contact, 0..1. */
  spark: number;
}
/** Everything the hero can swing: sword attacks and sword-dance skills run on
 *  one runtime, so they buffer, chain and cancel into each other. */
export interface GameMove extends SkillDefinition {
  id: MoveId;
  kind: "attack" | "skill" | "blink" | "guard";
  /** The animation action that plays it. */
  action: string;
  feel: HitFeel;
}
export interface GameSkill extends GameMove {
  id: SkillId;
  kind: "skill";
  name: string;
  key: string;
  /** Effect colour, size, and how many half-turns the effect sweeps. */
  color: number;
  radius: number;
  ring: number;
  turns: number;
}

const SWING = {
  cost: 0,
  cooldown: 0,
  duration: 0.32,
  release: 0.05,
  recovery: 0.19,
  cancelInto: ["dash", "jump", "bind", "parry"],
  // A swing that connects flows straight into the next move.
  hitCancel: { after: 0.11, into: ["*", "dash", "jump"] },
} as const;
const light: HitFeel = {
  hitstop: 0.04,
  shake: 0.004,
  energy: 2,
  push: 44,
  sound: 96,
  spark: 0.85,
};

export const SWORD_ATTACKS: Record<AttackId, GameMove> = {
  slash1: {
    ...SWING,
    id: "slash1",
    kind: "attack",
    action: "slash",
    hits: [{ at: 0.07, end: 0.07, reach: 112, height: 90 }],
    feel: light,
  },
  slash2: {
    ...SWING,
    id: "slash2",
    kind: "attack",
    action: "rising-slash",
    hits: [{ at: 0.07, end: 0.07, reach: 112, height: 90 }],
    feel: { ...light, sound: 108 },
  },
  /** The finisher steps in and hits hard. */
  slash3: {
    ...SWING,
    id: "slash3",
    kind: "attack",
    action: "finisher",
    duration: 0.42,
    release: 0.08,
    recovery: 0.27,
    hitCancel: { after: 0.17, into: ["*", "dash", "jump"] },
    hits: [{ at: 0.1, end: 0.1, reach: 146, height: 110 }],
    movement: { start: 0.03, end: 0.13, distance: 78 },
    feel: {
      hitstop: 0.1,
      shake: 0.009,
      energy: 4,
      push: 150,
      sound: 70,
      spark: 1,
    },
  },
  air: {
    ...SWING,
    id: "air",
    kind: "attack",
    action: "air-slash",
    airOnly: true,
    hits: [{ at: 0.07, end: 0.07, reach: 112, height: 100 }],
    feel: light,
  },
  pogo: {
    ...SWING,
    id: "pogo",
    kind: "attack",
    action: "pogo",
    airOnly: true,
    bothSides: true,
    hits: [{ at: 0.06, end: 0.12, reach: 82, height: 112 }],
    feel: { ...light, sound: 118, push: 24 },
  },
};
export const SKILLS: Record<SkillId, GameSkill> = {
  branch: {
    id: "branch",
    kind: "skill",
    action: "skill-branch",
    name: "折光穿枝",
    key: "Q",
    cost: 20,
    cooldown: 2.6,
    duration: 0.38,
    release: 0.1,
    recovery: 0.26,
    cancelInto: ["dash"],
    hitCancel: { after: 0.17, into: ["*", "dash", "jump"] },
    hits: [{ at: 0.1, end: 0.24, reach: 128, height: 95 }],
    movement: { start: 0.1, end: 0.26, distance: 215 },
    feel: {
      hitstop: 0.055,
      shake: 0.0045,
      energy: 8,
      push: 95,
      sound: 470,
      spark: 1,
    },
    color: 0xb2eee0,
    radius: 62,
    ring: 62,
    turns: 1,
  },
  rise: {
    id: "rise",
    kind: "skill",
    action: "skill-rise",
    name: "藤芽升锋",
    key: "E",
    cost: 25,
    cooldown: 3.8,
    duration: 0.5,
    release: 0.14,
    recovery: 0.3,
    oncePerAir: true,
    cancelInto: ["dash"],
    hitCancel: { after: 0.19, into: ["*", "dash"] },
    hits: [{ at: 0.14, end: 0.14, reach: 124, height: 165 }],
    launch: { at: 0.14, speed: -560 },
    feel: {
      hitstop: 0.06,
      shake: 0.005,
      energy: 8,
      push: 30,
      lift: true,
      sound: 520,
      spark: 1,
    },
    color: 0xd5ecb5,
    radius: 56,
    ring: 46,
    turns: 1,
  },
  bloom: {
    id: "bloom",
    kind: "skill",
    action: "skill-bloom",
    name: "露华回旋",
    key: "R",
    cost: 35,
    cooldown: 6,
    duration: 0.76,
    release: 0.14,
    recovery: 0.52,
    airOnly: true,
    bothSides: true,
    cancelInto: ["dash"],
    hits: [0.14, 0.3, 0.46].map((at) => ({
      at,
      end: at,
      reach: 150,
      height: 130,
    })),
    gravity: { end: 0.48, scale: 0.2 },
    feel: {
      hitstop: 0.045,
      shake: 0.0045,
      energy: 6,
      push: 60,
      pull: true,
      sound: 700,
      spark: 1,
    },
    color: 0xffe7b8,
    radius: 78,
    ring: 56,
    turns: 6,
  },
};
/** Second stages: press the same key again shortly after the first cast to
 *  flash to a new place and cut. Free, and usable once per cast. */
export const BLINKS: Record<BlinkId, GameMove> = {
  /** Vanish and reappear far ahead; everything on the line is cut. */
  branch2: {
    id: "branch2",
    kind: "blink",
    action: "skill-branch2",
    cost: 0,
    cooldown: 0,
    duration: 0.36,
    release: 0.04,
    recovery: 0.2,
    follows: { skill: "branch", window: 1.2 },
    cancelInto: ["dash", "jump"],
    hitCancel: { after: 0.12, into: ["*", "dash", "jump"] },
    blink: { at: 0.04, dx: 260, dy: 0 },
    hits: [{ at: 0.07, end: 0.07, reach: 300, height: 110 }],
    feel: {
      hitstop: 0.11,
      shake: 0.011,
      energy: 6,
      push: 170,
      sound: 380,
      spark: 1,
    },
  },
  /** Flash above and ahead, then come down like a blade. */
  rise2: {
    id: "rise2",
    kind: "blink",
    action: "skill-rise2",
    cost: 0,
    cooldown: 0,
    duration: 0.46,
    release: 0.05,
    recovery: 0.3,
    follows: { skill: "rise", window: 1.2 },
    cancelInto: ["dash", "jump"],
    hitCancel: { after: 0.16, into: ["*", "dash", "jump"] },
    bothSides: true,
    blink: { at: 0.04, dx: 90, dy: -150 },
    launch: { at: 0.06, speed: 980 },
    hits: [{ at: 0.08, end: 0.34, reach: 125, height: 165 }],
    feel: {
      hitstop: 0.105,
      shake: 0.012,
      energy: 6,
      push: 90,
      slam: true,
      sound: 300,
      spark: 1,
    },
  },
};
/** Seconds from the press in which an incoming blow is turned aside. */
export const PARRY_WINDOW = 0.18;
/** Light energy a successful parry returns. */
export const PARRY_ENERGY = 15;
/** The guard: no hit of its own. Struck inside the window, the blow is
 *  turned aside; after it the hero is open until the move ends. */
export const PARRY: GameMove = {
  id: "parry",
  kind: "guard",
  action: "parry",
  cost: 0,
  cooldown: 0,
  duration: 0.42,
  release: 0.02,
  recovery: PARRY_WINDOW,
  hits: [],
  feel: {
    hitstop: 0.13,
    shake: 0.009,
    energy: 0,
    push: 90,
    sound: 1240,
    spark: 1,
  },
};
/** Which second stage each skill key performs. */
export const SECOND_STAGE: Partial<Record<SkillId, BlinkId>> = {
  branch: "branch2",
  rise: "rise2",
};
export const MOVES: Record<MoveId, GameMove> = {
  ...SWORD_ATTACKS,
  ...SKILLS,
  ...BLINKS,
  parry: PARRY,
};
export const SKILL_IDS: readonly SkillId[] = ["branch", "rise", "bloom"];
export const isSkill = (id: MoveId): id is SkillId =>
  MOVES[id].kind === "skill";

/** Whether a player strike cracks frontal shields, super-armor, and resets light-hit poise buildup. */
export function isArmorBreakingMove(
  kind: GameMove["kind"],
  skill: MoveId,
  streakBreak = false,
  riposteReady = false,
): boolean {
  return (
    kind !== "attack" ||
    skill === "slash3" ||
    skill === "pogo" ||
    streakBreak ||
    riposteReady
  );
}

/** Seconds after a swing starts in which the next press continues the combo. */
const COMBO_WINDOW = 0.85;
/** Which sword attack the next press performs: three ground swings in a row
 *  ending in the finisher, or the air slash off the ground. */
export function nextAttack(
  grounded: boolean,
  last: MoveId | undefined,
  sinceLast: number,
  downHeld = false,
): AttackId {
  if (!grounded) return downHeld ? "pogo" : "air";
  const previous = sinceLast < COMBO_WINDOW ? last : undefined;
  return previous === "slash1"
    ? "slash2"
    : previous === "slash2"
      ? "slash3"
      : "slash1";
}

import { t } from "../i18n/index.ts";

/** Integer energy cost shown in the HUD, matching the minimum energy required to cast. */
export function displaySkillCost(baseCost: number, scale: number): number {
  return Math.max(0, Math.ceil(baseCost * scale - 1e-6));
}

/** Player-facing wording for why a skill is unavailable. */
export function skillBlockText(block: SkillBlock | null, cooldown: number) {
  return block === "blocked"
    ? t("skill.reason.locked")
    : block === "air-only"
      ? t("skill.reason.air")
      : block === "once-per-air"
        ? t("skill.reason.airUsed")
        : block === "cooldown"
          ? `${cooldown.toFixed(1)}s`
          : block === "energy"
            ? t("skill.reason.energy")
            : "";
}
