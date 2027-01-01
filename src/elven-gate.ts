import { localizeText } from "./i18n/localized-content.ts";
import { CAESAR_LOCALE, type Locale } from "./i18n/types.ts";
import type Phaser from "phaser";
import { getLocale, t, usesChineseSource } from "./i18n/index.ts";
import type { Platform } from "./level";
import type { Save } from "./state";

/** Reserved world-Y envelope for a future vertical expansion above Room 4 into the Elven Sovereign. */
export const ELVEN_REALM_RESERVED_Y = {
  minY: -2600,
  maxY: -120,
} as const;

/** Canonical spatial anchor for Room 4's sealed Elven Sky-Gate and overhead bottom portal. */
export const ELVEN_SKY_GATE = {
  room: 4,
  x: 28420,
  groundY: 1100,
  platformY: 160,
  gateBaseY: -26,
  gateTopY: -316,
  pylonHalfSpan: 150,
  waystoneX: 28165,
  sealed: true,
} as const;

/**
 * Three silver-marble Elven ascent ledges appended separately to `allPlatforms` in `main.ts`
 * so `src/level.ts`'s `platforms` array (legacy `beadId` indices & 7:3 theme ratio) stays untouched.
 */
export const elvenGatePlatforms: Platform[] = [
  { x: 27920, y: 230, w: 220, room: 4 },
  { x: 28700, y: 215, w: 220, room: 4 },
  { x: 28190, y: 160, w: 460, room: 4 },
];

/** Dedicated vertical starlight updraft connecting ground `y=1100` to summit lift `y=160`. */
export const ELVEN_STAR_DRAFT = {
  id: "elven-star-draft",
  x: 28320,
  y: 120,
  w: 200,
  h: 985,
  lift: 1780,
} as const;

export const ELVEN_GROUND_GAZE_TEXT = {
  toast:
    "界碑铭文：风铃以下归晨露，风铃以上归星穹。——乘双柱间星屑上升气流，即可登临垂星界关。",
  log: "垂星界关 · 底层界碑：风铃以下归晨露，风铃以上归星穹。循双柱星轨乘风而上，可抵停摆的星盘昇空仪。",
} as const;

export function elvenGroundGazeText(): { toast: string; log: string } {
  return {
    toast: t("elvenGate.groundToast"),
    log: t("elvenGate.groundLog"),
  };
}

export function sampleElvenStarDraft(
  x: number,
  y: number,
): { lift: number; active: boolean } {
  const inside =
    x >= ELVEN_STAR_DRAFT.x &&
    x <= ELVEN_STAR_DRAFT.x + ELVEN_STAR_DRAFT.w &&
    y >= ELVEN_STAR_DRAFT.y &&
    y <= ELVEN_STAR_DRAFT.y + ELVEN_STAR_DRAFT.h;
  return inside
    ? { lift: ELVEN_STAR_DRAFT.lift, active: true }
    : { lift: 0, active: false };
}

export function isInElvenGateSummitZone(x: number, y: number): boolean {
  return Math.abs(x - ELVEN_SKY_GATE.x) <= 560 && y <= 340;
}

export function isNearElvenGroundWaystone(x: number, y: number): boolean {
  return (
    Math.abs(x - ELVEN_SKY_GATE.waystoneX) <= 105 &&
    Math.abs(y - ELVEN_SKY_GATE.groundY) <= 95
  );
}

export function isNearElvenAstrolabeConsole(x: number, y: number): boolean {
  return (
    Math.abs(x - ELVEN_SKY_GATE.x) <= 120 &&
    Math.abs(y - ELVEN_SKY_GATE.platformY) <= 85
  );
}

export interface ElvenGateInspection {
  title: string;
  body: string;
  log: string;
  logKey: string;
  royalResonance: boolean;
}

export function elvenGateInspectionText(
  save: Pick<Save, "bestiary" | "outlandSeal" | "moonMirror">,
): ElvenGateInspection {
  const locale = getLocale();
  const info = buildElvenGateInspection(save, locale === CAESAR_LOCALE ? "en-US" : locale);
  return {
    ...info,
    title: localizeText(info.title, locale),
    body: localizeText(info.body, locale),
    log: localizeText(info.log, locale),
  };
}

