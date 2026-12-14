import type { EliteKind } from "./content/elites.ts";
import type { CreatureSpawn, Encounter, Platform } from "./level.ts";

export const OUTLAND_ORIGIN_X = 40000;
export const OUTLAND_WIDTH = 5200;
export const OUTLAND_MAX_X = OUTLAND_ORIGIN_X + OUTLAND_WIDTH;
export const OUTLAND_B1_Y = 1100;
export const OUTLAND_B2_Y = 2300;
export const OUTLAND_DIVIDER_TOP = 1100;
export const OUTLAND_DIVIDER_BOTTOM = 1480;

export const RIFT_GATE_SURFACE = {
  x: 17300,
  y: 1100,
  room: 2,
  unlockEncounterId: "room-2-ambush-2",
} as const;

export const OUTLAND_ENTRY = {
  x: 40240,
  y: OUTLAND_B1_Y,
} as const;

export const OUTLAND_SHAFT = {
  left: 44580,
  right: 45120,
  topY: OUTLAND_B1_Y,
  bottomY: OUTLAND_B2_Y,
} as const;

export const OUTLAND_ELEVATOR = {
  left: 40120,
  right: 40420,
  bottomY: OUTLAND_B2_Y,
  topY: OUTLAND_B1_Y,
} as const;

export const OUTLAND_BOSS_ARENA = {
  left: 40620,
  right: 41980,
  floorY: OUTLAND_B2_Y,
  triggerX: 41880,
  bossX: 41060,
} as const;

export const outlandDividerSlabs: readonly {
  left: number;
  right: number;
  top: number;
  bottom: number;
}[] = [
  {
    left: OUTLAND_ELEVATOR.right,
    right: OUTLAND_SHAFT.left,
    top: OUTLAND_DIVIDER_TOP,
    bottom: OUTLAND_DIVIDER_BOTTOM,
  },
];

export type OutlandZone = "b1" | "shaft" | "b2";

export function isInOutland(x: number): boolean {
  return x >= OUTLAND_ORIGIN_X - 200;
}

export function outlandZoneAt(x: number, y: number): OutlandZone | null {
  if (!isInOutland(x)) return null;
  if (x >= OUTLAND_SHAFT.left && x <= OUTLAND_SHAFT.right && y > OUTLAND_B1_Y + 40 && y < OUTLAND_B2_Y - 80) {
    return "shaft";
  }
  return y >= 1520 ? "b2" : "b1";
}

export function outlandFloorAt(x: number, y: number): number {
  if (!isInOutland(x)) return OUTLAND_B1_Y;
  if (x >= OUTLAND_SHAFT.left && x <= OUTLAND_SHAFT.right) return OUTLAND_B2_Y;
  return y >= 1520 ? OUTLAND_B2_Y : OUTLAND_B1_Y;
}

export const outlandPlatforms: Platform[] = [
  // B1 main obsidian deck (leaves right vertical shaft 44580..45120 open)
  { x: OUTLAND_ORIGIN_X, y: OUTLAND_B1_Y, w: OUTLAND_SHAFT.left - OUTLAND_ORIGIN_X, room: 6 },
  { x: OUTLAND_SHAFT.right, y: OUTLAND_B1_Y, w: OUTLAND_MAX_X - OUTLAND_SHAFT.right, room: 6 },
  // B1 iron catwalks & prism-theft vantage shelves
  { x: 40720, y: 920, w: 420, room: 6 },
  { x: 41320, y: 760, w: 400, room: 6 },
  { x: 41920, y: 610, w: 420, room: 6 },
  { x: 42620, y: 910, w: 440, room: 6 },
  { x: 43220, y: 740, w: 420, room: 6 },
  { x: 43840, y: 920, w: 520, room: 6 },
  // Vertical 1200px Abyssal Shaft alternating chain landings (B1 -> B2)
  { x: 44610, y: 1350, w: 220, room: 6 },
  { x: 44870, y: 1610, w: 220, room: 6 },
  { x: 44610, y: 1870, w: 220, room: 6 },
  { x: 44870, y: 2110, w: 220, room: 6 },
  // B2 main Abyssal Foundry floor (continuous from elevator well to shaft bottom)
  { x: OUTLAND_ORIGIN_X, y: OUTLAND_B2_Y, w: OUTLAND_WIDTH, room: 7 },
  // B2 furnace catwalks & Boss arena elevated chain landings
  { x: 44060, y: 2110, w: 400, room: 7 },
  { x: 43540, y: 1930, w: 380, room: 7 },
  { x: 42980, y: 2110, w: 400, room: 7 },
  { x: 42260, y: 2110, w: 360, room: 7 },
  { x: 41600, y: 2110, w: 240, room: 7 },
  { x: 40760, y: 2110, w: 240, room: 7 },
];

