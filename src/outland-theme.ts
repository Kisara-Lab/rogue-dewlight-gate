import type Phaser from "phaser";
import type { VisualTheme } from "./canopy-theme.ts";
import {
  OUTLAND_B1_Y,
  OUTLAND_B2_Y,
  OUTLAND_DIVIDER_BOTTOM,
  OUTLAND_DIVIDER_TOP,
  OUTLAND_ELEVATOR,
  OUTLAND_MAX_X,
  OUTLAND_ORIGIN_X,
  OUTLAND_SHAFT,
} from "./outland-level.ts";

type C = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

export type OutlandPlatformKind =
  | "obsidian-floor"
  | "iron-catwalk"
  | "chain-landing"
  | "forge-anvil";

export function outlandVisualTheme(x: number, y: number): 6 | 7 {
  if (x >= OUTLAND_SHAFT.left - 30 && y >= 1520) return 7;
  return y >= 1520 ? 7 : 6;
}

export function outlandPlatformKind(p: {
  room?: number;
  x: number;
  y: number;
  w: number;
}): OutlandPlatformKind {
  if (p.room === 6 && p.x >= OUTLAND_SHAFT.left - 20 && p.y > OUTLAND_B1_Y) {
    return "chain-landing";
  }
  if (p.room === 7 && p.x >= 40620 && p.x <= 41980 && p.y >= OUTLAND_B2_Y - 10) {
    return "forge-anvil";
  }
  if (p.y === OUTLAND_B1_Y || p.y === OUTLAND_B2_Y) {
    return "obsidian-floor";
  }
  if (p.x >= 40700 && p.x <= 41900 && p.y >= 2050 && p.y < OUTLAND_B2_Y) {
    return "chain-landing";
  }
  return "iron-catwalk";
}

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function linearGrad(
  c: C,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: string[],
) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  const denom = Math.max(1, stops.length - 1);
  stops.forEach((col, i) => g.addColorStop(i / denom, col));
  return g;
}

function halo(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(18,6,28,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawObsidianChain(
  c: C,
  x: number,
  y0: number,
  y1: number,
  linkH = 18,
  alpha = 0.55,
) {
  c.strokeStyle = `rgba(110,96,138,${alpha})`;
  c.lineWidth = 2.4;
  for (let y = y0; y < y1; y += linkH) {
    const even = Math.floor((y - y0) / linkH) % 2 === 0;
    c.beginPath();
    c.ellipse(x, y + linkH * 0.5, even ? 5 : 2.6, linkH * 0.45, 0, 0, TAU);
    c.stroke();
  }
}

export function paintOutlandB1Sky(c: C) {
  const r = rng(6601);
  const w = 1600;
  const h = 1000;
  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#06040b",
    "#100a1b",
    "#190e26",
    "#23112a",
    "#13091a",
  ]);
  c.fillRect(0, 0, w, h);

  // Abyssal cavern vaulted ceiling ribs
  for (let i = 0; i < 6; i++) {
    const cx = 140 + i * 280;
    c.beginPath();
    c.moveTo(cx - 190, 0);
    c.quadraticCurveTo(cx, 180 + (i % 2) * 55, cx + 190, 0);
    c.lineTo(cx + 190, 0);
    c.closePath();
    c.fillStyle = "rgba(8,5,14,0.82)";
    c.fill();
  }

  // Deep ceiling magma & rift fissures
  halo(c, 520, 290, 360, "rgba(185,48,142,0.22)");
  halo(c, 1220, 340, 320, "rgba(130,68,220,0.2)");
  for (let i = 0; i < 42; i++) {
    const x = r() * w;
    const y = 60 + r() * 680;
    halo(
      c,
      x,
      y,
      10 + r() * 24,
      i % 2 ? "rgba(255,96,170,0.28)" : "rgba(164,104,255,0.24)",
    );
  }

  // Distant light-theft obsidian spire silhouettes
  for (let i = 0; i < 5; i++) {
    const bx = 180 + i * 320;
    const bh = 380 + (i % 3) * 90;
    c.fillStyle = "rgba(14,9,22,0.86)";
    c.beginPath();
    c.moveTo(bx - 52, h);
    c.lineTo(bx - 30, h - bh);
    c.lineTo(bx, h - bh - 56);
    c.lineTo(bx + 30, h - bh);
    c.lineTo(bx + 52, h);
    c.closePath();
    c.fill();
    halo(c, bx, h - bh - 18, 56, "rgba(214,76,172,0.28)");
  }
}

