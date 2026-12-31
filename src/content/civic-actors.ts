import type Phaser from "phaser";
import { createPhaserActor } from "@kisara-lab/action-a/phaser";
import { civicActionClip, civicActorDefinition } from "./civic-motion.ts";
import type { CivicActorKind } from "./civic-registry.ts";
import { CIVIC_ATLAS_KEY, ensureCivicSkin } from "./civic-skin.ts";

export { civicActionClip, civicActorDefinition };

/** Instantiate an Action-A PhaserActor bound to the separate "action-a-civic" atlas. */
export function createCivicActor(
  scene: Phaser.Scene,
  kind: CivicActorKind,
  depth = 5.4,
  echoes = kind === "sivi-captain" || kind === "sivi-mage",
) {
  ensureCivicSkin(scene);
  return createPhaserActor(scene, civicActorDefinition(kind), {
    texture: CIVIC_ATLAS_KEY,
    depth,
    echoes,
  });
}