function outlandSpawn(
  x: number,
  y: number,
  elite: EliteKind,
): CreatureSpawn & { room: number } {
  const type =
    elite === "abyss-imp"
      ? 1
      : elite === "abyss-arbalest"
        ? 2
        : elite === "abyss-brute"
          ? 3
          : 4;
  return { x, y, type, elite, room: y >= 1520 ? 7 : 6 };
}

export const outlandWildSpawns: (CreatureSpawn & { room: number })[] = [
  // B1 outpost patrols (pure Demon Vanguard, zero flora monsters)
  outlandSpawn(40940, 920, "abyss-halberdier"),
  outlandSpawn(41520, 760, "abyss-arbalest"),
  outlandSpawn(42120, 610, "abyss-imp"),
  outlandSpawn(43420, 740, "abyss-imp"),
  outlandSpawn(44080, 920, "abyss-halberdier"),
  // Vertical shaft aerial sentries
  outlandSpawn(44840, 1480, "abyss-imp"),
  outlandSpawn(44850, 1840, "abyss-imp"),
  // B2 furnace approach patrols
  outlandSpawn(44260, 2110, "abyss-arbalest"),
  outlandSpawn(43730, 1930, "abyss-imp"),
  outlandSpawn(42440, 2110, "abyss-halberdier"),
];

export const outlandEncounters: Encounter[] = [
  {
    id: "outland-b1-ambush-1",
    room: 6,
    x: 42300,
    y: OUTLAND_B1_Y,
    width: 1040,
    wave: [
      outlandSpawn(41980, OUTLAND_B1_Y, "abyss-halberdier"),
      outlandSpawn(42300, OUTLAND_B1_Y - 120, "abyss-imp"),
      outlandSpawn(42640, OUTLAND_B1_Y, "abyss-arbalest"),
    ],
    wave2: [
      outlandSpawn(41940, OUTLAND_B1_Y, "abyss-halberdier"),
      outlandSpawn(42260, OUTLAND_B1_Y, "abyss-forgemaster"),
      outlandSpawn(42620, OUTLAND_B1_Y, "abyss-brute"),
    ],
  },
  {
    id: "outland-b2-ambush-1",
    room: 7,
    x: 43250,
    y: OUTLAND_B2_Y,
    width: 1040,
    wave: [
      outlandSpawn(42920, OUTLAND_B2_Y, "abyss-brute"),
      outlandSpawn(43250, OUTLAND_B2_Y - 120, "abyss-imp"),
      outlandSpawn(43580, OUTLAND_B2_Y, "abyss-arbalest"),
    ],
    wave2: [
      outlandSpawn(42880, OUTLAND_B2_Y, "abyss-halberdier"),
      outlandSpawn(43180, OUTLAND_B2_Y, "abyss-forgemaster"),
      outlandSpawn(43460, OUTLAND_B2_Y, "abyss-brute"),
      outlandSpawn(43680, OUTLAND_B2_Y, "abyss-arbalest"),
    ],
  },
];

export const outlandMemories: readonly { x: number; y: number; text: string }[] = [
  {
    x: 40320,
    y: OUTLAND_B1_Y,
    text: "极渊外域 · 渊铁前哨：碎镜长桥的暗蚀裂隙正直通此处。向东穿越钢架防线，沿「渊铁深井」垂直下潜至地下二层铸心殿。",
  },
  {
    x: 44420,
    y: OUTLAND_B1_Y,
    text: "渊铁深井：井底即地下二层极渊铸心殿。顺悬链平台逐阶下潜或直接跃入深井——先遣元帅莫尔加正在西侧铸心祭坛等候。",
  },
  {
    x: 44640,
    y: OUTLAND_B2_Y,
    text: "极渊铸心殿：已抵达地下二层。向西突破窃光铸司防线与镇殿 Boss 莫尔加；击败他后左侧上升裂隙电梯将解锁直通出口。",
  },
];