function buildElvenGateInspection(
  save: Pick<Save, "bestiary" | "outlandSeal" | "moonMirror">,
  locale: Locale,
): ElvenGateInspection {
  const metPrincess = (save.bestiary["boss:elf-princess"] ?? 0) > 0;
  const sealedOutland = save.outlandSeal === true;
  const hasMirror = save.moonMirror === true;
  if (!usesChineseSource(locale)) {
    if (hasMirror) {
      const extra =
        metPrincess && sealedOutland
          ? "Elenoa's recognition and the pacification of the Abyssal Outland also illuminate the dial, yet "
          : metPrincess
            ? "the astrolabe also remembers Elenoa's dueling mark, yet "
            : sealedOutland
              ? "the subterranean Abyssal tremors have stilled, yet "
              : "";
      return {
        title: "Astrolabe Lift · Moon Mirror Resonance",
        body: localizeText("The Moon Mirror at your side shimmers silver-blue in sympathy with the lunar socket—{p0}the remaining Celestial tokens and repeal of the Seal Edict are still missing, so the lift remains locked!", locale, { p0: localizeText(extra, locale) }),
        log: "Elven Sky-Gate · Lunar Echo: Your Moon Mirror resonated with the Astrolabe Lift, yet the remaining tokens and High Court decree are still required.",
        logKey: "elvenGate.summitLog.mirror",
        royalResonance: true,
      };
    }
    if (metPrincess && sealedOutland) {
      return {
        title: "Astrolabe Lift · Twin Royal Resonance",
        body: "Both Morningstar Princess Elenoa's trial and the Abyssal Forge Seal shimmer upon the dial as four light-locks hum—yet the Celestial Seal Edict still holds the upper gate closed.",
        log: "Elven Sky-Gate · Twin Resonance: Both Elenoa's mark and the Abyssal Forge Seal lit the astrolabe, awaiting a new High Court decree.",
        logKey: "elvenGate.summitLog.all",
        royalResonance: true,
      };
    }
    if (metPrincess) {
      return {
        title: "Astrolabe Lift · Morningstar Resonance",
        body: "The astrolabe recognizes Morningstar Princess Elenoa's blade salute, bathing its outer ring in rose-gold starlight—yet the Celestial Seal Edict keeps the lift dormant.",
        log: "Elven Sky-Gate · Morningstar Echo: The astrolabe recalled your bout with Elenoa, though the Seal Edict still holds it dormant.",
        logKey: "elvenGate.summitLog.princess",
        royalResonance: true,
      };
    }
    if (sealedOutland) {
      return {
        title: "Astrolabe Lift · Earth-Tremors Stilled",
        body: "The plinth senses that the Abyssal Foundry beneath Shattered Mirror Bridge has fallen silent and its chains quiver—yet the royal key-seal is still missing.",
        log: "Elven Sky-Gate · Stilled Foundry: Subterranean tremors have faded, but the High Court star-locks remain asleep.",
        logKey: "elvenGate.summitLog.morga",
        royalResonance: true,
      };
    }
    return {
      title: "Elven Sky-Gate · Sealed",
      body: "The celestial vertical lift stands halted under the Celestial Seal Edict—barring both the subterranean rift and mortal ambition seeking the ancient Star-Dragon Gate above.",
      log: "Elven Sky-Gate · Celestial Edict: Subterranean rifts and mortal schemes compelled the High Court to seal the Astrolabe Lift.",
      logKey: "elvenGate.summitLog.noMirror",
      royalResonance: false,
    };
  }
  if (hasMirror) {
    const extra =
      metPrincess && sealedOutland
        ? "艾蕾诺亚之认可与极渊平息之证亦同照星盘，"
        : metPrincess
          ? "星盘同时记住了艾蕾诺亚的剑礼印记，"
          : sealedOutland
            ? "地底极渊震颤虽已平息，"
            : "";
    return {
      title: "星盘昇空仪 · 月之镜共鸣",
      body: `怀中「月之镜」泛起银蓝微光与星盘月槽隐约共鸣——然${extra}尚缺其余启关信物与星穹解封，暂时仍无法启用！`,
      log: "垂星界关 · 月镜回响：你怀中的「月之镜」与星盘昇空仪产生银蓝共鸣，但星盘仍缺其余信物与高庭解封，暂不可用。",
      logKey: "elvenGate.summitLog.mirror",
      royalResonance: true,
    };
  }
  if (metPrincess && sealedOutland) {
    return {
      title: "星盘昇空仪 · 王庭双印共鸣",
      body: "星盘同映晨星王女试炼与极渊封铸之证，四道光锁低鸣——然《星穹封关律》尚未解除，上方关口仍静候来日重开。",
      log: "垂星界关 · 双印共鸣：艾蕾诺亚之认可与极渊平息之证同照星盘，唯有星穹高庭新敕方可重启通天之阶。",
      logKey: "elvenGate.summitLog.all",
      royalResonance: true,
    };
  }
  if (metPrincess) {
    return {
      title: "星盘昇空仪 · 晨星印记微鸣",
      body: "星盘识别出晨星王女艾蕾诺亚的剑礼认可，外环泛起玫金星辉；但《星穹封关律》敕印仍在，昇空仪暂维持封停。",
      log: "垂星界关 · 晨星回响：星盘记住了你与艾蕾诺亚的交锋，仍因高庭封关敕令而静默封停。",
      logKey: "elvenGate.summitLog.princess",
      royalResonance: true,
    };
  }
  if (sealedOutland) {
    return {
      title: "星盘昇空仪 · 地脉震颤已歇",
      body: "底座感应到碎镜长桥地底的极渊锻炉已陷入沉寂，锁链轻震三分；仍缺精灵王庭启关秘印，上方底门暂未开启。",
      log: "垂星界关 · 异动息止：地底极渊震颤消散，但精灵高庭封关星锁依旧沉睡。",
      logKey: "elvenGate.summitLog.morga",
      royalResonance: true,
    };
  }
  return {
    title: "垂星界关 · 封停中",
    body: "精灵国垂直升降仪已依《星穹敕令 · 封关律》全面停摆：既隔绝碎镜地底异界裂隙，亦阻凡界借道染指精灵王城深处唯一通往龙之国的星龙古门。",
    log: "垂星界关 · 星穹敕令：地底裂隙与凡界窥伺迫使精灵高庭依古约封停昇空仪，严守云上星龙古门，仅余巡卫留守风铃树冠。",
    logKey: "elvenGate.summitLog.noMirror",
    royalResonance: false,
  };
}