export function paintOutlandB1Midground(c: C) {
  const w = 1800;
  const h = 1000;
  c.clearRect(0, 0, w, h);

  // Heavy riveted iron bridge trusses & suspended chains
  for (let i = 0; i < 5; i++) {
    const x = 140 + i * 370;
    c.fillStyle = "rgba(18,12,28,0.88)";
    c.fillRect(x - 16, 0, 32, h);
    c.strokeStyle = "rgba(142,88,176,0.22)";
    c.lineWidth = 1.5;
    c.strokeRect(x - 16, 0, 32, h);
    // Horizontal riveted crossbeams
    for (let y = 140; y < h; y += 220) {
      c.fillStyle = "rgba(24,16,36,0.75)";
      c.fillRect(x - 190, y, 380, 14);
      c.fillStyle = "rgba(220,98,162,0.24)";
      c.fillRect(x - 190, y + 6, 380, 2);
    }
    drawObsidianChain(c, x - 95, 20, 620, 22, 0.36);
    drawObsidianChain(c, x + 95, 60, 520, 22, 0.28);
  }
}

export function paintOutlandB1GodRays(c: C) {
  c.clearRect(0, 0, 1600, 1000);
  for (let i = 0; i < 6; i++) {
    const x = 160 + i * 265;
    const g = c.createLinearGradient(x, 0, x - 90, 1000);
    g.addColorStop(0, i % 2 ? "rgba(196,74,218,0.16)" : "rgba(240,78,136,0.14)");
    g.addColorStop(0.55, "rgba(140,48,164,0.04)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - 28, 0);
    c.lineTo(x + 28, 0);
    c.lineTo(x - 50, 1000);
    c.lineTo(x - 160, 1000);
    c.closePath();
    c.fill();
  }
}

export function paintOutlandB1Vista(c: C) {
  c.save();
  c.translate(500, 880);
  // Corrupted Light-Theft Prism Tower
  c.fillStyle = "rgba(20,13,30,0.92)";
  c.beginPath();
  c.moveTo(-120, 0);
  c.lineTo(-76, -540);
  c.lineTo(0, -640);
  c.lineTo(76, -540);
  c.lineTo(120, 0);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(192,94,212,0.45)";
  c.lineWidth = 2;
  c.stroke();

  // Captured black prism floating inside iron fork
  halo(c, 0, -470, 145, "rgba(220,68,162,0.34)");
  c.fillStyle = "#190c26";
  c.beginPath();
  c.moveTo(0, -540);
  c.lineTo(42, -470);
  c.lineTo(0, -400);
  c.lineTo(-42, -470);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(255,134,214,0.72)";
  c.lineWidth = 2;
  c.stroke();
  drawObsidianChain(c, -64, -700, -480, 18, 0.5);
  drawObsidianChain(c, 64, -700, -480, 18, 0.5);
  c.restore();
}

export function paintOutlandB1Foreground(c: C) {
  c.clearRect(0, 0, 1000, 700);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 0 : 1000, 0);
    c.scale(side < 0 ? 1 : -1, 1);
    drawObsidianChain(c, 42, -10, 320, 24, 0.48);
    drawObsidianChain(c, 84, -10, 200, 22, 0.34);
    c.fillStyle = "rgba(10,6,18,0.85)";
    c.beginPath();
    c.moveTo(0, 700);
    c.lineTo(0, 480);
    c.lineTo(86, 610);
    c.lineTo(120, 700);
    c.closePath();
    c.fill();
    c.restore();
  }
}

export function paintOutlandB2Sky(c: C) {
  const r = rng(7702);
  const w = 1600;
  const h = 1000;
  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#08030a",
    "#160718",
    "#280b20",
    "#3a1121",
    "#18060f",
  ]);
  c.fillRect(0, 0, w, h);

  halo(c, 800, 620, 560, "rgba(255,82,118,0.22)");
  halo(c, 320, 420, 360, "rgba(184,54,196,0.18)");
  halo(c, 1280, 440, 360, "rgba(255,118,74,0.18)");

  // Deep magma crucible vents & sparks
  for (let i = 0; i < 55; i++) {
    const x = r() * w;
    const y = r() * h;
    halo(
      c,
      x,
      y,
      6 + r() * 18,
      i % 2 ? "rgba(255,112,72,0.34)" : "rgba(232,72,174,0.28)",
    );
  }
}

