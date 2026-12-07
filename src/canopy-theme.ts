import type Phaser from "phaser";

type C = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const DEFAULT_ROOM_WIDTH = 6000;
const CANOPY_ROOM_INDEX = 4;
const ELVEN_FRONTIER_MIN_X = 26200;
const ELVEN_FRONTIER_MAX_X = 27200;

export type VisualTheme = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type CanopyPlatformKind =
  | "bough-ground"
  | "bough-branch"
  | "elven-terrace";

const ROOM_THEMES: readonly VisualTheme[] = [0, 4, 1, 5, 3, 2, 6, 7];

/** Resolve a unique visual biome theme for each of the 6 gardens (Rooms 4 & 5 preserved). */
export function roomVisualTheme(room: number): VisualTheme {
  const clamped = Math.max(0, Math.min(ROOM_THEMES.length - 1, Math.floor(room)));
  return ROOM_THEMES[clamped];
}

/** Resolve the visual biome theme from horizontal world coordinate. */
export function worldXVisualTheme(
  x: number,
  roomWidth = DEFAULT_ROOM_WIDTH,
): VisualTheme {
  const room = Math.max(0, Math.min(5, Math.floor(x / roomWidth)));
  return roomVisualTheme(room);
}

/**
 * Partition Room 4 platforms along the approved 7:3 ratio:
 * ancient canopy boughs (~70%) and Elven High-Court silver terraces (~30%).
 */
export function canopyPlatformKind(p: {
  room?: number;
  x: number;
  y: number;
  w: number;
  moving?: boolean;
}): CanopyPlatformKind {
  if (p.y >= 1080) return "bough-ground";
  if (
    Boolean(p.moving) ||
    p.y <= 300 ||
    (p.x >= ELVEN_FRONTIER_MIN_X &&
      p.x <= ELVEN_FRONTIER_MAX_X &&
      p.y <= 720)
  ) {
    return "elven-terrace";
  }
  return "bough-branch";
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

function oval(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string | CanvasGradient,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, TAU);
  c.fillStyle = color;
  c.fill();
}

function halo(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(180,220,235,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function strokePts(c: C, pts: number[][], color: string, width: number) {
  if (pts.length < 2) return;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
}

function drawCanopyLeaf(
  c: C,
  x: number,
  y: number,
  len: number,
  wid: number,
  angle: number,
  color: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.25, -wid, len * 0.72, -wid * 0.75, len, 0);
  c.bezierCurveTo(len * 0.65, wid * 0.68, len * 0.2, wid * 0.55, 0, 0);
  c.fillStyle = color;
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -wid * 0.08, len, 0);
  c.strokeStyle = "rgba(232,240,198,.26)";
  c.lineWidth = 0.7;
  c.stroke();
  c.restore();
}

function drawAstrolabeRing(
  c: C,
  x: number,
  y: number,
  r: number,
  alpha = 0.35,
  ticks = 24,
) {
  c.save();
  c.strokeStyle = `rgba(242,226,174,${alpha})`;
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  c.strokeStyle = `rgba(176,226,240,${alpha * 0.65})`;
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(x, y, r + 9, 0, TAU);
  c.stroke();
  for (let i = 0; i < ticks; i++) {
    const a = (i * TAU) / ticks;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2));
    c.lineTo(
      x + Math.cos(a) * (r + (i % 4 === 0 ? 15 : 7)),
      y + Math.sin(a) * (r + (i % 4 === 0 ? 15 : 7)),
    );
    c.stroke();
  }
  c.restore();
}

