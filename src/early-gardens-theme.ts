import type Phaser from "phaser";

type C = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const VIEW_GROUND_Y = 1100;

export type GreenhousePlatformKind =
  | "greenhouse-floor"
  | "leaf-cradle"
  | "glass-catwalk";

/** Partition Room 3 platforms: ground stone bed, living leaf cradles (`moving`), and ironwork catwalks. */
export function greenhousePlatformKind(p: {
  room?: number;
  x: number;
  y: number;
  w: number;
  moving?: boolean;
}): GreenhousePlatformKind {
  if (p.y >= 1080) return "greenhouse-floor";
  if (p.moving) return "leaf-cradle";
  return "glass-catwalk";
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
  g.addColorStop(1, "rgba(180,220,210,0)");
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

function drawLeaf(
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
  c.bezierCurveTo(len * 0.66, wid * 0.66, len * 0.2, wid * 0.56, 0, 0);
  c.fillStyle = color;
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.52, -wid * 0.08, len, 0);
  c.strokeStyle = "rgba(225,240,196,.25)";
  c.lineWidth = 0.7;
  c.stroke();
  c.restore();
}

function drawSwordFern(
  c: C,
  x: number,
  y: number,
  height: number,
  lean: number,
  color: string,
  highlight = "rgba(184,232,190,.28)",
) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.lineWidth = Math.max(1.2, height * 0.025);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(lean * 0.25, -height * 0.58, lean, -height);
  c.stroke();

  const pairs = Math.max(6, Math.floor(height / 14));
  for (let i = 1; i < pairs; i++) {
    const u = i / pairs;
    const bx = lean * u * u;
    const by = -height * u;
    const bladeLen = height * 0.26 * Math.sin(u * Math.PI * 0.92 + 0.15);
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(
        bx + side * bladeLen * 0.65,
        by - bladeLen * 0.34,
        bx + side * bladeLen,
        by - bladeLen * 0.18,
      );
      c.quadraticCurveTo(
        bx + side * bladeLen * 0.55,
        by + bladeLen * 0.16,
        bx,
        by + 2,
      );
      c.fillStyle = color;
      c.fill();
    }
  }
  c.strokeStyle = highlight;
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(lean * 0.25, -height * 0.58, lean, -height);
  c.stroke();
  c.restore();
}

function drawCrystalShard(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 1,
) {
  c.save();
  c.globalAlpha *= alpha;
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x + w * 0.55, y - h * 0.38);
  c.lineTo(x + w * 0.35, y);
  c.lineTo(x - w * 0.4, y);
  c.lineTo(x - w * 0.5, y - h * 0.45);
  c.closePath();
  c.fillStyle = linearGrad(c, x - w * 0.5, y - h, x + w * 0.5, y, [
    "rgba(220,238,252,.58)",
    "rgba(122,174,210,.22)",
    "rgba(198,158,218,.26)",
  ]);
  c.fill();
  c.strokeStyle = "rgba(212,242,245,.56)";
  c.lineWidth = 1;
  c.stroke();
  strokePts(
    c,
    [
      [x, y - h],
      [x + w * 0.08, y - h * 0.36],
      [x - w * 0.38, y],
    ],
    "rgba(235,228,252,.45)",
    0.9,
  );
  c.restore();
}

function drawRustedIronScroll(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.85,
) {
  c.save();
  c.globalAlpha *= alpha;
  const iron = "#42332f";
  const rust = "rgba(156,96,64,.62)";
  const bars = Math.max(3, Math.floor(w / 24));
  for (let i = 0; i <= bars; i++) {
    const bx = x - w * 0.5 + (i * w) / bars;
    strokePts(
      c,
      [
        [bx, y],
        [bx, y - h],
      ],
      iron,
      2.6,
    );
    strokePts(
      c,
      [
        [bx + 0.8, y - 4],
        [bx + 0.8, y - h + 6],
      ],
      rust,
      0.9,
    );
    // Wrought-iron spear finial
    c.beginPath();
    c.moveTo(bx, y - h - 10);
    c.lineTo(bx + 3.5, y - h - 2);
    c.lineTo(bx, y - h + 3);
    c.lineTo(bx - 3.5, y - h - 2);
    c.closePath();
    c.fillStyle = "#5c4239";
    c.fill();
  }
  for (const railY of [y - h * 0.24, y - h * 0.78]) {
    strokePts(
      c,
      [
        [x - w * 0.5 - 4, railY],
        [x + w * 0.5 + 4, railY],
      ],
      iron,
      2.4,
    );
    strokePts(
      c,
      [
        [x - w * 0.5 - 2, railY - 1],
        [x + w * 0.5 + 2, railY - 1],
      ],
      rust,
      0.8,
    );
  }
  c.restore();
}

function drawLowStoneWall(
  c: C,
  x: number,
  baseY: number,
  w: number,
  h: number,
  alpha = 0.85,
) {
  c.save();
  c.globalAlpha *= alpha;
  const wall = linearGrad(c, x - w * 0.5, baseY - h, x + w * 0.5, baseY, [
    "#57776c",
    "#355250",
    "#1c3439",
  ]);
  c.beginPath();
  c.moveTo(x - w * 0.5, baseY);
  c.lineTo(x - w * 0.48, baseY - h * 0.88);
  c.lineTo(x - w * 0.18, baseY - h);
  c.lineTo(x + w * 0.05, baseY - h * 0.58);
  c.lineTo(x + w * 0.24, baseY - h * 0.82);
  c.lineTo(x + w * 0.49, baseY - h * 0.48);
  c.lineTo(x + w * 0.5, baseY);
  c.closePath();
  c.fillStyle = wall;
  c.fill();
  c.strokeStyle = "rgba(182,216,178,.42)";
  c.lineWidth = 1.2;
  c.stroke();
  for (let row = 1; row < 3; row++) {
    const sy = baseY - (row * h) / 3;
    strokePts(
      c,
      [
        [x - w * 0.42, sy],
        [x + w * 0.36, sy],
      ],
      "rgba(20,38,42,.38)",
      1.1,
    );
  }
  c.restore();
}

/* -------------------------------------------------------------------------- */
/*  ROOM 0: 露水门廊 (Dew Porch — lowland orchard gate, stone steps, rusted iron) */
/* -------------------------------------------------------------------------- */

/** Paint the calm misty lowland orchard valley sky (zero sky-islands or aerial waterfalls). */
export function paintPorchSky(c: C) {
  const r = rng(101);
  const w = 1600;
  const h = 1000;

  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#1c3740",
    "#3e6865",
    "#7ca794",
    "#b8ceaf",
  ]);
  c.fillRect(0, 0, w, h);

  halo(c, 1140, 235, 480, "rgba(255,230,178,.36)");
  halo(c, 360, 520, 440, "rgba(176,225,198,.2)");

  // Soft pre-sunrise moon/dawn halo veiled in valley mist
  const orb = c.createRadialGradient(1140, 225, 2, 1140, 235, 58);
  orb.addColorStop(0, "#fff5db");
  orb.addColorStop(0.85, "#e2dcc0");
  orb.addColorStop(1, "rgba(232,226,192,0)");
  oval(c, 1140, 235, 58, 58, orb);

  // Quiet mist bands over the orchard slope
  for (let i = 0; i < 6; i++) {
    oval(
      c,
      200 + i * 260,
      310 + (i % 2) * 42,
      150 + (i % 3) * 30,
      20,
      "rgba(218,238,214,.09)",
    );
  }

  // Rolling lowland orchard hillsides (grounded, NOT sky islands)
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath();
    c.moveTo(-20, h);
    for (let x = -20; x <= w + 40; x += 28) {
      const hillY =
        595 +
        layer * 85 +
        Math.sin(x / (230 - layer * 25) + layer * 1.8) * 48 +
        Math.cos(x / 105) * 14;
      c.lineTo(x, hillY);
    }
    c.lineTo(w + 40, h);
    c.closePath();
    c.fillStyle = [
      "rgba(78,124,114,.32)",
      "rgba(52,98,92,.44)",
      "rgba(31,71,69,.56)",
    ][layer];
    c.fill();
  }

  // Distant grounded low orchard stone walls nestled along mid-hillside (above walkable deck)
  for (let i = 0; i < 4; i++) {
    const wx = 190 + i * 380;
    const wy = 575 + (i % 2) * 28;
    drawLowStoneWall(c, wx, wy, 145, 38, 0.3);
  }

  for (let i = 0; i < 95; i++) {
    oval(
      c,
      r() * w,
      40 + r() * 520,
      0.8 + r() * 0.7,
      0.8 + r() * 0.7,
      "rgba(248,242,206,.34)",
    );
  }
}

