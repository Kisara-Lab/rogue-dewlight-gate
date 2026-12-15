import type { CivicActorKind } from "../content/civic-registry.ts";
import { type Platform, samplePlatformHeight } from "../level.ts";

export const TOWN_MIN_X = -6700;
export const TOWN_WEST_AMBUSH_TRIGGER_X = -6150;
export const TOWN_WEST_CLIFF_STOP_X = -6620;
export const TOWN_WEST_WAKEUP_POS = { x: -5440, y: 1220 } as const;
export const TOWN_MAX_X = 0;
export const TOWN_BRIDGE_R = 200;

export const TOWN_GATE_Y = 1100;
export const TOWN_STREET_Y = 1260;
export const TOWN_SECOND_Y = 1060;
export const TOWN_MANOR_BASEMENT_Y = 1460;
export const TOWN_CLOCK_BELFRY_Y = 560;
export const TOWN_CLIFF_Y = 1220;
export const TOWN_SEWER_Y = 1640;
export const TOWN_FLOOR_LIMIT_Y = 1900;

export const TOWN_GATE_POS = { x: 88, y: TOWN_GATE_Y } as const;

export type TownPlane = "exterior" | "tavern" | "manor" | "sewer";

export type TownDistrictId =
  | "gate-road"
  | "outpost-market"
  | "tavern-quarter"
  | "manor-plaza"
  | "windwatch-cliff"
  | "west-broken-road";

export type TownPlatformKind =
  | "cobble"
  | "slope"
  | "wood-deck"
  | "canopy"
  | "rooftop"
  | "interior-floor"
  | "sewer-stone"
  | "cliff-grass";

export interface TownPlatform extends Platform {
  plane: TownPlane;
  kind: TownPlatformKind;
  oneWay?: boolean;
  bounceVel?: number;
}

export interface TownDistrictInfo {
  id: TownDistrictId;
  name: string;
  subtitle: string;
  minX: number;
  maxX: number;
}

export interface TownPortalEndpoint {
  x: number;
  y: number;
  plane: TownPlane;
}

export interface TownPortal {
  id: string;
  label: string;
  a: TownPortalEndpoint;
  b: TownPortalEndpoint;
  /** True for the 4 bidirectional vertical sewer / cellar links. */
  isSewerExit?: boolean;
  radius?: number;
}

export interface TownLandmark {
  id: string;
  title: string;
  note: string;
  x: number;
  y: number;
  plane: TownPlane;
  kind: "stele" | "outpost" | "forge" | "board" | "bar" | "archive" | "bell" | "carriage" | "cliff" | "blackmarket";
}

export interface TownNpcPlacement {
  id: string;
  name: string;
  title: string;
  kind: CivicActorKind;
  x: number;
  y: number;
  plane: TownPlane;
  facing: 1 | -1;
}

export const TOWN_DISTRICTS: readonly TownDistrictInfo[] = [
  {
    id: "gate-road",
    name: "下山古道 · 北境界碑",
    subtitle: "生锈铁门外山麓枫林",
    minX: -1200,
    maxX: 0,
  },
  {
    id: "outpost-market",
    name: "镇东哨所 · 山麓市集",
    subtitle: "炉火铁匠铺与悬赏榜",
    minX: -2400,
    maxX: -1200,
  },
  {
    id: "tavern-quarter",
    name: "晨雾酒馆 · 二楼客栈",
    subtitle: "先遣三杰与活板酒窖",
    minX: -3500,
    maxX: -2400,
  },
  {
    id: "manor-plaza",
    name: "执政官府邸 · 钟楼广场",
    subtitle: "古铜鸣钟与暗档密室",
    minX: -4600,
    maxX: -3500,
  },
  {
    id: "windwatch-cliff",
    name: "望风崖 · 王室马车停靠区",
    subtitle: "远眺西维大公路与浮空群岛",
    minX: -5600,
    maxX: -4600,
  },
  {
    id: "west-broken-road",
    name: "西维古驿断道 · 雾线尽头",
    subtitle: "断碑残车与不知来处的杀意",
    minX: TOWN_MIN_X,
    maxX: -5600,
  },
] as const;