/** Paint a bronze-capped translucent glass windchime with optional wooden wind-tag. */
function drawWindchime(
  c: C,
  x: number,
  topY: number,
  cordLen: number,
  size: number,
  opts: {
    gold?: boolean;
    alpha?: number;
    tag?: boolean;
    sway?: number;
  } = {},
) {
  const { gold = false, alpha = 1, tag = true, sway = 0 } = opts;
  c.save();
  c.globalAlpha *= alpha;
  const bellX = x + sway * (cordLen * 0.08);
  const bellY = topY + cordLen;

  strokePts(
    c,
    [
      [x, topY],
      [bellX, bellY - size * 0.55],
    ],
    "rgba(222,208,162,.62)",
    Math.max(0.8, size * 0.06),
  );

  c.save();
  c.translate(bellX, bellY);
  c.rotate(sway * 0.14);

  halo(
    c,
    0,
    size * 0.3,
    size * 1.6,
    gold ? "rgba(255,222,150,.22)" : "rgba(154,236,242,.18)",
  );

  // Bronze suspension crown
  oval(c, 0, -size * 0.54, size * 0.28, size * 0.14, "#b8965c");

  // Translucent faceted glass bell body
  c.beginPath();
  c.moveTo(-size * 0.22, -size * 0.52);
  c.bezierCurveTo(
    -size * 0.66,
    -size * 0.35,
    -size * 0.5,
    size * 0.45,
    -size * 0.72,
    size * 0.64,
  );
  c.quadraticCurveTo(0, size * 0.9, size * 0.72, size * 0.64);
  c.bezierCurveTo(
    size * 0.5,
    size * 0.45,
    size * 0.66,
    -size * 0.35,
    size * 0.22,
    -size * 0.52,
  );
  c.closePath();
  c.fillStyle = linearGrad(c, -size * 0.6, -size * 0.5, size * 0.5, size * 0.7, [
    gold ? "rgba(255,233,182,.65)" : "rgba(180,238,242,.62)",
    "rgba(244,252,248,.16)",
    gold ? "rgba(245,196,120,.58)" : "rgba(255,224,165,.52)",
  ]);
  c.fill();
  c.strokeStyle = gold ? "rgba(255,232,175,.72)" : "rgba(216,250,245,.66)";
  c.lineWidth = Math.max(0.7, size * 0.055);
  c.stroke();

  // Bell rim glow & interior clapper
  oval(
    c,
    0,
    size * 0.61,
    size * 0.5,
    size * 0.12,
    gold ? "rgba(255,236,176,.62)" : "rgba(196,248,240,.58)",
  );
  strokePts(
    c,
    [
      [0, size * 0.15],
      [0, size * 1.1],
    ],
    "#dfcb94",
    Math.max(0.7, size * 0.05),
  );
  oval(c, 0, size * 1.12, Math.max(1.4, size * 0.14), Math.max(2, size * 0.2), "#ffe7a8");

  // Wooden wind-tag (风语木签) fluttering under the clapper
  if (tag) {
    const tagTop = size * 1.18;
    const tagH = size * 0.95;
    const tagW = size * 0.24;
    strokePts(
      c,
      [
        [0, size * 1.08],
        [0, tagTop],
      ],
      "rgba(232,216,170,.7)",
      0.8,
    );
    c.beginPath();
    c.moveTo(-tagW, tagTop);
    c.lineTo(tagW, tagTop);
    c.lineTo(tagW * 1.15, tagTop + tagH);
    c.lineTo(0, tagTop + tagH * 0.88);
    c.lineTo(-tagW * 0.85, tagTop + tagH);
    c.closePath();
    c.fillStyle = gold
      ? "rgba(236,210,152,.78)"
      : "rgba(210,235,212,.72)";
    c.fill();
    c.strokeStyle = "rgba(255,246,214,.6)";
    c.lineWidth = 0.6;
    c.stroke();
  }
  c.restore();
  c.restore();
}

function drawElvenSpire(
  c: C,
  x: number,
  baseY: number,
  w: number,
  h: number,
  alpha = 0.3,
) {
  c.save();
  c.globalAlpha *= alpha;
  // Floating silver-white bedrock cone
  c.beginPath();
  c.moveTo(x - w * 1.05, baseY);
  c.bezierCurveTo(
    x - w * 0.65,
    baseY + h * 0.16,
    x - w * 0.18,
    baseY + h * 0.34,
    x,
    baseY + h * 0.42,
  );
  c.bezierCurveTo(
    x + w * 0.22,
    baseY + h * 0.32,
    x + w * 0.65,
    baseY + h * 0.16,
    x + w * 1.05,
    baseY,
  );
  c.closePath();
  c.fillStyle = linearGrad(c, x, baseY, x, baseY + h * 0.42, [
    "rgba(168,206,228,.7)",
    "rgba(70,112,145,.35)",
    "rgba(36,64,94,0)",
  ]);
  c.fill();

  // Central slender cathedral spire + twin flanking pinnacles
  for (const [dx, pw, ph] of [
    [-w * 0.56, w * 0.22, h * 0.54],
    [w * 0.56, w * 0.22, h * 0.54],
    [0, w * 0.34, h],
  ]) {
    const sx = x + dx;
    c.beginPath();
    c.moveTo(sx - pw * 0.5, baseY);
    c.lineTo(sx - pw * 0.38, baseY - ph * 0.62);
    c.lineTo(sx, baseY - ph);
    c.lineTo(sx + pw * 0.38, baseY - ph * 0.62);
    c.lineTo(sx + pw * 0.5, baseY);
    c.closePath();
    c.fillStyle = linearGrad(c, sx - pw * 0.5, baseY - ph, sx + pw * 0.5, baseY, [
      "rgba(242,250,255,.92)",
      "rgba(176,214,234,.68)",
      "rgba(116,158,190,.42)",
    ]);
    c.fill();
    c.strokeStyle = "rgba(255,244,212,.55)";
    c.lineWidth = 0.9;
    c.stroke();
  }
  // Golden star beacon at apex
  halo(c, x, baseY - h, w * 0.45, "rgba(255,238,186,.65)");
  oval(c, x, baseY - h, 2.2, 2.2, "#fff7d6");
  c.restore();
}

function drawElvenPennant(
  c: C,
  x: number,
  topY: number,
  width: number,
  len: number,
  alpha = 0.8,
) {
  c.save();
  c.globalAlpha *= alpha;
  strokePts(
    c,
    [
      [x - width * 0.72, topY],
      [x + width * 0.72, topY],
    ],
    "#e8e4c8",
    1.8,
  );
  c.beginPath();
  c.moveTo(x - width * 0.55, topY + 2);
  c.lineTo(x + width * 0.55, topY + 2);
  c.lineTo(x + width * 0.45, topY + len);
  c.lineTo(x, topY + len * 0.78);
  c.lineTo(x - width * 0.45, topY + len);
  c.closePath();
  c.fillStyle = linearGrad(c, x, topY, x, topY + len, [
    "rgba(130,214,194,.85)",
    "rgba(74,142,138,.78)",
    "rgba(196,238,224,.65)",
  ]);
  c.fill();
  c.strokeStyle = "rgba(246,235,186,.7)";
  c.lineWidth = 0.9;
  c.stroke();

  // Four-point Morning Star crest on banner
  const cy = topY + len * 0.38;
  c.beginPath();
  c.moveTo(x, cy - width * 0.34);
  c.lineTo(x + width * 0.14, cy);
  c.lineTo(x, cy + width * 0.34);
  c.lineTo(x - width * 0.14, cy);
  c.closePath();
  c.fillStyle = "#fff1be";
  c.fill();
  c.restore();
}