/** Paint lush lowland fruit-orchard trees, curving boughs, and misty porch garden arches. */
export function paintPorchMidground(c: C) {
  const r = rng(108);
  for (let n = 0; n < 6; n++) {
    const x = 110 + n * 305;
    // Gnarled lowland orchard trunk supporting broad, lush leafy canopies
    c.beginPath();
    c.moveTo(x - 24, 1020);
    c.bezierCurveTo(x + 18, 820, x - 16, 610, x + 22, 430);
    c.strokeStyle = "rgba(38,76,78,.48)";
    c.lineWidth = 26;
    c.lineCap = "round";
    c.stroke();
    c.strokeStyle = "rgba(182,212,166,.18)";
    c.lineWidth = 1.2;
    c.stroke();

    for (let b = 0; b < 5; b++) {
      const by = 450 + b * 68;
      const side = b % 2 ? 1 : -1;
      c.beginPath();
      c.moveTo(x, by);
      c.bezierCurveTo(
        x + side * 52,
        by - 42,
        x + side * 110,
        by - 18,
        x + side * 145,
        by - 48,
      );
      c.strokeStyle = "rgba(48,92,88,.34)";
      c.lineWidth = 6 - b * 0.6;
      c.stroke();
      // Soft rounded orchard foliage puffs rather than sparse stick dots
      oval(
        c,
        x + side * 95,
        by - 36,
        58 + (b % 2) * 18,
        22,
        "rgba(66,118,98,.2)",
        side * 0.2,
      );
      for (let k = 0; k < 5; k++) {
        drawLeaf(
          c,
          x + side * (36 + k * 24),
          by - 14 - k * 7,
          side * 46,
          14,
          side * 0.25,
          k % 2 ? "rgba(128,176,138,.24)" : "rgba(88,142,122,.24)",
        );
      }
      if (b === 1 || b === 3) {
        oval(c, x + side * 110, by - 42, 4.5, 4.5, "rgba(255,226,162,.42)");
      }
    }

    // Soft orchard stone garden arches along the porch walk (y ~ 735, never below ground slab)
    drawLowStoneWall(c, x + 135, 735, 165, 58, 0.34);
    if (r() > 0.35) {
      halo(c, x + 135, 675, 22, "rgba(255,232,168,.18)");
    }
  }
}

/** Paint Room 0 Vista: rusted wrought-iron courtyard archway wrapped in flowering dew-ivy. */
export function paintPorchVista(c: C) {
  c.save();
  c.translate(500, 820);

  // Weather-worn stone orchard gate pillars & low flanking walls
  drawLowStoneWall(c, -210, 20, 150, 95, 0.7);
  drawLowStoneWall(c, 210, 20, 150, 95, 0.7);

  // Rusted wrought-iron scrollwork arch overhead
  c.beginPath();
  c.moveTo(-132, 0);
  c.lineTo(-132, -280);
  c.arc(0, -280, 132, Math.PI, TAU);
  c.lineTo(132, 0);
  c.strokeStyle = "rgba(68,48,42,.72)";
  c.lineWidth = 10;
  c.stroke();
  c.strokeStyle = "rgba(168,104,68,.52)";
  c.lineWidth = 2.2;
  c.stroke();

  c.beginPath();
  c.arc(0, -280, 108, Math.PI, TAU);
  c.strokeStyle = "rgba(176,120,76,.42)";
  c.lineWidth = 3;
  c.stroke();

  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i * Math.PI) / 8;
    strokePts(
      c,
      [
        [Math.cos(a) * 108, -280 + Math.sin(a) * 108],
        [Math.cos(a) * 132, -280 + Math.sin(a) * 132],
      ],
      "rgba(154,98,64,.52)",
      1.6,
    );
  }
  drawRustedIronScroll(c, -94, -40, 62, 135, 0.62);
  drawRustedIronScroll(c, 94, -40, 62, 135, 0.62);

  // Trailing climbing dew-vines & soft morning glow
  halo(c, 0, -240, 165, "rgba(194,242,216,.18)");
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      drawLeaf(
        c,
        side * (128 - k * 14),
        -120 - k * 48,
        side * 58,
        14,
        -side * 0.45,
        "rgba(116,174,132,.46)",
      );
    }
  }
  c.restore();
}

/** Paint Room 0 mid-distance architecture: collapsed stone terrace wall & rusted iron gatework. */
export function paintPorchArcade(c: C) {
  c.save();
  c.translate(450, 585);
  // Feathered foundation piers blending down behind platforms with no hard flat cutoff
  for (const px of [-210, 0, 210]) {
    const fadeG = linearGrad(c, px, -20, px, 64, [
      "rgba(42,76,74,.65)",
      "rgba(32,62,62,.35)",
      "rgba(24,52,54,0)",
    ]);
    c.fillStyle = fadeG;
    c.fillRect(px - 22, -20, 44, 84);
  }
  drawLowStoneWall(c, 0, 22, 460, 52, 0.62);
  drawRustedIronScroll(c, -135, -18, 150, 96, 0.58);
  drawRustedIronScroll(c, 135, -18, 150, 96, 0.58);

  // Central mossy stone porch arch
  c.beginPath();
  c.moveTo(-78, 12);
  c.lineTo(-78, -195);
  c.arc(0, -195, 78, Math.PI, TAU);
  c.lineTo(78, 12);
  c.strokeStyle = "rgba(62,96,86,.66)";
  c.lineWidth = 18;
  c.stroke();
  c.strokeStyle = "rgba(182,214,174,.4)";
  c.lineWidth = 1.4;
  c.stroke();

  oval(c, 0, -225, 16, 16, "rgba(255,228,162,.42)");
  c.restore();
}

/** Overlay rusted wrought-iron half-ajar gate bars & rust hinges over the opening GATE arch. */
export function paintRustedIronGateOverlay(c: C) {
  c.save();
  // Coordinates inherit paintGate's translate(280, 410)
  for (const side of [-1, 1]) {
    const gateW = 54;
    const gx = side < 0 ? -92 : 92;
    drawRustedIronScroll(c, gx, 14, gateW, 142, 0.86);
    // Wrought-iron hinge straps anchored to the stone jambs
    for (const hy of [-26, -110]) {
      strokePts(
        c,
        [
          [side * 124, hy],
          [side * 102, hy],
        ],
        "#583e36",
        4.2,
      );
      oval(c, side * 116, hy, 2.5, 2.5, "#b3704c");
    }
  }
  // Ornate rusted iron fanlight grille at top of the arched doorway
  c.beginPath();
  c.arc(0, -155, 118, Math.PI, TAU);
  c.strokeStyle = "rgba(74,52,46,.82)";
  c.lineWidth = 3.5;
  c.stroke();
  for (let i = 1; i < 7; i++) {
    const a = Math.PI + (i * Math.PI) / 7;
    strokePts(
      c,
      [
        [Math.cos(a) * 65, -155 + Math.sin(a) * 65],
        [Math.cos(a) * 118, -155 + Math.sin(a) * 118],
      ],
      "rgba(138,84,56,.62)",
      1.6,
    );
  }
  c.restore();
}

