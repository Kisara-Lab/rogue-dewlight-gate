import type { RigDefinition } from "@dewlight/action-a";

export type RigData = Omit<RigDefinition, "actions" | "clip">;
export type Rig = RigData;

export type ActorKind =
  | "hero"
  | "moss"
  | "moth"
  | "guardian"
  | "elf"
  | "elf-float"
  | "elf-princess"
  | "lotus"
  | "knight"
  | "elf-shield"
  | "rift-scout"
  | "witch"
  | "frost"
  | "chime"
  | "prism";
export type SkinVariant =
  | "moss"
  | "moth"
  | "spitter"
  | "crusher"
  | "stalker"
  | "spore"
  | "dew-crown"
  | "twin-left"
  | "twin-right"
  | "mirror"
  | "final"
  | "thunder"
  | "lotus"
  | "knight"
  | "elf-shield"
  | "elf-archer"
  | "elf-chanter"
  | "elf-blade"
  | "elf-princess"
  | "rift-sword"
  | "rift-saber"
  | "rift-witch"
  | "frost-warden"
  | "chime-sylph"
  | "prism-weaver";

export interface SkinOverride {
  texture: string;
  width?: number;
  height?: number;
}

export const SKIN_PARTS = [
  "cape",
  "tunic",
  "shell",
  "mossShell",
  "guardianShell",
  "limb",
  "glove",
  "hood",
  "mask",
  "mothHead",
  "guardianHead",
  "crown",
  "sprout",
  "wing",
  "sword",
  "lamp",
  "leg",
  "boot",
  "joint",
  "spitterShell",
  "spitterHead",
  "spitterCrown",
  "spitterCape",
  "crusherShell",
  "crusherHead",
  "crusherCrown",
  "crusherCape",
  "stalkerShell",
  "stalkerHead",
  "stalkerCrown",
  "stalkerCape",
  "sporeShell",
  "sporeBulb",
  "sporeHead",
  "sporeCrown",
  "sporeWing",
  "sporeCape",
  "twinShell",
  "twinShellRight",
  "twinHeadLeft",
  "twinHeadRight",
  "twinCrownLeft",
  "twinCrownRight",
  "twinCape",
  "twinCapeRight",
  "twinWingLeft",
  "twinWingRight",
  "twinBladeLeft",
  "twinBladeRight",
  "twinLimbLeft",
  "twinLimbRight",
  "twinBootLeft",
  "twinBootRight",
  "mirrorShell",
  "mirrorHead",
  "mirrorCrown",
  "mirrorCape",
  "mirrorWing",
  "mirrorBlade",
  "mirrorLimb",
  "mirrorBoot",
  "finalShell",
  "finalHead",
  "finalCrown",
  "finalCape",
  "finalWing",
  "finalBlade",
  "finalLimb",
  "finalBoot",
  "dewClub",
  "thunderShell",
  "thunderHead",
  "thunderCrown",
  "thunderCape",
  "thunderBlade",
  "heroScarf",
  "heroCrest",
  "heroArm",
  "heroGlove",
  "heroLeg",
  "heroBoot",
  "lotusShell",
  "lotusHead",
  "lotusCrown",
  "lotusCape",
  "lotusBow",
  "knightShell",
  "knightHead",
  "knightCrown",
  "knightCape",
  "knightBlade",
  "elfShieldShell",
  "elfShieldHead",
  "elfShieldCrown",
  "elfShieldCape",
  "elfTowerShield",
  "elfArcherShell",
  "elfArcherHead",
  "elfArcherCrown",
  "elfArcherCape",
  "elfLongbow",
  "elfChanterShell",
  "elfChanterHead",
  "elfChanterCrown",
  "elfChanterCape",
  "elfStaff",
  "elfBladeShell",
  "elfBladeHead",
  "elfBladeCrown",
  "elfBladeCape",
  "elfRuneblade",
  "elfArm",
  "elfGlove",
  "elfLeg",
  "elfBoot",
  "elfStarWing",
  "princessShell",
  "princessHead",
  "princessCrown",
  "princessCape",
  "princessWing",
  "princessBlade",
  "princessArm",
  "princessGlove",
  "princessLeg",
  "princessBoot",
  "lotusArm",
  "lotusGlove",
  "lotusLeg",
  "lotusBoot",
  "knightArm",
  "knightGlove",
  "knightLeg",
  "knightBoot",
  "riftSwordShell",
  "riftSwordHead",
  "riftSwordCrown",
  "riftSwordCape",
  "riftSwordBlade",
  "riftSaberShell",
  "riftSaberHead",
  "riftSaberCrown",
  "riftSaberCape",
  "riftSaberBlade",
  "riftArm",
  "riftGlove",
  "riftLeg",
  "riftBoot",
  "witchShell",
  "witchHead",
  "witchCrown",
  "witchCape",
  "witchStaff",
  "witchArm",
  "witchGlove",
  "frostShell",
  "frostHead",
  "frostCrown",
  "frostCape",
  "frostHalberd",
  "frostArm",
  "frostGlove",
  "frostLeg",
  "frostBoot",
  "chimeShell",
  "chimeHead",
  "chimeCrown",
  "chimeCape",
  "chimeWing",
  "chimeLance",
  "chimeArm",
  "chimeGlove",
  "chimeLeg",
  "chimeBoot",
  "prismShell",
  "prismHead",
  "prismCrown",
  "prismCape",
  "prismRod",
  "prismArm",
  "prismGlove",
  "prismLeg",
  "prismBoot",
] as const;