export function paintOutlandB2Midground(c: C) {
  const w = 1800;
  const h = 1000;
  c.clearRect(0, 0, w, h);

  // Colossal Abyssal Blast Furnaces & Crucibles
  for (let i = 0; i < 4; i++) {
    const fx = 220 + i * 440;
    c.fillStyle = "rgba(18,8,18,0.9)";
    c.fillRect(fx - 42, 40, 84, h - 40);
    c.strokeStyle = "rgba(232,96,122,0.28)";
    c.lineWidth = 2;
    c.strokeRect(fx - 42, 40, 84, h - 40);

    // Molten vertical slit inside each furnace column
    const slit = c.createLinearGradient(fx, 180, fx, h);
    slit.addColorStop(0, "rgba(255,122,74,0.62)");
    slit.addColorStop(0.5, "rgba(238,64,142,0.48)");
    slit.addColorStop(1, "rgba(160,30,86,0.24)");
    c.fillStyle = slit;
    c.fillRect(fx - 7, 180, 14, h - 220);

    drawObsidianChain(c, fx - 125, 0, 560, 24, 0.42);
    drawObsidianChain(c, fx + 125, 0, 480, 24, 0.42);
  }
}

export function paintOutlandB2GodRays(c: C) {
  c.clearRect(0, 0, 1600, 1000);
  for (let i = 0; i < 6; i++) {
    const x = 140 + i * 270;
    const g = c.createLinearGradient(x, 1000, x, 120);
    g.addColorStop(0, i % 2 ? "rgba(255,96,74,0.18)" : "rgba(222,58,158,0.16)");
    g.addColorStop(0.6, "rgba(180,42,102,0.04)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - 65, 1000);
    c.lineTo(x + 65, 1000);
    c.lineTo(x + 28, 100);
    c.lineTo(x - 28, 100);
    c.closePath();
    c.fill();
  }
}

export function paintOutlandB2Vista(c: C) {
  c.save();
  c.translate(500, 880);
  // Suspended Abyssal Crucible pouring dark-violet ember light
  drawObsidianChain(c, -90, -860, -490, 24, 0.6);
  drawObsidianChain(c, 90, -860, -490, 24, 0.6);
  c.fillStyle = "rgba(26,11,22,0.94)";
  c.beginPath();
  c.moveTo(-140, -520);
  c.lineTo(140, -520);
  c.lineTo(95, -350);
  c.lineTo(-95, -350);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(255,112,138,0.52)";
  c.lineWidth = 2.5;
  c.stroke();

  halo(c, 0, -520, 190, "rgba(255,98,94,0.34)");
  const stream = linearGrad(c, 0, -350, 0, 0, [
    "rgba(255,144,94,0.65)",
    "rgba(220,56,148,0.35)",
    "rgba(120,24,78,0)",
  ]);
  c.fillStyle = stream;
  c.fillRect(-12, -350, 24, 350);
  c.restore();
}

export function paintOutlandB2Foreground(c: C) {
  c.clearRect(0, 0, 1000, 700);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 0 : 1000, 0);
    c.scale(side < 0 ? 1 : -1, 1);
    drawObsidianChain(c, 48, -10, 390, 26, 0.54);
    c.fillStyle = "rgba(18,7,14,0.88)";
    c.beginPath();
    c.moveTo(0, 700);
    c.lineTo(0, 430);
    c.lineTo(92, 570);
    c.lineTo(132, 700);
    c.closePath();
    c.fill();
    c.restore();
  }
}

