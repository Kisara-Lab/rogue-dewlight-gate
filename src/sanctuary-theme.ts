import type Phaser from "phaser";

type C = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const FINAL_ARENA_MIN_X = 32200;
const FINAL_ARENA_MAX_X = 33200;

export type SanctuaryPlatformKind =
  | "garden-walkway"
  | "intertwined-bough"
  | "ivory-terrace";

/**
 * Classify Room 5 platforms into grounded ivory garden walkways,
 * intertwined blooming bough bridges (~70%), and ivory planter terraces (~30%).
 */
export function sanctuaryPlatformKind(p: {
  room?: number;
  x: number;
  y: number;
  w: number;
  moving?: boolean;
}): SanctuaryPlatformKind {
  if (p.y >= 1080) return "garden-walkway";
  if (
    Boolean(p.moving) ||
    p.y <= 300 ||
    (p.x >= FINAL_ARENA_MIN_X &&
      p.x <= FINAL_ARENA_MAX_X &&
      p.y <= 720)
  ) {
    return "ivory-terrace";
  }
  return "intertwined-bough";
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
  g.addColorStop(1, "rgba(255,215,175,0)");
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

function drawEmeraldLeaf(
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
  c.bezierCurveTo(len * 0.24, -wid, len * 0.72, -wid * 0.76, len, 0);
  c.bezierCurveTo(len * 0.66, wid * 0.68, len * 0.18, wid * 0.56, 0, 0);
  c.fillStyle = color;
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.52, -wid * 0.08, len, 0);
  c.strokeStyle = "rgba(246,240,196,.28)";
  c.lineWidth = 0.7;
  c.stroke();
  c.restore();
}

function drawDawnBlossom(
  c: C,
  x: number,
  y: number,
  size: number,
  variant: "gold" | "rose" | "cream" = "rose",
  alpha = 1,
) {
  c.save();
  c.globalAlpha *= alpha;
  const glowCol =
    variant === "gold"
      ? "rgba(255,222,148,.24)"
      : variant === "cream"
        ? "rgba(255,244,210,.22)"
        : "rgba(248,182,196,.22)";
  halo(c, x, y, size * 1.9, glowCol);

  const petals = variant === "cream" ? 6 : 7;
  for (let i = 0; i < petals; i++) {
    const a = (i * TAU) / petals - 0.18;
    const grad = linearGrad(
      c,
      x,
      y,
      x + Math.cos(a) * size,
      y + Math.sin(a) * size,
      variant === "gold"
        ? ["rgba(255,238,186,.62)", "rgba(246,192,126,.34)", "rgba(255,224,180,.06)"]
        : variant === "cream"
          ? ["rgba(255,250,234,.68)", "rgba(232,242,216,.36)", "rgba(216,242,218,.06)"]
          : ["rgba(255,226,204,.64)", "rgba(236,164,186,.38)", "rgba(222,188,214,.06)"],
    );
    oval(
      c,
      x + Math.cos(a) * size * 0.42,
      y + Math.sin(a) * size * 0.42,
      size * 0.56,
      size * 0.22,
      grad,
      a,
    );
  }
  oval(c, x, y, Math.max(1.5, size * 0.14), Math.max(1.5, size * 0.14), "#fff3c2");
  c.restore();
}

function drawHangingGarland(
  c: C,
  x: number,
  topY: number,
  len: number,
  sway = 0,
  alpha = 0.85,
) {
  c.save();
  c.globalAlpha *= alpha;
  c.beginPath();
  c.moveTo(x, topY);
  c.bezierCurveTo(
    x - 9 + sway * 6,
    topY + len * 0.35,
    x + 11 + sway * 10,
    topY + len * 0.72,
    x + sway * 12,
    topY + len,
  );
  c.strokeStyle = "rgba(138,186,142,.72)";
  c.lineWidth = 1.3;
  c.stroke();
  for (let k = 1; k <= 3; k++) {
    const u = k / 3.4;
    const gx = x + Math.sin(k * 1.4) * 4 + sway * (k * 3);
    const gy = topY + len * u;
    drawEmeraldLeaf(c, gx, gy, k % 2 ? 9 : -9, 3, k % 2 ? -0.4 : 0.4, "rgba(116,174,132,.75)");
  }
  drawDawnBlossom(
    c,
    x + sway * 12,
    topY + len,
    6.5,
    Math.abs(Math.round(x)) % 2 === 0 ? "gold" : "rose",
    0.95,
  );
  c.restore();
}