function diamond(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
) {
  g.beginPath();
  g.moveTo(cx, cy - ry);
  g.lineTo(cx + rx, cy);
  g.lineTo(cx, cy + ry);
  g.lineTo(cx - rx, cy);
  g.closePath();
}

function drawPennant(
  g: Phaser.GameObjects.Graphics,
  x: number,
  topY: number,
  w: number,
  len: number,
  sway: number,
  alpha = 0.88,
) {
  // Crossbar in silver-gold
  g.lineStyle(2, 0xe8e4c8, alpha);
  g.lineBetween(x - w * 0.72, topY, x + w * 0.72, topY);
  // Swallowtail banner cloth
  g.fillStyle(0x4b938d, alpha * 0.9);
  g.beginPath();
  g.moveTo(x - w * 0.54, topY + 2);
  g.lineTo(x + w * 0.54, topY + 2);
  g.lineTo(x + w * 0.44 + sway, topY + len);
  g.lineTo(x + sway * 0.6, topY + len * 0.78);
  g.lineTo(x - w * 0.44 + sway, topY + len);
  g.closePath();
  g.fillPath();
  g.lineStyle(1.1, 0xf2e3aa, alpha * 0.82);
  g.strokePath();
  // Four-point Morning Star crest
  g.fillStyle(0xfff2c2, alpha);
  diamond(g, x + sway * 0.35, topY + len * 0.38, w * 0.16, w * 0.36);
  g.fillPath();
}