export function paintOutlandPlatform(
  c: C,
  w: number,
  seed: number,
  kind: OutlandPlatformKind,
) {
  const r = rng(seed + 911);
  const top = 100;

  if (kind === "iron-catwalk" || kind === "chain-landing") {
    if (kind === "chain-landing") {
      drawObsidianChain(c, 18, 0, top + 6, 16, 0.62);
      drawObsidianChain(c, Math.max(24, w - 18), 0, top + 6, 16, 0.62);
    }
    const deck = linearGrad(c, 0, top, 0, top + 40, [
      "#362848",
      "#1c1328",
      "#0d0914",
    ]);
    c.fillStyle = deck;
    c.fillRect(0, top, w, 38);

    // Steel truss zig-zag underneath
    c.strokeStyle = "rgba(148,108,184,0.36)";
    c.lineWidth = 1.6;
    c.beginPath();
    for (let x = 8; x < w - 16; x += 36) {
      c.moveTo(x, top + 12);
      c.lineTo(x + 18, top + 36);
      c.lineTo(x + 36, top + 12);
    }
    c.stroke();

    // Glowing rim + rivets
    c.strokeStyle =
      kind === "chain-landing" ? "rgba(255,142,208,0.85)" : "rgba(196,124,236,0.75)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(2, top + 1);
    c.lineTo(w - 2, top + 1);
    c.stroke();
    for (let x = 16; x < w - 12; x += 28) {
      c.fillStyle =
        kind === "chain-landing" ? "rgba(255,152,188,0.7)" : "rgba(192,158,224,0.6)";
      c.beginPath();
      c.arc(x, top + 7, 1.8, 0, TAU);
      c.fill();
    }
    return;
  }

  // Obsidian ground deck or Boss forge-anvil slab
  const slabH = kind === "forge-anvil" ? 132 : 122;
  const g = linearGrad(c, 0, top, 0, top + slabH, [
    kind === "forge-anvil" ? "#3b1d2e" : "#2d203c",
    "#181023",
    "#0a0610",
  ]);
  c.fillStyle = g;
  c.fillRect(0, top, w, slabH);

  // Forged iron seam joints & glowing magma-violet vein lines
  for (let x = 0; x < w; x += 96) {
    c.strokeStyle = "rgba(12,6,18,0.85)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, top);
    c.lineTo(x, top + slabH);
    c.stroke();

    if (r() > 0.35) {
      c.strokeStyle =
        kind === "forge-anvil" ? "rgba(255,108,118,0.45)" : "rgba(196,74,178,0.36)";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 12, top + 18);
      c.lineTo(x + 42, top + 34);
      c.lineTo(x + 74, top + 24);
      c.stroke();
    }
  }

  // Top forged bezel highlight
  c.strokeStyle =
    kind === "forge-anvil" ? "rgba(255,146,132,0.88)" : "rgba(206,136,242,0.82)";
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(0, top + 1);
  c.lineTo(w, top + 1);
  c.stroke();

  c.fillStyle =
    kind === "forge-anvil" ? "rgba(255,116,96,0.2)" : "rgba(180,82,212,0.16)";
  c.fillRect(0, top + 3, w, 5);
}

