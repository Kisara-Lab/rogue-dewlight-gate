import type { ActionTraits } from "@dewlight/action-a";
import { SKILLS, type SkillPose } from "./skills.ts";

export type { SkillPose };

/** The action vocabulary and its shared timing. Every module reads names and
 *  durations from here, so a retimed action changes in exactly one place. */
export const ACTIONS = [
  "skill-branch",
  "skill-rise",
  "skill-bloom",
  "skill-branch2",
  "skill-rise2",
  "parry",
  "crystal-warn",
  "crystal",
  "garden-warn",
  "garden",
  "radiance-warn",
  "radiance",
  "idle",
  "walk",
  "run",
  "start",
  "brake",
  "turn",
  "launch",
  "rise",
  "apex",
  "fall",
  "land",
  "wall-slide",
  "slash",
  "rising-slash",
  "air-slash",
  "pogo",
  "finisher",
  "dash",
  "bind",
  "hurt",
  "defeat",
  "windup",
  "strike",
  "recover",
  "bound",
  "alert",
  "hop",
  "pass",
  "slam-warn",
  "slam",
  "princess-dialog",
  "princess-chant",
  "princess-chant-enchant",
  "princess-chant-hybrid",
  "princess-chant-spell",
  "princess-enchant-release",
  "princess-hybrid-release",
  "princess-spell-release",
  "princess-awaken",
  "princess-flurry1-warn",
  "princess-flurry1",
  "princess-flurry2-warn",
  "princess-flurry2",
  "princess-flurry3-warn",
  "princess-flurry3",
  "princess-dash-warn",
  "princess-dash",
  "princess-rise-warn",
  "princess-rise",
  "princess-verdict-warn",
  "princess-verdict1",
  "princess-verdict2",
  "princess-verdict3",
  "princess-blink",
  "princess-recover",
  "princess-stagger",
  "lotus-idle",
  "lotus-alert",
  "lotus-volley-warn",
  "lotus-volley",
  "lotus-snipe-warn",
  "lotus-snipe",
  "lotus-hop",
  "lotus-pass",
  "lotus-recover",
  "lotus-stagger",
  "lotus-bound",
  "chanter-idle",
  "chanter-chant-buff",
  "chanter-chant-orbs",
  "chanter-cast-release",
  "chanter-hover-retreat",
  "chanter-backlash",
  "chanter-hurt",
  "knight-idle",
  "knight-march",
  "knight-snare-prep",
  "knight-snare-cast",
  "knight-cleave-windup",
  "knight-cleave-slam",
  "knight-recover",
  "knight-stagger",
  "shield-idle",
  "shield-advance",
  "shield-brace",
  "shield-impact",
  "shield-bash-windup",
  "shield-bash-strike",
  "shield-guard-break",
] as const;
export type Action = (typeof ACTIONS)[number];

const group = (...actions: Action[]): ReadonlySet<string> => new Set(actions);