/** Paint Room 0 broad mossy flagstones, stone courtyard steps, clover tufts & morning dew puddles. */
export function paintPorchPlatform(
  c: C,
  w: number,
  seed: number,
  isGround: boolean,
) {
  const r = rng(seed + 17);
  const top = 100;
  const depth = isGround ? 86 : 44 + r() * 14;

  // Grounded stone terrace masonry (broad gentle blocks rather than jagged caves)
  const stone = linearGrad(c, 0, top, 0, top + depth, [
    "#587d71",
    "#2f514f",
    "#142a31",
  ]);
  c.beginPath();
  c.moveTo(0, top);
  c.lineTo(w, top);
  c.lineTo(w - (isGround ? 8 : 16), top + depth * 0.72);
  c.quadraticCurveTo(w * 0.5, top + depth, isGround ? 8 : 16, top + depth * 0.72);
  c.closePath();
  c.fillStyle = stone;
  c.fill();

  c.save();
  c.clip();
  // Carved courtyard stone block courses
  const blockW = isGround ? 120 : 88;
  for (let row = 0; row < (isGround ? 3 : 2); row++) {
    const y0 = top + 12 + row * 24;
    strokePts(
      c,
      [
        [0, y0],
        [w, y0],
      ],
      "rgba(16,36,40,.42)",
      1.5,
    );
    for (let bx = (row % 2) * (blockW * 0.5); bx < w; bx += blockW) {
      strokePts(
        c,
        [
          [bx, y0],
          [bx, y0 + 24],
        ],
        "rgba(16,36,40,.36)",
        1.2,
      );
      strokePts(
        c,
        [
          [bx + 2, y0 + 2],
          [bx + blockW - 8, y0 + 2],
        ],
        "rgba(196,232,196,.12)",
        1,
      );
    }
  }
  c.restore();

  // Soft clover & moss cushion edge + reflective morning dew puddles
  for (let x = 0; x < w; x += 5) {
    oval(
      c,
      x,
      top + 2,
      5 + r() * 5,
      1.5 + r() * 2.5,
      r() > 0.55 ? "#699c7b" : "#447362",
    );
  }
  for (let p = 0; p < Math.floor(w / 180); p++) {
    const px = 65 + p * 180 + r() * 60;
    oval(c, px, top + 2, 24 + r() * 14, 2.2, "rgba(196,246,232,.3)");
  }
  strokePts(
    c,
    [
      [3, top + 0.6],
      [w - 3, top + 0.6],
    ],
    "rgba(226,248,198,.88)",
    1.9,
  );

  // Clover tri-leaves & shimmering dew droplets on the courtyard stone lip
  for (let i = 0; i < Math.max(2, Math.floor(w / 95)); i++) {
    const cx = 24 + r() * (w - 48);
    for (let l = -1; l <= 1; l++) {
      oval(c, cx + l * 3.5, top - 3 - Math.abs(l), 3, 2, "#6fa47e", l * 0.6);
    }
    if (i % 2 === 0) {
      oval(c, cx + 6, top - 5, 1.4, 2.1, "rgba(224,252,232,.82)");
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  ROOM 1: 蕨叶与浅溪 (Fern & Shallow Brook — lush valley ferns, flowing creek) */
/* -------------------------------------------------------------------------- */

/** Paint the misty green Fern Valley sky & distant silver creek waterfalls. */
export function paintBrookSky(c: C) {
  const r = rng(202);
  const w = 1600;
  const h = 1000;

  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#13323a",
    "#2c635f",
    "#5d9a89",
    "#9fd0bd",
  ]);
  c.fillRect(0, 0, w, h);

  halo(c, 980, 210, 460, "rgba(232,248,196,.24)");
  halo(c, 420, 640, 520, "rgba(154,234,218,.2)");

  // Deep creek valley walls & cascading silver brook waterfalls feeding the floor stream
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath();
    c.moveTo(-20, h);
    for (let x = -20; x <= w + 40; x += 26) {
      const y =
        440 +
        layer * 135 +
        Math.sin(x / (260 - layer * 40) + layer * 1.3) * 75 +
        Math.cos(x / 95) * 20;
      c.lineTo(x, y);
    }
    c.lineTo(w + 40, h);
    c.closePath();
    c.fillStyle = [
      "rgba(48,104,96,.34)",
      "rgba(32,84,82,.46)",
      "rgba(20,58,62,.58)",
    ][layer];
    c.fill();
  }

  for (const fx of [290, 860, 1340]) {
    const fall = linearGrad(c, fx, 440, fx, 880, [
      "rgba(204,248,238,.28)",
      "rgba(162,232,226,.14)",
      "rgba(162,232,226,0)",
    ]);
    c.fillStyle = fall;
    c.fillRect(fx - 14, 440, 28, 440);
    halo(c, fx, 855, 68, "rgba(202,248,236,.24)");
  }

  for (let i = 0; i < 80; i++) {
    oval(
      c,
      r() * w,
      120 + r() * 740,
      1 + r(),
      1 + r(),
      "rgba(214,250,234,.28)",
    );
  }
}

/** Paint lush giant arching valley sword ferns & low misty creek stone arches. */
export function paintBrookMidground(c: C) {
  const r = rng(214);
  for (let bay = 0; bay < 4; bay++) {
    const x = 140 + bay * 440;
    // Giant lush fern cluster spraying both left and right across the creek valley
    for (let f = -2; f <= 2; f++) {
      drawSwordFern(
        c,
        x + f * 24,
        1010,
        360 + (2 - Math.abs(f)) * 125 + r() * 70,
        f * 135 + (f === 0 ? 45 : 0),
        f % 2 ? "rgba(42,96,82,.56)" : "rgba(62,124,96,.48)",
        "rgba(196,240,188,.24)",
      );
    }
    // High misty fern-draped rocks on canyon flanks
    drawSwordFern(
      c,
      x + 215,
      820,
      260,
      bay % 2 ? -110 : 110,
      "rgba(52,108,88,.42)",
    );
  }
}

/** Paint emerald-aqua forest sunbeams filtering into Fern Valley. */
export function paintBrookGodRays(c: C) {
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * 265;
    const topW = 62 + (i % 3) * 24;
    const tint =
      i % 2 ? "rgba(164,242,220,.14)" : "rgba(232,246,184,.12)";
    const g = c.createLinearGradient(x, 0, x - 200, 1000);
    g.addColorStop(0, tint);
    g.addColorStop(0.65, tint.replace(/\.[\d]+\)$/, ".03)"));
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.beginPath();
    c.moveTo(x - topW * 0.5, 0);
    c.lineTo(x + topW * 0.5, 0);
    c.lineTo(x - 195 + (topW + 170) * 0.5, 1000);
    c.lineTo(x - 195 - (topW + 170) * 0.5, 1000);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
}

/** Paint Room 1 foreground framing: sweeping giant curling sword ferns in top corners. */
export function paintBrookForeground(c: C) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 0 : 1000, 700);
    c.scale(side < 0 ? 1 : -1, 1);
    drawSwordFern(c, 18, 24, 340, 130, "rgba(26,70,62,.82)");
    drawSwordFern(c, 58, 28, 220, 92, "rgba(46,98,80,.78)");
    drawSwordFern(c, 22, -490, 210, 145, "rgba(28,74,64,.72)");
    c.restore();
  }
}