function drawCloudBank(
  c: C,
  startX: number,
  endX: number,
  baseY: number,
  amp: number,
  step: number,
  fill: string | CanvasGradient,
  rimColor?: string,
  seed = 1,
) {
  const pts: [number, number][] = [];
  for (let x = startX; x <= endX; x += step) {
    const mound =
      Math.abs(Math.sin(x / (step * 1.45) + seed)) * amp +
      Math.sin(x / (step * 0.62) + seed * 2.1) * (amp * 0.28);
    pts.push([x, baseY - mound]);
  }
  c.beginPath();
  c.moveTo(startX, 1040);
  pts.forEach(([x, y], i) => {
    if (i === 0) c.lineTo(x, y);
    else {
      const [px, py] = pts[i - 1];
      c.quadraticCurveTo(px, py, (px + x) * 0.5, (py + y) * 0.5);
    }
  });
  c.lineTo(endX, 1040);
  c.closePath();
  c.fillStyle = fill;
  c.fill();

  if (rimColor) {
    c.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) c.moveTo(x, y);
      else {
        const [px, py] = pts[i - 1];
        c.quadraticCurveTo(px, py, (px + x) * 0.5, (py + y) * 0.5);
      }
    });
    c.strokeStyle = rimColor;
    c.lineWidth = 2.2;
    c.stroke();
  }
}

/** Paint the crisp starlight-cyan sky, distant Elven sky-citadel, and dawn cloud sea. */
export function paintWindchimeCanopySky(c: C) {
  const r = rng(504);
  const w = 1600;
  const h = 1000;

  // High-altitude gradient: pre-dawn star-indigo zenith -> starlight mist -> dawn cloud horizon
  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#12203b",
    "#234265",
    "#47788e",
    "#8bb7bf",
    "#d4e4df",
  ]);
  c.fillRect(0, 0, w, h);

  // Soft dawn-gold solar glow low behind the right cloud ridge + cool starlight halo top-left
  halo(c, 1180, 740, 560, "rgba(255,218,162,.28)");
  halo(c, 1140, 210, 420, "rgba(182,226,255,.2)");
  halo(c, 360, 260, 380, "rgba(176,204,248,.16)");

  // Delicate true-vector crescent moon & subtle celestial astrolabe ring in upper sky
  const moonX = 1140;
  const moonY = 190;
  const mr = 34;
  drawAstrolabeRing(c, moonX, moonY, 96, 0.24, 32);
  halo(c, moonX, moonY, 130, "rgba(232,248,255,.26)");
  c.save();
  c.translate(moonX, moonY);
  c.rotate(-0.35);
  c.beginPath();
  c.arc(0, 0, mr, -Math.PI * 0.5, Math.PI * 0.5, false);
  c.bezierCurveTo(mr * 0.28, mr * 0.68, mr * 0.28, -mr * 0.68, 0, -mr);
  c.closePath();
  c.fillStyle = linearGrad(c, -mr * 0.2, -mr, mr, mr, [
    "#fff9e8",
    "#f2f4e2",
    "#cce4ea",
  ]);
  c.fill();
  c.restore();

  // Crisp upper-sky starfield (keeps lower horizon clean for combat contrast)
  for (let i = 0; i < 150; i++) {
    const sx = r() * w;
    const sy = 14 + Math.pow(r(), 1.35) * 440;
    const rad = i % 11 === 0 ? 1.8 : 0.6 + r() * 0.9;
    oval(
      c,
      sx,
      sy,
      rad,
      rad,
      i % 5 === 0 ? "rgba(255,241,196,.7)" : "rgba(218,244,255,.58)",
    );
    if (i % 19 === 0) halo(c, sx, sy, 12, "rgba(235,248,255,.16)");
  }

  // Distant Elven Sovereign Floating Citadel & slender boundary spires (upper tier)
  drawElvenSpire(c, 380, 225, 58, 128, 0.28);
  drawElvenSpire(c, 1260, 245, 76, 174, 0.34);
  drawElvenSpire(c, 815, 176, 56, 122, 0.24);
  c.save();
  c.strokeStyle = "rgba(220,246,255,.16)";
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(220, 200);
  c.quadraticCurveTo(815, 76, 1410, 220);
  c.stroke();
  c.restore();
  for (const [fx, fy] of [
    [380, 275],
    [1260, 310],
  ]) {
    const fall = linearGrad(c, fx, fy, fx, fy + 185, [
      "rgba(202,240,252,.22)",
      "rgba(202,240,252,0)",
    ]);
    c.fillStyle = fall;
    c.fillRect(fx - 3, fy, 5, 185);
  }

  // Mid-altitude open air breeze silk curves (no clutter, pure altitude sweep)
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(-40, 250 + i * 58);
    c.bezierCurveTo(
      420,
      190 + i * 44,
      1050,
      340 + i * 32,
      1660,
      235 + i * 50,
    );
    c.strokeStyle =
      i % 2 ? "rgba(255,232,184,.08)" : "rgba(182,235,248,.1)";
    c.lineWidth = 1.4;
    c.stroke();
  }

  // Distant undulating orchard treetop ridge far below the horizon clouds
  for (let layer = 0; layer < 2; layer++) {
    c.beginPath();
    c.moveTo(-20, h);
    for (let x = -20; x <= w + 40; x += 45) {
      const crown =
        695 +
        layer * 42 +
        Math.sin(x / 180 + layer * 1.4) * 32 +
        Math.cos(x / 68 + layer) * 11;
      c.lineTo(x, crown);
    }
    c.lineTo(w + 40, h);
    c.closePath();
    c.fillStyle = layer === 0 ? "rgba(74,116,126,.28)" : "rgba(52,92,106,.34)";
    c.fill();
  }

  // Glimpse of far-below lower orchard canopy & glass conservatory domes peeking through cloud gaps
  for (const [dx, dy, rad] of [
    [335, 812, 46],
    [1295, 804, 52],
  ]) {
    c.save();
    c.globalAlpha = 0.34;
    c.beginPath();
    c.arc(dx, dy, rad, Math.PI, TAU);
    c.fillStyle = linearGrad(c, dx, dy - rad, dx, dy, [
      "rgba(202,248,244,.55)",
      "rgba(96,174,186,.2)",
    ]);
    c.fill();
    c.strokeStyle = "rgba(232,252,248,.6)";
    c.lineWidth = 1.1;
    c.stroke();
    c.restore();
  }

  // Layered Dawn-Gold & Milky-Celadon Cloud Sea anchoring the bottom edge
  drawCloudBank(
    c,
    -60,
    w + 80,
    785,
    46,
    68,
    linearGrad(c, 0, 720, 0, 1000, [
      "rgba(246,238,214,.42)",
      "rgba(188,220,224,.32)",
      "rgba(122,166,180,.2)",
    ]),
    "rgba(255,244,210,.45)",
    1.1,
  );
  drawCloudBank(
    c,
    -60,
    w + 80,
    845,
    40,
    58,
    linearGrad(c, 0, 790, 0, 1000, [
      "rgba(232,244,240,.58)",
      "rgba(164,205,214,.48)",
      "rgba(98,144,162,.42)",
    ]),
    "rgba(255,238,196,.48)",
    3.4,
  );
  drawCloudBank(
    c,
    -60,
    w + 80,
    920,
    34,
    52,
    linearGrad(c, 0, 875, 0, 1000, [
      "rgba(245,239,224,.72)",
      "rgba(196,226,228,.62)",
      "rgba(130,174,188,.55)",
    ]),
    "rgba(255,247,222,.56)",
    6.2,
  );
}

