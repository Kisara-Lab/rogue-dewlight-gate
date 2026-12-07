import Phaser from "phaser";
import {
  createRig,
  SKIN_PARTS,
  SKIN_VARIANT_EXTRAS,
  SKIN_VARIANT_LEGS,
  SKIN_VARIANTS,
} from "./rigs.ts";
import { PART_PAINTERS } from "./skins/index.ts";

const S = 2,
  W = 128,
  H = 128;

export const PARTS: readonly string[] = SKIN_PARTS;

/** One cached, high resolution Canvas atlas shared by every ACTION-A actor. */
export function ensureSkin(scene: Phaser.Scene) {
  if (scene.textures.exists("action-a")) return;
  const cols = 16;
  const rows = Math.ceil(PARTS.length / cols);
  // Phaser createCanvas requests willReadFrequently:true, which is appropriate
  // for pixel editing but expensive for our immutable, rotated render atlas.
  const surface = document.createElement("canvas");
  surface.width = W * S * cols;
  surface.height = H * S * rows;
  surface.getContext("2d", { willReadFrequently: false });
  const atlas = scene.textures.addCanvas("action-a", surface)!;
  // Readback is restricted to a small scratch surface. Reading the final atlas
  // repeatedly can force Chromium to use a CPU-backed render source.
  const scratch = document.createElement("canvas");
  scratch.width = W * S;
  scratch.height = H * S;
  const c = scratch.getContext("2d", { willReadFrequently: true })!;
  const sizes: Record<string, { width: number; height: number }> = {
    leg: { width: 15, height: 42 },
    limb: { width: 23, height: 42 },
    boot: { width: 29, height: 17 },
    joint: { width: 24, height: 24 },
  };
  const registerSize = (name: string | undefined, w: number, h: number) => {
    if (!name) return;
    const previous = sizes[name] ?? { width: 0, height: 0 };
    sizes[name] = {
      width: Math.max(previous.width, Math.min(124, w)),
      height: Math.max(previous.height, Math.min(124, h)),
    };
  };
  for (const kind of [
    "hero",
    "moss",
    "moth",
    "guardian",
    "elf",
    "elf-float",
    "elf-princess",
    "lotus",
    "knight",
    "elf-shield",
    "rift-scout",
    "witch",
    "frost",
    "chime",
    "prism",
    "morga",
  ] as const) {
    const baseRig = createRig(kind);
    for (const skin of baseRig.skin)
      registerSize(skin.texture, skin.width, skin.height);
    const leg = baseRig.legSkin;
    registerSize(leg.legFrame, leg.width ?? 16, 42);
    registerSize(leg.shinFrame, leg.shin ?? 14, 42);
    registerSize(leg.jointFrame, leg.knee ?? 18, leg.knee ?? 18);
    registerSize(
      leg.bootFrame,
      leg.bootFrame ? (leg.footWidth ?? 29) : 29,
      leg.footHeight ?? 17,
    );
  }
  for (const overrides of Object.values(SKIN_VARIANTS))
    for (const ov of Object.values(overrides))
      if (ov) registerSize(ov.texture, ov.width ?? 64, ov.height ?? 64);
  for (const extras of Object.values(SKIN_VARIANT_EXTRAS))
    for (const extra of extras ?? [])
      registerSize(extra.texture, extra.width, extra.height);
  for (const leg of Object.values(SKIN_VARIANT_LEGS)) {
    if (!leg) continue;
    registerSize(leg.legFrame, leg.width ?? 16, 42);
    registerSize(leg.shinFrame, leg.shin ?? 14, 42);
    registerSize(leg.jointFrame, leg.knee ?? 18, leg.knee ?? 18);
    registerSize(
      leg.bootFrame,
      leg.bootFrame ? (leg.footWidth ?? 29) : 29,
      leg.footHeight ?? 17,
    );
  }

  PARTS.forEach((part, index) => {
    const col = index % cols,
      row = Math.floor(index / cols);
    c.clearRect(0, 0, scratch.width, scratch.height);
    c.save();
    c.scale(S, S);
    c.translate(64, 64);
    PART_PAINTERS[part]?.(c, part);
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
    const width = Math.ceil(size.width * S),
      height = Math.ceil(size.height * S);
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