function drawPointedArch(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  baseY: number,
  halfW: number,
  springY: number,
  apexY: number,
) {
  g.beginPath();
  g.moveTo(cx - halfW, baseY);
  g.lineTo(cx - halfW, springY);
  g.lineTo(cx - halfW * 0.74, springY - (springY - apexY) * 0.46);
  g.lineTo(cx - halfW * 0.32, springY - (springY - apexY) * 0.82);
  g.lineTo(cx, apexY);
  g.lineTo(cx + halfW * 0.32, springY - (springY - apexY) * 0.82);
  g.lineTo(cx + halfW * 0.74, springY - (springY - apexY) * 0.46);
  g.lineTo(cx + halfW, springY);
  g.lineTo(cx + halfW, baseY);
}

/** Draw the canonical Elven Sky-Gate megastructure behind platforms (depth -5.5). */
export function drawElvenSkyGateBack(
  g: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  reduced: boolean,
  pulseAge: number,
  royalResonance: boolean,
) {
  g.clear();
  const viewW = cam.width / cam.zoom;
  const cx = ELVEN_SKY_GATE.x;
  if (cam.scrollX + viewW < cx - 950 || cam.scrollX > cx + 950) return;

  const groundY = ELVEN_SKY_GATE.groundY;
  const liftY = ELVEN_SKY_GATE.platformY;
  const gateBaseY = ELVEN_SKY_GATE.gateBaseY;
  const gateTopY = ELVEN_SKY_GATE.gateTopY;
  const span = ELVEN_SKY_GATE.pylonHalfSpan;
  const sway = reduced ? 0 : Math.sin(clock * 1.9) * 3.5;
  const pulse =
    pulseAge >= 0 && pulseAge < 1.5
      ? Math.sin((pulseAge / 1.5) * Math.PI)
      : 0;
  const accentColor = royalResonance ? 0xf5b4e0 : 0xaef6e2;
  const goldColor = 0xf4dca0;

  // ── 1. Twin full-height vertical guide pylons (y=1100 → y=-54) ──────────────
  for (const dx of [-span + 44, -span + 56, span - 56, span - 44]) {
    g.lineStyle(1.1, 0xb8ecfa, 0.36);
    g.lineBetween(cx + dx, groundY - 22, cx + dx, gateBaseY + 8);
  }
  for (const side of [-1, 1] as const) {
    const px = cx + side * span;
    // Outer stone & silver core shaft
    g.fillStyle(0x28455d, 0.94);
    g.fillRect(px - 15, gateBaseY, 30, groundY - gateBaseY);
    g.fillStyle(0x6e9ab5, 0.85);
    g.fillRect(px - 10, gateBaseY, 20, groundY - gateBaseY);
    g.fillStyle(0xd9eff9, 0.9);
    g.fillRect(px - 4, gateBaseY, 8, groundY - gateBaseY);
    g.lineStyle(1.4, goldColor, 0.62);
    g.strokeRect(px - 15, gateBaseY, 30, groundY - gateBaseY);

    // Sculpted gilded ring collars every 88px so ground players see vertical rhythm
    for (let ry = groundY - 68; ry >= gateBaseY + 24; ry -= 88) {
      g.fillStyle(0x203b52, 0.96);
      g.fillRoundedRect(px - 22, ry - 6, 44, 12, 3);
      g.lineStyle(1.3, goldColor, 0.8);
      g.strokeRoundedRect(px - 22, ry - 6, 44, 12, 3);
      g.fillStyle(accentColor, 0.78);
      g.fillCircle(px, ry, 2.8);
    }

    // Upward directional celestial chevrons inside the guide tracks
    for (let cy = groundY - 96; cy >= liftY + 34; cy -= 76) {
      const ix = px - side * 26;
      const phase = reduced
        ? 0.65
        : 0.35 + 0.55 * Math.max(0, Math.sin(clock * 2.4 - cy * 0.015));
      g.lineStyle(1.8, 0xcffce8, phase);
      g.beginPath();
      g.moveTo(ix - 6, cy + 5);
      g.lineTo(ix, cy - 4);
      g.lineTo(ix + 6, cy + 5);
      g.strokePath();
    }

    // Twin vertical swallowtail banners flanking lower shaft (highly visible from ground)
    drawPennant(g, px + side * 28, groundY - 275, 20, 96, sway, 0.9);
    drawPennant(g, px + side * 28, groundY - 490, 18, 78, sway * 0.85, 0.84);
  }

  // Mid-altitude decorative silver arch brace at y=760 (clearly sits inside default ground camera!)
  g.lineStyle(2.2, 0xbfe6f6, 0.48);
  g.beginPath();
  g.moveTo(cx - span + 15, 790);
  g.lineTo(cx - span * 0.48, 742);
  g.lineTo(cx + span * 0.48, 742);
  g.lineTo(cx + span - 15, 790);
  g.strokePath();
  g.lineStyle(1.1, goldColor, 0.46);
  g.strokeCircle(cx, 742, 20);
  g.fillStyle(0xaef6e2, 0.55);
  diamond(g, cx, 742, 6, 12);
  g.fillPath();

  // ── 2. Ground Anchor Dais & Gaze Waystone (y = 1100) ────────────────────────
  g.fillStyle(0x2a4860, 0.96);
  g.beginPath();
  g.moveTo(cx - 175, groundY);
  g.lineTo(cx - 158, groundY - 22);
  g.lineTo(cx + 158, groundY - 22);
  g.lineTo(cx + 175, groundY);
  g.closePath();
  g.fillPath();
  g.fillStyle(0xb7daeb, 0.9);
  g.fillRect(cx - 154, groundY - 22, 308, 6);
  g.lineStyle(1.4, goldColor, 0.75);
  g.lineBetween(cx - 158, groundY - 22, cx + 158, groundY - 22);

  // Sculpted pedestal wings at ground base of each guide pylon
  for (const side of [-1, 1] as const) {
    const px = cx + side * span;
    g.fillStyle(0x88b4cc, 0.94);
    g.beginPath();
    g.moveTo(px - 30, groundY);
    g.lineTo(px - 22, groundY - 68);
    g.lineTo(px + 22, groundY - 68);
    g.lineTo(px + 30, groundY);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.5, goldColor, 0.85);
    g.strokePath();
  }

  // Central dormant floor astrolabe crest + starlight well at ground center
  g.lineStyle(2, goldColor, 0.64);
  g.strokeEllipse(cx, groundY - 12, 92, 16);
  g.fillStyle(accentColor, 0.34);
  g.fillEllipse(cx, groundY - 12, 64, 10);

  // Ground gaze waystone (waystoneX = 28228)
  const wx = ELVEN_SKY_GATE.waystoneX;
  g.fillStyle(0x29465e, 0.96);
  g.beginPath();
  g.moveTo(wx - 20, groundY);
  g.lineTo(wx - 13, groundY - 64);
  g.lineTo(wx, groundY - 82);
  g.lineTo(wx + 13, groundY - 64);
  g.lineTo(wx + 20, groundY);
  g.closePath();
  g.fillPath();
  g.lineStyle(1.5, goldColor, 0.86);
  g.strokePath();
  const hoverY = reduced ? 0 : Math.sin(clock * 2.5) * 3;
  g.fillStyle(0xc4f9eb, 0.9);
  diamond(g, wx, groundY - 96 + hoverY, 6, 11);
  g.fillPath();
  g.lineStyle(1.2, 0xffffff, 0.85);
  g.strokePath();

  // Soft vertical starlight draft stream lines between pylons (y=1100 → y=160)
  for (let i = 0; i < 6; i++) {
    const lx = ELVEN_STAR_DRAFT.x + 22 + i * 31;
    const travel = reduced ? i * 140 : ((clock * 145 + i * 175) % 860);
    const segBottom = groundY - 24 - travel;
    const segTop = Math.max(liftY + 8, segBottom - 95);
    if (segBottom > segTop + 8) {
      g.lineStyle(1.5, i % 2 === 0 ? 0xaaf7e2 : 0xf6e2a4, 0.42);
      g.lineBetween(lx, segBottom, lx, segTop);
    }
  }

  // ── 3. Summit Sealed Astrolabe Lift Mechanism (y = 160) ────────────────────
  // Octagonal underside housing below the y=160 terrace
  g.fillStyle(0x27435a, 0.96);
  g.beginPath();
  g.moveTo(cx - 210, liftY + 26);
  g.lineTo(cx + 210, liftY + 26);
  g.lineTo(cx + 150, liftY + 62);
  g.lineTo(cx - 150, liftY + 62);
  g.closePath();
  g.fillPath();
  g.lineStyle(1.6, goldColor, 0.78);
  g.strokePath();

  // Giant central dormant Triple-Ring Astrolabe Seal directly behind hero at y=160
  const astrolabeY = liftY - 62;
  const rOuter = 68;
  g.fillStyle(0x162b40, 0.72);
  g.fillCircle(cx, astrolabeY, rOuter);
  for (const [rad, col, w, alp] of [
    [rOuter, goldColor, 2.4, 0.75 + pulse * 0.25],
    [50, accentColor, 1.8, 0.65 + pulse * 0.3],
    [32, 0xe8f7ff, 1.6, 0.75],
  ] as const) {
    g.lineStyle(w, col, Math.min(1, alp));
    g.strokeCircle(cx, astrolabeY, rad);
  }
  // Static etched astrolabe ticks (halted under closure edict)
  for (let t = 0; t < 16; t++) {
    const a = (t * Math.PI * 2) / 16;
    const inner = t % 2 === 0 ? 52 : 59;
    g.lineStyle(1.3, goldColor, 0.7);
    g.lineBetween(
      cx + Math.cos(a) * inner,
      astrolabeY + Math.sin(a) * inner,
      cx + Math.cos(a) * (rOuter + 5),
      astrolabeY + Math.sin(a) * (rOuter + 5),
    );
  }
  // Central four-point lock sigil
  g.fillStyle(royalResonance ? 0xffd2f0 : 0xf4dca0, 0.92);
  diamond(g, cx, astrolabeY, 12, 22);
  g.fillPath();
  g.lineStyle(1.3, 0xffffff, 0.85);
  g.strokePath();

  // Four taut emerald-gold closure chains pinning the dormant astrolabe to the twin pylons
  const chainColor = royalResonance ? 0xf2a6de : 0x7cf0c8;
  for (const side of [-1, 1] as const) {
    const tx = cx + side * (span - 14);
    for (const [ay, py] of [
      [astrolabeY - 22, astrolabeY - 64],
      [astrolabeY + 24, liftY - 4],
    ]) {
      g.lineStyle(2.4, chainColor, 0.66 + pulse * 0.25);
      g.lineBetween(cx + side * 46, ay, tx, py);
      g.lineStyle(1.1, 0xfff5d4, 0.78);
      g.lineBetween(cx + side * 46, ay, tx, py);
    }
    // Small hanging glass windchime bells flanking the lift
    const chimeX = cx + side * 246;
    g.lineStyle(1.2, goldColor, 0.8);
    g.lineBetween(chimeX, liftY + 28, chimeX, liftY + 46);
    g.fillStyle(0xaef5e2, 0.78);
    g.fillTriangle(
      chimeX,
      liftY + 46,
      chimeX - 7,
      liftY + 62,
      chimeX + 7,
      liftY + 62,
    );
  }

  // ── 4. Floating Overhead Elven Kingdom Bottom Gate (y = -54 → -368) ─────────
  // Floating white-marble inverted citadel hull bridging both guide pylons
  g.fillStyle(0x284660, 0.96);
  g.beginPath();
  g.moveTo(cx - 285, gateBaseY - 72);
  g.lineTo(cx + 285, gateBaseY - 72);
  g.lineTo(cx + 235, gateBaseY - 22);
  g.lineTo(cx + 120, gateBaseY + 12);
  g.lineTo(cx, gateBaseY + 28);
  g.lineTo(cx - 120, gateBaseY + 12);
  g.lineTo(cx - 235, gateBaseY - 22);
  g.closePath();
  g.fillPath();

  g.fillStyle(0xb9dbec, 0.94);
  g.fillRect(cx - 268, gateBaseY - 78, 536, 18);
  g.lineStyle(1.6, goldColor, 0.86);
  g.strokeRect(cx - 268, gateBaseY - 78, 536, 18);

  // Carved marble underside flying buttresses & hanging star crystals
  for (const dx of [-195, -95, 95, 195]) {
    g.fillStyle(0x88b4cc, 0.92);
    g.fillTriangle(
      cx + dx - 11,
      gateBaseY - 60,
      cx + dx + 11,
      gateBaseY - 60,
      cx + dx,
      gateBaseY + 26,
    );
    g.fillStyle(0xc8f9ec, 0.88);
    diamond(g, cx + dx, gateBaseY + 34, 5, 10);
    g.fillPath();
  }
  // Central vertical docking collar pointing toward the halted lift below
  g.fillStyle(0xdcf0fa, 0.94);
  g.fillTriangle(
    cx - 22,
    gateBaseY + 18,
    cx + 22,
    gateBaseY + 18,
    cx,
    gateBaseY + 50,
  );
  g.lineStyle(1.5, goldColor, 0.86);
  g.strokePath();

  // Flanking sovereign swallowtail frontier banners hanging beneath bottom gate
  drawPennant(g, cx - 235, gateBaseY - 12, 22, 84, sway, 0.92);
  drawPennant(g, cx + 235, gateBaseY - 12, 22, 84, sway, 0.92);

  // Gothic Celestial Pointed Archway & flanking spires above (-78 → -368)
  const archBaseY = gateBaseY - 78;
  for (const side of [-1, 1] as const) {
    const sx = cx + side * 145;
    g.fillStyle(0x9bc4d8, 0.94);
    g.beginPath();
    g.moveTo(sx - 20, archBaseY);
    g.lineTo(sx - 15, archBaseY - 116);
    g.lineTo(sx, archBaseY - 166);
    g.lineTo(sx + 15, archBaseY - 116);
    g.lineTo(sx + 20, archBaseY);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.4, goldColor, 0.8);
    g.strokePath();
    // Side spire star finial
    g.fillStyle(0xfff1bf, 0.95);
    g.fillCircle(sx, archBaseY - 172, 4);
    // Hanging star-ring lantern beneath outer gate terrace wing
    const lx = cx + side * 204;
    const lanternY = gateBaseY - 34 + (reduced ? 0 : Math.sin(clock * 2.1 + side) * 2);
    g.lineStyle(1.2, goldColor, 0.8);
    g.lineBetween(lx, gateBaseY - 60, lx, lanternY);
    g.lineStyle(1.4, goldColor, 0.9);
    g.strokeCircle(lx, lanternY + 11, 11);
    g.fillStyle(accentColor, 0.72);
    diamond(g, lx, lanternY + 11, 4.5, 8);
    g.fillPath();
  }

  // Grand outer marble arch housing + central pinnacle up to gateTopY (-368)
  g.fillStyle(0x30506b, 0.95);
  drawPointedArch(g, cx, archBaseY, 108, archBaseY - 72, gateTopY + 36);
  g.closePath();
  g.fillPath();
  g.lineStyle(2.2, 0xe8f7ff, 0.92);
  g.strokePath();

  g.fillStyle(0xdcf0fa, 0.95);
  g.fillTriangle(
    cx - 14,
    gateTopY + 40,
    cx + 14,
    gateTopY + 40,
    cx,
    gateTopY,
  );
  g.lineStyle(1.4, goldColor, 0.9);
  g.strokePath();

  // Inner sealed archway barrier (deep starlight indigo + emerald-gold woven gate bars)
  g.fillStyle(0x11253c, 0.96);
  drawPointedArch(g, cx, archBaseY, 82, archBaseY - 62, gateTopY + 62);
  g.closePath();
  g.fillPath();
  g.lineStyle(2, goldColor, 0.88);
  g.strokePath();

  // Intertwined silver-branch seal & rose astrolabe medallion inside closed portal
  g.lineStyle(1.6, accentColor, 0.62);
  g.lineBetween(cx - 80, archBaseY - 20, cx + 80, archBaseY - 102);
  g.lineBetween(cx + 80, archBaseY - 20, cx - 80, archBaseY - 102);
  const roseY = archBaseY - 94;
  g.fillStyle(royalResonance ? 0xf5a8de : 0x8ef5d4, 0.28);
  g.fillCircle(cx, roseY, 28);
  g.lineStyle(1.8, goldColor, 0.9);
  g.strokeCircle(cx, roseY, 28);
  g.lineStyle(1.2, 0xffffff, 0.82);
  g.strokeCircle(cx, roseY, 18);
  g.fillStyle(0xfff4c6, 0.95);
  diamond(g, cx, roseY, 8, 16);
  g.fillPath();
}

