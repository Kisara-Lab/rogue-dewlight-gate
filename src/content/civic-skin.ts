import Phaser from "phaser";
import { CIVIC_SKIN_PARTS, createCivicRig, type CivicActorKind } from "./civic-registry.ts";
import { CIVIC_PART_PAINTERS } from "./skins/civic.ts";

export const CIVIC_ATLAS_KEY = "action-a-civic";

const S = 2,
  W = 128,
  H = 128;

const ALL_CIVIC_KINDS: readonly CivicActorKind[] = [
  "sivi-guard",
  "sivi-archer",
  "sivi-captain",
  "sivi-mage",
  "sivi-scout",
  "blacksmith",
  "bartender",
  "smuggler",
  "clerk",
  "archon",
  "villager",
];

/** Build and cache the dedicated second skeletal atlas ("action-a-civic") for town NPCs & Sivi troops. */
export function ensureCivicSkin(scene: Phaser.Scene) {
  if (scene.textures.exists(CIVIC_ATLAS_KEY)) return;
  const cols = 16;
  const rows = Math.ceil(CIVIC_SKIN_PARTS.length / cols);
  const surface = document.createElement("canvas");
  surface.width = W * S * cols;
  surface.height = H * S * rows;
  surface.getContext("2d", { willReadFrequently: false });
  const atlas = scene.textures.addCanvas(CIVIC_ATLAS_KEY, surface)!;

  const scratch = document.createElement("canvas");
  scratch.width = W * S;
  scratch.height = H * S;
  const c = scratch.getContext("2d", { willReadFrequently: true })!;

  const sizes: Record<string, { width: number; height: number }> = {
    civicLeg: { width: 15, height: 42 },
    civicArm: { width: 22, height: 40 },
    civicGlove: { width: 22, height: 40 },
    civicBoot: { width: 28, height: 16 },
    civicJoint: { width: 22, height: 22 },
  };
  const registerSize = (name: string | undefined, w: number, h: number) => {
    if (!name) return;
    const prev = sizes[name] ?? { width: 0, height: 0 };
    sizes[name] = {
      width: Math.max(prev.width, Math.min(124, w)),
      height: Math.max(prev.height, Math.min(124, h)),
    };
  };

  for (const kind of ALL_CIVIC_KINDS) {
    const rig = createCivicRig(kind);
    for (const skin of rig.skin) registerSize(skin.texture, skin.width, skin.height);
    const leg = rig.legSkin;
    registerSize(leg.legFrame, leg.width ?? 16, 42);
    registerSize(leg.shinFrame, leg.shin ?? 14, 42);
    registerSize(leg.jointFrame, leg.knee ?? 18, leg.knee ?? 18);
    registerSize(leg.bootFrame, leg.footWidth ?? 28, leg.footHeight ?? 16);
  }

  CIVIC_SKIN_PARTS.forEach((part, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    c.clearRect(0, 0, scratch.width, scratch.height);
    c.save();
    c.scale(S, S);
    c.translate(64, 64);
    CIVIC_PART_PAINTERS[part](c, part);
    c.restore();
    const pixels = c.getImageData(0, 0, W * S, H * S).data;
    let minX = W * S,
      minY = H * S,
      maxX = 0,
      maxY = 0;
    for (let y = 0; y < H * S; y++)
      for (let x = 0; x < W * S; x++)
        if (pixels[(y * W * S + x) * 4 + 3]) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
    if (maxX < minX || maxY < minY) {
      minX = minY = 0;
      maxX = W * S - 1;
      maxY = H * S - 1;
    }
    const pad = 3;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(W * S - 1, maxX + pad);
    maxY = Math.min(H * S - 1, maxY + pad);
    const size = sizes[part] ?? { width: 64, height: 64 };
    const width = Math.ceil(size.width * S);
    const height = Math.ceil(size.height * S);
    atlas.context.drawImage(
      scratch,
      minX,
      minY,
      maxX - minX + 1,
      maxY - minY + 1,
      col * W * S + 3,
      row * H * S + 3,
      width,
      height,
    );
    atlas.add(part, 0, col * W * S, row * H * S, width + 6, height + 6);
  });
  atlas.refresh();
}