export const TOWN_PLATFORMS: readonly TownPlatform[] = [
  // ---- Exterior ground spine (smooth endpoint elevation join: 1220 -> 1220 -> 1260 -> 1100) ----
  { x: -6700, y: TOWN_CLIFF_Y, w: 1100, room: -1, plane: "exterior", kind: "cliff-grass" },
  { x: -5600, y: TOWN_CLIFF_Y, w: 350, room: -1, plane: "exterior", kind: "cliff-grass" },
  {
    x: -5250,
    y: TOWN_CLIFF_Y,
    w: 350,
    slope: Math.atan2(TOWN_STREET_Y - TOWN_CLIFF_Y, 350),
    room: -1,
    plane: "exterior",
    kind: "cliff-grass",
  },
  { x: -4900, y: TOWN_STREET_Y, w: 3750, room: -1, plane: "exterior", kind: "cobble" },
  {
    x: -1150,
    y: TOWN_STREET_Y,
    w: 1070,
    slope: Math.atan2(TOWN_GATE_Y - TOWN_STREET_Y, 1070),
    room: -1,
    plane: "exterior",
    kind: "slope",
  },
  { x: -80, y: TOWN_GATE_Y, w: 280, room: -1, plane: "exterior", kind: "cobble" },

  // ---- Exterior upper skyline (y = 560..980 rooftops, watchtower, awnings, belfry) ----
  { x: -1440, y: 920, w: 240, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -1850, y: 1120, w: 120, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -1790, y: 980, w: 300, room: -1, plane: "exterior", kind: "rooftop", oneWay: true },
  {
    x: -2060,
    y: 980,
    w: 210,
    room: -1,
    plane: "exterior",
    kind: "canopy",
    oneWay: true,
    bounceVel: -760,
  },
  {
    x: -2340,
    y: 980,
    w: 210,
    room: -1,
    plane: "exterior",
    kind: "canopy",
    oneWay: true,
    bounceVel: -760,
  },
  { x: -2520, y: 930, w: 160, room: -1, plane: "exterior", kind: "rooftop", oneWay: true },
  { x: -2640, y: TOWN_SECOND_Y, w: 120, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -2860, y: 880, w: 320, room: -1, plane: "exterior", kind: "rooftop", oneWay: true },
  { x: -3220, y: 820, w: 400, room: -1, plane: "exterior", kind: "rooftop", oneWay: true },
  {
    x: -3660,
    y: 940,
    w: 220,
    room: -1,
    plane: "exterior",
    kind: "canopy",
    oneWay: true,
    bounceVel: -740,
  },
  { x: -3700, y: TOWN_SECOND_Y, w: 120, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -4420, y: 800, w: 720, room: -1, plane: "exterior", kind: "rooftop", oneWay: true },
  { x: -4040, y: 690, w: 150, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -4520, y: 680, w: 150, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -4360, y: TOWN_CLOCK_BELFRY_Y, w: 260, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },
  { x: -4860, y: 1090, w: 170, room: -1, plane: "exterior", kind: "wood-deck", oneWay: true },

  // ---- Morning Mist Tavern interior cross-section (x = -3200 .. -2520) ----
  { x: -3200, y: TOWN_STREET_Y, w: 680, room: -1, plane: "tavern", kind: "interior-floor" },
  { x: -2720, y: 1160, w: 150, room: -1, plane: "tavern", kind: "wood-deck", oneWay: true },
  { x: -3170, y: TOWN_SECOND_Y, w: 580, room: -1, plane: "tavern", kind: "interior-floor", oneWay: true },
  { x: -3100, y: 900, w: 340, room: -1, plane: "tavern", kind: "wood-deck", oneWay: true },

  // ---- Archon Manor & Clocktower interior cross-section (x = -4440 .. -3620) ----
  { x: -4440, y: TOWN_MANOR_BASEMENT_Y, w: 820, room: -1, plane: "manor", kind: "sewer-stone" },
  { x: -4140, y: 1360, w: 160, room: -1, plane: "manor", kind: "wood-deck", oneWay: true },
  { x: -4440, y: TOWN_STREET_Y, w: 820, room: -1, plane: "manor", kind: "interior-floor", oneWay: true },
  { x: -3840, y: 1160, w: 160, room: -1, plane: "manor", kind: "wood-deck", oneWay: true },
  { x: -4410, y: TOWN_SECOND_Y, w: 740, room: -1, plane: "manor", kind: "interior-floor", oneWay: true },
  { x: -4120, y: 930, w: 130, room: -1, plane: "manor", kind: "wood-deck", oneWay: true },
  { x: -4370, y: 800, w: 300, room: -1, plane: "manor", kind: "wood-deck", oneWay: true },
  { x: -4180, y: 680, w: 140, room: -1, plane: "manor", kind: "wood-deck", oneWay: true },
  { x: -4360, y: TOWN_CLOCK_BELFRY_Y, w: 260, room: -1, plane: "manor", kind: "wood-deck", oneWay: true },

  // ---- Lower Wine Cellar & Vaulted Drainage Sewer (x = -4120 .. -800, y = 1640) ----
  { x: -4120, y: TOWN_SEWER_Y, w: 3320, room: -1, plane: "sewer", kind: "sewer-stone" },
  { x: -3150, y: 1580, w: 360, room: -1, plane: "sewer", kind: "wood-deck", oneWay: true },
  { x: -910, y: 1520, w: 120, room: -1, plane: "sewer", kind: "sewer-stone", oneWay: true },
  { x: -2820, y: 1500, w: 140, room: -1, plane: "sewer", kind: "wood-deck", oneWay: true },
  { x: -3420, y: 1500, w: 140, room: -1, plane: "sewer", kind: "sewer-stone", oneWay: true },
  { x: -4030, y: 1520, w: 140, room: -1, plane: "sewer", kind: "sewer-stone", oneWay: true },
];