/** Draw structural divider slab between B1 & B2, vertical Abyssal Shaft walls, left elevator, and live embers. */
export function drawOutlandStructureAndAtmosphere(
  structG: Phaser.GameObjects.Graphics,
  glowG: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  elevatorActive: boolean,
  bossPhase2: boolean,
  reduced: boolean,
) {
  structG.clear();
  const worldW = cam.width / cam.zoom;
  const worldH = cam.height / cam.zoom;
  const vx0 = cam.scrollX - 64;
  const vx1 = cam.scrollX + worldW + 64;
  const vy0 = cam.scrollY - 64;
  const vy1 = cam.scrollY + worldH + 64;

  // 1. Thick Obsidian/Iron Divider Slab separating B1 (1100) and B2 (1480)
  const divLeft = OUTLAND_ELEVATOR.right;
  const divRight = OUTLAND_SHAFT.left;
  if (vx1 > divLeft - 40 && vx0 < divRight + 40 && vy1 > OUTLAND_DIVIDER_TOP - 20 && vy0 < OUTLAND_DIVIDER_BOTTOM + 40) {
    const sx = Math.max(divLeft, vx0 - 40);
    const ex = Math.min(divRight, vx1 + 40);
    const sw = Math.max(0, ex - sx);
    if (sw > 0) {
      structG.fillStyle(0x0b0712, 0.98);
      structG.fillRect(
        sx,
        OUTLAND_DIVIDER_TOP + 22,
        sw,
        OUTLAND_DIVIDER_BOTTOM - OUTLAND_DIVIDER_TOP - 22,
      );
      structG.lineStyle(3, 0x4d3166, 0.9);
      structG.lineBetween(sx, OUTLAND_DIVIDER_BOTTOM, ex, OUTLAND_DIVIDER_BOTTOM);
      structG.lineStyle(2, 0xb852a4, 0.48);
      structG.lineBetween(
        sx,
        OUTLAND_DIVIDER_BOTTOM - 5,
        ex,
        OUTLAND_DIVIDER_BOTTOM - 5,
      );
      // Riveted ceiling girders along B2 roof
      for (
        let gx = Math.floor(sx / 160) * 160;
        gx <= ex;
        gx += 160
      ) {
        if (gx < divLeft + 20 || gx > divRight - 20) continue;
        structG.fillStyle(0x211430, 0.95);
        structG.fillRect(gx - 8, OUTLAND_DIVIDER_BOTTOM - 46, 16, 48);
        glowG.fillStyle(0xe0589c, 0.5);
        glowG.fillCircle(gx, OUTLAND_DIVIDER_BOTTOM - 8, 3);
      }
    }
  }

  // 2. Left border bulkhead & right border bulkhead
  if (vx0 < OUTLAND_ORIGIN_X + 60) {
    structG.fillStyle(0x090510, 0.98);
    structG.fillRect(OUTLAND_ORIGIN_X - 80, 0, 96, OUTLAND_B2_Y + 420);
  }
  if (vx1 > OUTLAND_MAX_X - 80) {
    structG.fillStyle(0x090510, 0.98);
    structG.fillRect(OUTLAND_SHAFT.right, 0, 220, OUTLAND_B2_Y - 180);
  }

  // 3. Right Vertical Abyssal Shaft (x = 44580..45120, y = 1100..2300)
  if (vx1 > OUTLAND_SHAFT.left - 80 && vx0 < OUTLAND_SHAFT.right + 80) {
    structG.lineStyle(4, 0x6f408c, 0.8);
    structG.lineBetween(
      OUTLAND_SHAFT.left,
      OUTLAND_SHAFT.topY,
      OUTLAND_SHAFT.left,
      OUTLAND_SHAFT.bottomY - 180,
    );
    structG.lineBetween(
      OUTLAND_SHAFT.right,
      OUTLAND_SHAFT.topY,
      OUTLAND_SHAFT.right,
      OUTLAND_SHAFT.bottomY - 180,
    );
    // Shaft guide cables & depth chevron runes
    glowG.lineStyle(1.4, 0x9b5de5, 0.35);
    glowG.lineBetween(OUTLAND_SHAFT.left + 14, 1120, OUTLAND_SHAFT.left + 14, 2220);
    glowG.lineBetween(OUTLAND_SHAFT.right - 14, 1120, OUTLAND_SHAFT.right - 14, 2220);
    for (let y = 1220; y <= 2160; y += 160) {
      const pulse = reduced ? 0.45 : 0.3 + 0.25 * Math.sin(clock * 3.2 - y * 0.02);
      glowG.lineStyle(2.5, 0xff6ea8, pulse);
      for (const sx of [OUTLAND_SHAFT.left + 26, OUTLAND_SHAFT.right - 26]) {
        glowG.lineBetween(sx - 8, y - 6, sx, y + 6);
        glowG.lineBetween(sx + 8, y - 6, sx, y + 6);
      }
    }
  }

  // 4. Left Return Rift Elevator Well (x = 40120..40420)
  if (vx0 < OUTLAND_ELEVATOR.right + 80) {
    const cx = (OUTLAND_ELEVATOR.left + OUTLAND_ELEVATOR.right) * 0.5;
    structG.lineStyle(3, elevatorActive ? 0xd980ff : 0x523966, 0.85);
    structG.lineBetween(
      OUTLAND_ELEVATOR.left,
      OUTLAND_DIVIDER_TOP,
      OUTLAND_ELEVATOR.left,
      OUTLAND_ELEVATOR.bottomY,
    );
    structG.lineBetween(
      OUTLAND_ELEVATOR.right,
      OUTLAND_DIVIDER_TOP,
      OUTLAND_ELEVATOR.right,
      OUTLAND_ELEVATOR.bottomY,
    );
    if (!elevatorActive) {
      // Crossed iron seal chains while Morga lives
      structG.lineStyle(5, 0x3b2c4c, 0.95);
      structG.lineBetween(
        OUTLAND_ELEVATOR.left,
        OUTLAND_DIVIDER_BOTTOM + 12,
        OUTLAND_ELEVATOR.right,
        OUTLAND_DIVIDER_BOTTOM + 72,
      );
      structG.lineBetween(
        OUTLAND_ELEVATOR.right,
        OUTLAND_DIVIDER_BOTTOM + 12,
        OUTLAND_ELEVATOR.left,
        OUTLAND_DIVIDER_BOTTOM + 72,
      );
    } else {
      // Active ascending rift energy column
      const pulse = reduced ? 0.25 : 0.2 + 0.1 * Math.sin(clock * 4);
      glowG.fillStyle(0xc77dff, pulse);
      glowG.fillRect(
        OUTLAND_ELEVATOR.left + 14,
        OUTLAND_ELEVATOR.topY,
        OUTLAND_ELEVATOR.right - OUTLAND_ELEVATOR.left - 28,
        OUTLAND_ELEVATOR.bottomY - OUTLAND_ELEVATOR.topY,
      );
      for (let i = 0; i < 8; i++) {
        const py =
          OUTLAND_ELEVATOR.bottomY -
          ((clock * 220 + i * 150) %
            (OUTLAND_ELEVATOR.bottomY - OUTLAND_ELEVATOR.topY));
        glowG.lineStyle(2, 0xffb3e6, 0.65);
        glowG.lineBetween(cx - 26, py + 12, cx, py - 8);
        glowG.lineBetween(cx + 26, py + 12, cx, py - 8);
      }
    }
  }

  // 5. Boss P2 Furnace Lava Glare & Floating Embers / Ash
  if (!reduced) {
    const emberColor = bossPhase2 ? 0xff704d : 0xd966b8;
    for (let i = 0; i < 36; i++) {
      const px =
        vx0 + (((i * 179 + clock * (18 + (i % 4) * 7)) % (worldW + 120) + (worldW + 120)) % (worldW + 120)) - 60;
      const py =
        vy0 + (((i * 131 - clock * (24 + (i % 3) * 9)) % (worldH + 80) + (worldH + 80)) % (worldH + 80)) - 40;
      glowG.fillStyle(emberColor, 0.24 + (i % 3) * 0.1);
      glowG.fillCircle(px, py, i % 4 === 0 ? 2.6 : 1.5);
    }
  }
}