export const SKIN_VARIANTS: Record<
  SkinVariant,
  Partial<Record<string, SkinOverride>>
> = {
  moss: {},
  moth: {},
  spitter: {
    torso: { texture: "spitterShell", width: 34, height: 34 },
    head: { texture: "spitterHead", width: 28, height: 28 },
    crown: { texture: "spitterCrown", width: 36, height: 28 },
    cape: { texture: "spitterCape", width: 28, height: 26 },
  },
  crusher: {
    torso: { texture: "crusherShell", width: 46, height: 38 },
    head: { texture: "crusherHead", width: 32, height: 30 },
    crown: { texture: "crusherCrown", width: 40, height: 26 },
    cape: { texture: "crusherCape", width: 38, height: 30 },
  },
  stalker: {
    torso: { texture: "stalkerShell", width: 34, height: 34 },
    head: { texture: "stalkerHead", width: 28, height: 30 },
    crown: { texture: "stalkerCrown", width: 38, height: 28 },
    cape: { texture: "stalkerCape", width: 36, height: 34 },
  },
  spore: {
    torso: { texture: "sporeShell", width: 42, height: 38 },
    abdomen: { texture: "sporeBulb", width: 28, height: 30 },
    head: { texture: "sporeHead", width: 32, height: 26 },
    crown: { texture: "sporeCrown", width: 32, height: 22 },
    wingBack: { texture: "sporeWing", width: 42, height: 36 },
    wingFront: { texture: "sporeWing", width: 38, height: 32 },
    cape: { texture: "sporeCape", width: 26, height: 22 },
  },
  "dew-crown": {},
  "twin-left": {
    torso: { texture: "twinShell", width: 58, height: 72 },
    head: { texture: "twinHeadLeft", width: 50, height: 46 },
    crown: { texture: "twinCrownLeft", width: 88, height: 54 },
    cape: { texture: "twinCape", width: 54, height: 58 },
    arm: { texture: "twinLimbLeft", width: 16, height: 25 },
    armBack: { texture: "twinLimbLeft", width: 15, height: 25 },
    fore: { texture: "twinLimbLeft", width: 17, height: 23 },
    foreBack: { texture: "twinLimbLeft", width: 16, height: 23 },
  },
  "twin-right": {
    torso: { texture: "twinShellRight", width: 58, height: 72 },
    head: { texture: "twinHeadRight", width: 50, height: 46 },
    crown: { texture: "twinCrownRight", width: 88, height: 54 },
    cape: { texture: "twinCapeRight", width: 54, height: 58 },
    arm: { texture: "twinLimbRight", width: 16, height: 25 },
    armBack: { texture: "twinLimbRight", width: 15, height: 25 },
    fore: { texture: "twinLimbRight", width: 17, height: 23 },
    foreBack: { texture: "twinLimbRight", width: 16, height: 23 },
  },
  mirror: {
    torso: { texture: "mirrorShell", width: 84, height: 84 },
    head: { texture: "mirrorHead", width: 58, height: 58 },
    crown: { texture: "mirrorCrown", width: 112, height: 64 },
    cape: { texture: "mirrorCape", width: 66, height: 54 },
    arm: { texture: "mirrorLimb", width: 18, height: 27 },
    armBack: { texture: "mirrorLimb", width: 17, height: 27 },
    fore: { texture: "mirrorLimb", width: 19, height: 25 },
    foreBack: { texture: "mirrorLimb", width: 18, height: 25 },
  },
  final: {
    torso: { texture: "finalShell", width: 102, height: 84 },
    head: { texture: "finalHead", width: 66, height: 56 },
    crown: { texture: "finalCrown", width: 122, height: 70 },
    cape: { texture: "finalCape", width: 78, height: 60 },
    arm: { texture: "finalLimb", width: 22, height: 29 },
    armBack: { texture: "finalLimb", width: 21, height: 29 },
    fore: { texture: "finalLimb", width: 24, height: 27 },
    foreBack: { texture: "finalLimb", width: 22, height: 27 },
  },
  thunder: {
    torso: { texture: "thunderShell", width: 36, height: 36 },
    head: { texture: "thunderHead", width: 30, height: 30 },
    crown: { texture: "thunderCrown", width: 42, height: 30 },
    cape: { texture: "thunderCape", width: 40, height: 38 },
  },
  lotus: {
    torso: { texture: "lotusShell", width: 34, height: 42 },
    head: { texture: "lotusHead", width: 32, height: 34 },
    crown: { texture: "lotusCrown", width: 44, height: 30 },
    cape: { texture: "lotusCape", width: 48, height: 56 },
    arm: { texture: "lotusArm", width: 8.5, height: 17 },
    armBack: { texture: "lotusArm", width: 8, height: 17 },
    fore: { texture: "lotusGlove", width: 8.5, height: 16 },
    foreBack: { texture: "lotusGlove", width: 8, height: 16 },
  },
  knight: {
    torso: { texture: "knightShell", width: 46, height: 42 },
    head: { texture: "knightHead", width: 34, height: 34 },
    crown: { texture: "knightCrown", width: 52, height: 36 },
    cape: { texture: "knightCape", width: 46, height: 42 },
    arm: { texture: "knightArm", width: 11, height: 20 },
    armBack: { texture: "knightArm", width: 10, height: 20 },
    fore: { texture: "knightGlove", width: 11, height: 19 },
    foreBack: { texture: "knightGlove", width: 10, height: 19 },
  },
  "elf-shield": {
    torso: { texture: "elfShieldShell", width: 32, height: 37 },
    head: { texture: "elfShieldHead", width: 32, height: 36 },
    crown: { texture: "elfShieldCrown", width: 38, height: 28 },
    cape: { texture: "elfShieldCape", width: 44, height: 54 },
  },
  "elf-archer": {
    torso: { texture: "elfArcherShell", width: 26, height: 34 },
    head: { texture: "elfArcherHead", width: 31, height: 35 },
    crown: { texture: "elfArcherCrown", width: 34, height: 24 },
    cape: { texture: "elfArcherCape", width: 38, height: 48 },
  },
  "elf-chanter": {
    torso: { texture: "elfChanterShell", width: 30, height: 38 },
    head: { texture: "elfChanterHead", width: 32, height: 36 },
    crown: { texture: "elfChanterCrown", width: 42, height: 32 },
    cape: { texture: "elfChanterCape", width: 48, height: 60 },
  },
  "elf-blade": {
    torso: { texture: "elfBladeShell", width: 28, height: 36 },
    head: { texture: "elfBladeHead", width: 32, height: 36 },
    crown: { texture: "elfBladeCrown", width: 36, height: 26 },
    cape: { texture: "elfBladeCape", width: 42, height: 54 },
  },
  "elf-princess": {
    torso: { texture: "princessShell", width: 44, height: 74 },
    head: { texture: "princessHead", width: 40, height: 48 },
    crown: { texture: "princessCrown", width: 42, height: 28 },
    cape: { texture: "princessCape", width: 62, height: 80 },
    arm: { texture: "princessArm", width: 8, height: 18 },
    armBack: { texture: "princessArm", width: 7.5, height: 18 },
    fore: { texture: "princessGlove", width: 8, height: 17 },
    foreBack: { texture: "princessGlove", width: 7.5, height: 17 },
  },
  "rift-sword": {
    torso: { texture: "riftSwordShell", width: 30, height: 38 },
    head: { texture: "riftSwordHead", width: 32, height: 35 },
    crown: { texture: "riftSwordCrown", width: 40, height: 28 },
    cape: { texture: "riftSwordCape", width: 44, height: 54 },
  },
  "rift-saber": {
    torso: { texture: "riftSaberShell", width: 34, height: 40 },
    head: { texture: "riftSaberHead", width: 32, height: 35 },
    crown: { texture: "riftSaberCrown", width: 54, height: 30 },
    cape: { texture: "riftSaberCape", width: 48, height: 56 },
  },
  "rift-witch": {
    torso: { texture: "witchShell", width: 34, height: 44 },
    head: { texture: "witchHead", width: 32, height: 35 },
    crown: { texture: "witchCrown", width: 54, height: 34 },
    cape: { texture: "witchCape", width: 50, height: 62 },
    arm: { texture: "witchArm", width: 9, height: 17 },
    armBack: { texture: "witchArm", width: 8.5, height: 17 },
    fore: { texture: "witchGlove", width: 9, height: 16 },
    foreBack: { texture: "witchGlove", width: 8.5, height: 16 },
  },
  "frost-warden": {
    torso: { texture: "frostShell", width: 44, height: 42 },
    head: { texture: "frostHead", width: 34, height: 35 },
    crown: { texture: "frostCrown", width: 48, height: 34 },
    cape: { texture: "frostCape", width: 46, height: 48 },
    arm: { texture: "frostArm", width: 11, height: 20 },
    armBack: { texture: "frostArm", width: 10, height: 20 },
    fore: { texture: "frostGlove", width: 11, height: 19 },
    foreBack: { texture: "frostGlove", width: 10, height: 19 },
  },
  "chime-sylph": {
    torso: { texture: "chimeShell", width: 32, height: 40 },
    head: { texture: "chimeHead", width: 30, height: 34 },
    crown: { texture: "chimeCrown", width: 42, height: 30 },
    cape: { texture: "chimeCape", width: 44, height: 52 },
    arm: { texture: "chimeArm", width: 9, height: 17 },
    armBack: { texture: "chimeArm", width: 8.5, height: 17 },
    fore: { texture: "chimeGlove", width: 9, height: 16 },
    foreBack: { texture: "chimeGlove", width: 8.5, height: 16 },
  },
  "prism-weaver": {
    torso: { texture: "prismShell", width: 32, height: 40 },
    head: { texture: "prismHead", width: 30, height: 34 },
    crown: { texture: "prismCrown", width: 44, height: 32 },
    cape: { texture: "prismCape", width: 46, height: 54 },
    arm: { texture: "prismArm", width: 9, height: 17 },
    armBack: { texture: "prismArm", width: 8.5, height: 17 },
    fore: { texture: "prismGlove", width: 9, height: 16 },
    foreBack: { texture: "prismGlove", width: 8.5, height: 16 },
  },
};