/** Paint overhead arching canopy boughs + windchimes leaving mid-screen wide open. */
export function paintWindchimeCanopyMidground(c: C) {
  const r = rng(719);
  for (let bay = 0; bay < 3; bay++) {
    const startX = bay * 600 - 40;
    const archH = 155 + (bay % 2) * 48;

    // Sweeping upper gnarled canopy bough curving from top edge across ceiling
    c.beginPath();
    c.moveTo(startX, -20);
    c.bezierCurveTo(
      startX + 180,
      archH * 1.15,
      startX + 440,
      archH * 0.45,
      startX + 640,
      -25,
    );
    c.strokeStyle = "rgba(31,54,68,.55)";
    c.lineWidth = 28;
    c.lineCap = "round";
    c.stroke();
    c.strokeStyle = "rgba(218,214,162,.24)";
    c.lineWidth = 1.6;
    c.stroke();

    // Secondary crossing branch + silver-sage foliage tufts near ceiling
    c.beginPath();
    c.moveTo(startX + 110, -15);
    c.quadraticCurveTo(startX + 310, archH * 0.92, startX + 520, archH * 0.25);
    c.strokeStyle = "rgba(44,74,84,.46)";
    c.lineWidth = 14;
    c.stroke();

    for (let k = 0; k < 6; k++) {
      const u = (k + 0.6) / 6.6;
      const bx = startX + u * 600;
      const by = Math.sin(u * Math.PI) * (archH * 0.72) + 12;
      drawCanopyLeaf(
        c,
        bx,
        by - 8,
        (k % 2 ? 1 : -1) * (58 + r() * 26),
        14 + (k % 2) * 5,
        k % 2 ? 0.28 : -0.32,
        k % 3 === 0 ? "rgba(176,208,176,.32)" : "rgba(104,154,148,.34)",
      );
      if (k % 2 === 0 || k === 3) {
        drawWindchime(c, bx, by + 4, 34 + (k % 3) * 18, 13 + (k % 2) * 4, {
          gold: k % 4 === 0,
          alpha: 0.74,
          tag: k % 2 === 0,
          sway: 0.4,
        });
      }
    }
  }

  // Soft far-below branch tips peeking gently out of the bottom cloud line only (y: 865..1000)
  for (let i = 0; i < 6; i++) {
    const x = 110 + i * 295;
    c.beginPath();
    c.moveTo(x - 45, 1020);
    c.quadraticCurveTo(x - 10, 915, x + 55, 865 + (i % 2) * 28);
    c.strokeStyle = "rgba(42,74,88,.32)";
    c.lineWidth = 10;
    c.stroke();
    drawCanopyLeaf(
      c,
      x + 48,
      868 + (i % 2) * 28,
      48,
      11,
      -0.35,
      "rgba(132,180,164,.26)",
    );
  }
}

