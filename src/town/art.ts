import Phaser from "phaser";
import {
  DollHitController,
  type DollHitProfile,
  type StatusInput,
  type SupportSurface,
} from "@kisara-lab/action-a";
import { createCivicActor } from "../content/civic-actors.ts";
import type { CivicActorKind } from "../content/civic-registry.ts";
import { ensureCivicSkin } from "../content/civic-skin.ts";
import {
  isInTown,
  TOWN_CLOCK_BELFRY_Y,
  TOWN_CLIFF_Y,
  TOWN_LANDMARKS,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_MIN_X,
  TOWN_NPC_PLACEMENTS,
  TOWN_PLATFORMS,
  TOWN_PORTALS,
  TOWN_SCRY_SPOTS,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
  type TownPlane,
  type TownPlatform,
} from "./level.ts";
import {
  paintSewerBackdrop,
  paintTownMidground,
  paintTownSky,
} from "./theme.ts";
import {
  TOWN_BALLISTA_POS,
  townGroundYAt,
  type TownWantedState,
} from "./wanted.ts";
import type { Save, TownIntelStance } from "../state.ts";
import { getLocale, tNpcName } from "../i18n/index.ts";
import type { TownCellarState } from "./cellar.ts";
import { getNpcEtiquetteReaction, type TownEtiquetteState } from "./etiquette.ts";
import type { TownStealthState } from "./stealth.ts";
import { getDynamicNpcOverride, type EastSlopeAssistState } from "./vanguard-schedule.ts";
import type { WestAssassinState } from "./west-assassin.ts";

type ActorHandle = ReturnType<typeof createCivicActor>;

interface ManagedNpc {
  id: string;
  name: string;
  kind: CivicActorKind;
  x: number;
  y: number;
  currX: number;
  currVx: number;
  patrolDir: 1 | -1;
  patrolPauseUntil: number;
  initialized: boolean;
  plane: TownPlane;
  baseFacing: 1 | -1;
  actor: ActorHandle;
  badge: Phaser.GameObjects.Text;
}

interface CombatDollState {
  doll: DollHitController<"civic">;
  x: number;
  y: number;
  vx: number;
  vy: number;
  floorLockY?: number;
  facing: 1 | -1;
  startedAt: number;
}

const CIVIC_DEFEAT_DOLL_PROFILES: Record<"civic", DollHitProfile> = {
  civic: {
    horizontal: 185,
    upward: -195,
    lock: 99,
    bounces: 1,
    spin: 4.5,
    restitution: [0.3, 0.2],
    lie: true,
  },
};

function exteriorSupportAt(x: number, y: number): SupportSurface | undefined {
  const gy = townGroundYAt(x);
  if (Math.abs(y - gy) > 26) return undefined;
  const slope = Math.atan2(townGroundYAt(x + 16) - townGroundYAt(x - 16), 32);
  return {
    id: "town-exterior-ground",
    x: TOWN_MIN_X,
    y: TOWN_STREET_Y,
    left: TOWN_MIN_X,
    right: 0,
    slope,
    heightAt: townGroundYAt,
  };
}

interface LeafMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
  tint: number;
}

function makeCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  painter: (c: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  painter(ctx, w, h);
  tex.refresh();
}