export const TOWN_PORTALS: readonly TownPortal[] = [
  // ---- 4 Bidirectional Sewer Vertical Exits ----
  {
    id: "east-floodgate",
    label: "东坡排洪暗口",
    a: { x: -850, y: 1215, plane: "exterior" },
    b: { x: -850, y: TOWN_SEWER_Y, plane: "sewer" },
    isSewerExit: true,
    radius: 66,
  },
  {
    id: "tavern-trapdoor",
    label: "后厨酒窖活板门",
    a: { x: -2750, y: TOWN_STREET_Y, plane: "tavern" },
    b: { x: -2750, y: TOWN_SEWER_Y, plane: "sewer" },
    isSewerExit: true,
    radius: 64,
  },
  {
    id: "street-manhole",
    label: "巷口铸铁井盖",
    a: { x: -3350, y: TOWN_STREET_Y, plane: "exterior" },
    b: { x: -3350, y: TOWN_SEWER_Y, plane: "sewer" },
    isSewerExit: true,
    radius: 66,
  },
  {
    id: "manor-grate",
    label: "府邸地底锈铁栅",
    a: { x: -3950, y: TOWN_MANOR_BASEMENT_Y, plane: "manor" },
    b: { x: -3950, y: TOWN_SEWER_Y, plane: "sewer" },
    isSewerExit: true,
    radius: 66,
  },

  // ---- Building Facade Entrances & Belfry Hatch ----
  {
    id: "tavern-door",
    label: "晨雾酒馆正门",
    a: { x: -2890, y: TOWN_STREET_Y, plane: "exterior" },
    b: { x: -2890, y: TOWN_STREET_Y, plane: "tavern" },
    radius: 68,
  },
  {
    id: "tavern-balcony",
    label: "酒馆二楼露台窗",
    a: { x: -2590, y: TOWN_SECOND_Y, plane: "exterior" },
    b: { x: -2625, y: TOWN_SECOND_Y, plane: "tavern" },
    radius: 64,
  },
  {
    id: "manor-door",
    label: "执政官府邸正门",
    a: { x: -4030, y: TOWN_STREET_Y, plane: "exterior" },
    b: { x: -4030, y: TOWN_STREET_Y, plane: "manor" },
    radius: 70,
  },
  {
    id: "manor-2f-window",
    label: "执政官二楼彩窗（可翻窗或冲刺破窗）",
    a: { x: -3640, y: TOWN_SECOND_Y, plane: "exterior" },
    b: { x: -3710, y: TOWN_SECOND_Y, plane: "manor" },
    radius: 64,
  },
  {
    id: "manor-belfry",
    label: "钟楼顶层阁门",
    a: { x: -4310, y: TOWN_CLOCK_BELFRY_Y, plane: "exterior" },
    b: { x: -4310, y: TOWN_CLOCK_BELFRY_Y, plane: "manor" },
    radius: 46,
  },
];