/** Paint star-cyan and dawn-gold diagonal sunbeams slicing through the high canopy. */
export function paintWindchimeCanopyGodRays(c: C) {
  for (let i = 0; i < 6; i++) {
    const x = 130 + i * 265;
    const topW = 58 + (i % 3) * 24;
    const botW = topW + 175;
    const tint =
      i % 2 === 0 ? "rgba(255,232,178,.14)" : "rgba(164,234,248,.11)";
    const g = c.createLinearGradient(x, 0, x - 210, 1000);
    g.addColorStop(0, tint);
    g.addColorStop(0.62, tint.replace(/\.[\d]+\)$/, ".028)"));
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.beginPath();
    c.moveTo(x - topW * 0.5, 0);
    c.lineTo(x + topW * 0.5, 0);
    c.lineTo(x - 205 + botW * 0.5, 1000);
    c.lineTo(x - 205 - botW * 0.5, 1000);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
}

/** Paint upper-corner framing boughs + windchimes while keeping the bottom cloud sea wide open. */
export function paintWindchimeCanopyForeground(c: C) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 0 : 1000, 0);
    c.scale(side < 0 ? 1 : -1, 1);
    c.beginPath();
    c.moveTo(-25, 95);
    c.bezierCurveTo(60, 48, 165, 22, 265, -14);
    c.strokeStyle = "#193342";
    c.lineWidth = 10;
    c.stroke();
    c.strokeStyle = "rgba(222,226,184,.38)";
    c.lineWidth = 1;
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const lx = 18 + i * 38;
      const ly = 72 - i * 11;
      drawCanopyLeaf(c, lx, ly, 62, 13, 0.35, "rgba(38,76,84,.78)");
      drawCanopyLeaf(c, lx - 6, ly + 8, 44, 10, 0.72, "rgba(62,108,104,.65)");
    }
    drawWindchime(c, 118, 48, 44, 15, { gold: true, alpha: 0.9, tag: true, sway: 0.5 });
    drawWindchime(c, 204, 18, 30, 11, { gold: false, alpha: 0.85, tag: false, sway: 0.3 });
    c.restore();
  }
}

/** Paint the Room 4 dedicated Vista: colossal bough chime curtain + distant Elven boundary spires. */
export function paintWindchimeCanopyVista(c: C) {
  c.save();
  c.translate(500, 820);

  // Asymmetrical giant canopy root-bough framing the sky without sealing it
  c.beginPath();
  c.moveTo(-250, 20);
  c.bezierCurveTo(-290, -240, -165, -520, 75, -670);
  c.strokeStyle = "rgba(44,78,86,.58)";
  c.lineWidth = 34;
  c.lineCap = "round";
  c.stroke();
  c.strokeStyle = "rgba(226,216,164,.38)";
  c.lineWidth = 1.6;
  c.stroke();

  c.beginPath();
  c.moveTo(220, -140);
  c.bezierCurveTo(255, -360, 145, -540, -105, -630);
  c.strokeStyle = "rgba(56,92,98,.42)";
  c.lineWidth = 20;
  c.stroke();

  for (let i = 0; i < 7; i++) {
    drawCanopyLeaf(
      c,
      -210 + i * 48,
      -220 - i * 62,
      -135,
      26,
      -0.35,
      "rgba(128,176,162,.28)",
    );
  }

  // Elven High-Court boundary astrolabe & twin silver spires on upper-right flank
  drawAstrolabeRing(c, 130, -470, 118, 0.28, 24);
  drawElvenSpire(c, 150, -395, 52, 175, 0.5);
  drawElvenPennant(c, 188, -420, 18, 72, 0.72);

  // Seven-bell graduated Dawn Chime Curtain hung along the great overarching bough
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    const x = -175 + u * 315;
    const anchorY = -520 - Math.sin(u * Math.PI) * 95;
    const bellSize = 18 + (1 - Math.abs(u - 0.5) * 1.4) * 11;
    drawWindchime(c, x, anchorY, 44 + (i % 3) * 26, bellSize, {
      gold: i === 3 || i % 2 === 0,
      alpha: 0.76,
      tag: i % 2 === 1,
      sway: 0.45,
    });
  }
  c.restore();
}

