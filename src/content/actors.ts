import type Phaser from "phaser";
import { createPhaserActor } from "@kisara-lab/action-a/phaser";
import type { Clip, RigDefinition } from "@kisara-lab/action-a";
import { ACTION_TRAITS, type SkillPose } from "./actions.ts";
import {
  chanterBody,
  elfFloatBody,
  elfWarriorBody,
  knightBody,
  lotusBody,
  princessBody,
  shieldBody,
  swordBody,
  walkerBody,
  wingBody,
} from "./body-motion.ts";
import {
  archetypeFootOffset,
  chanterCombatMask,
  chanterCombatMotion,
  knightCombatMask,
  knightCombatMotion,
  shieldCombatMask,
  shieldCombatMotion,
} from "./archetype-motion.ts";
import { combatMask, combatMotion } from "./combat-motion.ts";
import {
  lotusCombatMask,
  lotusCombatMotion,
  lotusFootOffset,
} from "./lotus-motion.ts";
import {
  princessCombatMask,
  princessCombatMotion,
  princessFootOffset,
} from "./princess-motion.ts";
import {
  riftScoutCombatMask,
  riftScoutCombatMotion,
  riftScoutFootOffset,
} from "./rift-scout-motion.ts";
import {
  witchBody,
  witchCombatMask,
  witchCombatMotion,
} from "./witch-motion.ts";
import {
  frostBody,
  frostCombatMask,
  frostCombatMotion,
} from "./frost-motion.ts";
import {
  chimeBody,
  chimeCombatMask,
  chimeCombatMotion,
} from "./chime-motion.ts";
import {
  prismBody,
  prismCombatMask,
  prismCombatMotion,
} from "./prism-motion.ts";
import {
  outlandBody,
  outlandCombatMask,
  outlandCombatMotion,
  outlandFootOffset,
} from "./outland-motion.ts";
import {
  morgaBody,
  morgaCombatMask,
  morgaCombatMotion,
  morgaFootOffset,
} from "./morga-motion.ts";
import {
  applySkinVariant,
  createRig,
  getClip,
  type ActorKind,
  type SkinVariant,
} from "./rigs.ts";
import { skillFootOffset } from "./skill-body.ts";
import { ensureSkin } from "./skin.ts";

const definitions = new Map<string, RigDefinition>();

/** Rogue: every authored pose is pushed further from rest. The weapon arm is
 *  left alone (its hand is solved to the blade path) and so are the root and
 *  opacity tracks. */
const BIG: Record<string, number> = {
  torso: 1.45,
  hip: 1.4,
  head: 1.5,
  armBack: 1.35,
  foreBack: 1.3,
  crown: 1.5,
  cape: 1.4,
  wingBack: 1.3,
  wingFront: 1.3,
  abdomen: 1.4,
};
const exaggerated = new Map<Clip, Clip>();
function exaggerate(
  rig: ReturnType<typeof createRig>,
  action: string,
  variant?: SkinVariant,
): Clip {
  const clip = getClip(rig, action, variant);
  let big = exaggerated.get(clip);
  if (!big) {
    big = {
      ...clip,
      tracks: clip.tracks.map((track) => {
        const gain = BIG[track.bone];
        if (!gain || track.channel === "alpha") return track;
        const rest =
          rig.bones.find((b) => b.name === track.bone)?.rest[track.channel] ??
          (track.channel === "scaleX" || track.channel === "scaleY" ? 1 : 0);
        return {
          ...track,
          keys: track.keys.map((key) => ({
            ...key,
            value: rest + (key.value - rest) * gain,
            tangentIn:
              key.tangentIn === undefined ? undefined : key.tangentIn * gain,
            tangentOut:
              key.tangentOut === undefined ? undefined : key.tangentOut * gain,
          })),
        };
      }),
    };
    exaggerated.set(clip, big);
  }
  return big;
}