export const TOWN_LANDMARKS: readonly TownLandmark[] = [
  {
    id: "border-stele",
    title: "西维北境界碑",
    note: "碑铭：『失龙二十年立。凡提微光灯剑出禁地者，须于驿门前收剑入鞘，勿惊钟塔与行商。』",
    x: -640,
    y: 1184,
    plane: "exterior",
    kind: "stele",
  },
  {
    id: "outpost-watch",
    title: "镇东守村哨所",
    note: "西维盾兵压低长矛：「外头风大，记得收好兵器。方才那三位先遣骑士又在酒馆点起麦芽酒了。」",
    x: -1325,
    y: TOWN_STREET_Y,
    plane: "exterior",
    kind: "outpost",
  },
  {
    id: "smithy-forge",
    title: "山麓铁匠铺",
    note: "炽红炭炉正煅打西维制式护手。铁匠瞥见你的幽光长剑：「冷翠晨雾里出来的货色？刃口倒是不生锈。」",
    x: -1630,
    y: TOWN_STREET_Y,
    plane: "exterior",
    kind: "forge",
  },
  {
    id: "bounty-board",
    title: "悬赏告示板",
    note: "贴着《失龙三十五年招贤榜》与采购单，角落压着一枚月银火漆纸条：「屋檐风景更好，少在街上挤。」",
    x: -1960,
    y: TOWN_STREET_Y,
    plane: "exterior",
    kind: "board",
  },
  {
    id: "tavern-bar",
    title: "晨雾酒馆橡木吧台",
    note: "酒保擦净铜杯。不远处角落坐着奉命先行的三位王室先遣成员——主队伍此刻仍在西维大公路慢行。",
    x: -3060,
    y: TOWN_STREET_Y,
    plane: "tavern",
    kind: "bar",
  },
  {
    id: "manor-archive",
    title: "执政官密档书桌",
    note: "桌上摊着北境封山关税卷宗与晨星王庭密函，窗外恰能望见望风崖与远处的双马车驾。",
    x: -4170,
    y: TOWN_SECOND_Y,
    plane: "manor",
    kind: "archive",
  },
  {
    id: "manor-silverware",
    title: "王室镀银茶器陈列柜",
    note: "擦得雪亮的西维王室银壶与银盘，灰鼠在暗渠那边出价不低。",
    x: -4295,
    y: TOWN_SECOND_Y,
    plane: "manor",
    kind: "archive",
  },
  {
    id: "clocktower-bell",
    title: "望风钟楼大铜钟",
    note: "百年青铜古钟。挥剑劈击或按 F 键撞响，厚重钟鸣会化作金色音波震荡全镇云雾！",
    x: -4230,
    y: TOWN_CLOCK_BELFRY_Y,
    plane: "exterior",
    kind: "bell",
  },
  {
    id: "royal-carriage",
    title: "双马王室驿车",
    note: "缀有西维白银星徽的贵族马车停靠在广场西侧，车夫闭目养神，车帘后隐约透出冷香。",
    x: -4780,
    y: TOWN_STREET_Y,
    plane: "exterior",
    kind: "carriage",
  },
  {
    id: "windwatch-cliff",
    title: "望风崖凭栏",
    note: "西望红枫山谷与蜿蜒通往西维腹地的古石道，远方薄雾天际间浮现着尚未开放的云端轮廓。",
    x: -5450,
    y: TOWN_CLIFF_Y,
    plane: "exterior",
    kind: "cliff",
  },
  {
    id: "west-sheared-stele",
    title: "断截旧界碑",
    note: "半截青石界碑被人一刀斜削如镜，残刻隐约可辨：「前路非驿，雾深莫行——若见黑影掠枫，趁早回身。」",
    x: -5860,
    y: TOWN_CLIFF_Y,
    plane: "exterior",
    kind: "stele",
  },
  {
    id: "sewer-blackmarket",
    title: "酒窖暗渠黑市栈台",
    note: "黑袍掮客将走私酒桶码在潮湿木排上：「上面官兵盘查紧时，从东坡排洪口或这儿走水路最稳妥。」",
    x: -2905,
    y: 1580,
    plane: "sewer",
    kind: "blackmarket",
  },
  {
    id: "manor-basement-vault",
    title: "地下密库封存铁箱",
    note: "铜锁沉重的西维王庭秘档箱，传闻藏着一份三十五年前的古门副本。",
    x: -4260,
    y: TOWN_MANOR_BASEMENT_Y,
    plane: "manor",
    kind: "archive",
  },
  {
    id: "tavern-inn-desk",
    title: "酒馆二楼客栈书案",
    note: "靠窗的暖黄灯桌，铺着罗兰与维娜连夜抄录的先遣暗号残页。",
    x: -3020,
    y: TOWN_SECOND_Y,
    plane: "tavern",
    kind: "bar",
  },
  {
    id: "sewer-stash",
    title: "东段排水渠暗格铁盒",
    note: "卡在东段石砌暗壁里的走私备用小金库。",
    x: -1680,
    y: TOWN_SEWER_Y,
    plane: "sewer",
    kind: "blackmarket",
  },
];

