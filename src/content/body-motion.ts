import type { Pose } from "@kisara-lab/action-a";
import { clamp } from "@kisara-lab/action-a";
import type { ActorInput, ActorState } from "@kisara-lab/action-a";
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

/** Morning-Star Elven Princess: aerodynamic sovereign levitation, phase-driven wing choreography & skeletal recoil. */
export function princessBody(pose: Pose, input: ActorInput, state: ActorState) {
  const combat = state.layers.combat;
  const reaction = state.layers.reaction.weight;
  const act = input.action;
  const velocity = clamp((input.vx * input.facing) / 480, -1, 1);
  const vyTerm = clamp((input.vy ?? 0) / 360, -1, 1);
  const breath = Math.sin(input.clock * 2.5);

  pose.hip.y += breath * 1.7 * (1 - combat.weight * 0.45);
  pose.torso.rotation +=
    (velocity * 0.13 + vyTerm * 0.05) * (1 - reaction * 0.8);
  pose.head.rotation -= velocity * 0.04;

  if (act === "princess-chant" || act === "princess-chant-hybrid") {
    const flare = 0.16 + Math.sin(input.clock * 5.2) * 0.08;
    pose.wingBack.rotation += flare;
    pose.wingFront.rotation -= flare * 0.85;
  } else if (act === "princess-chant-enchant") {
    const shimmer = 0.12 + Math.sin(input.clock * 4.4) * 0.05;
    pose.wingBack.rotation += shimmer;
    pose.wingFront.rotation -= shimmer * 0.75;
  } else if (act === "princess-chant-spell") {
    const arch = 0.24 + Math.sin(input.clock * 6.2) * 0.09;
    pose.wingBack.rotation += arch;
    pose.wingFront.rotation -= arch;
  } else if (
    act === "princess-enchant-release" ||
    act === "princess-hybrid-release" ||
    act === "princess-spell-release"
  ) {
    pose.wingBack.rotation += 0.28;
    pose.wingFront.rotation -= 0.26;
  } else if (act === "princess-awaken") {
    const pulse = 0.28 + Math.sin(input.clock * 11) * 0.1;
    pose.wingBack.rotation += pulse;
    pose.wingFront.rotation -= pulse;
  } else if (
    act === "princess-dash" ||
    act === "princess-verdict1" ||
    act === "princess-verdict2" ||
    act === "princess-verdict3"
  ) {
    // Sleek backward sweep while cutting at supersonic speed.
    pose.wingBack.rotation -= 0.28;
    pose.wingFront.rotation += 0.24;
  } else if (act === "princess-stagger" || act === "bound") {
    const quiver = Math.sin(input.clock * 14) * 0.035;
    pose.wingBack.rotation -= 0.12 - quiver;
    pose.wingFront.rotation += 0.1 + quiver;
  } else {
    const beat = Math.sin(input.clock * 3.2);
    pose.wingBack.rotation += beat * 0.095 - vyTerm * 0.09;
    pose.wingFront.rotation -=
      Math.sin(input.clock * 3.2 - 0.35) * 0.095 + vyTerm * 0.07;
  }

  // Subtle non-interrupting skeletal flinch on armored/chant hits so blows carry real weight.
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    const kick = (input.hitFlash ?? 0) * 0.11 * side;
    pose.torso.rotation += kick;
    pose.head.rotation += kick * 0.65;
    pose.wingBack.rotation += kick * 0.8;
  }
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

