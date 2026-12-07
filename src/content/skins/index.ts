import { BOSS_PAINTERS } from "./bosses-skin.ts";
import { CREATURE_PAINTERS } from "./creatures-skin.ts";
import type { PartPainter } from "./draw-helpers.ts";
import { ELF_LEGION_PAINTERS } from "./elf-legion-skin.ts";
import { ELITE_PAINTERS } from "./elites-skin.ts";
import { HERO_PAINTERS } from "./hero-skin.ts";
import { OUTLAND_PAINTERS } from "./outland.ts";
import { PRINCESS_PAINTERS } from "./princess-skin.ts";

export type { PartPainter } from "./draw-helpers.ts";

export const PART_PAINTERS: Record<string, PartPainter> = {
  ...CREATURE_PAINTERS,
  ...HERO_PAINTERS,
  ...BOSS_PAINTERS,
  ...ELITE_PAINTERS,
  ...ELF_LEGION_PAINTERS,
  ...OUTLAND_PAINTERS,
  ...PRINCESS_PAINTERS,
};