export const TOWN_DISCOVERY_KEYS = [
  "gate-road",
  "outpost-market",
  "tavern-quarter",
  "manor-plaza",
  "windwatch-cliff",
  "sewer",
] as const;

export const TOWN_NPC_PLACEMENTS: readonly TownNpcPlacement[] = [
  {
    id: "guard-east-1",
    name: "守村盾兵 · 艾伦",
    title: "镇东哨兵",
    kind: "sivi-guard",
    x: -1275,
    y: TOWN_STREET_Y,
    plane: "exterior",
    facing: 1,
  },
  {
    id: "guard-east-2",
    name: "守村盾兵 · 马尔科",
    title: "镇东哨兵",
    kind: "sivi-guard",
    x: -1365,
    y: TOWN_STREET_Y,
    plane: "exterior",
    facing: -1,
  },
  {
    id: "archer-watch",
    name: "哨塔长弓手 · 琳",
    title: "高台警戒",
    kind: "sivi-archer",
    x: -1310,
    y: 920,
    plane: "exterior",
    facing: 1,
  },
  {
    id: "blacksmith-ulf",
    name: "老铁匠 · 乌尔夫",
    title: "山麓锻造师",
    kind: "blacksmith",
    x: -1610,
    y: TOWN_STREET_Y,
    plane: "exterior",
    facing: -1,
  },
  {
    id: "villager-mira",
    name: "果干摊主 · 米拉",
    title: "市集居民",
    kind: "villager",
    x: -2180,
    y: TOWN_STREET_Y,
    plane: "exterior",
    facing: 1,
  },
  {
    id: "guard-plaza",
    name: "府前卫兵 · 凯因",
    title: "广场巡卫",
    kind: "sivi-guard",
    x: -3800,
    y: TOWN_STREET_Y,
    plane: "exterior",
    facing: 1,
  },
  {
    id: "bartender-bren",
    name: "酒馆老板 · 布伦",
    title: "晨雾驿馆主",
    kind: "bartender",
    x: -2995,
    y: TOWN_STREET_Y,
    plane: "tavern",
    facing: 1,
  },
  {
    id: "hero-captain",
    name: "先遣重剑士 · 罗兰",
    title: "小队队长",
    kind: "sivi-captain",
    x: -2690,
    y: TOWN_STREET_Y,
    plane: "tavern",
    facing: 1,
  },
  {
    id: "hero-mage",
    name: "宫廷法师 · 维娜",
    title: "先遣术师",
    kind: "sivi-mage",
    x: -2615,
    y: TOWN_STREET_Y,
    plane: "tavern",
    facing: -1,
  },
  {
    id: "hero-scout",
    name: "年轻游侠 · 托比",
    title: "先遣斥候",
    kind: "sivi-scout",
    x: -2555,
    y: TOWN_STREET_Y,
    plane: "tavern",
    facing: -1,
  },
  {
    id: "manor-clerk",
    name: "府邸书记官 · 奥尔登",
    title: "档案官",
    kind: "clerk",
    x: -3930,
    y: TOWN_SECOND_Y,
    plane: "manor",
    facing: -1,
  },
  {
    id: "archon-valentin",
    name: "西维北境执政官 · 瓦伦丁",
    title: "北境政务总管",
    kind: "archon",
    x: -4160,
    y: TOWN_STREET_Y,
    plane: "manor",
    facing: 1,
  },
  {
    id: "sewer-broker",
    name: "暗渠黑市商 · 灰鼠",
    title: "地下掮客",
    kind: "smuggler",
    x: -2970,
    y: 1580,
    plane: "sewer",
    facing: 1,
  },
];