/** Paint Room 1 Vista: low weathered mossy stone creek-arch bridge framed by giant ferns. */
export function paintBrookVista(c: C) {
  c.save();
  c.translate(500, 820);

  // Organic rounded weathered stone creek-arch bridge (门廊侧畔的矮拱)
  c.beginPath();
  c.moveTo(-250, 20);
  c.bezierCurveTo(-240, -145, -130, -210, 0, -210);
  c.bezierCurveTo(130, -210, 240, -145, 250, 20);
  c.lineTo(155, 20);
  c.arc(0, 12, 155, 0, Math.PI, true);
  c.lineTo(-250, 20);
  c.closePath();
  c.fillStyle = linearGrad(c, -245, -210, 245, 20, [
    "rgba(72,120,104,.58)",
    "rgba(42,84,78,.64)",
    "rgba(24,56,58,.68)",
  ]);
  c.fill();
  c.strokeStyle = "rgba(176,226,188,.26)";
  c.lineWidth = 1.2;
  c.stroke();

  // Giant sword ferns flanking the stone creek bridge
  drawSwordFern(c, -210, -145, 285, -125, "rgba(74,132,96,.55)");
  drawSwordFern(c, 210, -145, 295, 135, "rgba(74,132,96,.55)");
  drawSwordFern(c, 0, -195, 220, 52, "rgba(104,162,118,.48)");

  // Shimmering creek pool reflection below the arch
  for (let s = 0; s < 4; s++) {
    oval(c, 0, 8 + s * 7, 175 + s * 28, 8, "rgba(154,238,224,.18)");
  }
  c.restore();
}

/** Paint Room 1 mid-distance architecture: mossy brook stepping stones & fern-draped valley rock arch. */
export function paintBrookArcade(c: C) {
  c.save();
  c.translate(450, 585);
  oval(c, 0, 6, 265, 20, "rgba(136,222,210,.26)");
  c.beginPath();
  c.moveTo(-165, 0);
  c.arc(0, -125, 165, Math.PI, TAU);
  c.lineTo(165, 0);
  c.strokeStyle = "rgba(56,104,92,.66)";
  c.lineWidth = 22;
  c.stroke();
  c.strokeStyle = "rgba(190,234,194,.42)";
  c.lineWidth = 1.4;
  c.stroke();
  drawSwordFern(c, -155, -20, 240, -95, "rgba(78,136,98,.58)");
  drawSwordFern(c, 155, -20, 245, 95, "rgba(78,136,98,.58)");
  drawSwordFern(c, -15, -285, 160, 42, "rgba(108,166,118,.5)");
  c.restore();
}

/** Paint Room 1 wet creek-cobble river stones & lush curling valley ferns on platforms. */
export function paintBrookPlatform(
  c: C,
  w: number,
  seed: number,
  isGround: boolean,
) {
  const r = rng(seed + 43);
  const top = 100;
  const depth = isGround ? 62 : 42 + r() * 14;

  // Rounded river-cobble stone silhouettes
  const rock = linearGrad(c, 0, top, 0, top + depth, [
    "#417268",
    "#234b4d",
    "#102830",
  ]);
  c.beginPath();
  c.moveTo(0, top);
  c.lineTo(w, top);
  c.quadraticCurveTo(w - 6, top + depth * 0.55, w - 20, top + depth * 0.8);
  let px = w - 20;
  for (let x = w - 58; x > 24; x -= 46 + r() * 24) {
    const ny = top + depth * (0.7 + r() * 0.28);
    c.quadraticCurveTo((px + x) * 0.5, ny + 8, x, ny);
    px = x;
  }
  c.quadraticCurveTo(px * 0.5, top + depth * 0.85, 14, top + depth * 0.72);
  c.quadraticCurveTo(2, top + 20, 0, top);
  c.closePath();
  c.fillStyle = rock;
  c.fill();

  c.save();
  c.clip();
  // Smooth wet river-stone contours
  for (let i = 0; i < Math.ceil(w / 72); i++) {
    oval(
      c,
      25 + i * 72 + r() * 22,
      top + 18 + r() * (depth * 0.45),
      28 + r() * 18,
      11 + r() * 6,
      i % 2 ? "rgba(154,218,196,.12)" : "rgba(10,32,38,.22)",
    );
  }
  c.restore();

  // Cushion moss top + luminous water-spray rim highlight
  for (let x = 0; x < w; x += 5) {
    oval(
      c,
      x,
      top + 2,
      5 + r() * 5,
      1.6 + r() * 2.5,
      r() > 0.5 ? "#5f9d7e" : "#3a7164",
    );
  }
  strokePts(
    c,
    [
      [3, top + 0.6],
      [w - 3, top + 0.6],
    ],
    "rgba(206,248,224,.9)",
    1.9,
  );

  // Lush giant curling sword ferns sprouting from creek stones
  const fernCount = Math.max(2, Math.floor(w / 140));
  for (let i = 0; i < fernCount; i++) {
    const fx = 28 + ((i + 0.35) * (w - 56)) / fernCount;
    drawSwordFern(
      c,
      fx,
      top,
      28 + r() * 22,
      (i % 2 ? 1 : -1) * (14 + r() * 12),
      "#5aa37e",
    );
  }
}

/** Paint the shimmering flowing Shallow Brook (`浅溪`) below Room 1 ground level. */
export function drawBrookLiveAtmosphere(
  g: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  reduced: boolean,
  inCombat: boolean,
) {
  const worldW = cam.width / cam.zoom;
  const worldH = cam.height / cam.zoom;
  const t = reduced ? 0 : clock;
  const fade = inCombat ? 0.58 : 1;

  // Flowing shallow creek translucent sheet lapping softly beneath GROUND_Y (1100)
  const brookTop = VIEW_GROUND_Y + 20;
  if (cam.scrollY + worldH > brookTop - 40) {
    g.fillStyle(0x286e74, 0.36 * fade);
    g.fillRect(cam.scrollX - 40, brookTop, worldW + 80, 260);
    g.fillStyle(0x6ad6cc, 0.22 * fade);
    g.fillRect(cam.scrollX - 40, brookTop, worldW + 80, 16);
    g.lineStyle(1.8, 0xcff8ee, 0.45 * fade);
    g.lineBetween(cam.scrollX - 40, brookTop + 1, cam.scrollX + worldW + 40, brookTop + 1);

    // Shimmering horizontal current streaks & pebble ripples
    for (let i = 0; i < 11; i++) {
      const span = worldW + 220;
      const sx =
        cam.scrollX +
        ((((i * 155 + t * 44 - cam.scrollX * 0.25) % span) + span) % span) -
        110;
      const sy = brookTop + 14 + (i % 4) * 22;
      g.lineStyle(1.4, 0xdcfaf2, (0.34 - (i % 4) * 0.05) * fade);
      g.lineBetween(sx, sy, sx + 55 + (i % 3) * 28, sy);
    }
    for (let i = 0; i < 4; i++) {
      const phase = (t * 0.55 + i * 0.25) % 1;
      const rx = cam.scrollX + worldW * (0.18 + i * 0.22);
      const ry = brookTop + 10 + (i % 2) * 14;
      g.lineStyle(1.1, 0xe8fff8, (1 - phase) * 0.42 * fade);
      g.strokeEllipse(rx, ry, 24 + phase * 48, 4 + phase * 6);
    }
  }

  // Fresh green valley dew & fern pollen motes drifting above the brook
  for (let i = 0; i < 10; i++) {
    const px =
      cam.scrollX +
      ((((i * 173 + t * 18 - cam.scrollX * 0.2) % (worldW + 80)) +
        (worldW + 80)) %
        (worldW + 80)) -
      40;
    const py =
      cam.scrollY + worldH * (0.28 + ((i * 29) % 58) / 100) + Math.sin(t + i) * 7;
    g.fillStyle(0xbcf7d4, 0.3 * fade);
    g.fillCircle(px, py, i % 3 === 0 ? 2 : 1.2);
  }
}