export const SKIN_VARIANT_EXTRAS: Partial<
  Record<SkinVariant, RigData["skin"]>
> = {
  thunder: [
    {
      bone: "weapon",
      texture: "thunderBlade",
      width: 18,
      height: 56,
      originY: 0.76,
      depth: 5,
    },
  ],
  lotus: [
    {
      bone: "weapon",
      texture: "lotusBow",
      width: 34,
      height: 74,
      originY: 0.5,
      depth: 5.5,
    },
  ],
  knight: [
    {
      bone: "weapon",
      texture: "knightBlade",
      width: 28,
      height: 96,
      originY: 0.78,
      depth: 5.5,
    },
  ],
  "elf-shield": [
    {
      bone: "weapon",
      texture: "elfTowerShield",
      width: 56,
      height: 92,
      originY: 0.5,
      depth: 6.5,
    },
  ],
  "elf-archer": [
    {
      bone: "weapon",
      texture: "elfLongbow",
      width: 42,
      height: 84,
      originY: 0.5,
      depth: 5.5,
    },
  ],
  "elf-chanter": [
    {
      bone: "weapon",
      texture: "elfStaff",
      width: 38,
      height: 92,
      originY: 0.68,
      depth: 5.5,
    },
  ],
  "elf-blade": [
    {
      bone: "weapon",
      texture: "elfRuneblade",
      width: 30,
      height: 96,
      originY: 0.78,
      depth: 5.5,
    },
  ],
  "rift-sword": [
    {
      bone: "weapon",
      texture: "riftSwordBlade",
      width: 24,
      height: 76,
      originY: 0.78,
      depth: 5.5,
    },
  ],
  "rift-saber": [
    {
      bone: "weapon",
      texture: "riftSaberBlade",
      width: 26,
      height: 86,
      originY: 0.78,
      depth: 5.5,
    },
  ],
  "rift-witch": [
    {
      bone: "weapon",
      texture: "witchStaff",
      width: 24,
      height: 82,
      originY: 0.72,
      depth: 5.5,
    },
  ],
  "frost-warden": [
    {
      bone: "weapon",
      texture: "frostHalberd",
      width: 30,
      height: 104,
      originY: 0.78,
      depth: 5.5,
    },
  ],
  "dew-crown": [
    {
      bone: "weapon",
      texture: "dewClub",
      width: 32,
      height: 76,
      originY: 0.78,
      depth: 5,
    },
  ],
  "twin-left": [
    {
      bone: "wingBack",
      texture: "twinWingLeft",
      width: 106,
      height: 84,
      originY: 0.68,
      depth: -5,
    },
    {
      bone: "weapon",
      texture: "twinBladeLeft",
      width: 26,
      height: 86,
      originY: 0.78,
      depth: 5,
    },
  ],
  "twin-right": [
    {
      bone: "wingBack",
      texture: "twinWingRight",
      width: 106,
      height: 84,
      originY: 0.68,
      depth: -5,
    },
    {
      bone: "weapon",
      texture: "twinBladeRight",
      width: 26,
      height: 86,
      originY: 0.78,
      depth: 5,
    },
  ],
  mirror: [
    {
      bone: "wingBack",
      texture: "mirrorWing",
      width: 116,
      height: 94,
      originY: 0.58,
      depth: -5,
    },
    {
      bone: "wingFront",
      texture: "mirrorWing",
      width: 92,
      height: 74,
      originY: 0.58,
      depth: -2,
    },
    {
      bone: "weapon",
      texture: "mirrorBlade",
      width: 28,
      height: 96,
      originY: 0.78,
      depth: 5,
    },
  ],
  final: [
    {
      bone: "wingBack",
      texture: "finalWing",
      width: 122,
      height: 102,
      originY: 0.6,
      depth: -5,
    },
    {
      bone: "wingFront",
      texture: "finalWing",
      width: 98,
      height: 82,
      originY: 0.6,
      depth: -2,
    },
    {
      bone: "weapon",
      texture: "finalBlade",
      width: 34,
      height: 104,
      originY: 0.78,
      depth: 5,
    },
  ],
  "elf-princess": [
    {
      bone: "weapon",
      texture: "princessBlade",
      width: 24,
      height: 108,
      originY: 0.8,
      depth: 6,
    },
  ],
};