export function isInTown(x: number): boolean {
  return x < 0;
}

export function isNearTownGate(x: number, y: number): boolean {
  return x >= -90 && x < 145 && Math.abs(y - TOWN_GATE_Y) <= 130;
}

export function townDistrictAt(x: number): TownDistrictInfo {
  for (const d of TOWN_DISTRICTS) {
    if (x >= d.minX && x <= d.maxX) return d;
  }
  return x > 0 ? TOWN_DISTRICTS[0] : TOWN_DISTRICTS[TOWN_DISTRICTS.length - 1];
}

export function townPlatformsForPlane(
  plane: TownPlane,
  manholeOpened = false,
): TownPlatform[] {
  const list = TOWN_PLATFORMS.filter((p) => p.plane === plane);
  if (plane !== "exterior" || !manholeOpened) return list;
  const out: TownPlatform[] = [];
  for (const p of list) {
    if (p.kind === "cobble" && p.x === -4900 && p.w === 3750) {
      // Split exterior cobble spine around the open manhole (-3384 .. -3316) with a one-way hatch
      // so normal street movement never drops in, while S + Space or F cleanly descends to the sewer.
      out.push(
        { ...p, x: -4900, w: 1516 },
        { ...p, x: -3384, w: 68, kind: "wood-deck", oneWay: true },
        { ...p, x: -3316, w: 2166 },
      );
    } else {
      out.push(p);
    }
  }
  return out;
}

export function townBoundsForPlane(
  plane: TownPlane,
  gateOpened: boolean,
): { minX: number; maxX: number; floorY: number } {
  if (plane === "tavern") {
    return { minX: -3176, maxX: -2544, floorY: TOWN_STREET_Y + 260 };
  }
  if (plane === "manor") {
    return { minX: -4416, maxX: -3644, floorY: TOWN_MANOR_BASEMENT_Y + 220 };
  }
  if (plane === "sewer") {
    return { minX: -4096, maxX: -824, floorY: TOWN_FLOOR_LIMIT_Y };
  }
  return {
    minX: TOWN_WEST_CLIFF_STOP_X,
    maxX: gateOpened ? 36000 - 40 : 190,
    floorY: TOWN_FLOOR_LIMIT_Y,
  };
}

export function findNearbyTownPortal(
  x: number,
  y: number,
  plane: TownPlane,
): { portal: TownPortal; target: TownPortalEndpoint; label: string } | null {
  for (const portal of TOWN_PORTALS) {
    const r = portal.radius ?? 64;
    if (
      portal.a.plane === plane &&
      Math.hypot(x - portal.a.x, y - portal.a.y) <= r
    ) {
      return {
        portal,
        target: portal.b,
        label: `按 F 进入 · ${portal.label}`,
      };
    }
    if (
      portal.b.plane === plane &&
      Math.hypot(x - portal.b.x, y - portal.b.y) <= r
    ) {
      return {
        portal,
        target: portal.a,
        label: `按 F 返回 · ${portal.label}`,
      };
    }
  }
  return null;
}