/* -------------------------------------------------------------------------- */
/*  ROOM 2: 碎镜长桥 (Shattered Mirror Bridge — misty gorge, viaduct piers, rifts) */
/* -------------------------------------------------------------------------- */

/** Paint the misty chasm sky with stained-glass eclipse above, deep gorge mist & distant viaducts. */
export function paintMirrorBridgeSky(c: C) {
  const w = 1600;
  const h = 1000;

  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#152242",
    "#3e5e8a",
    "#78a6b8",
    "#a8cdd6",
  ]);
  c.fillRect(0, 0, w, h);

  halo(c, 1080, 240, 440, "rgba(176,208,248,.22)");
  halo(c, 460, 560, 440, "rgba(218,166,226,.14)");

  // Iconic fractured stained-glass eclipse mandala high above the bridge
  c.save();
  c.strokeStyle = "rgba(222,226,206,.34)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(1120, 225, 100, 0, TAU);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    oval(
      c,
      1120 + Math.cos(a) * 48,
      225 + Math.sin(a) * 48,
      34,
      9,
      i % 2 ? "rgba(216,194,238,.14)" : "rgba(168,232,238,.18)",
      a,
    );
  }
  drawCrystalShard(c, 1120, 280, 74, 134, 0.78);
  c.restore();

  // Subtle violet-indigo exterior rift fissures hairline-cracking the upper sky
  for (const [rx, ry, dir] of [
    [320, 120, 1],
    [1380, 160, -1],
  ]) {
    strokePts(
      c,
      [
        [rx, ry],
        [rx + dir * 48, ry + 56],
        [rx + dir * 24, ry + 118],
        [rx + dir * 74, ry + 178],
      ],
      "rgba(202,158,248,.28)",
      2,
    );
    strokePts(
      c,
      [
        [rx + dir * 48, ry + 56],
        [rx + dir * 92, ry + 78],
      ],
      "rgba(182,238,255,.24)",
      1.2,
    );
  }

  // Distant ruined bridge viaduct & misty gorge haze across lower vista
  c.fillStyle = linearGrad(c, 0, 740, 0, h, [
    "rgba(176,216,228,.12)",
    "rgba(146,196,214,.32)",
    "rgba(94,148,172,.38)",
  ]);
  c.fillRect(0, 740, w, 260);

  for (let arch = 0; arch < 6; arch++) {
    const ax = 80 + arch * 280;
    c.beginPath();
    c.moveTo(ax - 95, 1000);
    c.lineTo(ax - 95, 720);
    c.arc(ax, 720, 95, Math.PI, TAU);
    c.lineTo(ax + 95, 1000);
    c.strokeStyle = "rgba(122,172,196,.22)";
    c.lineWidth = 14;
    c.stroke();
  }
}

/** Paint tall mirror-bridge piers descending into chasm fog & shattered glass arcade ribs. */
export function paintMirrorBridgeMidground(c: C) {
  for (let bay = 0; bay < 6; bay++) {
    const px = 110 + bay * 305;
    // Tall viaduct pier descending down into the bottom valley mist
    const pier = linearGrad(c, px - 22, 240, px + 22, 1000, [
      "rgba(66,104,132,.46)",
      "rgba(36,68,94,.42)",
      "rgba(116,172,196,.12)",
    ]);
    c.fillStyle = pier;
    c.fillRect(px - 22, 180, 44, 840);
    strokePts(
      c,
      [
        [px - 22, 180],
        [px - 22, 920],
      ],
      "rgba(186,230,242,.24)",
      1.2,
    );

    // Fractured glass arcade arch rib breaking midway
    c.beginPath();
    c.moveTo(px + 22, 260);
    c.quadraticCurveTo(px + 95, 115, px + 150, 92);
    c.strokeStyle = "rgba(182,232,240,.34)";
    c.lineWidth = 3.5;
    c.stroke();
    c.beginPath();
    c.moveTo(px + 283, 260);
    c.quadraticCurveTo(px + 225, 138, px + 185, 112);
    c.stroke();

    // Floating prism shards suspended near the broken glass ribs
    drawCrystalShard(c, px + 150, 175, 28, 72, 0.56);
    drawCrystalShard(c, px + 44, 460 + (bay % 2) * 85, 22, 54, 0.42);
  }
}

/** Paint Room 2 Vista: monumental fractured glass viaduct arch & dimensional prism shatter. */
export function paintMirrorBridgeVista(c: C) {
  c.save();
  c.translate(500, 760);
  c.strokeStyle = "rgba(218,228,228,.38)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, -390, 200, 0, TAU);
  c.stroke();

  for (const side of [-1, 1]) {
    drawCrystalShard(c, side * 215, 30, 76, 410, 0.52);
    c.beginPath();
    c.moveTo(side * 215, -370);
    c.quadraticCurveTo(side * 105, -630, side * 12, -575);
    c.strokeStyle = "rgba(204,234,242,.42)";
    c.lineWidth = 5;
    c.stroke();
  }
  drawCrystalShard(c, 0, -260, 96, 220, 0.72);
  c.restore();
}

/** Paint Room 2 mid-distance architecture: shattered glass bridge colonnade bays with descending piers. */
export function paintMirrorBridgeArcade(c: C) {
  c.save();
  c.translate(450, 585);
  for (let bay = -1; bay <= 1; bay++) {
    const x = bay * 180;
    const h = bay === 0 ? 430 : 350;
    c.beginPath();
    c.moveTo(x - 74, -18);
    c.lineTo(x - 74, -h * 0.65);
    c.bezierCurveTo(x - 74, -h * 0.88, x - 24, -h, x, -h);
    c.bezierCurveTo(x + 24, -h, x + 74, -h * 0.88, x + 74, -h * 0.65);
    c.lineTo(x + 74, -18);
    c.closePath();
    c.fillStyle = "rgba(154,208,228,.13)";
    c.fill();
    c.strokeStyle = "rgba(52,88,108,.68)";
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = "rgba(198,236,238,.52)";
    c.lineWidth = 1.6;
    c.stroke();
    // Fading pier legs extending cleanly downwards so colonnade bays never cut off mid-air
    for (const side of [-1, 1]) {
      const px = x + side * 74;
      const fadeG = linearGrad(c, px, -20, px, 64, [
        "rgba(52,88,108,.65)",
        "rgba(42,74,94,.32)",
        "rgba(42,74,94,0)",
      ]);
      c.fillStyle = fadeG;
      c.fillRect(px - 6, -20, 12, 84);
    }
    // Crack lines inside glass bay
    strokePts(
      c,
      [
        [x - 42, -h * 0.48],
        [x - 6, -h * 0.56],
        [x + 36, -h * 0.34],
      ],
      "rgba(232,246,255,.36)",
      1.1,
    );
  }
  c.restore();
}