/** Additive celestial shafts, floating star-motes & royal resonance halos (depth -4). */
export function drawElvenSkyGateGlow(
  air: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  reduced: boolean,
  pulseAge: number,
  royalResonance: boolean,
) {
  const viewW = cam.width / cam.zoom;
  const cx = ELVEN_SKY_GATE.x;
  if (cam.scrollX + viewW < cx - 950 || cam.scrollX > cx + 950) return;

  const breathe = reduced ? 1 : 0.82 + Math.sin(clock * 1.8) * 0.18;
  const pulse =
    pulseAge >= 0 && pulseAge < 1.5
      ? Math.sin((pulseAge / 1.5) * Math.PI)
      : 0;
  const glowTint = royalResonance ? 0xf5a6df : 0x9ef5d8;

  // Soft vertical starlight shaft rising through the whole megastructure
  air.fillStyle(glowTint, 0.065 * breathe);
  air.fillRect(cx - 88, ELVEN_SKY_GATE.gateBaseY + 24, 176, 1140);
  air.fillStyle(0xfff1c4, 0.045 * breathe);
  air.fillRect(cx - 28, ELVEN_SKY_GATE.gateBaseY + 24, 56, 1140);

  // Floating starlight motes drifting skyward along the Star Draft
  if (!reduced) {
    for (let i = 0; i < 16; i++) {
      const mx = cx - 86 + ((i * 53) % 172);
      const my =
        ELVEN_SKY_GATE.groundY -
        28 -
        ((clock * (48 + (i % 4) * 14) + i * 71) % 940);
      air.fillStyle(i % 3 === 0 ? 0xffe8a6 : glowTint, 0.42);
      air.fillCircle(mx, my, i % 4 === 0 ? 2.8 : 1.9);
    }
  }

  // Sealed portal halo above & astrolabe halo at lift platform
  const gateHaloY = ELVEN_SKY_GATE.gateBaseY - 190;
  air.fillStyle(glowTint, 0.14 * breathe);
  air.fillCircle(cx, gateHaloY, 76);
  air.fillStyle(0xfff4ca, 0.12 * breathe);
  air.fillCircle(cx, ELVEN_SKY_GATE.gateTopY, 26);

  const astrolabeY = ELVEN_SKY_GATE.platformY - 62;
  air.fillStyle(glowTint, 0.13 * breathe + pulse * 0.24);
  air.fillCircle(cx, astrolabeY, 72 + pulse * 26);
  if (pulse > 0.02) {
    air.lineStyle(2.4, royalResonance ? 0xffc6ec : 0xc6ffea, pulse * 0.85);
    air.strokeCircle(cx, astrolabeY, 68 + (1 - pulse) * 76);
  }
}