export type MoonScrySpotId =
  | "tavern-eavesdrop"
  | "carriage-scry"
  | "manor-eave-scry"
  | "clocktower-overlook";

export interface TownScrySpot {
  id: MoonScrySpotId;
  label: string;
  x: number;
  y: number;
  plane: TownPlane;
  targetX: number;
  targetY: number;
  intelId: string;
  radius?: number;
}

export const TOWN_SCRY_SPOTS: readonly TownScrySpot[] = [
  {
    id: "tavern-eavesdrop",
    label: "月之镜 · 隔窗偷听酒馆",
    x: -2660,
    y: TOWN_SECOND_Y,
    plane: "tavern",
    targetX: -2635,
    targetY: TOWN_STREET_Y - 24,
    intelId: "vanguard-route-memo",
    radius: 88,
  },
  {
    id: "carriage-scry",
    label: "月之镜 · 透帘映影马车",
    x: -5015,
    y: 1247,
    plane: "exterior",
    targetX: -4780,
    targetY: 1140,
    intelId: "moon-mirror-carriage-whisper",
    radius: 96,
  },
  {
    id: "manor-eave-scry",
    label: "月之镜 · 高檐俯瞰暗道",
    x: -4160,
    y: 800,
    plane: "exterior",
    targetX: -3950,
    targetY: 1180,
    intelId: "archon-smuggling-seal",
    radius: 90,
  },
  {
    id: "clocktower-overlook",
    label: "钟楼高台俯瞰 · 长按 F / 下蹲 S 月镜扇形偷听",
    x: -4150,
    y: TOWN_CLOCK_BELFRY_Y,
    plane: "exterior",
    targetX: -2750,
    targetY: TOWN_STREET_Y - 30,
    intelId: "vanguard-route-memo",
    radius: 105,
  },
] as const;

export function findNearbyTownNpc(
  x: number,
  y: number,
  plane: TownPlane,
  excludeIds?: ReadonlySet<string>,
): TownNpcPlacement | null {
  let best: TownNpcPlacement | null = null;
  let bestDist = Infinity;
  for (const npc of TOWN_NPC_PLACEMENTS) {
    if (npc.plane !== plane) continue;
    if (excludeIds?.has(npc.id)) continue;
    const d = Math.hypot(x - npc.x, y - npc.y);
    if (d <= 78 && d < bestDist) {
      best = npc;
      bestDist = d;
    }
  }
  return best;
}

export function isValidTownPosition(
  x: number,
  y: number,
  plane: TownPlane,
): boolean {
  return townPlatformsForPlane(plane).some((p) => {
    if (x <= p.x + 15 || x >= p.x + p.w - 15) return false;
    const py = samplePlatformHeight(p, x);
    return Math.abs(py - y) < 6;
  });
}

export function findNearbyScrySpot(
  x: number,
  y: number,
  plane: TownPlane,
): TownScrySpot | null {
  for (const spot of TOWN_SCRY_SPOTS) {
    if (spot.plane !== plane) continue;
    if (Math.hypot(x - spot.x, y - spot.y) <= (spot.radius ?? 86)) {
      return spot;
    }
  }
  return null;
}

export function findNearbyTownLandmark(
  x: number,
  y: number,
  plane: TownPlane,
): TownLandmark | null {
  for (const lm of TOWN_LANDMARKS) {
    if (lm.plane !== plane) continue;
    const dist = Math.hypot(x - lm.x, y - lm.y);
    if (dist <= 82) return lm;
  }
  return null;
}

export function sampleTownGateSlopeY(x: number): number {
  const slopePlat = TOWN_PLATFORMS.find((p) => p.kind === "slope");
  if (!slopePlat) return TOWN_GATE_Y;
  const clamped = Math.max(slopePlat.x, Math.min(slopePlat.x + slopePlat.w, x));
  return samplePlatformHeight(slopePlat, clamped);
}