/** Sword attacks: one latched instance, three-phase timing. */
export const ATTACKS = group(
  "slash",
  "rising-slash",
  "air-slash",
  "pogo",
  "finisher",
);
/** Played on the combat layer. */
export const COMBAT_ACTIONS = group(
  "skill-branch",
  "skill-rise",
  "skill-bloom",
  "skill-branch2",
  "skill-rise2",
  "parry",
  "crystal-warn",
  "crystal",
  "garden-warn",
  "garden",
  "radiance-warn",
  "radiance",
  "slash",
  "rising-slash",
  "air-slash",
  "pogo",
  "finisher",
  "bind",
  "dash",
  "windup",
  "strike",
  "recover",
  "alert",
  "hop",
  "pass",
  "slam-warn",
  "slam",
  "princess-dialog",
  "princess-chant",
  "princess-chant-enchant",
  "princess-chant-hybrid",
  "princess-chant-spell",
  "princess-enchant-release",
  "princess-hybrid-release",
  "princess-spell-release",
  "princess-awaken",
  "princess-flurry1-warn",
  "princess-flurry1",
  "princess-flurry2-warn",
  "princess-flurry2",
  "princess-flurry3-warn",
  "princess-flurry3",
  "princess-dash-warn",
  "princess-dash",
  "princess-rise-warn",
  "princess-rise",
  "princess-verdict-warn",
  "princess-verdict1",
  "princess-verdict2",
  "princess-verdict3",
  "princess-blink",
  "princess-recover",
  "princess-stagger",
  "lotus-idle",
  "lotus-alert",
  "lotus-volley-warn",
  "lotus-volley",
  "lotus-snipe-warn",
  "lotus-snipe",
  "lotus-hop",
  "lotus-pass",
  "lotus-recover",
  "lotus-stagger",
  "lotus-bound",
  "chanter-idle",
  "chanter-chant-buff",
  "chanter-chant-orbs",
  "chanter-cast-release",
  "chanter-hover-retreat",
  "chanter-backlash",
  "knight-idle",
  "knight-march",
  "knight-snare-prep",
  "knight-snare-cast",
  "knight-cleave-windup",
  "knight-cleave-slam",
  "knight-recover",
  "knight-stagger",
  "shield-idle",
  "shield-advance",
  "shield-brace",
  "shield-impact",
  "shield-bash-windup",
  "shield-bash-strike",
  "shield-guard-break",
);
/** Played on the reaction layer. */
export const REACTIONS = group("hurt", "defeat", "bound", "chanter-hurt");
/** Short locomotion clips chosen by the driver rather than derived from velocity. */
export const TRANSITIONS = group("launch", "land", "turn", "brake", "start");
export const LOOPING = group(
  "idle",
  "walk",
  "run",
  "rise",
  "apex",
  "fall",
  "wall-slide",
  "bound",
  "princess-dialog",
  "princess-chant",
  "princess-chant-enchant",
  "princess-chant-hybrid",
  "princess-chant-spell",
  "princess-stagger",
  "lotus-idle",
  "lotus-stagger",
  "lotus-bound",
  "chanter-idle",
  "chanter-chant-buff",
  "chanter-chant-orbs",
  "chanter-hover-retreat",
  "chanter-backlash",
  "knight-idle",
  "knight-march",
  "knight-stagger",
  "shield-idle",
  "shield-advance",
  "shield-brace",
  "shield-guard-break",
);
/** Grounded, moving attacks that keep the locomotion lower body. */
export const UPPER_BODY_COMBAT = group(
  "parry",
  "slash",
  "rising-slash",
  "air-slash",
  "pogo",
  "bind",
);
/** The root carries the body; feet neither plant nor step. */
export const UNPLANTED = group(
  "dash",
  "skill-branch",
  "skill-branch2",
  "defeat",
  "hop",
  "wall-slide",
  "lotus-hop",
  "lotus-pass",
);
/** Travel does not advance the gait cycle. */
export const GAIT_FROZEN = group(
  "dash",
  "skill-branch",
  "skill-branch2",
  "defeat",
  "hurt",
  "hop",
  "wall-slide",
  "lotus-hop",
  "lotus-pass",
);
/** No stepping even while the root moves. */
export const STEP_BLOCKED = group(
  "dash",
  "skill-branch",
  "skill-branch2",
  "defeat",
  "hurt",
  "bound",
  "hop",
  "wall-slide",
  "lotus-hop",
  "lotus-pass",
);
/** Each new instance fires one body impulse. */
export const IMPULSIVE = group(
  "skill-branch",
  "skill-rise",
  "skill-bloom",
  "skill-branch2",
  "skill-rise2",
  "crystal",
  "garden",
  "radiance",
  "slash",
  "rising-slash",
  "air-slash",
  "pogo",
  "finisher",
  "dash",
  "strike",
  "slam",
  "hurt",
  "princess-flurry1",
  "princess-flurry2",
  "princess-flurry3",
  "princess-dash",
  "princess-rise",
  "princess-awaken",
  "princess-enchant-release",
  "princess-hybrid-release",
  "princess-spell-release",
  "princess-verdict1",
  "princess-verdict2",
  "princess-verdict3",
  "lotus-volley",
  "lotus-snipe",
  "lotus-hop",
  "lotus-pass",
  "chanter-cast-release",
  "knight-snare-cast",
  "knight-cleave-slam",
  "shield-impact",
  "shield-bash-strike",
);
/** Player actions that cut the post-hit recovery fade short. */
export const RECOVERY_CANCEL = group(
  "slash",
  "rising-slash",
  "air-slash",
  "pogo",
  "finisher",
  "dash",
  "bind",
  "launch",
  "hurt",
);
const ANTICIPATIONS = group(
  "windup",
  "slam-warn",
  "princess-chant",
  "princess-chant-enchant",
  "princess-chant-hybrid",
  "princess-chant-spell",
  "princess-flurry1-warn",
  "princess-flurry2-warn",
  "princess-flurry3-warn",
  "princess-dash-warn",
  "princess-rise-warn",
  "princess-verdict-warn",
  "lotus-volley-warn",
  "lotus-snipe-warn",
  "chanter-chant-buff",
  "chanter-chant-orbs",
  "knight-snare-prep",
  "knight-cleave-windup",
  "shield-bash-windup",
);
const RELEASES = group(
  "strike",
  "slam",
  "dash",
  "princess-flurry1",
  "princess-flurry2",
  "princess-flurry3",
  "princess-dash",
  "princess-rise",
  "princess-awaken",
  "princess-enchant-release",
  "princess-hybrid-release",
  "princess-spell-release",
  "princess-verdict1",
  "princess-verdict2",
  "princess-verdict3",
  "lotus-volley",
  "lotus-snipe",
  "chanter-cast-release",
  "knight-snare-cast",
  "knight-cleave-slam",
  "shield-bash-strike",
);