export const SKIN_VARIANT_LEGS: Partial<
  Record<SkinVariant, Partial<RigData["legSkin"]>>
> = {
  "twin-left": {
    width: 14,
    shin: 12,
    knee: 15,
    ankle: 12,
    footWidth: 24,
    footHeight: 15,
    legFrame: "twinLimbLeft",
    shinFrame: "twinLimbLeft",
    bootFrame: "twinBootLeft",
  },
  "twin-right": {
    width: 14,
    shin: 12,
    knee: 15,
    ankle: 12,
    footWidth: 24,
    footHeight: 15,
    legFrame: "twinLimbRight",
    shinFrame: "twinLimbRight",
    bootFrame: "twinBootRight",
  },
  mirror: {
    legFrame: "mirrorLimb",
    shinFrame: "mirrorLimb",
    bootFrame: "mirrorBoot",
  },
  final: {
    width: 22,
    shin: 18,
    knee: 22,
    ankle: 16,
    footWidth: 36,
    footHeight: 20,
    legFrame: "finalLimb",
    shinFrame: "finalLimb",
    bootFrame: "finalBoot",
  },
  "elf-shield": {
    width: 8,
    shin: 7,
    knee: 8,
    ankle: 7,
    footWidth: 18,
    footHeight: 11,
    legFrame: "elfLeg",
    shinFrame: "elfLeg",
    bootFrame: "elfBoot",
  },
  "elf-archer": {
    width: 7,
    shin: 6,
    knee: 7,
    ankle: 6,
    footWidth: 16,
    footHeight: 10,
    legFrame: "elfLeg",
    shinFrame: "elfLeg",
    bootFrame: "elfBoot",
  },
  "elf-chanter": {
    width: 7,
    shin: 6,
    knee: 7,
    ankle: 6,
    footWidth: 16,
    footHeight: 10,
    legFrame: "elfLeg",
    shinFrame: "elfLeg",
    bootFrame: "elfBoot",
  },
  "elf-blade": {
    width: 7.5,
    shin: 6.5,
    knee: 7.5,
    ankle: 6.5,
    footWidth: 17,
    footHeight: 10,
    legFrame: "elfLeg",
    shinFrame: "elfLeg",
    bootFrame: "elfBoot",
  },
  "elf-princess": {
    width: 5.5,
    shin: 4.5,
    knee: 5.5,
    ankle: 4.5,
    footWidth: 14,
    footHeight: 8,
    legFrame: "princessLeg",
    shinFrame: "princessLeg",
    bootFrame: "princessBoot",
  },
  lotus: {
    width: 7,
    shin: 5.5,
    knee: 6.5,
    ankle: 5.5,
    footWidth: 16,
    footHeight: 9,
    legFrame: "lotusLeg",
    shinFrame: "lotusLeg",
    bootFrame: "lotusBoot",
  },
  knight: {
    width: 10,
    shin: 8.5,
    knee: 10,
    ankle: 8.5,
    footWidth: 21,
    footHeight: 12,
    legFrame: "knightLeg",
    shinFrame: "knightLeg",
    bootFrame: "knightBoot",
  },
  "rift-sword": {
    width: 8,
    shin: 6.5,
    knee: 8,
    ankle: 6.5,
    footWidth: 18,
    footHeight: 10,
    legFrame: "riftLeg",
    shinFrame: "riftLeg",
    bootFrame: "riftBoot",
  },
  "rift-saber": {
    width: 8.5,
    shin: 7,
    knee: 8.5,
    ankle: 7,
    footWidth: 19,
    footHeight: 10.5,
    legFrame: "riftLeg",
    shinFrame: "riftLeg",
    bootFrame: "riftBoot",
  },
  "rift-witch": {
    width: 6.5,
    shin: 5.5,
    knee: 6.5,
    ankle: 5.5,
    footWidth: 15,
    footHeight: 9,
    legFrame: "riftLeg",
    shinFrame: "riftLeg",
    bootFrame: "riftBoot",
  },
  "frost-warden": {
    width: 10,
    shin: 8.5,
    knee: 10,
    ankle: 8.5,
    footWidth: 21,
    footHeight: 12,
    legFrame: "frostLeg",
    shinFrame: "frostLeg",
    bootFrame: "frostBoot",
  },
  "chime-sylph": {
    width: 7,
    shin: 5.8,
    knee: 7,
    ankle: 5.5,
    footWidth: 16,
    footHeight: 9.5,
    legFrame: "chimeLeg",
    shinFrame: "chimeLeg",
    bootFrame: "chimeBoot",
  },
  "prism-weaver": {
    width: 7,
    shin: 5.8,
    knee: 7,
    ankle: 5.5,
    footWidth: 16,
    footHeight: 9.5,
    legFrame: "prismLeg",
    shinFrame: "prismLeg",
    bootFrame: "prismBoot",
  },
};

export const ALL_SKIN_VARIANTS = Object.keys(SKIN_VARIANTS) as SkinVariant[];

/** Apply an archetype/boss skin variant onto a base rig without duplicating bones. */
export function applySkinVariant(rig: RigData, variant?: SkinVariant): RigData {
  if (!variant) return rig;
  const overrides = SKIN_VARIANTS[variant] ?? {};
  const extras = SKIN_VARIANT_EXTRAS[variant] ?? [];
  const legOv = SKIN_VARIANT_LEGS[variant];
  if (!Object.keys(overrides).length && !extras.length && !legOv) return rig;
  const baseSkin = rig.skin.map((entry) => {
    const ov = overrides[entry.bone];
    return ov
      ? {
          ...entry,
          texture: ov.texture,
          width: ov.width ?? entry.width,
          height: ov.height ?? entry.height,
        }
      : entry;
  });
  return {
    ...rig,
    bladeLength:
      variant === "rift-saber"
        ? 58
        : variant === "rift-witch"
          ? 56
          : variant === "rift-sword"
            ? 48
            : rig.bladeLength,
    legSkin: legOv ? { ...rig.legSkin, ...legOv } : rig.legSkin,
    skin: extras.length ? [...baseSkin, ...extras] : baseSkin,
  };
}