function drawRoseWindowHalo(c: C, x: number, y: number, r: number, alpha = 0.45) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = "rgba(255,232,178,.72)";
  c.lineWidth = 1.8;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  c.lineWidth = 0.9;
  c.strokeStyle = "rgba(248,196,196,.55)";
  c.beginPath();
  c.arc(x, y, r * 0.72, 0, TAU);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.strokeStyle = i % 2 ? "rgba(255,226,166,.34)" : "rgba(245,194,204,.34)";
    c.lineWidth = 1;
    c.stroke();
    oval(
      c,
      x + Math.cos(a) * r * 0.56,
      y + Math.sin(a) * r * 0.56,
      r * 0.24,
      r * 0.08,
      i % 2 ? "rgba(255,220,168,.24)" : "rgba(244,186,204,.22)",
      a,
    );
  }
  c.restore();
}

/** Paint the dawn mountain-ridge sky where morning light finally cresting over the garden breaks through. */
export function paintSanctuaryDawnSky(c: C) {
  const r = rng(905);
  const w = 1600;
  const h = 1000;

  // Receding plum zenith for crisp foreground contrast -> rose dawn -> sunrise amber over mountain ridge
  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#28203d",
    "#674765",
    "#b87877",
    "#e8ad7a",
    "#fae0b4",
  ]);
  c.fillRect(0, 0, w, h);

  // Subtle fading pre-dawn stars in the topmost plum zenith only
  for (let i = 0; i < 65; i++) {
    const sx = r() * w;
    const sy = 16 + Math.pow(r(), 1.4) * 210;
    oval(c, sx, sy, 0.9, 0.9, "rgba(255,244,218,.42)");
  }

  // Rising Morning Sun cresting behind the mountain ridge (x ~ 1150, y ~ 625)
  const sunX = 1150;
  const sunY = 635;
  halo(c, sunX, sunY, 640, "rgba(255,222,158,.46)");
  halo(c, sunX, sunY, 310, "rgba(255,240,194,.48)");
  halo(c, 440, 440, 440, "rgba(242,172,188,.2)");

  const sunDisk = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 92);
  sunDisk.addColorStop(0, "#fff8e0");
  sunDisk.addColorStop(0.65, "rgba(255,226,162,.82)");
  sunDisk.addColorStop(1, "rgba(255,212,148,0)");
  oval(c, sunX, sunY, 92, 92, sunDisk);

  // Warm rose & gold dawn cloud ribbons drifting above the mountains
  for (let i = 0; i < 7; i++) {
    const cx = 140 + i * 240;
    const cy = 270 + (i % 2 ? 48 : -22) + Math.sin(i * 1.3) * 28;
    oval(
      c,
      cx,
      cy,
      155 + (i % 3) * 32,
      20,
      i % 2 ? "rgba(255,222,174,.14)" : "rgba(246,184,196,.12)",
    );
    oval(c, cx + 45, cy + 7, 100, 12, "rgba(255,244,212,.11)");
  }

  // Layered Sunrise Mountain Ridges across the horizon (y: 590..870)
  const ridgeConfigs: [number, number, string, string][] = [
    [625, 0.9, "rgba(116,74,88,.44)", "rgba(255,216,162,.42)"],
    [705, 1.8, "rgba(92,62,78,.56)", "rgba(255,228,176,.5)"],
    [790, 3.1, "rgba(62,56,64,.66)", "rgba(244,224,174,.34)"],
  ];
  ridgeConfigs.forEach(([baseY, phase, fill, rim], idx) => {
    const pts: [number, number][] = [];
    for (let x = -40; x <= w + 40; x += 28) {
      const peak =
        Math.sin(x / (220 - idx * 25) + phase) * (58 - idx * 8) +
        Math.cos(x / 92 + phase * 1.7) * (24 - idx * 4) +
        Math.sin(x / 46 + phase) * 8;
      pts.push([x, baseY - Math.abs(peak) * 0.85]);
    }
    c.beginPath();
    c.moveTo(-40, h);
    pts.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(w + 40, h);
    c.closePath();
    c.fillStyle = fill;
    c.fill();

    // Sunlit ridge crest highlight catching sunrise light
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = rim;
    c.lineWidth = idx === 2 ? 1.4 : 2;
    c.stroke();
  });

  // Soft sunlit dawn orchard mist along the base of the valley
  c.fillStyle = linearGrad(c, 0, 810, 0, h, [
    "rgba(252,226,184,.08)",
    "rgba(246,214,178,.28)",
    "rgba(218,226,204,.35)",
  ]);
  c.fillRect(0, 810, w, 190);
}