/** Paint Room 4's dedicated mid-distance architecture: Gardener Dawn Chime Belfry & Elven Boundary Pillar. */
export function paintWindchimeCanopyArcade(c: C) {
  c.save();
  c.translate(450, 585);

  // Soft cloud-cradle rim at pillar base
  for (let s = 1; s >= 0; s--) {
    oval(
      c,
      0,
      s * 8,
      275 + s * 22,
      22 + s * 4,
      s === 0 ? "rgba(218,240,242,.24)" : "rgba(130,174,190,.28)",
    );
  }

  // Left & Center (70%): Coiled Root Belfry Arch + Brass Windvane + 5 Dawn Chimes
  c.beginPath();
  c.moveTo(-210, -4);
  c.bezierCurveTo(-235, -195, -145, -365, 25, -405);
  c.bezierCurveTo(135, -425, 195, -340, 175, -245);
  c.strokeStyle = "rgba(56,88,92,.62)";
  c.lineWidth = 22;
  c.lineCap = "round";
  c.stroke();
  c.strokeStyle = "rgba(228,214,158,.42)";
  c.lineWidth = 1.4;
  c.stroke();

  // Brass windvane spire on arch peak
  strokePts(
    c,
    [
      [25, -405],
      [25, -468],
    ],
    "rgba(244,224,162,.62)",
    2.4,
  );
  strokePts(
    c,
    [
      [-10, -448],
      [68, -448],
    ],
    "rgba(244,224,162,.72)",
    2,
  );
  c.beginPath();
  c.moveTo(68, -448);
  c.lineTo(54, -455);
  c.lineTo(54, -441);
  c.closePath();
  c.fillStyle = "rgba(255,232,166,.78)";
  c.fill();

  for (let i = 0; i < 5; i++) {
    const bx = -135 + i * 64;
    const by = -330 - Math.sin((i / 4) * Math.PI) * 58;
    drawWindchime(c, bx, by, 38 + (i % 2) * 18, 17 + (i === 2 ? 6 : 0), {
      gold: i === 2 || i % 2 === 0,
      alpha: 0.78,
      tag: i % 2 === 1,
      sway: 0.4,
    });
  }

  // Right flank (30%): Slender Elven White-Silver Boundary Pillars & Swallowtail Banner
  for (const [px, h, bw] of [
    [225, 350, 22],
    [275, 275, 16],
  ]) {
    c.beginPath();
    c.moveTo(px - bw * 0.5, -4);
    c.lineTo(px - bw * 0.35, -h + 24);
    c.lineTo(px, -h);
    c.lineTo(px + bw * 0.35, -h + 24);
    c.lineTo(px + bw * 0.5, -4);
    c.closePath();
    c.fillStyle = linearGrad(c, px - bw, -h, px + bw, 0, [
      "rgba(232,246,255,.52)",
      "rgba(132,174,202,.42)",
      "rgba(76,112,140,.35)",
    ]);
    c.fill();
    c.strokeStyle = "rgba(245,238,200,.48)";
    c.lineWidth = 1.1;
    c.stroke();
  }
  drawAstrolabeRing(c, 225, -352, 26, 0.42, 12);
  drawElvenPennant(c, 225, -268, 22, 86, 0.78);
  c.restore();
}

/** Paint the crisp, bronze-capped glass windchime floating charm used by Dreamscape. */
export function paintCanopyWindchimeCharm(c: C) {
  c.save();
  drawWindchime(c, 48, 8, 28, 24, { gold: true, alpha: 0.94, tag: true, sway: 0.2 });
  c.restore();
}

