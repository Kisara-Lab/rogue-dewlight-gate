import type { Pose } from "@dewlight/action-a";
import { clamp } from "@dewlight/action-a";
import type { ActorInput, ActorState } from "@dewlight/action-a";
import { TIMING } from "./actions.ts";
import { combatMotion } from "./combat-motion.ts";

/** The hero leans into parries, heavy finishers, pogos, and airborne swings. */
export function swordBody(pose: Pose, _input: ActorInput, state: ActorState) {
  const { layers, airWeight, lastCombat } = state;
  const combat = layers.combat;
  const motion = combatMotion(lastCombat ?? "idle");
  if (!motion || !combat.enabled || combat.weight <= 0) return;

  const w = combat.weight;
  if (lastCombat === "parry") {
    const brace = Math.sin(
      clamp(combat.age / Math.max(0.18, motion.duration)) * Math.PI,
    );
    pose.hip.y += brace * 2.2 * w;
    pose.torso.rotation -= brace * 0.14 * w;
    pose.head.rotation += brace * 0.08 * w;
    pose.armBack.rotation += brace * 0.45 * w;
    pose.foreBack.rotation -= brace * 0.35 * w;
    return;
  }

  if (lastCombat === "finisher") {
    const t = clamp(combat.age / Math.max(0.24, motion.duration));
    // Slight windup lean back then heavy forward drive on slam
    const drive =
      t < 0.28
        ? -(t / 0.28) * 0.14
        : Math.sin(((t - 0.28) / 0.72) * Math.PI) * 0.22;
    pose.torso.rotation += drive * w;
    pose.hip.y += Math.max(0, drive) * 7 * w;
    pose.armBack.rotation -= drive * 0.8 * w;
  } else if (lastCombat === "pogo") {
    const tuck = Math.sin(clamp(combat.age / TIMING.attack) * Math.PI) * w;
    pose.torso.rotation += tuck * 0.16;
    pose.hip.y -= tuck * 3.5;
    pose.armBack.rotation -= tuck * 0.55;
  }

  const u = clamp(combat.age / TIMING.attack);
  const air = Math.sin(u * Math.PI) * airWeight * w;
  pose.torso.rotation -= air * motion.airborne.counter;
  pose.armBack.rotation -= air * 0.65;
  pose.foreBack.rotation -= air * 0.25;
  pose.hip.y -= air * 2;
}

/** Flight has no planted roots or ground gait. Wingbeat is essential motion. */
export function wingBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat,
    reaction = state.layers.reaction.weight;
  const fold =
    input.action === "windup"
      ? 1 - clamp(input.age / 0.85) * 0.85
      : input.action === "strike"
        ? 0.12
        : 1;
  const beat = Math.sin(input.clock * 13);
  const velocity = clamp((input.vx * input.facing) / 340, -1, 1);
  pose.hip.y += Math.sin(input.clock * 3.5) * 1.3 * (1 - combat.weight * 0.6);
  pose.torso.rotation += velocity * 0.13 * (1 - reaction);
  pose.abdomen.rotation -= velocity * 0.18;
  pose.head.rotation -= velocity * 0.07;
  pose.wingBack.rotation += beat * 0.3 * fold;
  pose.wingFront.rotation -= Math.sin(input.clock * 13 - 0.35) * 0.3 * fold;
}

/** Elven priestess levitation: slow, serene float and starlight wing breathing (no insect buzz). */
export function elfFloatBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const velocity = clamp((input.vx * input.facing) / 300, -1, 1);
  pose.hip.y += Math.sin(input.clock * 2.5) * 1.8 * (1 - combat.weight * 0.5);
  pose.torso.rotation += velocity * 0.1 * (1 - reaction);
  pose.head.rotation -= velocity * 0.05;
  pose.wingBack.rotation += Math.sin(input.clock * 3.2) * 0.12;
  pose.wingFront.rotation -= Math.sin(input.clock * 3.2 - 0.3) * 0.12;
}

/** Noble humanoid stride for grounded Elven Legion warriors. */
export function elfWarriorBody(
  pose: Pose,
  input: ActorInput,
  state: ActorState,
) {
  const { rig, gait } = state;
  const reaction = state.layers.reaction.weight;
  const phase = gait * Math.PI * 2;
  const moving = clamp(Math.abs(input.vx) / rig.motion.swaySpeed);
  const weight = moving * (1 - reaction);
  pose.hip.x += Math.sin(phase) * weight * rig.motion.swayAmount;
  pose.torso.rotation -= Math.sin(phase - 0.25) * weight * 0.04;
  pose.head.rotation += Math.sin(phase - 0.45) * weight * 0.02;
}

/** Morning-Star Elven Princess: sovereign levitation glide + gentle wing breathing & poised carriage. */
export function princessBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const velocity = clamp((input.vx * input.facing) / 340, -1, 1);
  pose.hip.y += Math.sin(input.clock * 2.4) * 1.8 * (1 - combat.weight * 0.55);
  pose.torso.rotation += velocity * 0.1 * (1 - reaction);
  pose.head.rotation -= velocity * 0.03;
  pose.wingBack.rotation += Math.sin(input.clock * 3.1) * 0.09;
  pose.wingFront.rotation -= Math.sin(input.clock * 3.1 - 0.35) * 0.09;
}

/** Heavy walkers roll their hips with the gait. */
export function walkerBody(pose: Pose, input: ActorInput, state: ActorState) {
  const { rig, gait } = state;
  const reaction = state.layers.reaction.weight;
  const phase = gait * Math.PI * 2;
  const moving = clamp(Math.abs(input.vx) / rig.motion.swaySpeed);
  const weight = moving * (1 - reaction);
  pose.hip.x += Math.sin(phase) * weight * rig.motion.swayAmount;
  pose.torso.rotation -= Math.sin(phase - 0.35) * weight * 0.055;
  pose.head.rotation += Math.sin(phase - 0.6) * weight * 0.025;
}