/** Paint paired living boughs curving inward to weave Gothic botanical cathedral domes overhead. */
export function paintSanctuaryCathedralMidground(c: C) {
  const r = rng(1216);
  for (let bay = 0; bay < 3; bay++) {
    const centerX = 300 + bay * 600;
    const archPeakY = 75 + (bay % 2) * 32;

    // Two paired living trunks growing from opposite flanks and clasping overhead in a Gothic vault
    for (const side of [-1, 1]) {
      const baseX = centerX + side * 255;
      const midCtrlX = centerX + side * 225;
      const apexCrossX = centerX - side * 52;

      c.beginPath();
      c.moveTo(baseX, 1020);
      c.bezierCurveTo(
        midCtrlX,
        640,
        centerX + side * 140,
        245,
        apexCrossX,
        archPeakY + 35,
      );
      c.strokeStyle = side < 0 ? "rgba(64,56,64,.58)" : "rgba(74,64,66,.54)";
      c.lineWidth = 26;
      c.lineCap = "round";
      c.stroke();

      // Sunlit dawn rim on inner edge of the arch
      c.strokeStyle = "rgba(244,216,158,.32)";
      c.lineWidth = 1.6;
      c.stroke();

      // Secondary braided inner rib curving gently upward to meet partner branch
      c.beginPath();
      c.moveTo(baseX - side * 22, 1020);
      c.bezierCurveTo(
        baseX - side * 46,
        720,
        centerX + side * 90,
        340,
        centerX + side * 6,
        archPeakY + 12,
      );
      c.strokeStyle = "rgba(82,114,88,.48)";
      c.lineWidth = 12;
      c.stroke();

      // Lush emerald foliage & blossoms climbing the arch vault (focused above y ~ 480)
      for (let k = 0; k < 6; k++) {
        const u = k / 5;
        const lx = baseX - side * (u * u * 235);
        const ly = 560 - u * (560 - archPeakY - 25);
        drawEmeraldLeaf(
          c,
          lx,
          ly,
          -side * (66 + (k % 3) * 18),
          15,
          -side * 0.36,
          k % 2 ? "rgba(104,158,120,.36)" : "rgba(136,184,132,.34)",
        );
        if (k >= 2) {
          drawDawnBlossom(
            c,
            lx - side * 18,
            ly + 12,
            13 + (k % 2) * 5,
            k % 2 ? "rose" : "gold",
            0.78,
          );
        }
      }
    }

    // Luminous floral clasp at cathedral vault keystone + hanging flower garlands
    drawDawnBlossom(c, centerX, archPeakY + 36, 26, "gold", 0.9);
    drawDawnBlossom(c, centerX - 24, archPeakY + 52, 18, "rose", 0.85);
    drawDawnBlossom(c, centerX + 26, archPeakY + 48, 17, "cream", 0.85);
    for (let g = -1; g <= 1; g++) {
      drawHangingGarland(
        c,
        centerX + g * 88,
        archPeakY + 62 + Math.abs(g) * 32,
        75 + (1 - Math.abs(g)) * 45 + r() * 25,
        0.15,
        0.72,
      );
    }
  }
}