/** Crimson-Lotus Ranger: directional kiting lean, airborne vy arc, real-time aimPitch & recoil flinch. */
export function lotusBody(pose: Pose, input: ActorInput, state: ActorState) {
  const { rig, gait, layers } = state;
  const combat = layers.combat;
  const reaction = layers.reaction.weight;
  const act = input.action;
  const pitch = input.aimPitch ?? 0;

  if (act === "walk" || act === "run" || act === "lotus-idle") {
    const phase = gait * Math.PI * 2;
    const moving = clamp(Math.abs(input.vx) / rig.motion.swaySpeed);
    const weight = moving * (1 - reaction);
    const dirVel = clamp((input.vx * input.facing) / 280, -1, 1);
    pose.hip.x += Math.sin(phase) * weight * rig.motion.swayAmount;
    pose.torso.rotation += dirVel * 0.08 * (1 - reaction);
    pose.head.rotation -= dirVel * 0.05 * (1 - reaction);
  }

  if (!input.grounded && (act === "lotus-hop" || act === "lotus-pass")) {
    const vyTerm = clamp((input.vy ?? 0) / 380, -1, 1);
    pose.torso.rotation += vyTerm * 0.14 * (1 - reaction);
    pose.cape.rotation -= 0.18 + Math.abs(vyTerm) * 0.12;
  }

  if (
    pitch &&
    (act === "lotus-volley-warn" ||
      act === "lotus-volley" ||
      act === "lotus-snipe-warn" ||
      act === "lotus-snipe" ||
      act === "lotus-alert")
  ) {
    pose.torso.rotation += pitch * 0.32 * (1 - reaction);
    pose.head.rotation += pitch * 0.45 * (1 - reaction);
  }

  if (act === "lotus-snipe-warn" && input.age >= 0.45 && !input.reduced) {
    const hum = Math.sin(input.clock * 46) * 0.014 * combat.weight;
    pose.torso.rotation += hum;
    pose.head.rotation -= hum * 0.6;
  }

  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    const kick = (input.hitFlash ?? 0) * 0.1 * side;
    pose.torso.rotation += kick;
    pose.head.rotation += kick * 0.65;
  }
}

/** Starlight Chanter: buoyant arcane float, pulsing chant wings, and staff focus lean. */
export function chanterBody(pose: Pose, input: ActorInput, state: ActorState) {
  elfFloatBody(pose, input, state);
  const cast = clamp(input.castCharge ?? 0, 0, 1);
  if (cast > 0.04 && state.layers.reaction.weight < 0.35) {
    const pulse = input.reduced ? 0 : Math.sin(input.clock * 8.2);
    pose.wingBack.rotation -= 0.18 * cast + pulse * 0.08 * cast;
    pose.wingFront.rotation += 0.18 * cast + pulse * 0.08 * cast;
  }
}

/** Runeblade Knight: heavy armored gait stride and greatsword momentum follow-through. */
export function knightBody(pose: Pose, input: ActorInput, state: ActorState) {
  const { rig, gait, layers } = state;
  const reaction = layers.reaction.weight;
  const phase = gait * Math.PI * 2;
  const moving = clamp(Math.abs(input.vx) / rig.motion.swaySpeed);
  const weight = moving * (1 - reaction);
  pose.hip.x += Math.sin(phase) * weight * rig.motion.swayAmount;
  pose.torso.rotation -= Math.sin(phase - 0.25) * weight * 0.05;
  if ((input.hitFlash ?? 0) > 0 && !input.reduced && reaction < 0.25) {
    const side = -Math.sign((input.hitDirection ?? 1) * input.facing || -1);
    pose.torso.rotation += (input.hitFlash ?? 0) * 0.08 * side;
  }
}

/** Silverwall Shieldbearer: braced phalanx stance & flinch dampened behind tower shield. */
export function shieldBody(pose: Pose, input: ActorInput, state: ActorState) {
  const { rig, gait, layers } = state;
  const reaction = layers.reaction.weight;
  const phase = gait * Math.PI * 2;
  const moving = clamp(Math.abs(input.vx) / rig.motion.swaySpeed);
  const weight = moving * (1 - reaction);
  pose.hip.x += Math.sin(phase) * weight * rig.motion.swayAmount * 0.7;
  const brace = clamp(input.guardBrace ?? 0, 0, 1);
  if (brace > 0.05 && !input.guardBroken && reaction < 0.35) {
    pose.hip.y += 2.2 * brace;
    pose.torso.rotation += 0.09 * brace;
  }
}