export function drawRiftGatePortal(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  clock: number,
  unlocked: boolean,
  near: boolean,
  isReturnAnchor: boolean,
  reduced: boolean,
) {
  const pulse = reduced ? 1 : 0.8 + Math.sin(clock * 3.8) * 0.2;
  if (!unlocked && !isReturnAnchor) {
    // Subtle sealed rift hairline at Shattered Mirror Bridge before defeating Dual Scouts
    g.lineStyle(2, 0x7a3ea8, 0.38 * pulse);
    g.lineBetween(x - 4, y - 92, x + 6, y - 54);
    g.lineBetween(x + 6, y - 54, x - 3, y - 16);
    return;
  }
  const cy = y - 76;
  const rx = near ? 34 : 29;
  const ry = near ? 64 : 58;
  g.fillStyle(isReturnAnchor ? 0x261242 : 0x160926, 0.92);
  g.fillEllipse(x, cy, rx * 2, ry * 2);
  g.lineStyle(3.5, isReturnAnchor ? 0xa9e4ff : 0xd46bff, 0.88 * pulse);
  g.strokeEllipse(x, cy, rx * 2, ry * 2);
  g.lineStyle(1.6, 0xffb3e6, 0.72 * pulse);
  g.strokeEllipse(x, cy, rx * 1.45, ry * 1.55);
  // Inner abyssal vortex shards
  for (let i = 0; i < 6; i++) {
    const a = (reduced ? 0 : clock * (isReturnAnchor ? -1.4 : 1.6)) + (i * TAU) / 6;
    const sx = x + Math.cos(a) * rx * 0.72;
    const sy = cy + Math.sin(a) * ry * 0.72;
    g.fillStyle(isReturnAnchor ? 0xb5f4ff : 0xff70c2, 0.82);
    g.fillCircle(sx, sy, 2.8);
  }
}