/** Paint warm sunrise amber & blush-rose diagonal sunbeams streaming through the flower cathedral. */
export function paintSanctuaryGodRays(c: C) {
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * 260;
    const topW = 68 + (i % 3) * 28;
    const botW = topW + 190;
    const tint =
      i % 2 === 0 ? "rgba(255,222,148,.16)" : "rgba(248,186,196,.095)";
    const g = c.createLinearGradient(x, 0, x - 220, 1000);
    g.addColorStop(0, tint);
    g.addColorStop(0.66, tint.replace(/\.[\d]+\)$/, ".032)"));
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.beginPath();
    c.moveTo(x - topW * 0.5, 0);
    c.lineTo(x + topW * 0.5, 0);
    c.lineTo(x - 210 + botW * 0.5, 1000);
    c.lineTo(x - 210 - botW * 0.5, 1000);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
}

/** Paint upper-corner overarching intertwined flowering boughs framing the Sanctuary cleanly. */
export function paintSanctuaryForeground(c: C) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 0 : 1000, 0);
    c.scale(side < 0 ? 1 : -1, 1);
    c.beginPath();
    c.moveTo(-25, 118);
    c.bezierCurveTo(64, 58, 178, 28, 285, -18);
    c.strokeStyle = "#2c3f3d";
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = "rgba(244,218,162,.42)";
    c.lineWidth = 1.1;
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const lx = 18 + i * 40;
      const ly = 86 - i * 13;
      drawEmeraldLeaf(c, lx, ly, 62, 13, 0.34, "rgba(44,86,68,.78)");
      drawEmeraldLeaf(c, lx - 6, ly + 8, 44, 10, 0.72, "rgba(74,124,88,.66)");
    }
    drawDawnBlossom(c, 92, 62, 16, "rose", 0.88);
    drawDawnBlossom(c, 166, 36, 13, "gold", 0.86);
    drawHangingGarland(c, 132, 46, 56, 0.12, 0.82);
    c.restore();
  }
}

/** Paint Room 5's monumental background vista: paired embracing boughs framing a stained-glass rose window. */
export function paintSanctuaryVista(c: C) {
  c.save();
  c.translate(500, 820);

  // Twin thick ancient branches sweeping inward and intertwining high overhead into a cathedral arch
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(side * 255, 25);
    c.bezierCurveTo(side * 275, -245, side * 165, -525, -side * 38, -685);
    c.strokeStyle = "rgba(68,66,64,.62)";
    c.lineWidth = 30;
    c.lineCap = "round";
    c.stroke();
    c.strokeStyle = "rgba(245,214,154,.44)";
    c.lineWidth = 1.6;
    c.stroke();

    c.beginPath();
    c.moveTo(side * 222, 25);
    c.bezierCurveTo(side * 195, -210, side * 120, -455, side * 16, -630);
    c.strokeStyle = "rgba(86,126,92,.48)";
    c.lineWidth = 13;
    c.stroke();

    for (let i = 0; i < 6; i++) {
      drawEmeraldLeaf(
        c,
        side * (230 - i * 32),
        -120 - i * 86,
        -side * 125,
        24,
        -side * 0.42,
        "rgba(122,174,126,.32)",
      );
      if (i >= 2) {
        drawDawnBlossom(
          c,
          side * (205 - i * 32),
          -125 - i * 86,
          17,
          i % 2 ? "rose" : "gold",
          0.72,
        );
      }
    }
  }

  // Luminous botanical stained-glass rose window nestled in the clasping canopy arch
  halo(c, 0, -460, 220, "rgba(255,222,158,.24)");
  drawRoseWindowHalo(c, 0, -460, 146, 0.56);
  drawDawnBlossom(c, 0, -645, 34, "gold", 0.9);
  for (let i = -2; i <= 2; i++) {
    drawHangingGarland(
      c,
      i * 68,
      -575 + Math.abs(i) * 34,
      86 + (2 - Math.abs(i)) * 22,
      0.1,
      0.74,
    );
  }
  c.restore();
}