/** Paint Room 2 platforms: suspended mirror-bridge stone deck with piers (`isGround`) & prismatic glass slabs. */
export function paintMirrorBridgePlatform(
  c: C,
  w: number,
  seed: number,
  isGround: boolean,
) {
  const r = rng(seed + 71);
  const top = 100;

  if (!isGround) {
    // Prismatic shattered mirror-glass slab
    const glassG = linearGrad(c, 0, top, 0, top + 46, [
      "rgba(192,246,248,.48)",
      "rgba(132,216,228,.22)",
      "rgba(42,104,148,.08)",
    ]);
    c.beginPath();
    c.moveTo(4, top);
    c.lineTo(w - 4, top);
    c.lineTo(w - 18, top + 28);
    c.lineTo(w * 0.72, top + 40);
    c.lineTo(12, top + 27);
    c.closePath();
    c.fillStyle = glassG;
    c.fill();
    c.save();
    c.clip();
    const sheen = linearGrad(c, 0, top, w, top + 30, [
      "rgba(142,200,239,0)",
      "rgba(218,186,242,.2)",
      "rgba(255,238,196,.22)",
      "rgba(176,238,224,0)",
    ]);
    c.fillStyle = sheen;
    c.fillRect(0, top, w, 44);
    for (let k = 0; k < Math.ceil(w / 60); k++) {
      const kx = 18 + k * 60 + r() * 20;
      strokePts(
        c,
        [
          [kx, top + 2],
          [kx + 18, top + 22],
          [kx + 42, top + 12],
        ],
        k % 2 ? "rgba(220,188,248,.34)" : "rgba(186,242,255,.34)",
        0.9,
      );
    }
    c.restore();
    strokePts(
      c,
      [
        [4, top + 0.6],
        [w - 4, top + 0.6],
      ],
      "rgba(232,255,252,.92)",
      1.9,
    );
    strokePts(
      c,
      [
        [12, top + 27],
        [w * 0.72, top + 40],
        [w - 18, top + 28],
      ],
      "rgba(142,226,234,.42)",
      1.1,
    );
    for (let k = 0; k < Math.ceil(w / 185); k++) {
      const cx = 36 + r() * (w - 72);
      drawCrystalShard(c, cx, top, 11, 16 + r() * 12, 0.7);
      drawCrystalShard(c, cx + 16, top + 58, 5, 13, 0.65);
    }
    return;
  }

  // Suspended Mirror-Bridge Stone Deck with vaulted underside soffits & downward chasm piers
  const deckH = 38;
  const deck = linearGrad(c, 0, top, 0, top + deckH, [
    "#5d7f94",
    "#2e4c62",
    "#14283a",
  ]);
  c.fillStyle = deck;
  c.fillRect(0, top, w, deckH);

  // Sculpted stone bridge arch soffits & vertical piers descending into the misty gorge below
  const pierSpacing = 220;
  for (let px = 40; px < w - 30; px += pierSpacing) {
    const archW = Math.min(180, w - px - 20);
    if (archW > 60) {
      c.beginPath();
      c.moveTo(px + 18, top + deckH);
      c.lineTo(px + 18, top + 150);
      c.lineTo(px - 8, top + 150);
      c.lineTo(px - 8, top + deckH);
      c.closePath();
      const pierG = linearGrad(c, px, top + deckH, px, top + 150, [
        "rgba(32,58,78,.92)",
        "rgba(24,48,68,.55)",
        "rgba(120,174,198,0)",
      ]);
      c.fillStyle = pierG;
      c.fill();

      // Curved bridge spandrel bracket under the deck
      c.beginPath();
      c.moveTo(px + 18, top + deckH);
      c.quadraticCurveTo(px + 42, top + deckH, px + 18, top + deckH + 26);
      c.closePath();
      c.fillStyle = "rgba(38,68,90,.82)";
      c.fill();
    }
  }

  // Reflective mirror-tile deck inlay along the walking surface & cracked glass rail stubs
  c.fillStyle = "rgba(182,236,246,.22)";
  c.fillRect(4, top + 3, w - 8, 5);
  strokePts(
    c,
    [
      [2, top + 0.7],
      [w - 2, top + 0.7],
    ],
    "rgba(220,248,255,.94)",
    2,
  );
  strokePts(
    c,
    [
      [4, top + deckH],
      [w - 4, top + deckH],
    ],
    "rgba(148,214,230,.5)",
    1.3,
  );

  for (let bx = 35; bx < w - 25; bx += 92) {
    strokePts(
      c,
      [
        [bx, top + 4],
        [bx, top + deckH - 3],
      ],
      "rgba(182,232,248,.28)",
      1.1,
    );
    if (bx % 2 === 1) {
      drawCrystalShard(c, bx + 12, top, 9, 13, 0.55);
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  ROOM 3: 停驻的温室 (Halted Conservatory — glass dome, waterwheel, pendulum) */
/* -------------------------------------------------------------------------- */

/** Paint the enclosed arched jade-opal glass conservatory dome over Room 3. */
export function paintGreenhouseSky(c: C) {
  const r = rng(404);
  const w = 1600;
  const h = 1000;

  c.fillStyle = linearGrad(c, 0, 0, 0, h, [
    "#18373e",
    "#36686b",
    "#6da398",
    "#b7d7c5",
  ]);
  c.fillRect(0, 0, w, h);

  halo(c, 980, 260, 520, "rgba(232,248,212,.25)");
  halo(c, 420, 540, 440, "rgba(176,238,220,.18)");

  // Translucent frosted skylight glass wash across top canopy vault
  const domeWash = linearGrad(c, 0, 0, 0, 560, [
    "rgba(184,238,224,.18)",
    "rgba(162,224,218,.08)",
    "rgba(162,224,218,0)",
  ]);
  c.fillStyle = domeWash;
  c.fillRect(0, 0, w, 560);

  // Sweeping conservatory roof ironwork mullions & vaulted ribs spanning the full ceiling
  for (let bay = 0; bay < 4; bay++) {
    const cx = 200 + bay * 400;
    c.beginPath();
    c.arc(cx, 540, 390, Math.PI, TAU);
    c.strokeStyle = "rgba(44,86,86,.45)";
    c.lineWidth = 8;
    c.stroke();
    c.strokeStyle = "rgba(202,238,220,.32)";
    c.lineWidth = 1.4;
    c.stroke();
  }
  for (const ry of [125, 240, 355]) {
    strokePts(
      c,
      [
        [0, ry],
        [w, ry],
      ],
      "rgba(174,224,212,.24)",
      2.2,
    );
  }
  for (let mx = 0; mx <= w; mx += 80) {
    strokePts(
      c,
      [
        [mx, 0],
        [mx, 520],
      ],
      "rgba(168,218,210,.16)",
      1.1,
    );
  }

  for (let i = 0; i < 65; i++) {
    oval(
      c,
      r() * w,
      200 + r() * 640,
      1.1 + r(),
      1.1 + r(),
      "rgba(232,252,232,.26)",
    );
  }
}

/** Paint halted giant bronze waterwheels & vine-stilled brass clockwork pendulums in the conservatory. */
export function paintGreenhouseMidground(c: C) {
  for (let bay = 0; bay < 3; bay++) {
    const x = 300 + bay * 600;

    // Conservatory vertical ironwork columns supporting ceiling arch
    c.fillStyle = "rgba(38,76,78,.54)";
    c.fillRect(x - 12, 0, 24, 1000);
    strokePts(
      c,
      [
        [x - 8, 0],
        [x - 8, 1000],
      ],
      "rgba(196,232,208,.24)",
      1.2,
    );

    if (bay % 2 === 0) {
      // Halted Giant Bronze Waterwheel (停转的水轮)
      const wy = 665;
      const wr = 185;
      c.save();
      c.strokeStyle = "rgba(178,154,104,.38)";
      c.lineWidth = 10;
      c.beginPath();
      c.arc(x + 170, wy, wr, 0, TAU);
      c.stroke();
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x + 170, wy, wr - 34, 0, TAU);
      c.stroke();
      for (let sp = 0; sp < 10; sp++) {
        const a = (sp * TAU) / 10;
        strokePts(
          c,
          [
            [x + 170, wy],
            [x + 170 + Math.cos(a) * wr, wy + Math.sin(a) * wr],
          ],
          "rgba(162,140,94,.32)",
          4,
        );
      }
      oval(c, x + 170, wy, 18, 18, "rgba(218,194,132,.48)");
      // Emerald moss & vine holding one spoke still
      c.beginPath();
      c.moveTo(x + 115, 1000);
      c.quadraticCurveTo(x + 130, 810, x + 170, wy + wr * 0.72);
      c.strokeStyle = "rgba(88,144,104,.55)";
      c.lineWidth = 8;
      c.stroke();
      c.restore();
    } else {
      // Giant Brass Clockwork Pendulum held still by a living emerald vine (按住摆钟)
      const px = x + 195;
      const bobY = 635;
      strokePts(
        c,
        [
          [px, 85],
          [px - 24, bobY],
        ],
        "rgba(216,194,132,.42)",
        4.5,
      );
      oval(c, px - 24, bobY, 44, 44, "rgba(212,188,122,.36)");
      c.beginPath();
      c.arc(px - 24, bobY, 44, 0, TAU);
      c.strokeStyle = "rgba(248,232,174,.52)";
      c.lineWidth = 2;
      c.stroke();

      // Living emerald vine winding up around the brass pendulum bob
      c.beginPath();
      c.moveTo(px - 95, 1000);
      c.bezierCurveTo(px - 75, 820, px - 55, 710, px - 24, bobY);
      c.strokeStyle = "rgba(102,168,118,.64)";
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = "rgba(216,246,192,.4)";
      c.lineWidth = 1.2;
      c.stroke();
      halo(c, px - 24, bobY, 54, "rgba(176,248,204,.24)");
    }
  }
}

/** Paint warm opal-jade & golden skylight shafts pouring through conservatory glass roof. */
export function paintGreenhouseGodRays(c: C) {
  for (let i = 0; i < 6; i++) {
    const x = 140 + i * 265;
    const topW = 64 + (i % 3) * 24;
    const tint =
      i % 2 ? "rgba(202,248,224,.14)" : "rgba(255,234,182,.12)";
    const g = c.createLinearGradient(x, 0, x - 180, 1000);
    g.addColorStop(0, tint);
    g.addColorStop(0.65, tint.replace(/\.[\d]+\)$/, ".03)"));
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.beginPath();
    c.moveTo(x - topW * 0.5, 0);
    c.lineTo(x + topW * 0.5, 0);
    c.lineTo(x - 175 + (topW + 170) * 0.5, 1000);
    c.lineTo(x - 175 - (topW + 170) * 0.5, 1000);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
}

/** Paint Room 3 conservatory ironwork ribs & hanging potted vines framing top corners. */
export function paintGreenhouseForeground(c: C) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 0 : 1000, 0);
    c.scale(side < 0 ? 1 : -1, 1);
    c.beginPath();
    c.moveTo(-20, 145);
    c.quadraticCurveTo(95, 65, 225, -18);
    c.strokeStyle = "#234a4b";
    c.lineWidth = 12;
    c.stroke();
    c.strokeStyle = "rgba(204,238,208,.42)";
    c.lineWidth = 1.2;
    c.stroke();
    for (let i = 0; i < 5; i++) {
      drawLeaf(
        c,
        24 + i * 38,
        104 - i * 18,
        52,
        12,
        0.38,
        "rgba(66,118,96,.78)",
      );
    }
    c.restore();
  }
}