/** Seconds. Clip lengths and the driver windows that select those clips. */
export const TIMING = {
  attack: 0.38,
  /** Attack phases: anticipation until `attackRelease`, release until `attackRecovery`. */
  attackRelease: 0.065,
  attackRecovery: 0.16,
  dash: 0.19,
  bind: 0.45,
  hurtHero: 0.24,
  hurt: 0.2,
  defeat: 0.65,
  turn: 0.16,
  brake: 0.18,
  start: 0.16,
  launch: 0.16,
  land: 0.22,
  recover: 0.45,
  slamWarn: 1.05,
} as const;
export const SKILL_DURATION = {
  branch: SKILLS.branch.duration,
  rise: SKILLS.rise.duration,
  bloom: SKILLS.bloom.duration,
};

export function attackPhase(age: number) {
  return age < TIMING.attackRelease
    ? "anticipation"
    : age < TIMING.attackRecovery
      ? "release"
      : "recovery";
}
/** Coarse stage label for diagnostics. */
export function actionStage(action: Action, age: number): string {
  return ANTICIPATIONS.has(action)
    ? "anticipation"
    : RELEASES.has(action)
      ? "release"
      : action === "hurt"
        ? "impact"
        : ATTACKS.has(action)
          ? attackPhase(age)
          : action;
}

/** The traits the animation engine reads, derived from the lists above. */
export const ACTION_TRAITS: Record<string, ActionTraits> = Object.fromEntries(
  ACTIONS.map((action): [string, ActionTraits] => {
    const attack = ATTACKS.has(action);
    return [
      action,
      {
        layer: REACTIONS.has(action)
          ? "reaction"
          : COMBAT_ACTIONS.has(action)
            ? "combat"
            : undefined,
        blend:
          action === "hurt" || action === "chanter-hurt"
            ? "additive"
            : undefined,
        transition: TRANSITIONS.has(action),
        upperBody: UPPER_BODY_COMBAT.has(action),
        unplanted: UNPLANTED.has(action),
        gaitFrozen: GAIT_FROZEN.has(action),
        stepBlocked: STEP_BLOCKED.has(action),
        feetFollowRoot: action === "defeat",
        impulse: !IMPULSIVE.has(action)
          ? undefined
          : action === "hurt"
            ? "hit"
            : action === "rising-slash" ||
                action === "princess-flurry2" ||
                action === "princess-rise" ||
                action === "princess-verdict2" ||
                action === "lotus-volley" ||
                action === "lotus-snipe" ||
                action === "lotus-hop"
              ? -1
              : 1,
        recoveryCancel: RECOVERY_CANCEL.has(action),
        latched: attack,
        mirrorsHit: action === "hurt",
        echo:
          action === "dash" ||
          action === "skill-branch" ||
          action === "skill-branch2" ||
          action === "skill-rise2" ||
          action === "princess-dash" ||
          action === "princess-blink" ||
          action === "princess-flurry3" ||
          action === "princess-verdict1" ||
          action === "princess-verdict2" ||
          action === "princess-verdict3" ||
          action === "lotus-hop" ||
          action === "lotus-pass" ||
          action === "lotus-snipe" ||
          action === "knight-cleave-slam" ||
          action === "shield-bash-strike",
        phases: attack
          ? [TIMING.attackRelease, TIMING.attackRecovery]
          : undefined,
        stage: ANTICIPATIONS.has(action)
          ? "anticipation"
          : RELEASES.has(action)
            ? "release"
            : action === "hurt"
              ? "impact"
              : undefined,
      },
    ];
  }),
);