/** The game's characters and archetype/boss skin variants as animation-engine definitions. */
export function actorDefinition(
  kind: ActorKind,
  variant?: SkinVariant,
): RigDefinition {
  const key = `${kind}:${variant ?? ""}`;
  let definition = definitions.get(key);
  if (!definition) {
    const rig = applySkinVariant(createRig(kind), variant);
    const isAbyss = Boolean(variant?.startsWith("abyss-"));
    const isMorga = rig.kind === "morga";
    definition = {
      ...rig,
      actions: ACTION_TRAITS,
      clip: (action) => exaggerate(rig, action, variant),
      combat: isMorga
        ? { motion: morgaCombatMotion, mask: morgaCombatMask }
        : isAbyss
          ? { motion: outlandCombatMotion, mask: outlandCombatMask }
          : rig.kind === "elf-princess"
            ? { motion: princessCombatMotion, mask: princessCombatMask }
            : rig.kind === "lotus"
              ? { motion: lotusCombatMotion, mask: lotusCombatMask }
              : rig.kind === "elf-float"
                ? { motion: chanterCombatMotion, mask: chanterCombatMask }
                : rig.kind === "knight"
                  ? { motion: knightCombatMotion, mask: knightCombatMask }
                  : rig.kind === "elf-shield"
                    ? { motion: shieldCombatMotion, mask: shieldCombatMask }
                    : rig.kind === "rift-scout"
                      ? {
                          motion: riftScoutCombatMotion,
                          mask: riftScoutCombatMask,
                        }
                      : rig.kind === "witch"
                        ? { motion: witchCombatMotion, mask: witchCombatMask }
                        : rig.kind === "frost"
                          ? { motion: frostCombatMotion, mask: frostCombatMask }
                          : rig.kind === "chime"
                            ? { motion: chimeCombatMotion, mask: chimeCombatMask }
                            : rig.kind === "prism"
                              ? {
                                  motion: prismCombatMotion,
                                  mask: prismCombatMask,
                                }
                              : rig.armed
                                ? { motion: combatMotion, mask: combatMask }
                                : undefined,
      bodyMotion: isMorga
        ? morgaBody
        : isAbyss
          ? outlandBody
          : rig.kind === "elf-princess"
            ? princessBody
            : rig.kind === "lotus"
              ? lotusBody
              : rig.kind === "elf-float"
                ? chanterBody
                : rig.kind === "knight"
                  ? knightBody
                  : rig.kind === "elf-shield"
                    ? shieldBody
                    : rig.kind === "rift-scout"
                      ? elfWarriorBody
                      : rig.kind === "witch"
                        ? witchBody
                        : rig.kind === "frost"
                          ? frostBody
                          : rig.kind === "chime"
                            ? chimeBody
                            : rig.kind === "prism"
                              ? prismBody
                              : rig.armed
                                ? swordBody
                                : rig.kind === "elf"
                                  ? elfWarriorBody
                                  : rig.flying
                                    ? wingBody
                                    : walkerBody,
      footOffset: isMorga
        ? (move, side, weight, out) =>
            morgaFootOffset(move, side, weight, out)
        : isAbyss
          ? (move, side, weight, out) =>
              outlandFootOffset(move, side, weight, out)
          : rig.kind === "elf-princess"
            ? (move, side, weight, out) =>
                princessFootOffset(move, side, weight, out)
            : rig.kind === "lotus"
              ? (move, side, weight, out) =>
                  lotusFootOffset(move, side, weight, out)
              : rig.kind === "knight" ||
                  rig.kind === "elf-shield" ||
                  rig.kind === "frost"
                ? (move, side, weight, out) =>
                    archetypeFootOffset(move, side, weight, out)
                : rig.kind === "rift-scout"
                  ? (move, side, weight, out) =>
                      riftScoutFootOffset(move, side, weight, out)
                  : rig.armed
                    ? (move, side, weight, out) =>
                        skillFootOffset(move as SkillPose, side, weight, out)
                    : undefined,
    };
    definitions.set(key, definition);
  }
  return definition;
}

export function createActor(
  scene: Phaser.Scene,
  kind: ActorKind,
  depth = 6,
  echoes = kind === "hero",
  variant?: SkinVariant,
) {
  ensureSkin(scene);
  const definition = actorDefinition(kind, variant);
  return createPhaserActor(scene, definition, {
    texture: "action-a",
    depth,
    echoes,
  });
}