/** Paint Room 5's mid-distance architecture: ivory cloister plinth & twin vines braided into a blossom pergola. */
export function paintSanctuaryArcade(c: C) {
  c.save();
  c.translate(450, 585);

  // Carved warm ivory-limestone fountain/planter terrace plinth
  for (let step = 2; step >= 0; step--) {
    oval(
      c,
      0,
      step * 8,
      270 + step * 18,
      24 + step * 3,
      step === 0 ? "rgba(242,228,194,.3)" : "rgba(148,128,116,.34)",
    );
    c.beginPath();
    c.ellipse(0, step * 8, 270 + step * 18, 24 + step * 3, 0, Math.PI, TAU);
    c.strokeStyle = "rgba(255,238,196,.42)";
    c.lineWidth = 1.1;
    c.stroke();
  }

  // Twin ivory cloister pillars with embracing braided flowering vines arching together overhead
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(side * 195, -4);
    c.lineTo(side * 195, -245);
    c.bezierCurveTo(side * 190, -370, side * 95, -430, -side * 16, -452);
    c.strokeStyle = "rgba(232,222,202,.46)";
    c.lineWidth = 14;
    c.lineCap = "round";
    c.stroke();
    c.strokeStyle = "rgba(255,246,216,.55)";
    c.lineWidth = 1.2;
    c.stroke();

    // Living flowering boughs winding around the ivory columns to clasp at apex
    c.beginPath();
    c.moveTo(side * 220, -4);
    c.bezierCurveTo(side * 165, -145, side * 235, -310, side * 6, -458);
    c.strokeStyle = "rgba(86,126,92,.68)";
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = "rgba(234,218,158,.4)";
    c.lineWidth = 1.1;
    c.stroke();

    for (let n = 0; n < 4; n++) {
      drawEmeraldLeaf(
        c,
        side * (198 - n * 24),
        -125 - n * 72,
        -side * 72,
        16,
        -side * 0.45,
        "rgba(128,178,124,.38)",
      );
    }
  }

  // Hanging dew-blossom sanctuary lanterns inside the embracing pergola
  drawRoseWindowHalo(c, 0, -325, 76, 0.36);
  drawDawnBlossom(c, 0, -456, 28, "gold", 0.92);
  for (const gx of [-115, 0, 115]) {
    const topY = gx === 0 ? -420 : -365;
    drawHangingGarland(c, gx, topY, gx === 0 ? 128 : 96, 0.08, 0.85);
  }
  c.restore();
}

/** Paint the warm dawn-rose & gold blooming bud charm suspended in Dreamscape. */
export function paintSanctuaryBlossomCharm(c: C) {
  c.save();
  drawHangingGarland(c, 48, 8, 66, 0.08, 0.95);
  drawDawnBlossom(c, 48, 76, 22, "gold", 0.95);
  c.restore();
}