export class TownArt {
  private readonly scene: Phaser.Scene;
  private readonly sky: Phaser.GameObjects.Image;
  private readonly mid: Phaser.GameObjects.TileSprite;
  private readonly sewerBg: Phaser.GameObjects.TileSprite;
  private readonly backG: Phaser.GameObjects.Graphics;
  private readonly midG: Phaser.GameObjects.Graphics;
  private readonly exteriorUpperG: Phaser.GameObjects.Graphics;
  private readonly tavernInteriorG: Phaser.GameObjects.Graphics;
  private readonly manorInteriorG: Phaser.GameObjects.Graphics;
  private readonly sewerBackG: Phaser.GameObjects.Graphics;
  private readonly sewerG: Phaser.GameObjects.Graphics;
  private readonly facadeG: Phaser.GameObjects.Graphics;
  private readonly frontG: Phaser.GameObjects.Graphics;
  private readonly gateG: Phaser.GameObjects.Graphics;
  private readonly npcs: ManagedNpc[] = [];
  private readonly combatActors = new Map<string, ActorHandle>();
  private readonly combatDolls = new Map<string, CombatDollState>();
  private readonly leaves: LeafMote[] = [];
  private staticBuilt = false;
  private visible = true;
  private lastPlane: TownPlane = "exterior";
  private lastLocale = getLocale();
  private tavernFacadeAlpha = 1;
  private manorFacadeAlpha = 1;
  private scryFx: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    startedAt: number;
  } | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    ensureCivicSkin(scene);

    makeCanvasTexture(scene, "town-sky", 1280, 720, paintTownSky);
    makeCanvasTexture(scene, "town-mid", 1400, 460, paintTownMidground);
    makeCanvasTexture(scene, "town-sewer-bg", 1280, 420, paintSewerBackdrop);

    this.sky = scene.add
      .image(0, 0, "town-sky")
      .setOrigin(0, 0)
      .setDepth(-13.5)
      .setAlpha(0);

    this.mid = scene.add
      .tileSprite(0, 0, 1400, 460, "town-mid")
      .setOrigin(0, 0)
      .setDepth(-13)
      .setAlpha(0);

    this.sewerBg = scene.add
      .tileSprite(-2460, TOWN_SEWER_Y - 125, 3600, 420, "town-sewer-bg")
      .setDepth(-10.5)
      .setVisible(false);

    this.backG = scene.add.graphics().setDepth(-11);
    this.midG = scene.add.graphics().setDepth(-3);
    this.exteriorUpperG = scene.add.graphics().setDepth(-2.8);
    this.tavernInteriorG = scene.add.graphics().setDepth(-3).setVisible(false);
    this.manorInteriorG = scene.add.graphics().setDepth(-3).setVisible(false);
    this.sewerBackG = scene.add.graphics().setDepth(-11).setVisible(false);
    this.sewerG = scene.add.graphics().setDepth(-3).setVisible(false);
    this.facadeG = scene.add.graphics().setDepth(4.2);
    this.frontG = scene.add.graphics().setDepth(8.5);
    this.gateG = scene.add.graphics().setDepth(-0.4);

    for (const p of TOWN_NPC_PLACEMENTS) {
      const actor = createCivicActor(scene, p.kind, 4.9);
      actor.setVisible(false);
      const badge = scene.add
        .text(p.x, p.y - 102, tNpcName(p.id, p.name), {
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          fontSize: "12px",
          color: "#f8ead2",
          backgroundColor: "rgba(22, 18, 28, 0.78)",
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(9.5)
        .setAlpha(0);
      this.npcs.push({
        id: p.id,
        name: p.name,
        kind: p.kind,
        x: p.x,
        y: p.y,
        currX: p.x,
        currVx: 0,
        patrolDir: p.facing,
        patrolPauseUntil: (this.npcs.length % 3) * 0.6,
        initialized: false,
        plane: p.plane,
        baseFacing: p.facing,
        actor,
        badge,
      });
    }

    for (let i = 0; i < 42; i++) {
      this.leaves.push({
        x: -180 - ((i * 131) % 5300),
        y: 620 + ((i * 89) % 620),
        vx: -26 - (i % 5) * 9,
        vy: 14 + (i % 4) * 6,
        phase: i * 0.73,
        size: 3.5 + (i % 3) * 1.4,
        tint: i % 3 === 0 ? 0xd84e2e : i % 3 === 1 ? 0xe57a35 : 0xc63c32,
      });
    }

    this.buildStaticArchitecture();
  }

  private paintPlatformShape(
    fg: Phaser.GameObjects.Graphics,
    p: TownPlatform,
  ): void {
    if (p.kind === "cobble") {
      fg.fillStyle(0x3b3842, 1);
      fg.fillRect(p.x, p.y, p.w, 20);
      fg.fillStyle(0x5a5258, 0.9);
      for (let sx = p.x + 8; sx < p.x + p.w - 14; sx += 28) {
        fg.fillRoundedRect(sx, p.y + 2, 22, 6, 2);
      }
      fg.lineStyle(1.5, 0x857874, 0.45);
      fg.lineBetween(p.x, p.y + 1, p.x + p.w, p.y + 1);
    } else if (p.kind === "slope") {
      const yEnd = p.y + p.w * Math.tan(p.slope ?? 0);
      fg.fillStyle(0x3c433e, 1);
      fg.beginPath();
      fg.moveTo(p.x, p.y);
      fg.lineTo(p.x + p.w, yEnd);
      fg.lineTo(p.x + p.w, yEnd + 24);
      fg.lineTo(p.x, p.y + 24);
      fg.closePath();
      fg.fillPath();
      fg.lineStyle(3, 0x9b866e, 0.72);
      fg.lineBetween(p.x, p.y + 1, p.x + p.w, yEnd + 1);
    } else if (p.kind === "cliff-grass") {
      const yEnd = p.slope ? p.y + p.w * Math.tan(p.slope) : p.y;
      fg.fillStyle(0x4b5c3b, 1);
      fg.beginPath();
      fg.moveTo(p.x, p.y);
      fg.lineTo(p.x + p.w, yEnd);
      fg.lineTo(p.x + p.w, yEnd + 14);
      fg.lineTo(p.x, p.y + 14);
      fg.closePath();
      fg.fillPath();
      fg.fillStyle(0x322b28, 1);
      fg.beginPath();
      fg.moveTo(p.x, p.y + 14);
      fg.lineTo(p.x + p.w, yEnd + 14);
      fg.lineTo(p.x + p.w, TOWN_FLOOR_Y_CLIP);
      fg.lineTo(p.x, TOWN_FLOOR_Y_CLIP);
      fg.closePath();
      fg.fillPath();
    } else if (p.kind === "canopy") {
      // Striped market / balcony cloth awning (bouncy)
      fg.fillStyle(0x523426, 1);
      fg.fillRect(p.x + 8, p.y + 8, 6, 40);
      fg.fillRect(p.x + p.w - 14, p.y + 8, 6, 40);
      const stripes = Math.max(4, Math.floor(p.w / 24));
      const sw = p.w / stripes;
      for (let i = 0; i < stripes; i++) {
        fg.fillStyle(i % 2 === 0 ? 0xc24f38 : 0xe9cf9e, 1);
        fg.fillRoundedRect(p.x + i * sw, p.y, sw + 1, 14, 4);
      }
      fg.lineStyle(1.5, 0xf7e4ba, 0.7);
      fg.lineBetween(p.x, p.y + 1, p.x + p.w, p.y + 1);
    } else if (p.kind === "rooftop") {
      fg.fillStyle(0x4e3b46, 1);
      fg.fillRect(p.x, p.y, p.w, 12);
      fg.fillStyle(0x7c483d, 0.9);
      for (let sx = p.x; sx < p.x + p.w - 12; sx += 18) {
        fg.fillRoundedRect(sx, p.y - 3, 15, 7, 2);
      }
    } else if (p.kind === "wood-deck") {
      fg.fillStyle(0x5e412c, 1);
      fg.fillRect(p.x, p.y, p.w, 10);
      fg.lineStyle(1.2, 0xa87c52, 0.65);
      fg.lineBetween(p.x, p.y + 1, p.x + p.w, p.y + 1);
    } else if (p.kind === "interior-floor") {
      fg.fillStyle(0x523725, 1);
      fg.fillRect(p.x, p.y, p.w, 14);
      fg.fillStyle(0x6c4932, 0.85);
      for (let sx = p.x + 6; sx < p.x + p.w - 16; sx += 32) {
        fg.fillRect(sx, p.y + 3, 26, 5);
      }
      fg.lineStyle(1.5, 0xc79a6b, 0.72);
      fg.lineBetween(p.x, p.y + 1, p.x + p.w, p.y + 1);
    } else if (p.kind === "sewer-stone") {
      fg.fillStyle(0x2a353d, 1);
      fg.fillRect(p.x, p.y, p.w, 18);
      fg.lineStyle(1.5, 0x5c747e, 0.5);
      fg.lineBetween(p.x, p.y + 1, p.x + p.w, p.y + 1);
    }
  }

  private buildStaticArchitecture(): void {
    if (this.staticBuilt) return;
    this.staticBuilt = true;

    const g = this.backG;
    const fg = this.midG;
    const extUpper = this.exteriorUpperG;
    const tavernG = this.tavernInteriorG;
    const manorG = this.manorInteriorG;
    const sewerBgG = this.sewerBackG;
    const sewerFg = this.sewerG;

    // 1. Thick earthen bedrock separating ground street (y=1260) from sewer (y=1640)
    g.fillStyle(0x16141a, 1);
    g.fillRect(TOWN_MIN_X - 200, TOWN_STREET_Y, 7000, 820);
    // Warm top grass / soil trim at cliff & gate downhill slope
    g.fillStyle(0x1b2320, 1);
    g.beginPath();
    g.moveTo(-1150, TOWN_STREET_Y);
    g.lineTo(-80, 1100);
    g.lineTo(10, 1100);
    g.lineTo(10, TOWN_STREET_Y + 40);
    g.closePath();
    g.fillPath();

    // Sewer dark earthen surround & tunnel cutout behind sewerBg (depth -11)
    sewerBgG.fillStyle(0x11151c, 1);
    sewerBgG.fillRect(-4320, 1200, 3720, 820);
    sewerBgG.fillStyle(0x0c1218, 1);
    sewerBgG.fillRect(-4160, 1380, 3400, 320);

    // 2. Render static platforms routed strictly to their plane layer
    for (const p of TOWN_PLATFORMS) {
      if (p.plane === "tavern") {
        this.paintPlatformShape(tavernG, p);
      } else if (p.plane === "manor") {
        this.paintPlatformShape(manorG, p);
      } else if (p.plane === "sewer") {
        this.paintPlatformShape(sewerFg, p);
      } else if (
        p.kind === "rooftop" ||
        p.kind === "canopy" ||
        p.kind === "wood-deck"
      ) {
        this.paintPlatformShape(extUpper, p);
      } else {
        this.paintPlatformShape(fg, p);
      }
    }

    // 3. District 1 props: Border Stele & Autumn Maple Trees along uphill slope
    this.paintMapleTree(g, -310, 1134, 1.05);
    this.paintMapleTree(g, -960, 1230, 1.15);
    // Border Stele (-640, 1184)
    g.fillStyle(0x565c62, 1);
    g.fillRoundedRect(-664, 1102, 48, 84, 8);
    g.fillStyle(0x3a4046, 1);
    g.fillRect(-670, 1172, 60, 14);
    g.lineStyle(1.5, 0x99b3c4, 0.55);
    g.strokeRect(-656, 1114, 32, 46);
    // East bush floodgate arch (-850, 1215)
    g.fillStyle(0x131d21, 1);
    g.fillRoundedRect(-882, 1168, 64, 52, { tl: 26, tr: 26, bl: 2, br: 2 });
    g.lineStyle(3, 0x4b5c58, 1);
    for (let bx = -872; bx <= -828; bx += 11) {
      g.lineBetween(bx, 1172, bx, 1218);
    }
    g.fillStyle(0x58683a, 0.9);
    g.fillEllipse(-888, 1205, 36, 26);
    g.fillEllipse(-814, 1206, 34, 24);

    // 4. District 2 props: Outpost Guardhouse (-1440..-1200) & Market (-1490..-2400)
    // Outpost timber structure & Sivi azure-silver heraldic banner
    g.fillStyle(0x353b46, 1);
    g.fillRect(-1436, 930, 232, 330);
    g.fillStyle(0x4c3728, 1);
    g.fillRect(-1444, 920, 12, 340);
    g.fillRect(-1212, 920, 12, 340);
    // Outpost Sivi flag banner (azure #2d5f94 + silver emblem)
    g.fillStyle(0x285687, 1);
    g.fillRect(-1226, 944, 26, 72);
    g.fillStyle(0xd9e6f6, 0.9);
    g.fillTriangle(-1213, 956, -1220, 976, -1206, 976);
    // Guardhouse archway & lantern
    g.fillStyle(0x1f252e, 1);
    g.fillRoundedRect(-1390, 1135, 140, 125, { tl: 18, tr: 18, bl: 0, br: 0 });
    g.fillStyle(0xf6b963, 0.25);
    g.fillCircle(-1320, 1152, 36);

    // Smithy Shed & Glowing Hearth (-1790..-1490)
    g.fillStyle(0x2d282b, 1);
    g.fillRect(-1782, 990, 286, 270);
    g.fillStyle(0x443531, 1);
    g.fillRect(-1770, 1080, 105, 180);
    // Glowing hearth furnace
    g.fillStyle(0xff6b2c, 0.85);
    g.fillCircle(-1716, 1218, 22);
    g.fillStyle(0xffe084, 0.9);
    g.fillCircle(-1716, 1222, 11);
    // Iron Anvil
    g.fillStyle(0x5f6874, 1);
    g.fillRect(-1642, 1236, 34, 12);
    g.fillRect(-1632, 1248, 14, 12);

    // Wooden Bounty Board (-1960, 1260)
    g.fillStyle(0x4c3422, 1);
    g.fillRect(-1996, 1146, 8, 114);
    g.fillRect(-1932, 1146, 8, 114);
    g.fillStyle(0x6d4a30, 1);
    g.fillRect(-2004, 1148, 88, 62);
    g.fillStyle(0xe8d9b8, 1);
    g.fillRect(-1996, 1158, 26, 36);
    g.fillRect(-1964, 1156, 22, 26);
    g.fillStyle(0xd8e2f6, 1);
    g.fillRect(-1952, 1184, 24, 20);
    g.fillStyle(0x5b8ce6, 1);
    g.fillCircle(-1940, 1186, 3.5); // Moon-wax note pin

    // Dried-fruit market stall (-2220..-2110)
    g.fillStyle(0x573b27, 1);
    g.fillRect(-2240, 1222, 130, 38);
    g.fillStyle(0xc96534, 1);
    g.fillCircle(-2212, 1214, 9);
    g.fillStyle(0xdcb448, 1);
    g.fillCircle(-2188, 1214, 9);
    g.fillStyle(0xa93e3e, 1);
    g.fillCircle(-2164, 1214, 9);

    // Street wrought-iron lamp arch (-2440)
    g.lineStyle(4, 0x262a34, 1);
    g.strokeRect(-2515, 932, 150, 328);
    g.fillStyle(0xffcb78, 0.25);
    g.fillCircle(-2440, 960, 42);

    // 5. District 3: Morning Mist Tavern Interior Shell (-3200 .. -2520) on tavernInteriorG
    // Back timber interior wall
    tavernG.fillStyle(0x2b1f1c, 1);
    tavernG.fillRect(-3200, 822, 680, 438);
    // Warm timber framing beams inside tavern
    tavernG.lineStyle(5, 0x4b3324, 1);
    for (let tx = -3180; tx <= -2540; tx += 160) {
      tavernG.lineBetween(tx, 890, tx, TOWN_STREET_Y);
    }
    // Re-draw Tavern interior floors/decks over back wall so floorboards sit crisply in front
    for (const p of TOWN_PLATFORMS) {
      if (p.plane === "tavern") this.paintPlatformShape(tavernG, p);
    }
    // Cozy warm glowing tavern hearth & oak wine barrels behind counter (-3090 .. -2920)
    tavernG.fillStyle(0x3a2621, 1);
    tavernG.fillRoundedRect(-3140, 1142, 74, 118, 8);
    tavernG.fillStyle(0xff843a, 0.88);
    tavernG.fillCircle(-3103, 1236, 22);
    tavernG.fillStyle(0xffd77e, 0.92);
    tavernG.fillCircle(-3103, 1240, 11);
    for (const bx of [-3040, -3002, -2964]) {
      tavernG.fillStyle(0x6b4528, 1);
      tavernG.fillRoundedRect(bx, 1188, 28, 34, 6);
      tavernG.lineStyle(2, 0x302420, 1);
      tavernG.lineBetween(bx, 1196, bx + 28, 1196);
      tavernG.lineBetween(bx, 1214, bx + 28, 1214);
    }
    // Oak Bartender Counter (-3035..-2945)
    tavernG.fillStyle(0x734b2c, 1);
    tavernG.fillRect(-3040, 1220, 108, 40);
    // Tavern corner table for the Hero Trio (-2695..-2585)
    tavernG.fillStyle(0x69452a, 1);
    tavernG.fillRect(-2685, 1228, 104, 8);
    tavernG.fillRect(-2672, 1236, 8, 24);
    tavernG.fillRect(-2600, 1236, 8, 24);
    tavernG.fillStyle(0xe8dbb8, 1);
    tavernG.fillRect(-2648, 1222, 26, 6); // Map scroll on table
    tavernG.fillStyle(0xdca84e, 1);
    tavernG.fillRect(-2672, 1216, 8, 12); // Tankard
    // 2F Guest beds (-3120, -2900)
    for (const gx of [-3130, -2920]) {
      tavernG.fillStyle(0x5e3e28, 1);
      tavernG.fillRect(gx, 1034, 78, 26);
      tavernG.fillStyle(0x883b3b, 1);
      tavernG.fillRect(gx + 18, 1028, 56, 12);
    }
    // Tavern Kitchen Trapdoor (-2750, 1260)
    tavernG.fillStyle(0x3a281d, 1);
    tavernG.fillRect(-2778, 1252, 56, 10);
    tavernG.lineStyle(2, 0xd8a856, 0.85);
    tavernG.strokeRect(-2778, 1252, 56, 10);
    // Tavern 2F Inn Desk (-3020, 1060)
    tavernG.fillStyle(0x6f4a2e, 1);
    tavernG.fillRect(-3052, TOWN_SECOND_Y - 26, 64, 26);
    tavernG.fillStyle(0xfff0b2, 0.72);
    tavernG.fillCircle(-3008, TOWN_SECOND_Y - 34, 14);
    tavernG.fillStyle(0xf0e4c8, 1);
    tavernG.fillRect(-3042, TOWN_SECOND_Y - 30, 24, 5);

    // Alleyway cast-iron manhole lid (-3350, 1260)
    fg.fillStyle(0x5e6872, 1);
    fg.fillRect(-3382, 1254, 64, 8);
    fg.lineStyle(2, 0x9aa8b4, 0.75);
    fg.lineBetween(-3378, 1256, -3322, 1256);

    // 6. District 4: Archon Manor & Clocktower Interior (-4440 .. -3620) on manorInteriorG
    manorG.fillStyle(0x202736, 1);
    manorG.fillRect(-4440, 800, 820, 660);
    // Clocktower spire shaft (-4360 .. -4100, top y=560)
    manorG.fillStyle(0x283244, 1);
    manorG.fillRect(-4365, 535, 270, 275);
    // Re-draw Manor interior floors/platforms over back wall
    for (const p of TOWN_PLATFORMS) {
      if (p.plane === "manor") this.paintPlatformShape(manorG, p);
    }
    // Sivi Azure Tapestry inside Manor 1F
    manorG.fillStyle(0x26548a, 1);
    manorG.fillRect(-4260, 1110, 48, 110);
    manorG.lineStyle(2, 0xe8d7a2, 0.8);
    manorG.strokeRect(-4256, 1114, 40, 102);
    // Manor 2F Archive bookshelves (-4360..-4120)
    for (const sx of [-4350, -4270, -4190]) {
      manorG.fillStyle(0x4b2f23, 1);
      manorG.fillRect(sx, 945, 62, 115);
      manorG.fillStyle(0xb99867, 0.7);
      manorG.fillRect(sx + 6, 962, 50, 10);
      manorG.fillRect(sx + 6, 992, 50, 10);
      manorG.fillRect(sx + 6, 1022, 50, 10);
    }
    // Manor 2F Archive Desk prop at (-4170, 1060)
    manorG.fillStyle(0x5b3526, 1);
    manorG.fillRect(-4204, TOWN_SECOND_Y - 28, 68, 28);
    manorG.fillStyle(0x784834, 1);
    manorG.fillRect(-4208, TOWN_SECOND_Y - 31, 76, 5);
    manorG.fillStyle(0xd8b970, 0.9);
    manorG.fillCircle(-4188, TOWN_SECOND_Y - 16, 2.2);
    manorG.fillCircle(-4152, TOWN_SECOND_Y - 16, 2.2);
    manorG.fillStyle(0xf0e4c8, 1);
    manorG.fillRect(-4194, TOWN_SECOND_Y - 36, 26, 5);
    manorG.fillStyle(0x3a64a2, 1);
    manorG.fillRect(-4186, TOWN_SECOND_Y - 36, 6, 5);
    manorG.fillStyle(0xffe494, 0.78);
    manorG.fillCircle(-4148, TOWN_SECOND_Y - 40, 12);
    manorG.fillStyle(0xd4ad5a, 1);
    manorG.fillRect(-4151, TOWN_SECOND_Y - 39, 6, 8);
    // Manor Basement Archive Rusted Grate (-3950, 1460)
    manorG.fillStyle(0x101820, 1);
    manorG.fillRoundedRect(-3982, 1392, 64, 68, { tl: 26, tr: 26, bl: 0, br: 0 });
    manorG.lineStyle(3, 0x7b5642, 0.9);
    for (let gx = -3972; gx <= -3928; gx += 11) {
      manorG.lineBetween(gx, 1398, gx, 1458);
    }
    // Manor Basement Vault (-4260, 1460)
    manorG.fillStyle(0x303b4a, 1);
    manorG.fillRoundedRect(-4288, TOWN_MANOR_BASEMENT_Y - 34, 56, 34, 5);
    manorG.lineStyle(2, 0xd8b970, 0.85);
    manorG.strokeRoundedRect(-4288, TOWN_MANOR_BASEMENT_Y - 34, 56, 34, 5);
    manorG.fillStyle(0xf2cf78, 1);
    manorG.fillCircle(-4260, TOWN_MANOR_BASEMENT_Y - 17, 4);

    // 7. District 5: Royal Twin-Horse Carriage (-4780, 1260) & Windwatch Cliff (-5450)
    this.paintRoyalCarriage(fg, -4780, TOWN_STREET_Y);
    this.paintMapleTree(g, -5140, 1236, 1.1);
    this.paintMapleTree(g, -5515, TOWN_CLIFF_Y, 0.96);
    // Stone balustrade along Windwatch Cliff (-5560 .. -5340)
    fg.fillStyle(0x6b6f7a, 1);
    fg.fillRect(-5565, TOWN_CLIFF_Y - 34, 225, 6);
    for (let px = -5560; px <= -5350; px += 35) {
      fg.fillRect(px, TOWN_CLIFF_Y - 30, 10, 30);
    }

    // 7b. District 6: West Broken Post Road (-5600 .. -6700)
    g.fillStyle(0x1d1a24, 0.92);
    g.fillRect(-6700, TOWN_CLIFF_Y - 2, 1100, 18);
    // Sparse weathered autumn maples along western mist road
    this.paintMapleTree(g, -5740, TOWN_CLIFF_Y, 0.88);
    this.paintMapleTree(g, -6040, TOWN_CLIFF_Y, 0.94);
    this.paintMapleTree(g, -6380, TOWN_CLIFF_Y, 1.02);
    // Sheared Ancient Milestone (-5860): sliced cleanly at a diagonal razor angle
    fg.fillStyle(0x525764, 1);
    fg.fillRect(-5878, TOWN_CLIFF_Y - 34, 36, 34);
    fg.beginPath();
    fg.moveTo(-5878, TOWN_CLIFF_Y - 34);
    fg.lineTo(-5842, TOWN_CLIFF_Y - 58);
    fg.lineTo(-5842, TOWN_CLIFF_Y - 34);
    fg.closePath();
    fg.fillPath();
    fg.lineStyle(2.2, 0xd8dee9, 0.92);
    fg.lineBetween(-5879, TOWN_CLIFF_Y - 33, -5841, TOWN_CLIFF_Y - 59);
    // Overturned rusted carriage wheel & splintered timber (-6010)
    fg.fillStyle(0x473328, 1);
    fg.fillRect(-6036, TOWN_CLIFF_Y - 12, 54, 12);
    fg.lineStyle(4, 0x5c3e2b, 0.95);
    fg.strokeCircle(-6010, TOWN_CLIFF_Y - 22, 20);
    fg.lineStyle(2, 0x6f4d36, 0.9);
    for (let s = 0; s < 4; s++) {
      const a = (Math.PI / 4) * s;
      fg.lineBetween(
        -6010 - Math.cos(a) * 19,
        TOWN_CLIFF_Y - 22 - Math.sin(a) * 19,
        -6010 + Math.cos(a) * 19,
        TOWN_CLIFF_Y - 22 + Math.sin(a) * 19,
      );
    }
    // Western broken cliff barricade & swirling fog banks (-6620..-6700)
    fg.fillStyle(0x3a2e2a, 1);
    fg.fillRect(-6645, TOWN_CLIFF_Y - 52, 8, 52);
    fg.fillRect(-6675, TOWN_CLIFF_Y - 40, 8, 40);
    fg.fillRect(-6685, TOWN_CLIFF_Y - 38, 46, 7);
    fg.fillStyle(0x282136, 0.6);
    fg.fillEllipse(-6650, TOWN_CLIFF_Y - 70, 260, 150);
    fg.fillStyle(0x1f192d, 0.72);
    fg.fillEllipse(-6710, TOWN_CLIFF_Y - 30, 300, 190);

    // 8. Sewer Interior Props on sewerG (depth -3, strictly in front of sewerBg at -10.5)
    // 4 sewer vertical ladders
    for (const lx of [-850, -2750, -3350, -3950]) {
      sewerFg.fillStyle(0x1b242c, 1);
      sewerFg.fillRect(lx - 24, 1380, 48, 260);
      sewerFg.lineStyle(3, 0x756250, 0.9);
      sewerFg.lineBetween(lx - 14, 1400, lx - 14, TOWN_SEWER_Y);
      sewerFg.lineBetween(lx + 14, 1400, lx + 14, TOWN_SEWER_Y);
      for (let ry = 1420; ry < TOWN_SEWER_Y; ry += 26) {
        sewerFg.lineBetween(lx - 14, ry, lx + 14, ry);
      }
    }
    // Cellar Wine Barrels beneath Tavern (-2720..-2590)
    for (const wx of [-2700, -2655, -2610]) {
      sewerFg.fillStyle(0x5c3a22, 1);
      sewerFg.fillRoundedRect(wx, 1598, 34, 42, 8);
    }
    // Black Market pier lantern & smuggled crates (-3100..-2840, y=1580)
    sewerFg.fillStyle(0x62452b, 1);
    sewerFg.fillRect(-3070, 1546, 38, 34);
    sewerFg.fillRect(-2910, 1554, 30, 26);
    sewerFg.fillStyle(0xf8b956, 0.35);
    sewerFg.fillCircle(-3030, 1528, 42);
    // Sewer Stash (-1680, 1640)
    sewerFg.fillStyle(0x47505c, 1);
    sewerFg.fillRoundedRect(-1702, TOWN_SEWER_Y - 26, 44, 26, 4);
    sewerFg.lineStyle(2, 0x9fc2d8, 0.7);
    sewerFg.strokeRect(-1702, TOWN_SEWER_Y - 26, 44, 26);
    // Subtle subterranean drainage trickle reflection below sewer walkway
    sewerFg.fillStyle(0x1f3d44, 0.85);
    sewerFg.fillRect(-4120, TOWN_SEWER_Y + 18, 3320, 22);
    sewerFg.lineStyle(1.5, 0x5ea8a2, 0.4);
    for (let sx = -4080; sx < -860; sx += 110) {
      sewerFg.lineBetween(sx, TOWN_SEWER_Y + 26, sx + 48, TOWN_SEWER_Y + 26);
    }

    // 9. World Landmark & Portal Signifiers routed by plane
    for (const lm of TOWN_LANDMARKS) {
      const targetG =
        lm.plane === "tavern"
          ? tavernG
          : lm.plane === "manor"
            ? manorG
            : lm.plane === "sewer"
              ? sewerFg
              : lm.y < 1100
                ? extUpper
                : fg;
      targetG.fillStyle(0xffe094, 0.65);
      targetG.fillCircle(lm.x, lm.y - 54, 3.5);
    }
    for (const pt of TOWN_PORTALS) {
      for (const ep of [pt.a, pt.b]) {
        const targetG =
          ep.plane === "tavern"
            ? tavernG
            : ep.plane === "manor"
              ? manorG
              : ep.plane === "sewer"
                ? sewerFg
                : ep.y < 1100
                  ? extUpper
                  : fg;
        targetG.lineStyle(1.4, 0x8ad8f8, 0.45);
        targetG.strokeCircle(ep.x, ep.y - 26, 8);
      }
    }
  }

  private paintMapleTree(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    scale: number,
  ) {
    g.fillStyle(0x3a2621, 1);
    g.fillRect(x - 7 * scale, y - 96 * scale, 14 * scale, 96 * scale);
    g.fillStyle(0xa83628, 0.92);
    g.fillEllipse(x - 16 * scale, y - 108 * scale, 72 * scale, 48 * scale);
    g.fillStyle(0xcf522e, 0.92);
    g.fillEllipse(x + 18 * scale, y - 116 * scale, 68 * scale, 46 * scale);
    g.fillStyle(0xe8833e, 0.88);
    g.fillEllipse(x, y - 134 * scale, 56 * scale, 38 * scale);
  }

  private paintRoyalCarriage(
    g: Phaser.GameObjects.Graphics,
    x: number,
    groundY: number,
  ) {
    // Two white Sivi horses standing slightly west of the carriage
    for (const [hx, offset] of [
      [x - 122, 0],
      [x - 152, -4],
    ] as const) {
      const hy = groundY + offset;
      g.fillStyle(0xe4e8f0, 1);
      g.fillRoundedRect(hx - 24, hy - 54, 48, 22, 8);
      g.fillRect(hx - 20, hy - 34, 6, 34);
      g.fillRect(hx + 12, hy - 34, 6, 34);
      g.fillRoundedRect(hx - 32, hy - 74, 16, 26, 5);
      // Silver harness
      g.lineStyle(2, 0x3b6ca8, 1);
      g.lineBetween(hx - 22, hy - 54, hx + 24, hy - 42);
    }
    // Carriage shaft & dark navy-silver cabin (walkable roof at y=1090)
    g.lineStyle(4, 0x332b29, 1);
    g.lineBetween(x - 126, groundY - 36, x - 62, groundY - 36);
    g.fillStyle(0x1f3052, 1);
    g.fillRoundedRect(x - 76, groundY - 168, 152, 128, {
      tl: 16,
      tr: 16,
      bl: 10,
      br: 10,
    });
    g.lineStyle(3, 0xd8e4f6, 0.9);
    g.strokeRoundedRect(x - 76, groundY - 168, 152, 128, 12);
    // Warm curtained carriage window
    g.fillStyle(0xf8cf88, 0.72);
    g.fillRoundedRect(x - 28, groundY - 140, 56, 46, 6);
    g.fillStyle(0x883c48, 0.9);
    g.fillRect(x - 28, groundY - 140, 14, 46);
    // Spoked wheels
    for (const wx of [x - 48, x + 48]) {
      g.lineStyle(4, 0x6b4b2f, 1);
      g.strokeCircle(wx, groundY - 26, 26);
      g.fillStyle(0xd8e0ec, 1);
      g.fillCircle(wx, groundY - 26, 5);
    }
  }

  private drawFacadesAndBell(
    timeSec: number,
    bellRingAt: number,
    plane: TownPlane,
  ) {
    const f = this.facadeG;
    f.clear();
    if (plane === "sewer") return;

    // Smooth cutaway fade for Tavern & Archon Manor
    const targetTavern = plane === "tavern" ? 0.08 : 1;
    const targetManor = plane === "manor" ? 0.08 : 1;
    this.tavernFacadeAlpha += (targetTavern - this.tavernFacadeAlpha) * 0.14;
    this.manorFacadeAlpha += (targetManor - this.manorFacadeAlpha) * 0.14;

    if (this.tavernFacadeAlpha > 0.02) {
      const a = this.tavernFacadeAlpha;
      // Tavern half-timber cream plaster wall + gable roof
      f.fillStyle(0x4b3b36, a);
      f.fillRect(-3200, 882, 680, 378);
      f.fillStyle(0xd8c3a5, a * 0.92);
      f.fillRect(-3188, 892, 656, 166);
      f.fillRect(-3188, 1072, 656, 186);
      f.lineStyle(6, 0x422a1d, a);
      for (let x = -3188; x <= -2532; x += 131) {
        f.lineBetween(x, 892, x, 1258);
      }
      f.lineBetween(-3188, 1064, -2532, 1064);
      // Warm lit tavern windows
      for (const wx of [-3110, -2980, -2780, -2640]) {
        f.fillStyle(0xffc970, a * 0.85);
        f.fillRoundedRect(wx, 940, 44, 58, 5);
        f.fillRoundedRect(wx, 1126, 44, 62, 5);
      }
      // Front arch doorway (-2890, 1260)
      f.fillStyle(0x2a1b14, a);
      f.fillRoundedRect(-2922, 1142, 64, 118, { tl: 24, tr: 24, bl: 0, br: 0 });
      // Tavern Pitched Roof
      f.fillStyle(0x6e3731, a);
      f.fillTriangle(-3240, 888, -2860, 770, -2480, 888);
    }

    if (this.manorFacadeAlpha > 0.02) {
      const a = this.manorFacadeAlpha;
      // Stone Archon Manor facade
      f.fillStyle(0x4a5568, a);
      f.fillRect(-4440, 800, 820, 460);
      f.lineStyle(2, 0x2f3848, a * 0.7);
      for (let y = 840; y < 1240; y += 44) {
        f.lineBetween(-4440, y, -3620, y);
      }
      // Blue-slate gabled roof
      f.fillStyle(0x2e4564, a);
      f.fillTriangle(-4470, 806, -4030, 712, -3590, 806);
      // Warm manor tall arched windows
      for (const wx of [-4360, -4200, -3900, -3740]) {
        f.fillStyle(0xf9cb7e, a * 0.78);
        f.fillRoundedRect(wx, 916, 42, 78, { tl: 18, tr: 18, bl: 2, br: 2 });
        f.fillRoundedRect(wx, 1110, 42, 86, { tl: 18, tr: 18, bl: 2, br: 2 });
      }
      // Manor Double Door (-4030, 1260)
      f.fillStyle(0x26202a, a);
      f.fillRoundedRect(-4068, 1134, 76, 126, { tl: 26, tr: 26, bl: 0, br: 0 });
      f.lineStyle(2, 0xd8c38a, a);
      f.strokeRoundedRect(-4068, 1134, 76, 126, { tl: 26, tr: 26, bl: 0, br: 0 });
    }

    // Clocktower Belfry & Great Bronze Bell (always visible atop Manor at y=560)
    f.fillStyle(0x374357, 1);
    f.fillRect(-4364, 560, 16, 244);
    f.fillRect(-4116, 560, 16, 244);
    f.fillStyle(0x263954, 1);
    f.fillTriangle(-4388, 562, -4232, 438, -4076, 562);
    // Clock dial face at (-4232, 675)
    f.fillStyle(0xf5ead2, 1);
    f.fillCircle(-4232, 675, 42);
    f.lineStyle(4, 0xd4ad5a, 1);
    f.strokeCircle(-4232, 675, 42);
    f.lineStyle(3, 0x26222c, 1);
    f.lineBetween(-4232, 675, -4232, 646);
    f.lineBetween(-4232, 675, -4210, 678);

    // Bronze Bell hanging at (-4230, 560) with subtle swing & golden acoustic shockwave
    const ringAge = timeSec - bellRingAt;
    const isRinging = bellRingAt > 0 && ringAge >= 0 && ringAge < 3.6;
    const bellSwing = isRinging
      ? Math.sin(ringAge * 15) * Math.exp(-ringAge * 0.95) * 0.28
      : Math.sin(timeSec * 1.1) * 0.025;
    const bx = -4230 + Math.sin(bellSwing) * 18;
    const by = TOWN_CLOCK_BELFRY_Y - 62;
    f.fillStyle(0xc89a48, 1);
    f.fillTriangle(bx - 26, by + 26, bx + 26, by + 26, bx, by - 22);
    f.fillRoundedRect(bx - 28, by + 20, 56, 10, 4);
    f.fillStyle(0xffe194, 0.9);
    f.fillCircle(bx, by + 32, 6);

    if (isRinging) {
      for (let r = 0; r < 3; r++) {
        const waveAge = ringAge - r * 0.35;
        if (waveAge <= 0) continue;
        const radius = waveAge * 460;
        const alpha = Math.max(0, 0.55 - waveAge * 0.2);
        if (alpha > 0.01) {
          f.lineStyle(3.5 - r * 0.8, 0xffd978, alpha);
          f.strokeCircle(-4230, by + 10, radius);
        }
      }
    }
  }

  private drawGateVisual(gateOpenRatio: number) {
    const g = this.gateG;
    g.clear();
    // Gate sits at x=100, y=1100 inside paintGate stone cavity (width ±125, height ~280)
    const cx = 100;
    const groundY = 1100;

    // Warm autumn light shining through the arch as gate opens
    if (gateOpenRatio > 0.04) {
      g.fillStyle(0xf6b974, 0.24 * gateOpenRatio);
      g.fillRoundedRect(cx - 105, groundY - 245, 210, 245, {
        tl: 105,
        tr: 105,
        bl: 0,
        br: 0,
      });
    }

    // Rusted Iron Bars (split & slide open horizontally as gateOpenRatio 0 -> 1)
    const spread = gateOpenRatio * 96;
    g.lineStyle(5, 0x5d463c, 1);
    for (let i = -3; i <= 3; i++) {
      const side = i < 0 ? -1 : i > 0 ? 1 : -1;
      const bx = cx + i * 28 + side * spread;
      if (bx < cx - 118 || bx > cx + 118) continue;
      g.lineBetween(bx, groundY - 220 + Math.abs(i) * 14, bx, groundY);
    }
    // Crossbars
    if (gateOpenRatio < 0.85) {
      g.lineStyle(4, 0x6a4f43, 1 - gateOpenRatio * 0.85);
      g.lineBetween(cx - 110, groundY - 120, cx + 110, groundY - 120);
      g.lineBetween(cx - 110, groundY - 48, cx + 110, groundY - 48);
    }
  }

  private applyPlaneLayerVisibility(plane: TownPlane): void {
    const show = this.visible;
    const inSewer = plane === "sewer";
    this.backG.setVisible(show && !inSewer);
    this.midG.setVisible(show && !inSewer);
    this.exteriorUpperG.setVisible(show && plane === "exterior");
    this.tavernInteriorG.setVisible(show && plane === "tavern");
    this.manorInteriorG.setVisible(show && plane === "manor");
    this.sewerBackG.setVisible(show && inSewer);
    this.sewerG.setVisible(show && inSewer);
    this.sewerBg.setVisible(show && inSewer);
    this.facadeG.setVisible(show && !inSewer);
    this.gateG.setVisible(show && !inSewer);
    this.frontG.setVisible(show);
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (!visible) {
      this.sky.setVisible(false);
      this.mid.setVisible(false);
      this.sewerBg.setVisible(false);
      this.backG.setVisible(false);
      this.midG.setVisible(false);
      this.exteriorUpperG.setVisible(false);
      this.tavernInteriorG.setVisible(false);
      this.manorInteriorG.setVisible(false);
      this.sewerBackG.setVisible(false);
      this.sewerG.setVisible(false);
      this.facadeG.setVisible(false);
      this.frontG.setVisible(false);
      this.gateG.setVisible(false);
      for (const npc of this.npcs) {
        npc.actor.setVisible(false);
        npc.badge.setVisible(false);
        npc.badge.setAlpha(0);
      }
      for (const actor of this.combatActors.values()) {
        actor.setVisible(false);
      }
      return;
    }
    this.applyPlaneLayerVisibility(this.lastPlane);
  }

  triggerScryFx(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    timeSec: number,
  ): void {
    this.scryFx = { fromX, fromY, toX, toY, startedAt: timeSec };
  }

  update(params: {
    dt: number;
    timeSec: number;
    heroX: number;
    heroY: number;
    cam: Phaser.Cameras.Scene2D.Camera;
    vw: number;
    vh: number;
    plane: TownPlane;
    gateOpenRatio: number;
    bellRingAt: number;
    hasMoonMirror: boolean;
    manholeOpened: boolean;
    sewerGrateOpened: boolean;
    wanted?: TownWantedState;
    intelStance?: TownIntelStance;
    save?: Save;
    etiquette?: TownEtiquetteState;
    stealth?: TownStealthState;
    cellar?: TownCellarState;
    eastAssist?: EastSlopeAssistState;
    westAssassin?: WestAssassinState;
  }): void {
    const {
      dt,
      timeSec,
      heroX,
      heroY,
      cam,
      vw,
      vh,
      plane,
      gateOpenRatio,
      bellRingAt,
      hasMoonMirror,
      manholeOpened,
      sewerGrateOpened,
      wanted,
      intelStance,
      save,
      etiquette,
      stealth,
      cellar,
      eastAssist,
    } = params;

    this.lastPlane = plane;
    this.applyPlaneLayerVisibility(plane);
    const curLocale = getLocale();
    if (curLocale !== this.lastLocale) {
      this.lastLocale = curLocale;
      for (const npc of this.npcs) {
        npc.badge.setText(tNpcName(npc.id, npc.name, curLocale));
      }
    }
    if (!this.visible) return;

    // Smoothly blend in town autumn sky/midground across x = 180 -> -220 in world space
    const skyBlend = Phaser.Math.Clamp((180 - heroX) / 400, 0, 1);
    const showSurface = plane !== "sewer" && skyBlend > 0.01;
    const worldW = vw / cam.zoom;
    const worldH = vh / cam.zoom;
    this.sky
      .setPosition(cam.scrollX - 48, cam.scrollY - 48)
      .setDisplaySize(worldW + 96, worldH + 96)
      .setAlpha(plane === "sewer" ? 0 : skyBlend)
      .setVisible(showSurface);
    this.mid
      .setPosition(cam.scrollX - 48, cam.scrollY + worldH * 0.24)
      .setSize(worldW + 96, worldH * 0.78 + 96)
      .setTileScale(worldH / 700, Math.max(worldH / 700, (worldH * 0.78 + 96) / 460))
      .setAlpha(plane === "sewer" ? 0 : skyBlend * 0.92)
      .setVisible(showSurface);
    if (showSurface) {
      this.mid.setTilePosition(cam.scrollX * 0.22, 0);
    }

    const inSewer = plane === "sewer";
    this.sewerBg.setVisible(this.visible && inSewer);

    this.drawGateVisual(gateOpenRatio);
    this.drawFacadesAndBell(timeSec, bellRingAt, plane);

    // Update drifting crimson maple leaves & lunar mirror/infiltration FX (air layer)
    const air = this.frontG;
    air.clear();
    // Cross-gate butterfly effect: honest survey pennant at east slope
    if (intelStance === "honest" && plane === "exterior") {
      air.lineStyle(3, 0xd8e6f8, 0.9);
      air.lineBetween(-210, 1126, -210, 1068);
      air.fillStyle(0x285ea8, 0.95);
      air.fillTriangle(-208, 1070, -172, 1082, -208, 1094);
    }
    // ★2+ Street curfew shutters & iron warning banners over smithy & market stall
    if (wanted && wanted.level >= 2 && plane === "exterior") {
      air.fillStyle(0x3a241b, 0.92);
      air.fillRect(-1782, 1140, 286, 120);
      air.fillRect(-2310, 1168, 210, 88);
      air.lineStyle(3, 0xb83838, 0.85);
      air.lineBetween(-1782, 1146, -1496, 1254);
      air.lineBetween(-1496, 1146, -1782, 1254);
      air.lineBetween(-2310, 1174, -2100, 1250);
      air.lineBetween(-2100, 1174, -2310, 1250);
    }
    // ★3 Tavern front-door blast shockwave when Vanguard Captain bursts out
    if (
      wanted &&
      wanted.tavernBurstAt > 0 &&
      timeSec - wanted.tavernBurstAt >= 0 &&
      timeSec - wanted.tavernBurstAt < 2.4 &&
      plane === "exterior"
    ) {
      const burstAge = timeSec - wanted.tavernBurstAt;
      const t = burstAge / 2.4;
      const bx = -2890;
      const by = TOWN_STREET_Y - 58;
      air.fillStyle(0xffb45a, 0.28 * (1 - t));
      air.fillCircle(bx, by, 26 + burstAge * 68);
      air.lineStyle(4, 0xffd27d, 0.85 * (1 - t));
      air.strokeCircle(bx, by, 22 + burstAge * 110);
      air.lineStyle(2, 0x8ec6ff, 0.65 * (1 - t));
      air.strokeCircle(bx, by, 12 + burstAge * 145);
    }
    // Iron gate slam flash when escaping back east under wanted status
    if (wanted && wanted.gateSlammedUntil > timeSec) {
      const rem = Math.min(4.5, Math.max(0, wanted.gateSlammedUntil - timeSec));
      const a = Phaser.Math.Clamp(rem / 1.5, 0, 1);
      air.lineStyle(6, 0xffd088, 0.72 * a);
      air.lineBetween(100, 860, 100, 1110);
      air.lineStyle(2.5, 0xff925c, 0.55 * a);
      air.strokeCircle(100, 990, Math.max(0, 26 + (4.5 - rem) * 18));
    }
    if (plane === "exterior" && manholeOpened) {
      // Masonry vertical shaft mouth with iron ladder rungs and kicked-aside cast cover
      air.fillStyle(0x0b1016, 0.94);
      air.fillRect(-3384, TOWN_STREET_Y - 2, 68, 76);
      air.fillStyle(0x16202a, 0.92);
      air.fillRect(-3388, TOWN_STREET_Y - 3, 6, 76);
      air.fillRect(-3318, TOWN_STREET_Y - 3, 6, 76);
      air.lineStyle(2, 0x8994a3, 0.8);
      for (let rungY = TOWN_STREET_Y + 12; rungY <= TOWN_STREET_Y + 64; rungY += 16) {
        air.lineBetween(-3372, rungY, -3328, rungY);
      }
      air.lineStyle(2, 0x9aa4b2, 0.9);
      air.lineBetween(-3386, TOWN_STREET_Y, -3314, TOWN_STREET_Y);
      air.fillStyle(0x7c8694, 1);
      air.fillRect(-3418, TOWN_STREET_Y - 8, 30, 6);
    }
    if ((plane === "sewer" || plane === "manor") && sewerGrateOpened) {
      air.fillStyle(0x0c141c, 0.95);
      air.fillRect(-3976, TOWN_MANOR_BASEMENT_Y - 62, 52, 64);
      air.lineStyle(3, 0x8ad8f8, 0.65);
      air.lineBetween(-3978, TOWN_MANOR_BASEMENT_Y - 64, -3966, TOWN_MANOR_BASEMENT_Y - 4);
      air.lineBetween(-3922, TOWN_MANOR_BASEMENT_Y - 64, -3934, TOWN_MANOR_BASEMENT_Y - 4);
    }
    if (hasMoonMirror) {
      for (const spot of TOWN_SCRY_SPOTS) {
        if (spot.plane !== plane) continue;
        const pulse = 0.55 + Math.sin(timeSec * 2.8) * 0.25;
        air.lineStyle(2, 0xa8ecff, 0.72 * pulse);
        air.strokeCircle(spot.x, spot.y - 42, 13 + pulse * 4);
        air.fillStyle(0xe8f9ff, 0.85);
        air.fillCircle(spot.x, spot.y - 42, 3.5);
      }
    }
    // Draw subtle pulsing halo diamond near closest nearby portal or landmark
    for (const portal of TOWN_PORTALS) {
      const side = portal.a.plane === plane ? portal.a : portal.b.plane === plane ? portal.b : null;
      if (!side) continue;
      if (Math.hypot(heroX - side.x, heroY - side.y) <= 135) {
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.5);
        const hx = side.x;
        const hy = side.y - 68 + Math.sin(timeSec * 3.2) * 3;
        air.fillStyle(0x9ef5d8, 0.78 * pulse);
        air.fillTriangle(hx, hy - 7, hx + 6, hy, hx, hy + 7);
        air.fillTriangle(hx, hy - 7, hx - 6, hy, hx, hy + 7);
        air.lineStyle(1.4, 0xffffff, 0.8 * pulse);
        air.strokeCircle(hx, hy, 10);
      }
    }
    for (const lm of TOWN_LANDMARKS) {
      if (lm.plane !== plane) continue;
      if (Math.hypot(heroX - lm.x, heroY - lm.y) <= 135) {
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.5);
        const hx = lm.x;
        const hy = lm.y - 64 + Math.sin(timeSec * 3.2) * 3;
        air.fillStyle(0xffe084, 0.85 * pulse);
        air.fillTriangle(hx, hy - 7, hx + 6, hy, hx, hy + 7);
        air.fillTriangle(hx, hy - 7, hx - 6, hy, hx, hy + 7);
      }
    }
    // East Watchtower Sivi Heavy Siege Ballista (-1320, 920): silhouetted on tower; active at ★3
    if (plane === "exterior") {
      const bal = wanted?.ballista;
      const bx = bal?.x ?? TOWN_BALLISTA_POS.x;
      const by = bal?.y ?? TOWN_BALLISTA_POS.y;
      const flash = bal ? timeSec < bal.flashUntil : false;
      const active = !!bal?.active && !bal.destroyed;
      const destroyed = !!bal?.destroyed;
      air.fillStyle(flash ? 0xffffff : destroyed ? 0x262022 : 0x3b2c26, 1);
      air.fillRect(bx - 28, by - 14, 56, 14);
      air.fillStyle(flash ? 0xffffff : 0x627488, 1);
      air.fillRect(bx - 22, by - 28, 44, 16);
      air.lineStyle(4.5, flash ? 0xffffff : destroyed ? 0x4b4648 : 0x8fb4d8, 1);
      if (destroyed) {
        air.lineBetween(bx - 26, by - 20, bx - 6, by - 8);
        air.lineBetween(bx + 10, by - 24, bx + 28, by - 6);
        air.fillStyle(0x8a929e, 0.45);
        air.fillCircle(bx - 8, by - 36 - ((timeSec * 18) % 24), 7);
        air.fillCircle(bx + 10, by - 30 - ((timeSec * 14) % 22), 5);
      } else {
        const ang = active
          ? Math.atan2(bal.targetY - (by - 24), bal.targetX - bx)
          : Math.PI;
        const fx = bx + Math.cos(ang) * 30;
        const fy = by - 24 + Math.sin(ang) * 30;
        const px = -Math.sin(ang);
        const py = Math.cos(ang);
        air.lineBetween(bx + px * 22, by - 24 + py * 22, fx, fy);
        air.lineBetween(bx - px * 22, by - 24 - py * 22, fx, fy);
        air.lineStyle(2.5, active ? 0x7ae2ff : 0x8c9aa8, 0.9);
        air.lineBetween(bx + px * 22, by - 24 + py * 22, bx - px * 22, by - 24 - py * 22);
        air.lineStyle(5, active ? 0xe0f2ff : 0x708090, 1);
        air.lineBetween(bx - Math.cos(ang) * 14, by - 24 - Math.sin(ang) * 14, fx, fy);
        if (active) {
          const pct = Math.max(0, bal.hp / Math.max(1, bal.maxHp));
          air.fillStyle(0x101824, 0.85);
          air.fillRect(bx - 26, by - 62, 52, 5);
          air.fillStyle(0x6ad4ff, 0.96);
          air.fillRect(bx - 26, by - 62, 52 * pct, 5);
          if (bal.phase === "aim") {
            const age = timeSec - bal.phaseAt;
            const locked = age >= 0.8;
            const pulse = 0.65 + 0.35 * Math.sin(timeSec * 24);
            air.lineStyle(locked ? 3 : 1.8, locked ? 0xff4c5b : 0x7ae2ff, 0.88 * pulse);
            air.lineBetween(bx, by - 24, bal.targetX, bal.targetY);
            air.strokeCircle(bal.targetX, bal.targetY, locked ? 12 : 18);
          }
        }
      }
    }
    // Seamless stone threshold stitch between town cobble (x=-80) and Room 0 (x=0)
    if (plane === "exterior" && heroX > -600 && heroX < 500) {
      air.fillStyle(0x4b535e, 0.72);
      air.fillRect(-10, 1100, 32, 8);
    }
    // Broken 2F stained glass shards FX (per-building flags prevent cross-talk)
    const manorBroken =
      save?.town?.manorWindowBroken ??
      (save?.town?.windowBroken === true && !save?.town?.tavernWindowBroken);
    const tavernBroken = save?.town?.tavernWindowBroken === true;
    if (
      (manorBroken && (plane === "exterior" || plane === "manor")) ||
      (tavernBroken && (plane === "exterior" || plane === "tavern"))
    ) {
      const shardAnchors: number[] = [];
      if (manorBroken && (plane === "exterior" || plane === "manor")) {
        shardAnchors.push(-3665);
      }
      if (tavernBroken && (plane === "exterior" || plane === "tavern")) {
        shardAnchors.push(-2590);
      }
      const gy = TOWN_SECOND_Y - 30;
      air.lineStyle(2, 0xc8f2ff, 0.72);
      for (const gx of shardAnchors) {
        for (const [dx, dy] of [[-12, -16], [10, -22], [14, 12], [-8, 18]] as const) {
          air.lineBetween(gx, gy, gx + dx, gy + dy);
        }
      }
      if (stealth && timeSec - stealth.glassBreakAt < 1.2) {
        const t = timeSec - stealth.glassBreakAt;
        for (let i = 0; i < 8; i++) {
          const sx = stealth.glassBreakX + Math.cos(i * 0.8) * t * 90;
          const sy = stealth.glassBreakY + Math.sin(i * 0.9) * t * 50 + t * t * 140;
          air.fillStyle(0xd4f7ff, 0.9 - t * 0.7);
          air.fillTriangle(sx, sy - 4, sx + 5, sy + 2, sx - 3, sy + 4);
        }
      }
    }
    // Clocktower / scry silver-blue fan beam cone
    if (stealth?.scryBeamActive) {
      const sy = heroY - 38;
      const tx = stealth.scryTargetX;
      const ty = stealth.scryTargetY;
      const fanColor = hasMoonMirror ? 0x8ad8ff : 0xf4c87a;
      air.fillStyle(fanColor, hasMoonMirror ? 0.16 : 0.1);
      air.fillTriangle(heroX, sy, tx - 95, ty, tx + 95, ty);
      air.lineStyle(2, hasMoonMirror ? 0xe6f8ff : 0xffe4ad, 0.78);
      air.lineBetween(heroX, sy, tx - 95, ty);
      air.lineBetween(heroX, sy, tx + 95, ty);
      air.strokeCircle(tx, ty, 24 + Math.sin(timeSec * 6) * 4);
    }
    // Cellar mossy rat mobs
    if (plane === "sewer" && cellar) {
      for (const m of cellar.mobs) {
        if (m.hp <= 0 || m.phase === "defeated") continue;
        air.fillStyle(timeSec < m.flashUntil ? 0xffffff : 0x3b4832, 0.96);
        air.fillEllipse(m.x, m.y - 12, 34, 20);
        air.fillCircle(m.x + m.facing * 14, m.y - 15, 8);
        air.fillStyle(0xffaa4a, 0.95);
        air.fillCircle(m.x + m.facing * 17, m.y - 16, 2.2);
        air.lineStyle(2.5, 0x56644a, 0.9);
        air.lineBetween(m.x - m.facing * 15, m.y - 11, m.x - m.facing * 26, m.y - 18);
        const pct = Math.max(0, m.hp / Math.max(1, m.maxHp));
        air.fillStyle(0x101824, 0.8);
        air.fillRect(m.x - 14, m.y - 34, 28, 4);
        air.fillStyle(0x88db68, 0.95);
        air.fillRect(m.x - 14, m.y - 34, 28 * pct, 4);
      }
    }
    // East slope spilled rift mobs during Vanguard assist
    if (plane === "exterior" && eastAssist && eastAssist.phase === "east-assist") {
      for (const m of eastAssist.mobs) {
        if (m.hp <= 0) continue;
        air.fillStyle(timeSec < m.flashUntil ? 0xffffff : 0x36143a, 0.96);
        air.fillEllipse(m.x, m.y - 22, 30, 38);
        air.lineStyle(2, 0xd46cff, 0.85);
        air.strokeEllipse(m.x, m.y - 22, 30, 38);
        air.fillStyle(0xff709c, 0.95);
        air.fillCircle(m.x + m.facing * 6, m.y - 28, 3);
        const pct = Math.max(0, m.hp / Math.max(1, m.maxHp));
        air.fillStyle(0x101824, 0.82);
        air.fillRect(m.x - 16, m.y - 50, 32, 4);
        air.fillStyle(0xe864c8, 0.95);
        air.fillRect(m.x - 16, m.y - 50, 32 * pct, 4);
      }
    }
    if (this.scryFx) {
      const fxAge = timeSec - this.scryFx.startedAt;
      if (fxAge >= 0 && fxAge < 2.8) {
        const a = Math.max(0, 1 - fxAge / 2.8);
        const sx = this.scryFx.fromX;
        const sy = this.scryFx.fromY - 42;
        const tx = this.scryFx.toX;
        const ty = this.scryFx.toY;
        air.lineStyle(6, 0x7fd8ff, 0.24 * a);
        air.lineBetween(sx, sy, tx, ty);
        air.lineStyle(2.2, 0xf2fbff, 0.92 * a);
        air.lineBetween(sx, sy, tx, ty);
        air.lineStyle(2.5, 0xb8f0ff, 0.8 * a);
        air.strokeCircle(tx, ty, 14 + fxAge * 34);
        air.strokeCircle(sx, sy, 10 + Math.sin(fxAge * 8) * 3);
      } else if (fxAge >= 2.8) {
        this.scryFx = null;
      }
    }
    const townVis = isInTown(heroX) || heroX < 280;
    if (townVis && plane !== "sewer") {
      for (const leaf of this.leaves) {
        leaf.x += (leaf.vx + Math.sin(timeSec * 1.4 + leaf.phase) * 14) * dt;
        leaf.y += (leaf.vy + Math.cos(timeSec * 1.9 + leaf.phase) * 6) * dt;
        if (leaf.y > 1280) {
          leaf.y = 640;
          leaf.x = -120 - ((leaf.phase * 711) % 5200);
        }
        if (leaf.x < TOWN_MIN_X - 80) leaf.x = -80;
        air.fillStyle(leaf.tint, 0.86 * skyBlend);
        air.fillEllipse(
          leaf.x,
          leaf.y,
          leaf.size * 2.1,
          leaf.size * 1.15,
        );
      }
    }

    const captainOut = !!wanted && (wanted.level >= 3 || wanted.duelActive);
    const mageOut = !!wanted && wanted.level >= 3;
    // Update civic NPCs belonging to active plane (supporting dynamic vanguard relocations & etiquette)
    for (const npc of this.npcs) {
      const hiddenByVanguard =
        (captainOut && npc.id === "hero-captain") ||
        (mageOut && npc.id === "hero-mage");
      const dyn = save ? getDynamicNpcOverride(npc.id, save) : null;
      const activePlane = dyn?.plane ?? npc.plane;
      const activeX = dyn?.x ?? npc.x;
      const activeY = dyn?.y ?? npc.y;
      const visible = activePlane === plane && !hiddenByVanguard;
      npc.actor.setVisible(visible);
      if (!visible) {
        npc.initialized = false;
        npc.currVx = 0;
        npc.badge.setVisible(false);
        npc.badge.setAlpha(0);
        continue;
      }
      npc.badge.setVisible(true);
      if (!npc.initialized || Math.abs(npc.currX - activeX) > 220) {
        npc.currX = activeX;
        npc.currVx = 0;
        npc.patrolDir = npc.baseFacing;
        npc.patrolPauseUntil = timeSec + 0.5;
        npc.initialized = true;
      }
      const reaction = etiquette
        ? getNpcEtiquetteReaction(
            npc.id,
            npc.currX,
            heroX,
            etiquette,
            wanted?.level ?? 0,
          )
        : "calm";
      const approxDist = Math.hypot(heroX - npc.currX, heroY - activeY);
      const isCalmPatrolGuard =
        npc.kind === "sivi-guard" &&
        reaction === "calm" &&
        activePlane === "exterior" &&
        approxDist > 150;
      let targetX = npc.currX;
      if (reaction === "retreat") {
        targetX = activeX + (activeX >= heroX ? 40 : -40);
      } else if (isCalmPatrolGuard) {
        if (timeSec < npc.patrolPauseUntil) {
          targetX = npc.currX;
        } else {
          const waypointX = activeX + npc.patrolDir * 40;
          if (Math.abs(waypointX - npc.currX) <= 1.2) {
            npc.patrolDir = npc.patrolDir === 1 ? -1 : 1;
            npc.patrolPauseUntil = timeSec + 1.8;
            targetX = npc.currX;
          } else {
            targetX = waypointX;
          }
        }
      } else if (npc.kind !== "sivi-guard" || Math.abs(activeX - npc.currX) > 42) {
        targetX = activeX;
      }
      const deltaX = targetX - npc.currX;
      const stepDt = Math.max(dt, 1 / 120);
      const maxSpeed = reaction === "retreat" ? 135 : 68;
      const snapThreshold = Math.max(0.15, maxSpeed * stepDt * 0.5);
      if (Math.abs(deltaX) <= snapThreshold) {
        npc.currX = targetX;
        npc.currVx = 0;
      } else {
        const move = Math.sign(deltaX) * Math.min(Math.abs(deltaX), maxSpeed * stepDt);
        npc.currX += move;
        npc.currVx = move / stepDt;
      }
      const renderX = npc.currX;
      const renderY =
        activePlane === "exterior" && Math.abs(activeY - townGroundYAt(activeX)) < 24
          ? townGroundYAt(renderX)
          : activeY;
      npc.badge.setPosition(renderX, renderY - 102);
      const dist = Math.hypot(heroX - renderX, heroY - renderY);
      const facing: 1 | -1 =
        Math.abs(npc.currVx) > 16 && reaction !== "alert"
          ? npc.currVx >= 0
            ? 1
            : -1
          : dist < 235
            ? heroX >= renderX
              ? 1
              : -1
            : (dyn?.facing ?? npc.baseFacing);
      const isClerkBound = npc.id === "manor-clerk" && stealth?.clerkState === "bound";
      const isClerkDozing = npc.id === "manor-clerk" && stealth?.clerkState === "dozing";
      const npcAction = isClerkBound
        ? "civic-bound"
        : reaction === "alert"
          ? npc.kind === "sivi-guard"
            ? "civic-guard-brace"
            : "civic-alert"
          : Math.abs(npc.currVx) > 12
            ? reaction === "retreat"
              ? "civic-flee"
              : npc.kind === "sivi-guard"
                ? "civic-guard-patrol"
                : "walk"
            : npc.kind === "blacksmith"
              ? "civic-smith-work"
              : npc.kind === "bartender"
                ? "civic-bartender-pour"
                : npc.kind === "smuggler"
                  ? "civic-smuggler-lantern"
                  : isClerkDozing
                    ? "civic-clerk-doze"
                    : "idle";
      npc.actor.draw({
        x: renderX,
        y: renderY,
        vx: npc.currVx,
        vy: 0,
        facing,
        grounded: true,
        clock: timeSec,
        action: npcAction,
        age: timeSec,
        support: activePlane === "exterior" ? exteriorSupportAt(renderX, renderY) : undefined,
        intentTarget:
          dist < 280 && !isClerkDozing && !isClerkBound
            ? { id: "hero", x: heroX, y: heroY - 38, threat: reaction === "alert" }
            : undefined,
        twoHandBlend: npc.kind === "sivi-captain" ? 1 : undefined,
        guardBrace:
          npc.kind === "sivi-guard"
            ? reaction === "alert"
              ? 0.9
              : 0
            : undefined,
        status: isClerkBound ? { kind: "snared", intensity: 1, struggle: 0.45 } : undefined,
        visible: true,
      });
      if (reaction === "retreat") {
        air.fillStyle(0xffe07d, 0.95);
        air.fillRect(renderX - 2, renderY - 94, 4, 10);
        air.fillRect(renderX - 2, renderY - 80, 4, 4);
      } else if (reaction === "alert") {
        air.lineStyle(2, 0xff8a66, 0.9);
        air.strokeCircle(renderX, renderY - 46, 22);
      }
      if (npc.id === "manor-clerk" && stealth) {
        if (stealth.clerkState === "dozing") {
          air.fillStyle(0xb6dcff, 0.92);
          air.fillCircle(renderX + 10, renderY - 76, 3);
          air.fillCircle(renderX + 16, renderY - 84, 4);
          air.fillCircle(renderX + 23, renderY - 94, 5);
        } else if (stealth.clerkState === "bound") {
          air.lineStyle(2.5, 0x8ef5c8, 0.9);
          air.strokeEllipse(renderX, renderY - 34, 40, 26);
        } else if (stealth.clerkState === "lured") {
          air.fillStyle(0xffde70, 0.95);
          air.fillCircle(renderX, renderY - 82, 4.5);
        }
      }
      npc.badge.setAlpha(dist < 155 ? Phaser.Math.Clamp(1 - (dist - 80) / 75, 0, 1) : 0);
    }

    // Update active town combatants, defeat ragdolls & projectiles
    const activeIds = new Set<string>();
    const activeDollIds = new Set<string>();
    if (wanted) {
      for (const u of wanted.units) {
        if (u.plane === plane && u.phase === "defeated" && u.defeatedAt > 0) {
          const deadAge = timeSec - u.defeatedAt;
          if (deadAge >= 0 && deadAge < 0.78) {
            activeIds.add(u.id);
            activeDollIds.add(u.id);
            let actor = this.combatActors.get(u.id);
            if (!actor) {
              actor = createCivicActor(this.scene, u.role, 5.1);
              this.combatActors.set(u.id, actor);
            }
            let d = this.combatDolls.get(u.id);
            if (!d || Math.abs(d.startedAt - u.defeatedAt) > 0.05) {
              const doll = new DollHitController(CIVIC_DEFEAT_DOLL_PROFILES);
              doll.start(
                {
                  kind: "civic",
                  sourceX: u.x - u.deathDir * 32,
                  sourceY: u.y,
                  direction: u.deathDir,
                  instance: `defeat-${u.id}-${u.defeatedAt.toFixed(3)}`,
                },
                true,
              );
              const elevated = Math.abs(u.anchorY - townGroundYAt(u.anchorX)) > 26;
              d = {
                doll,
                x: u.x,
                y: u.y,
                vx: u.deathDir * 175,
                vy: -195,
                floorLockY: elevated ? u.anchorY : undefined,
                facing: u.facing,
                startedAt: u.defeatedAt,
              };
              this.combatDolls.set(u.id, d);
            }
            const stepDt = Math.min(Math.max(dt, 0), 0.05);
            const floorY = d.floorLockY ?? townGroundYAt(d.x);
            d.vy += 860 * stepDt;
            d.x += d.vx * stepDt;
            d.y += d.vy * stepDt;
            if (d.y >= floorY && d.vy > 0) {
              d.y = floorY;
              d.vy = d.doll.land(d.vy);
            }
            const onGround = d.y >= floorY - 1;
            d.vx = d.doll.drag(d.vx, stepDt, onGround);
            d.doll.tick(stepDt, onGround, d.vx);
            const fadeAlpha =
              deadAge > 0.45 ? Math.max(0, 1 - (deadAge - 0.45) / 0.33) : 1;
            actor.setVisible(true);
            actor.draw({
              x: d.x,
              y: d.y,
              vx: d.vx,
              vy: d.vy,
              facing: d.facing,
              grounded: onGround,
              clock: timeSec,
              action: "defeated",
              age: deadAge,
              doll: d.doll.state,
              dollFloor: floorY,
              alpha: fadeAlpha,
              visible: true,
            });
          }
          continue;
        }
        const visible = u.plane === plane && u.hp > 0 && u.phase !== "defeated";
        if (!visible) continue;
        activeIds.add(u.id);
        let actor = this.combatActors.get(u.id);
        if (!actor) {
          actor = createCivicActor(this.scene, u.role, 5.1);
          this.combatActors.set(u.id, actor);
        }
        actor.setVisible(true);
        const phaseAge = Math.max(0, timeSec - u.phaseAt);
        const guardBroken = u.role === "sivi-guard" && timeSec < u.guardBrokenUntil;
        let animAction: string;
        if (u.role === "sivi-captain") {
          animAction =
            u.phase === "windup"
              ? u.windupKind === "slam"
                ? "civic-captain-slam-warn"
                : u.windupKind === "lunge"
                  ? "civic-captain-lunge-warn"
                  : u.comboStep === 1
                    ? "civic-captain-combo2-warn"
                    : "civic-captain-combo1-warn"
              : u.phase === "attack"
                ? u.windupKind === "slam"
                  ? "civic-captain-slam"
                  : u.windupKind === "lunge"
                    ? "civic-captain-lunge"
                    : u.comboStep === 1
                      ? "civic-captain-combo2"
                      : "civic-captain-combo1"
                : u.phase === "recover"
                  ? "civic-captain-recover"
                  : u.phase === "stagger"
                    ? "stagger"
                    : Math.abs(u.vx) > 155
                      ? "run"
                      : Math.abs(u.vx) > 18
                        ? "walk"
                        : "idle";
        } else if (u.role === "sivi-guard") {
          animAction = guardBroken
            ? "civic-guard-break"
            : u.phase === "windup"
              ? "civic-guard-thrust-warn"
              : u.phase === "attack"
                ? "civic-guard-thrust"
                : u.phase === "stagger"
                  ? "stagger"
                  : Math.abs(u.vx) > 18
                    ? "civic-guard-advance"
                    : "civic-guard-brace";
        } else if (u.role === "sivi-archer") {
          animAction =
            u.phase === "windup"
              ? "civic-archer-draw"
              : u.phase === "attack"
                ? "civic-archer-shoot"
                : u.phase === "stagger"
                  ? "stagger"
                  : Math.abs(u.vx) > 18
                    ? "walk"
                    : "idle";
        } else {
          // sivi-mage
          animAction =
            u.phase === "windup"
              ? "civic-mage-chant"
              : u.phase === "attack"
                ? "civic-mage-cast"
                : u.phase === "stagger"
                  ? "stagger"
                  : Math.abs(u.vx) > 18
                    ? "walk"
                    : "idle";
        }

        const isLatchedPhase =
          u.phase === "windup" || u.phase === "attack" || u.phase === "recover" || u.phase === "stagger";
        const instance = isLatchedPhase
          ? `${u.id}-${animAction}-${u.attackCycle}-${u.phaseAt.toFixed(3)}`
          : undefined;
        const hitFlash = Math.max(0, Math.min(1, (u.flashUntil - timeSec) / 0.16));
        const breakoutAge =
          u.lastBoundBrokenAt > 0 && timeSec - u.lastBoundBrokenAt < 0.35
            ? timeSec - u.lastBoundBrokenAt
            : undefined;
        const status: StatusInput | undefined =
          timeSec < u.boundUntil
            ? {
                kind: "snared",
                intensity: 1,
                remaining: u.boundUntil - timeSec,
                struggle: 0.45,
                breakoutAge,
              }
            : u.phase === "stagger"
              ? {
                  kind: "stunned",
                  intensity: 0.9,
                  remaining: Math.max(0, u.staggerUntil - timeSec),
                  breakoutAge,
                }
              : breakoutAge !== undefined
                ? { kind: "snared", intensity: 0, breakoutAge }
                : undefined;

        const isArcher = u.role === "sivi-archer";
        const isMage = u.role === "sivi-mage";
        const isGuard = u.role === "sivi-guard";
        const isCaptain = u.role === "sivi-captain";
        const aimPitch = isArcher
          ? Phaser.Math.Clamp(
              Math.atan2(heroY - 36 - (u.y - 36), Math.max(24, Math.abs(heroX - u.x))),
              -0.7,
              0.7,
            )
          : undefined;
        const bowDraw =
          isArcher && u.phase === "windup"
            ? Phaser.Math.Clamp(0.15 + phaseAge / 0.52, 0.15, 1)
            : 0;
        const bowTwang =
          isArcher && u.lastAttackReleasedAt > 0 && timeSec - u.lastAttackReleasedAt < 0.28
            ? Math.max(0, 1 - (timeSec - u.lastAttackReleasedAt) / 0.28)
            : 0;
        const castCharge =
          isMage && u.phase === "windup"
            ? Phaser.Math.Clamp(0.2 + phaseAge / 0.62, 0.2, 1)
            : isMage && u.phase === "attack"
              ? 0.65
              : 0;
        const mageBlinked = isMage && timeSec - u.lastBlinkAt < 0.08;
        const guardImpact =
          isGuard && timeSec - u.lastGuardHitAt < 0.18
            ? Math.max(0, 1 - (timeSec - u.lastGuardHitAt) / 0.18)
            : 0;

        actor.draw({
          x: u.x,
          y: u.y,
          vx: u.vx,
          vy: u.vy,
          facing: u.facing,
          grounded: true,
          clock: timeSec,
          action: animAction,
          age: phaseAge,
          instance,
          support: plane === "exterior" ? exteriorSupportAt(u.x, u.y) : undefined,
          intentTarget: { id: "hero", x: heroX, y: heroY - 38, threat: true },
          hitFlash,
          status,
          twoHandBlend: isCaptain ? (u.phase === "stagger" ? 0 : 1) : undefined,
          guardBrace: isGuard && !guardBroken && u.phase !== "stagger" ? 0.9 : 0,
          guardImpact,
          guardBroken,
          aimPitch,
          bowDraw,
          bowTwang,
          castCharge,
          castColor: isMage ? 0x76d6ff : undefined,
          weaponGlow: isCaptain
            ? u.phase === "windup" || u.phase === "attack"
              ? 0.72
              : 0.18
            : isMage
              ? u.phase === "windup" || u.phase === "attack"
                ? 0.85
                : 0.3
              : 0,
          trailColor: isCaptain ? 0x6cb8ff : isGuard ? 0xd8e6f8 : isMage ? 0x76d6ff : undefined,
          trailEdgeColor: isCaptain ? 0xfff0b8 : isMage ? 0xe6fbff : 0xffffff,
          echo:
            (isCaptain &&
              u.phase === "attack" &&
              (u.windupKind === "lunge" || u.windupKind === "slam")) ||
            (isMage && timeSec - u.lastBlinkAt < 0.25),
          echoColor: isMage ? 0x9ee6ff : 0x6cb8ff,
          teleport: mageBlinked,
          visible: true,
        });
        // Telegraph ring & compact HP bar above unit
        if (u.phase === "windup") {
          air.lineStyle(2.5, u.isCaptain ? 0xff785a : 0xffe07d, 0.9);
          air.strokeCircle(u.x, u.y - 46, u.isCaptain ? 28 : 21);
          air.fillStyle(0xffde70, 0.95);
          air.fillRect(u.x - 2, u.y - 98, 4, 10);
          air.fillRect(u.x - 2, u.y - 84, 4, 4);
        }
        const barW = u.isCaptain ? 52 : 34;
        const pct = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
        air.fillStyle(0x101824, 0.82);
        air.fillRect(u.x - barW * 0.5, u.y - 78, barW, 5);
        air.fillStyle(u.isCaptain ? 0x6cb8ff : 0xe06464, 0.95);
        air.fillRect(u.x - barW * 0.5, u.y - 78, barW * pct, 5);
      }

      for (const p of wanted.projectiles) {
        if (plane !== "exterior") continue;
        if (p.kind === "ballista-bolt") {
          const ang = Math.atan2(p.vy, p.vx);
          const len = 36;
          air.lineStyle(6, p.reflected ? 0xffe48a : 0x5cc8ff, 0.55);
          air.lineBetween(
            p.x - Math.cos(ang) * len * 0.65,
            p.y - Math.sin(ang) * len * 0.65,
            p.x + Math.cos(ang) * len * 0.45,
            p.y + Math.sin(ang) * len * 0.45,
          );
          air.lineStyle(3, p.reflected ? 0xffffff : 0xfffaea, 0.98);
          air.lineBetween(
            p.x - Math.cos(ang) * len * 0.55,
            p.y - Math.sin(ang) * len * 0.55,
            p.x + Math.cos(ang) * len * 0.45,
            p.y + Math.sin(ang) * len * 0.45,
          );
          air.fillStyle(p.reflected ? 0xffe066 : 0xff6270, 0.98);
          air.fillCircle(p.x + Math.cos(ang) * len * 0.45, p.y + Math.sin(ang) * len * 0.45, 5);
        } else if (p.kind === "shockwave") {
          const dir = p.vx >= 0 ? 1 : -1;
          air.fillStyle(p.reflected ? 0xfff09a : 0x76c4ff, 0.82);
          air.fillTriangle(p.x - dir * 20, p.y + 12, p.x + dir * 20, p.y + 12, p.x + dir * 8, p.y - 26);
          air.lineStyle(2, 0xffffff, 0.9);
          air.lineBetween(p.x - dir * 8, p.y - 4, p.x + dir * 10, p.y - 28);
        } else if (p.kind === "arrow") {
          const ang = Math.atan2(p.vy, p.vx);
          const len = 18;
          air.lineStyle(3, p.reflected ? 0xfff0a0 : 0xa8e2ff, 0.95);
          air.lineBetween(
            p.x - Math.cos(ang) * len * 0.5,
            p.y - Math.sin(ang) * len * 0.5,
            p.x + Math.cos(ang) * len * 0.5,
            p.y + Math.sin(ang) * len * 0.5,
          );
        } else {
          air.fillStyle(p.reflected ? 0xffe88c : 0x7fd8ff, 0.45);
          air.fillCircle(p.x, p.y, 11);
          air.fillStyle(0xffffff, 0.95);
          air.fillCircle(p.x, p.y, 5);
        }
      }
    }
    for (const [id, actor] of this.combatActors) {
      if (!activeIds.has(id)) {
        actor.setVisible(false);
      }
    }
    for (const id of this.combatDolls.keys()) {
      if (!activeDollIds.has(id)) {
        this.combatDolls.delete(id);
      }
    }

    // 11. West Broken Post Road Fog & Faceless Assassin (x < -5800)
    const westAssn = params.westAssassin;
    if (plane === "exterior" && (heroX < -5800 || (westAssn && westAssn.phase !== "idle"))) {
      const fogStrength =
        westAssn && (westAssn.phase === "intro" || westAssn.phase === "active")
          ? 0.56
          : Math.max(0, Math.min(0.42, (-5800 - heroX) / 900));
      if (fogStrength > 0.02) {
        air.fillStyle(0x130c1c, fogStrength * 0.62);
        air.fillRect(cam.scrollX - 40, cam.scrollY - 40, vw + 80, vh + 80);
        for (let i = 0; i < 4; i++) {
          const drift = Math.sin(timeSec * 0.9 + i * 1.7) * 40;
          air.fillStyle(0x2d2342, fogStrength * 0.35);
          air.fillEllipse(-6280 + i * 165 + drift, TOWN_CLIFF_Y - 26 - (i % 2) * 32, 320, 74);
        }
      }
    }
    if (plane === "exterior" && westAssn) {
      // Through-slash crimson / gold trails
      for (const tr of westAssn.trails) {
        const age = Math.max(0, timeSec - tr.born);
        const alpha = Math.max(0, 1 - age / 0.42);
        const slashY = tr.y - 34;
        const glowColor = tr.parried ? 0xffe48c : 0xff2a55;
        const coreColor = tr.parried ? 0xffffff : 0xffb3c1;
        air.lineStyle(tr.isFinal ? 10 : 7, glowColor, 0.55 * alpha);
        air.lineBetween(tr.fromX, slashY + 8, tr.toX, slashY - 12);
        air.lineStyle(tr.isFinal ? 3.5 : 2.2, coreColor, 0.96 * alpha);
        air.lineBetween(tr.fromX, slashY + 6, tr.toX, slashY - 10);
      }
      if (westAssn.phase !== "idle") {
        const ax = westAssn.x;
        const ay = westAssn.y;
        const alpha =
          westAssn.phase === "retreat"
            ? Math.max(0, 1 - (timeSec - westAssn.phaseAt) / 2.0)
            : 1;
        const dir = westAssn.anchorX >= ax ? 1 : -1;
        // Shadowy afterimage cloak & stark silver faceless mask
        air.fillStyle(0x0c0a12, 0.92 * alpha);
        air.fillTriangle(ax - dir * 18, ay - 62, ax + dir * 16, ay - 56, ax - dir * 28, ay);
        air.fillRoundedRect(ax - 12, ay - 56, 24, 48, 6);
        // Fluttering cloak tail
        air.fillStyle(0x1b1526, 0.85 * alpha);
        air.fillTriangle(
          ax - dir * 10,
          ay - 50,
          ax - dir * 42,
          ay - 20 + Math.sin(timeSec * 16) * 4,
          ax - dir * 22,
          ay - 4,
        );
        // Stark silver-white faceless mask + glowing crimson eye slit
        air.fillStyle(0xdde2ec, 0.96 * alpha);
        air.fillEllipse(ax, ay - 66, 15, 19);
        air.fillStyle(0xff2e58, 0.98 * alpha);
        air.fillRect(ax + dir * 1 - 4, ay - 67, 8, 2.6);
        if (westAssn.holdRatio > 0) {
          // Deceptive slow-blade hold: crimson katana raised dramatically overhead with compressing red halo
          const hr = westAssn.holdRatio;
          const pulseR = 16 + (1 - hr) * 26;
          air.lineStyle(2.2, 0xff2850, (0.35 + hr * 0.55) * alpha);
          air.strokeCircle(ax + dir * 4, ay - 78, pulseR);
          air.lineStyle(3.2, 0xff5a7a, 0.96 * alpha);
          air.lineBetween(ax + dir * 6, ay - 52, ax - dir * 18, ay - 96);
          const barHalf = 170 * (1 - hr * 0.55);
          air.lineStyle(1.8 + hr * 1.4, 0xff264a, 0.35 + hr * 0.55);
          air.lineBetween(
            westAssn.anchorX - barHalf,
            westAssn.anchorY - 34,
            westAssn.anchorX + barHalf,
            westAssn.anchorY - 34,
          );
        } else {
          // Crimson katana held low behind cloak
          air.lineStyle(2.6, 0xff4668, 0.94 * alpha);
          air.lineBetween(ax + dir * 8, ay - 30, ax - dir * 32, ay - 46);
        }
      }
      if (timeSec < westAssn.feintFlashUntil) {
        // Fakeout crimson X afterimage on the side the assassin just abandoned
        const fa = Math.max(0, (westAssn.feintFlashUntil - timeSec) / 0.18);
        const fx = westAssn.feintFromX;
        const fy = westAssn.anchorY - 36;
        air.lineStyle(3, 0xff244c, 0.88 * fa);
        air.lineBetween(fx - 22, fy - 18, fx + 22, fy + 18);
        air.lineBetween(fx - 22, fy + 18, fx + 22, fy - 18);
        air.fillStyle(0x160c18, 0.48 * fa);
        air.fillEllipse(fx, fy - 10, 26, 48);
      }
      if (westAssn.phase === "active" && westAssn.telegraphRatio > 0) {
        const tg = westAssn.telegraphRatio;
        const sy = westAssn.anchorY - 34;
        const sx = westAssn.x;
        // Final 0.12s pure-white + gold star true flash (exact parry timing cue)
        air.lineStyle(2.0 + tg * 2.4, 0xfff8e2, 0.72 + tg * 0.28);
        air.lineBetween(
          westAssn.anchorX - 155,
          sy,
          westAssn.anchorX + 155,
          sy,
        );
        const r = 13 + (1 - tg) * 18;
        air.lineStyle(3, 0xffffff, 0.98);
        air.lineBetween(sx - r, sy, sx + r, sy);
        air.lineBetween(sx, sy - r, sx, sy + r);
        air.fillStyle(0xffe694, 0.95);
        air.fillCircle(sx, sy, 5 + tg * 4);
      }
      if (timeSec < westAssn.slainFlashUntil) {
        const fa = Math.max(0, (westAssn.slainFlashUntil - timeSec) / 0.55);
        air.fillStyle(0xffffff, 0.65 * fa);
        air.fillRect(cam.scrollX - 40, cam.scrollY - 40, vw + 80, vh + 80);
        air.lineStyle(8, 0xff284e, 0.95 * fa);
        air.lineBetween(
          westAssn.anchorX - 240,
          westAssn.anchorY + 90,
          westAssn.anchorX + 240,
          westAssn.anchorY - 160,
        );
      }
    }
  }

  destroy(): void {
    this.sky.destroy();
    this.mid.destroy();
    this.sewerBg.destroy();
    this.backG.destroy();
    this.midG.destroy();
    this.exteriorUpperG.destroy();
    this.tavernInteriorG.destroy();
    this.manorInteriorG.destroy();
    this.sewerBackG.destroy();
    this.sewerG.destroy();
    this.facadeG.destroy();
    this.frontG.destroy();
    this.gateG.destroy();
    for (const npc of this.npcs) {
      npc.actor.setVisible(false);
      npc.actor.destroy();
      npc.badge.destroy();
    }
    for (const actor of this.combatActors.values()) {
      actor.setVisible(false);
      actor.destroy();
    }
    this.combatActors.clear();
    this.combatDolls.clear();
  }
}

const TOWN_FLOOR_Y_CLIP = 1720;