/** Paint Room 3 Vista: Grand Stilled Waterwheel, Vine-Held Clockwork & Rare Potted Dew-Orchid Cloches. */
export function paintGreenhouseVista(c: C) {
  c.save();
  c.translate(500, 815);

  // Arched Victorian conservatory glasshouse vault behind the rotunda
  c.beginPath();
  c.moveTo(-245, 0);
  c.lineTo(-245, -365);
  c.arc(0, -365, 245, Math.PI, TAU);
  c.lineTo(245, 0);
  c.strokeStyle = "rgba(62,108,104,.64)";
  c.lineWidth = 18;
  c.stroke();
  c.strokeStyle = "rgba(206,242,226,.46)";
  c.lineWidth = 1.8;
  c.stroke();

  // Giant stilled brass clockwork wheel & vine-held pendulum at rotunda heart
  c.strokeStyle = "rgba(214,190,130,.5)";
  c.lineWidth = 5;
  c.beginPath();
  c.arc(0, -355, 138, 0, TAU);
  c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    strokePts(
      c,
      [
        [0, -355],
        [Math.cos(a) * 138, -355 + Math.sin(a) * 138],
      ],
      "rgba(206,182,124,.36)",
      2.5,
    );
  }
  // Vine gripping the brass pendulum
  strokePts(
    c,
    [
      [0, -355],
      [-28, -165],
    ],
    "rgba(228,206,144,.6)",
    4,
  );
  oval(c, -28, -165, 32, 32, "rgba(232,208,142,.48)");
  c.beginPath();
  c.moveTo(-125, 10);
  c.quadraticCurveTo(-80, -110, -28, -165);
  c.strokeStyle = "rgba(104,174,122,.72)";
  c.lineWidth = 8;
  c.stroke();

  // Twin rare glowing dew-flowers under glass cloches
  for (const cx of [-155, 155]) {
    c.beginPath();
    c.moveTo(cx - 28, 0);
    c.lineTo(cx - 28, -56);
    c.arc(cx, -56, 28, Math.PI, TAU);
    c.lineTo(cx + 28, 0);
    c.closePath();
    c.fillStyle = "rgba(186,242,232,.18)";
    c.fill();
    c.strokeStyle = "rgba(214,248,238,.48)";
    c.lineWidth = 1.4;
    c.stroke();
    halo(c, cx, -42, 30, "rgba(176,248,214,.32)");
    oval(c, cx, -42, 8, 8, "#ffe6a8");
  }
  c.restore();
}

/** Paint Room 3 mid-distance architecture: greenhouse leaded bay frames & suspended dew-flower planters. */
export function paintGreenhouseArcade(c: C) {
  c.save();
  c.translate(450, 585);
  for (let bay = -1; bay <= 1; bay++) {
    const x = bay * 180;
    const h = bay === 0 ? 430 : 350;
    c.beginPath();
    c.moveTo(x - 74, -20);
    c.lineTo(x - 74, -h * 0.68);
    c.arc(x, -h * 0.68, 74, Math.PI, TAU);
    c.lineTo(x + 74, -20);
    c.closePath();
    c.fillStyle = "rgba(176,232,216,.13)";
    c.fill();
    c.strokeStyle = "rgba(52,98,94,.66)";
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = "rgba(202,240,218,.52)";
    c.lineWidth = 1.5;
    c.stroke();
    // Feathered column feet descending into conservatory mist
    for (const side of [-1, 1]) {
      const px = x + side * 74;
      const fadeG = linearGrad(c, px, -20, px, 64, [
        "rgba(52,98,94,.62)",
        "rgba(42,84,82,.3)",
        "rgba(42,84,82,0)",
      ]);
      c.fillStyle = fadeG;
      c.fillRect(px - 6, -20, 12, 84);
    }
    for (let y = -110; y > -h + 70; y -= 75) {
      strokePts(
        c,
        [
          [x - 70, y],
          [x + 70, y],
        ],
        "rgba(188,228,214,.3)",
        1,
      );
    }
    // Suspended brass botanical planter hanging in each bay
    strokePts(
      c,
      [
        [x, -h + 45],
        [x, -h + 105],
      ],
      "rgba(222,202,146,.58)",
      1.2,
    );
    oval(c, x, -h + 112, 22, 8, "rgba(178,154,104,.64)");
    drawLeaf(c, x - 6, -h + 106, -34, 8, -0.25, "rgba(116,184,132,.62)");
    drawLeaf(c, x + 6, -h + 106, 34, 8, 0.25, "rgba(136,198,142,.62)");
  }
  c.restore();
}