/** Paint Room 4 platform ledges: colossal canopy main boughs, swaying branches, or Elven silver terraces. */
export function paintCanopyPlatform(
  c: C,
  w: number,
  seed: number,
  kind: CanopyPlatformKind,
) {
  const r = rng(seed);
  const top = 100;

  if (kind === "elven-terrace") {
    const depth = 30 + r() * 10;
    const stone = linearGrad(c, 0, top, 0, top + depth, [
      "#dceef8",
      "#8cb4cc",
      "#365874",
    ]);
    c.beginPath();
    c.moveTo(4, top);
    c.lineTo(w - 4, top);
    c.lineTo(w - 18, top + depth * 0.65);
    c.lineTo(w * 0.72, top + depth);
    c.lineTo(w * 0.28, top + depth);
    c.lineTo(18, top + depth * 0.65);
    c.closePath();
    c.fillStyle = stone;
    c.fill();

    // Carved celestial geometric filigree inside the terrace slab
    c.save();
    c.clip();
    const sheen = linearGrad(c, 0, top, w, top + depth, [
      "rgba(255,255,255,.22)",
      "rgba(168,236,246,.08)",
      "rgba(255,228,166,.2)",
    ]);
    c.fillStyle = sheen;
    c.fillRect(0, top, w, depth + 4);
    for (let sx = 36; sx < w - 36; sx += 56) {
      c.beginPath();
      c.moveTo(sx, top + 6);
      c.lineTo(sx + 14, top + depth * 0.48);
      c.lineTo(sx, top + depth * 0.85);
      c.lineTo(sx - 14, top + depth * 0.48);
      c.closePath();
      c.strokeStyle = "rgba(255,240,192,.38)";
      c.lineWidth = 1;
      c.stroke();
    }
    c.restore();

    // Star-silver top bevel & hovering celestial underline arc
    strokePts(
      c,
      [
        [3, top + 0.8],
        [w - 3, top + 0.8],
      ],
      "rgba(246,253,255,.95)",
      2.2,
    );
    strokePts(
      c,
      [
        [18, top + depth * 0.65],
        [w * 0.28, top + depth],
        [w * 0.72, top + depth],
        [w - 18, top + depth * 0.65],
      ],
      "rgba(242,228,176,.55)",
      1.2,
    );
    c.beginPath();
    c.moveTo(w * 0.16, top + depth + 12);
    c.quadraticCurveTo(w * 0.5, top + depth + 24, w * 0.84, top + depth + 12);
    c.strokeStyle = "rgba(176,242,248,.42)";
    c.lineWidth = 1.2;
    c.stroke();

    // Hanging silver-emerald boundary banners beneath terrace wings
    const bannerCount = w > 420 ? 2 : 1;
    for (let b = 0; b < bannerCount; b++) {
      const bx = bannerCount === 1 ? w * 0.76 : b ? w * 0.78 : w * 0.22;
      drawElvenPennant(c, bx, top + depth - 1, 14, 48 + r() * 14, 0.86);
    }
    // Delicate silver-gold corner filigree finials rising slightly on left/right edges
    for (const fx of [14, w - 14]) {
      oval(c, fx, top - 3, 4, 2, "rgba(246,240,198,.75)");
    }
    return;
  }

  // Organic Ancient Bough (both ground trunk & airborne bough branches)
  const isGround = kind === "bough-ground";
  const depth = isGround ? 54 + r() * 24 : 36 + r() * 16;
  const bark = linearGrad(c, 0, top, 0, top + depth, [
    "#475b56",
    "#2c4146",
    "#14252e",
  ]);

  c.beginPath();
  c.moveTo(0, top);
  c.lineTo(w, top);
  c.quadraticCurveTo(w - 4, top + 16, w - 22, top + depth * 0.52);
  let px = w - 22;
  let py = top + depth * 0.52;
  for (let x = w - 58; x > 26; x -= 44 + r() * 28) {
    const ny = top + depth * (0.64 + r() * 0.34);
    c.quadraticCurveTo(px, py, (px + x) * 0.5, (py + ny) * 0.5);
    px = x;
    py = ny;
  }
  c.quadraticCurveTo(px, py, 20, top + depth * 0.5);
  c.quadraticCurveTo(3, top + 18, 0, top);
  c.closePath();
  c.fillStyle = bark;
  c.fill();

  c.save();
  c.clip();
  // Warm golden heartwood & dawn light grazing the upper bark fibers
  const sheen = linearGrad(c, 0, top, w, top + depth, [
    "rgba(232,202,138,.2)",
    "rgba(128,176,162,.06)",
    "rgba(182,226,232,.16)",
  ]);
  c.fillStyle = sheen;
  c.fillRect(0, top, w, depth + 6);

  for (let grain = 0; grain < 4; grain++) {
    const gy = top + 10 + grain * (depth * 0.22);
    c.beginPath();
    c.moveTo(-8, gy);
    c.bezierCurveTo(
      w * 0.28,
      gy - 8 + grain * 2,
      w * 0.68,
      gy + 11,
      w + 8,
      gy - 3,
    );
    c.strokeStyle =
      grain === 0 ? "rgba(236,214,154,.24)" : "rgba(180,210,182,.12)";
    c.lineWidth = grain === 0 ? 2.4 : 1.1;
    c.stroke();
  }

  for (let root = 0; root < Math.ceil(w / 170); root++) {
    const rx = root * 170 + r() * 40;
    c.beginPath();
    c.moveTo(rx - 28, top - 2);
    c.bezierCurveTo(
      rx + 18,
      top + depth * 0.5,
      rx + 56,
      top + depth * 0.3,
      rx + 112,
      top + depth,
    );
    c.strokeStyle = "rgba(146,130,86,.38)";
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = "rgba(236,212,148,.22)";
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.restore();

  // Crisp top walking edge (moss-gold & dew highlight)
  for (let x = 4; x < w - 4; x += 6) {
    oval(
      c,
      x,
      top + 2,
      5 + r() * 4,
      1.5 + r() * 2,
      r() > 0.62 ? "#6ea186" : "#447266",
    );
  }
  strokePts(
    c,
    [
      [3, top + 0.7],
      [w - 3, top + 0.7],
    ],
    "rgba(236,250,204,.92)",
    1.9,
  );

  // Sparse silver-sage leaf clusters & golden buds along bough rim (never obscuring hero footing)
  for (let i = 0; i < Math.ceil(w / 145); i++) {
    const lx = 24 + (i + 0.3) * ((w - 48) / Math.max(1, Math.ceil(w / 145)));
    drawCanopyLeaf(c, lx, top - 1, 18 + r() * 8, 4.2, -0.45, "#84b898");
    drawCanopyLeaf(c, lx + 3, top - 1, -14 - r() * 6, 3.6, 0.4, "#a2cf9e");
    if (i % 2 === 0) oval(c, lx + 12, top - 5, 2, 2, "rgba(255,228,164,.75)");
  }

  // Hanging aerial tendrils & clear bronze/glass windchimes under the canopy boughs
  const chimeCount = isGround ? Math.ceil(w / 250) : Math.max(2, Math.floor(w / 120));
  for (let k = 0; k < chimeCount; k++) {
    const cx = 36 + ((k + 0.45) * (w - 72)) / Math.max(1, chimeCount);
    const anchorY = top + depth * 0.7;
    drawWindchime(
      c,
      cx,
      anchorY - 6,
      isGround ? 26 + (k % 2) * 14 : 22 + (k % 3) * 12,
      isGround ? 12 + (k % 2) * 3 : 10 + (k % 2) * 3,
      { gold: k % 2 === 0, alpha: 0.9, tag: k % 2 === 1 || !isGround, sway: 0.3 },
    );
  }

  const tendrilCount = Math.floor(w / 185);
  for (let t = 0; t < tendrilCount; t++) {
    const tx = 48 + t * 185 + r() * 45;
    const len = 34 + r() * 46;
    c.beginPath();
    c.moveTo(tx, top + depth * 0.65);
    c.bezierCurveTo(
      tx - 10,
      top + depth * 0.65 + len * 0.4,
      tx + 12,
      top + depth * 0.65 + len * 0.7,
      tx - 4,
      top + depth * 0.65 + len,
    );
    c.strokeStyle = "rgba(86,126,112,.55)";
    c.lineWidth = 1.3;
    c.stroke();
  }
}

/**
 * Draw real-time wind-reactive cloud sea drifts, overhead swinging chime curtains,
 * and "lower-dew / upper-stars" atmosphere when inside Room 4.
 */
export function drawCanopyLiveAtmosphere(
  g: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  windDir: number,
  reduced: boolean,
  inCombat: boolean,
) {
  const worldW = cam.width / cam.zoom;
  const worldH = cam.height / cam.zoom;
  const t = reduced ? 0 : clock;
  const dir = windDir < 0 ? -1 : 1;
  const combatFade = inCombat ? 0.52 : 1;

  // 1. Drifting dawn cloud-sea billows hugging the bottom horizon
  const cloudY = cam.scrollY + worldH * 0.92;
  for (let i = 0; i < 6; i++) {
    const span = worldW + 320;
    const drift =
      ((((i * 230 + t * dir * (18 + (i % 3) * 7) - cam.scrollX * 0.16) %
        span) +
        span) %
        span) -
      160;
    const cy = cloudY + (i % 3) * 18 + Math.sin(t * 0.45 + i) * 5;
    g.fillStyle(i % 2 === 0 ? 0xeef5ef : 0xf9e9cb, 0.085 * combatFade);
    g.fillEllipse(cam.scrollX + drift, cy, 240 + (i % 3) * 55, 36 + (i % 2) * 12);
    g.fillStyle(0xffffff, 0.045 * combatFade);
    g.fillEllipse(cam.scrollX + drift + dir * 24, cy - 8, 150, 18);
  }

  // 2. Live overhead windchime strands swinging visibly with the floral breeze
  const chimeTop = cam.scrollY - 6;
  for (let i = 0; i < 7; i++) {
    const span = worldW + 260;
    const anchorOffset =
      ((((i * 195 - cam.scrollX * 0.28) % span) + span) % span) - 130;
    const ax = cam.scrollX + anchorOffset;
    const len = 46 + (i % 3) * 20;
    const sway = dir * (0.2 + Math.sin(t * 1.9 + i * 0.9) * 0.1);
    const bx = ax + Math.sin(sway) * len;
    const by = chimeTop + Math.cos(sway) * len;
    const gold = i % 2 === 0;

    g.lineStyle(1, 0xe8d9aa, 0.48 * combatFade);
    g.lineBetween(ax, chimeTop, bx, by);

    g.fillStyle(gold ? 0xffdf99 : 0xaef2ec, 0.16 * combatFade);
    g.fillCircle(bx, by + 6, 13);
    g.fillStyle(gold ? 0xf7dca2 : 0xbceef0, 0.45 * combatFade);
    g.fillTriangle(bx, by - 2, bx - 6, by + 11, bx + 6, by + 11);
    g.lineStyle(0.9, 0xfff3d0, 0.55 * combatFade);
    g.lineBetween(bx, by + 10, bx + dir * 2, by + 20);
  }

  // 3. Stratified sky particles: upper starlight motes & lower silver-emerald drifting leaves
  for (let i = 0; i < 12; i++) {
    const sx =
      cam.scrollX +
      ((((i * 139 + t * dir * 9 - cam.scrollX * 0.1) % (worldW + 80)) +
        (worldW + 80)) %
        (worldW + 80)) -
      40;
    const sy =
      cam.scrollY + worldH * (0.06 + ((i * 37) % 34) / 100) + Math.sin(t * 0.8 + i) * 5;
    const twinkle = 0.25 + 0.25 * Math.sin(t * 2.4 + i * 1.7);
    g.fillStyle(i % 3 === 0 ? 0xffeeb8 : 0xd6f4ff, twinkle * combatFade);
    g.fillCircle(sx, sy, i % 4 === 0 ? 2 : 1.2);
  }
  for (let i = 0; i < 8; i++) {
    const lx =
      cam.scrollX +
      ((((i * 173 + t * dir * 28 - cam.scrollX * 0.22) % (worldW + 100)) +
        (worldW + 100)) %
        (worldW + 100)) -
      50;
    const ly =
      cam.scrollY + worldH * (0.64 + ((i * 29) % 28) / 100) + Math.cos(t * 1.1 + i) * 10;
    g.fillStyle(i % 2 === 0 ? 0xaee6ca : 0xf4dca8, 0.24 * combatFade);
    g.fillEllipse(lx, ly, 6, 2.2);
  }
}