/** Paint Room 5's sunlit ivory walkways, braided flowering bough bridges, and sculpted planter terraces. */
export function paintSanctuaryPlatform(
  c: C,
  w: number,
  seed: number,
  kind: SanctuaryPlatformKind,
) {
  const r = rng(seed);
  const top = 100;

  if (kind === "ivory-terrace") {
    const depth = 34 + r() * 10;
    const ivory = linearGrad(c, 0, top, 0, top + depth, [
      "#efe5cf",
      "#b7a796",
      "#554c54",
    ]);
    c.beginPath();
    c.moveTo(4, top);
    c.lineTo(w - 4, top);
    c.lineTo(w - 16, top + depth * 0.64);
    c.lineTo(w * 0.74, top + depth);
    c.lineTo(w * 0.26, top + depth);
    c.lineTo(16, top + depth * 0.64);
    c.closePath();
    c.fillStyle = ivory;
    c.fill();

    // Carved gold botanical arch inlays inside the ivory terrace
    c.save();
    c.clip();
    const glowWash = linearGrad(c, 0, top, w, top + depth, [
      "rgba(255,242,204,.24)",
      "rgba(246,196,184,.12)",
      "rgba(255,232,172,.22)",
    ]);
    c.fillStyle = glowWash;
    c.fillRect(0, top, w, depth + 4);
    for (let ax = 36; ax < w - 36; ax += 62) {
      c.beginPath();
      c.arc(ax, top + depth * 0.85, 18, Math.PI, TAU);
      c.strokeStyle = "rgba(232,192,118,.48)";
      c.lineWidth = 1.3;
      c.stroke();
    }
    c.restore();

    strokePts(
      c,
      [
        [3, top + 0.8],
        [w - 3, top + 0.8],
      ],
      "rgba(255,250,232,.96)",
      2.2,
    );
    strokePts(
      c,
      [
        [16, top + depth * 0.64],
        [w * 0.26, top + depth],
        [w * 0.74, top + depth],
        [w - 16, top + depth * 0.64],
      ],
      "rgba(255,222,158,.58)",
      1.3,
    );

    // Corner rose blossoms & hanging blossom garlands beneath the ivory planter slab
    for (const fx of [18, w - 18]) {
      drawDawnBlossom(c, fx, top - 3, 7, "rose", 0.9);
    }
    const gCount = Math.max(2, Math.floor(w / 170));
    for (let i = 0; i < gCount; i++) {
      const gx = 48 + ((i + 0.5) * (w - 96)) / gCount;
      drawHangingGarland(c, gx, top + depth - 1, 26 + (i % 2) * 14, 0.1, 0.86);
    }
    return;
  }

  if (kind === "garden-walkway") {
    const depth = 62 + r() * 20;
    const stone = linearGrad(c, 0, top, 0, top + depth, [
      "#cfc4ae",
      "#7d776e",
      "#30333a",
    ]);
    c.beginPath();
    c.moveTo(0, top);
    c.lineTo(w, top);
    c.quadraticCurveTo(w - 5, top + 20, w - 20, top + depth * 0.54);
    let px = w - 20;
    let py = top + depth * 0.54;
    for (let x = w - 58; x > 28; x -= 46 + r() * 28) {
      const ny = top + depth * (0.68 + r() * 0.28);
      c.quadraticCurveTo(px, py, (px + x) * 0.5, (py + ny) * 0.5);
      px = x;
      py = ny;
    }
    c.quadraticCurveTo(px, py, 18, top + depth * 0.5);
    c.quadraticCurveTo(3, top + 18, 0, top);
    c.closePath();
    c.fillStyle = stone;
    c.fill();

    c.save();
    c.clip();
    const sunlight = linearGrad(c, 0, top, w, top + depth, [
      "rgba(255,232,178,.24)",
      "rgba(244,198,176,.08)",
      "rgba(255,222,162,.2)",
    ]);
    c.fillStyle = sunlight;
    c.fillRect(0, top, w, depth + 8);

    // Subtle limestone masonry courses + intertwining golden-emerald roots
    for (let bx = 45; bx < w - 20; bx += 96) {
      strokePts(
        c,
        [
          [bx, top + 4],
          [bx, top + 24],
        ],
        "rgba(96,88,80,.35)",
        1.1,
      );
    }
    for (let vine = 0; vine < Math.ceil(w / 180); vine++) {
      const vx = vine * 180 + r() * 40;
      c.beginPath();
      c.moveTo(vx - 30, top - 2);
      c.bezierCurveTo(
        vx + 22,
        top + depth * 0.45,
        vx + 64,
        top + depth * 0.25,
        vx + 128,
        top + depth,
      );
      c.strokeStyle = "rgba(86,128,90,.46)";
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = "rgba(246,216,154,.3)";
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.restore();

    // Sunlit moss-gold walkway top rim & small blooming sanctuary flowers
    for (let x = 4; x < w - 4; x += 6) {
      oval(
        c,
        x,
        top + 2,
        5 + r() * 4,
        1.5 + r() * 1.8,
        r() > 0.58 ? "#88b482" : "#5e8f70",
      );
    }
    strokePts(
      c,
      [
        [3, top + 0.7],
        [w - 3, top + 0.7],
      ],
      "rgba(255,244,206,.94)",
      2,
    );

    const flowerSteps = Math.max(2, Math.floor(w / 150));
    for (let i = 0; i < flowerSteps; i++) {
      const fx = 34 + ((i + 0.4) * (w - 68)) / flowerSteps;
      drawEmeraldLeaf(c, fx, top - 1, 16, 4, -0.4, "#79b280");
      drawEmeraldLeaf(c, fx + 2, top - 1, -14, 3.6, 0.42, "#9ec98e");
      drawDawnBlossom(
        c,
        fx + (i % 2 ? 10 : -8),
        top - 6,
        6.5 + (i % 2) * 2,
        i % 3 === 0 ? "gold" : i % 3 === 1 ? "rose" : "cream",
        0.88,
      );
    }

    const hangSteps = Math.max(2, Math.floor(w / 240));
    for (let i = 0; i < hangSteps; i++) {
      const hx = 44 + ((i + 0.5) * (w - 88)) / hangSteps;
      drawHangingGarland(c, hx, top + depth * 0.72, 28 + (i % 2) * 14, 0.08, 0.85);
    }
    return;
  }

  // "intertwined-bough": twin braided living boughs weaving together into a flowering bridge
  const depth = 38 + r() * 16;
  const wood = linearGrad(c, 0, top, 0, top + depth, [
    "#736858",
    "#4e4f4c",
    "#262d32",
  ]);
  c.beginPath();
  c.moveTo(0, top);
  c.lineTo(w, top);
  c.quadraticCurveTo(w - 6, top + 14, w - 22, top + depth * 0.52);
  let px = w - 22;
  let py = top + depth * 0.52;
  for (let x = w - 54; x > 28; x -= 42 + r() * 24) {
    const ny = top + depth * (0.64 + r() * 0.32);
    c.quadraticCurveTo(px, py, (px + x) * 0.5, (py + ny) * 0.5);
    px = x;
    py = ny;
  }
  c.quadraticCurveTo(px, py, 20, top + depth * 0.5);
  c.quadraticCurveTo(4, top + 15, 0, top);
  c.closePath();
  c.fillStyle = wood;
  c.fill();

  c.save();
  c.clip();
  // Two intertwined sinusoidal vine-bough strands visibly weaving from left and right
  for (const strand of [0, 1]) {
    c.beginPath();
    c.moveTo(-8, top + 12 + strand * 14);
    for (let x = 0; x <= w + 12; x += 22) {
      const weaveY =
        top +
        depth * 0.45 +
        Math.sin((x / 52) + strand * Math.PI + seed) * (depth * 0.28);
      c.lineTo(x, weaveY);
    }
    c.strokeStyle =
      strand === 0 ? "rgba(116,164,108,.62)" : "rgba(218,176,124,.46)";
    c.lineWidth = strand === 0 ? 7 : 5.5;
    c.stroke();
    c.strokeStyle = "rgba(255,238,192,.36)";
    c.lineWidth = 1.1;
    c.stroke();
  }
  c.restore();

  for (let x = 4; x < w - 4; x += 6) {
    oval(
      c,
      x,
      top + 2,
      5 + r() * 4,
      1.5 + r() * 1.8,
      r() > 0.55 ? "#87b580" : "#5e916f",
    );
  }
  strokePts(
    c,
    [
      [3, top + 0.7],
      [w - 3, top + 0.7],
    ],
    "rgba(255,244,202,.92)",
    1.9,
  );

  const tufts = Math.max(2, Math.floor(w / 120));
  for (let i = 0; i < tufts; i++) {
    const lx = 26 + ((i + 0.4) * (w - 52)) / tufts;
    drawEmeraldLeaf(c, lx, top - 1, 17, 4.2, -0.42, "#80b682");
    drawEmeraldLeaf(c, lx + 2, top - 1, -14, 3.6, 0.42, "#a2cc94");
    drawDawnBlossom(
      c,
      lx + (i % 2 ? 11 : -9),
      top - 6,
      7 + (i % 2) * 2,
      i % 2 === 0 ? "rose" : "gold",
      0.9,
    );
    if (i % 2 === 0 || tufts <= 3) {
      drawHangingGarland(
        c,
        lx + 6,
        top + depth * 0.68,
        24 + (i % 2) * 14,
        0.1,
        0.88,
      );
    }
  }
}

/** Paint drifting sunrise petals, cathedral pollen motes, and gentle dawn mist glow in Room 5. */
export function drawSanctuaryLiveAtmosphere(
  g: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  reduced: boolean,
  inCombat: boolean,
) {
  const worldW = cam.width / cam.zoom;
  const worldH = cam.height / cam.zoom;
  const t = reduced ? 0 : clock;
  const fade = inCombat ? 0.48 : 1;

  // 1. Warm sunrise mist glow gently hugging the garden base
  const mistY = cam.scrollY + worldH * 0.91;
  for (let i = 0; i < 4; i++) {
    const span = worldW + 260;
    const mx =
      ((((i * 290 + t * 14 - cam.scrollX * 0.14) % span) + span) % span) - 130;
    g.fillStyle(i % 2 === 0 ? 0xffdfc2 : 0xfad2d8, 0.065 * fade);
    g.fillEllipse(cam.scrollX + mx, mistY + (i % 2) * 18, 250, 38);
  }

  // 2. Drifting blush-rose & dawn-gold petals carried across the cathedral arches
  for (let i = 0; i < 14; i++) {
    const px =
      cam.scrollX +
      ((((i * 149 + t * 22 + Math.sin(t * 0.6 + i) * 28 - cam.scrollX * 0.25) %
        (worldW + 100)) +
        (worldW + 100)) %
        (worldW + 100)) -
      50;
    const py =
      cam.scrollY +
      ((((i * 89 - t * 10 + Math.cos(t * 0.8 + i) * 16 - cam.scrollY * 0.12) %
        (worldH + 80)) +
        (worldH + 80)) %
        (worldH + 80)) -
      40;
    g.fillStyle(
      i % 3 === 0 ? 0xffe4ad : i % 3 === 1 ? 0xffcad4 : 0xfaf2d6,
      0.34 * fade,
    );
    g.fillEllipse(
      px,
      py,
      5.5 + Math.sin(t * 1.4 + i) * 1.8,
      2.4 + Math.cos(t * 1.1 + i) * 0.8,
    );
  }

  // 3. Soft golden sunrise pollen sparkles suspended under the canopy arches
  for (let i = 0; i < 12; i++) {
    const gx =
      cam.scrollX +
      ((((i * 179 + t * 7 - cam.scrollX * 0.12) % (worldW + 80)) +
        (worldW + 80)) %
        (worldW + 80)) -
      40;
    const gy =
      cam.scrollY +
      worldH * (0.14 + ((i * 31) % 62) / 100) +
      Math.sin(t * 0.9 + i) * 8;
    const twinkle = 0.28 + 0.22 * Math.sin(t * 2.1 + i);
    g.fillStyle(0xffe7ab, twinkle * fade);
    g.fillCircle(gx, gy, i % 3 === 0 ? 2 : 1.3);
  }
}