/** Paint Room 3 conservatory floors, living leaf cradles (`滑动叶台`), and ironwork floral catwalks. */
export function paintGreenhousePlatform(
  c: C,
  w: number,
  seed: number,
  kind: GreenhousePlatformKind,
) {
  const r = rng(seed + 83);
  const top = 100;

  if (kind === "leaf-cradle") {
    // Living Leaf-Cradle Moving Platform (滑动叶台): giant cupped jade leaf held in a bronze vine ring
    const depth = 34;
    const leafG = linearGrad(c, 0, top, w, top + depth, [
      "#64a882",
      "#3c7c66",
      "#235249",
    ]);
    c.beginPath();
    c.moveTo(4, top);
    c.lineTo(w - 4, top);
    c.bezierCurveTo(
      w - 16,
      top + depth * 0.85,
      w * 0.68,
      top + depth,
      w * 0.5,
      top + depth,
    );
    c.bezierCurveTo(
      w * 0.32,
      top + depth,
      16,
      top + depth * 0.85,
      4,
      top,
    );
    c.closePath();
    c.fillStyle = leafG;
    c.fill();

    // Central luminous botanical midrib & radiating leaf veins
    strokePts(
      c,
      [
        [10, top + 12],
        [w - 10, top + 12],
      ],
      "rgba(218,248,194,.42)",
      1.6,
    );
    for (let vx = 34; vx < w - 34; vx += 38) {
      strokePts(
        c,
        [
          [vx, top + 12],
          [vx + 16, top + depth * 0.72],
        ],
        "rgba(196,238,192,.25)",
        0.9,
      );
    }
    // Delicate bronze ring & vine cradle beneath
    c.beginPath();
    c.ellipse(w * 0.5, top + depth * 0.56, w * 0.42, depth * 0.36, 0, 0, Math.PI);
    c.strokeStyle = "rgba(232,208,144,.65)";
    c.lineWidth = 1.6;
    c.stroke();
    strokePts(
      c,
      [
        [4, top + 0.6],
        [w - 4, top + 0.6],
      ],
      "rgba(226,252,206,.92)",
      2,
    );
    halo(c, w * 0.5, top + 6, Math.min(w * 0.35, 110), "rgba(156,246,196,.18)");
    return;
  }

  if (kind === "glass-catwalk") {
    // Conservatory Ironwork & Frosted Jade Glass Catwalk
    const depth = 30;
    c.fillStyle = linearGrad(c, 0, top, 0, top + depth, [
      "rgba(182,238,224,.45)",
      "rgba(78,148,136,.24)",
      "rgba(32,74,76,.16)",
    ]);
    c.fillRect(4, top, w - 8, depth * 0.72);
    strokePts(
      c,
      [
        [3, top + 0.7],
        [w - 3, top + 0.7],
      ],
      "rgba(222,252,234,.92)",
      2,
    );
    strokePts(
      c,
      [
        [8, top + depth * 0.72],
        [w - 8, top + depth * 0.72],
      ],
      "rgba(186,164,108,.65)",
      2.2,
    );
    for (let tx = 28; tx < w - 28; tx += 44) {
      strokePts(
        c,
        [
          [tx, top + 2],
          [tx + 22, top + depth * 0.7],
          [tx + 44, top + 2],
        ],
        "rgba(74,116,108,.56)",
        1.4,
      );
    }
    // Potted rare glowing dew-flower sprigs on catwalk corners
    for (const fx of [22, w - 22]) {
      oval(c, fx, top - 6, 4, 4, "rgba(255,226,156,.82)");
      drawLeaf(c, fx, top - 1, -12, 3.2, 0.4, "#6fb48a");
      drawLeaf(c, fx, top - 1, 12, 3.2, -0.4, "#8ecc98");
    }
    return;
  }

  // "greenhouse-floor": Conservatory stone walkway + inlaid bronze irrigation grates + potted flora
  const depth = 72;
  const floorG = linearGrad(c, 0, top, 0, top + depth, [
    "#47746e",
    "#284d4f",
    "#112930",
  ]);
  c.fillStyle = floorG;
  c.fillRect(0, top, w, depth);

  c.save();
  c.clip();
  for (let bx = 30; bx < w - 20; bx += 130) {
    strokePts(
      c,
      [
        [bx, top + 4],
        [bx, top + 34],
      ],
      "rgba(16,38,42,.38)",
      1.3,
    );
    // Bronze drainage grate inlays every 260px
    if (bx % 260 === 30) {
      c.fillStyle = "rgba(184,158,104,.32)";
      c.fillRect(bx + 18, top + 6, 42, 8);
      for (let slot = 0; slot < 5; slot++) {
        strokePts(
          c,
          [
            [bx + 23 + slot * 8, top + 7],
            [bx + 23 + slot * 8, top + 13],
          ],
          "#1c363a",
          1.4,
        );
      }
    }
  }
  c.restore();

  for (let x = 4; x < w - 4; x += 6) {
    oval(
      c,
      x,
      top + 2,
      5 + r() * 4,
      1.4 + r() * 1.8,
      r() > 0.6 ? "#6ca884" : "#447868",
    );
  }
  strokePts(
    c,
    [
      [3, top + 0.7],
      [w - 3, top + 0.7],
    ],
    "rgba(222,250,218,.9)",
    1.9,
  );
  // Rare blooming conservatory dew-flowers dotted cleanly along the curb
  for (let i = 0; i < Math.max(2, Math.floor(w / 180)); i++) {
    const fx = 55 + ((i + 0.4) * (w - 110)) / Math.max(1, Math.floor(w / 180));
    drawLeaf(c, fx, top - 1, 15, 3.6, -0.45, "#6cb288");
    drawLeaf(c, fx + 2, top - 1, -13, 3.2, 0.42, "#8ece98");
    oval(c, fx + 8, top - 7, 3.5, 3.5, i % 2 ? "#ffe8a6" : "#f2c6df");
  }
}

/** Paint gentle conservatory humidity dew-beads & warm clockwork motes inside Room 3. */
export function drawGreenhouseLiveAtmosphere(
  g: Phaser.GameObjects.Graphics,
  cam: Phaser.Cameras.Scene2D.Camera,
  clock: number,
  reduced: boolean,
  inCombat: boolean,
) {
  const worldW = cam.width / cam.zoom;
  const worldH = cam.height / cam.zoom;
  const t = reduced ? 0 : clock;
  const fade = inCombat ? 0.55 : 1;

  for (let i = 0; i < 14; i++) {
    const mx =
      cam.scrollX +
      ((((i * 159 + t * 9 - cam.scrollX * 0.16) % (worldW + 80)) +
        (worldW + 80)) %
        (worldW + 80)) -
      40;
    const my =
      cam.scrollY +
      worldH * (0.15 + ((i * 31) % 70) / 100) +
      Math.sin(t * 0.7 + i) * 8;
    const pulse = 0.22 + 0.18 * Math.sin(t * 1.8 + i);
    g.fillStyle(i % 2 === 0 ? 0xcff8df : 0xffe8b2, pulse * fade);
    g.fillCircle(mx, my, i % 3 === 0 ? 2 : 1.2);
  }
}
