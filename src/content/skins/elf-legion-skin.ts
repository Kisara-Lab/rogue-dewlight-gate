import { grad, oval, shape, type C, type PartPainter } from "./draw-helpers.ts";

const INK = "#10222c";
const GOLD_HI = "#fff2ba";
const GOLD = "#f0ce74";
const GOLD_SHADE = "#b8892e";

function paintElfEar(
  c: C,
  x: number,
  y: number,
  angle: number,
  scale = 1,
  skin = "#f5efe6",
  earring = "#7cf5ca",
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  shape(
    c,
    [
      [4, 4],
      [-32, -16],
      [-10, 6],
    ],
    grad(c, -28, -14, 4, 4, [
      [0, "#fff8f0"],
      [1, skin],
    ]),
    INK,
    1.3,
  );
  c.strokeStyle = "#d9b4a0";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-22, -10);
  c.lineTo(-4, 2);
  c.stroke();
  oval(c, -3, 7, 2.5, 3.6, GOLD);
  oval(c, -3, 9, 1.8, 2.2, earring);
  c.restore();
}

function paintCloak(
  c: C,
  top: string,
  mid: string,
  bot: string,
  lining: string,
  trim: string,
) {
  shape(
    c,
    [
      [-15, -52],
      [15, -50],
      [25, -4],
      [30, 38],
      [12, 52],
      [-1, 40],
      [-14, 52],
      [-31, 42],
      [-23, 2],
    ],
    grad(c, -24, -50, 22, 52, [
      [0, top],
      [0.5, mid],
      [1, bot],
    ]),
    INK,
    1.5,
  );
  shape(
    c,
    [
      [4, -44],
      [14, -42],
      [25, 32],
      [11, 47],
      [2, 34],
    ],
    lining,
    trim,
    1.0,
  );
  c.strokeStyle = trim;
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(-14, -40);
  c.bezierCurveTo(-12, -2, -18, 22, -23, 40);
  c.moveTo(-4, -38);
  c.bezierCurveTo(-4, 0, -6, 22, -9, 44);
  c.stroke();
  oval(c, 0, -45, 7, 3.4, GOLD);
}

function paintGem(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  core: string,
  edge: string,
) {
  shape(
    c,
    [
      [x, y - ry],
      [x + rx, y],
      [x, y + ry],
      [x - rx, y],
    ],
    grad(c, x - rx, y - ry, x + rx, y + ry, [
      [0, "#ffffff"],
      [0.35, core],
      [1, edge],
    ]),
    GOLD,
    1.1,
  );
}

export const ELF_LEGION_PAINTERS: Record<string, PartPainter> = {
  // === 5 Shared Elven Royal Armor Limbs & Celestial Starlight Wing ===
  elfArm: (c: C) => {
    // Sleek moon-silver pauldron over ivory sleeve with emerald trim
    shape(
      c,
      [
        [-14, -48],
        [14, -48],
        [18, -22],
        [12, 46],
        [-10, 48],
        [-17, -14],
      ],
      grad(c, -14, -46, 14, 46, [
        [0, "#f2f7fb"],
        [0.45, "#a9c2d6"],
        [1, "#2a4f52"],
      ]),
      INK,
      1.4,
    );
    // Layered moon-silver & emerald shoulder cop
    shape(
      c,
      [
        [-19, -50],
        [19, -50],
        [23, -24],
        [0, -14],
        [-21, -24],
      ],
      grad(c, -18, -50, 18, -16, [
        [0, "#ffffff"],
        [0.5, "#dbeaf6"],
        [1, "#7b98b0"],
      ]),
      GOLD,
      1.3,
    );
    shape(
      c,
      [
        [-11, -38],
        [11, -38],
        [0, -24],
      ],
      "#187a64",
      GOLD_HI,
      0.9,
    );
    c.strokeStyle = GOLD;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-11, 30);
    c.lineTo(12, 28);
    c.stroke();
  },

  elfGlove: (c: C) => {
    // Ivory cuff + gilded filigree bracer gauntlet
    shape(
      c,
      [
        [-14, -48],
        [14, -48],
        [17, -8],
        [13, 46],
        [-11, 48],
        [-16, -6],
      ],
      grad(c, -14, -46, 14, 46, [
        [0, "#eff4ec"],
        [0.45, "#c5d9df"],
        [1, "#6f8ba3"],
      ]),
      INK,
      1.4,
    );
    shape(
      c,
      [
        [-13, -18],
        [14, -18],
        [11, 36],
        [-10, 38],
      ],
      grad(c, -12, -18, 12, 36, [
        [0, "#e6f0f8"],
        [1, "#7f9bb2"],
      ]),
      GOLD,
      1.2,
    );
    paintGem(c, 1, 8, 4.5, 7, "#6df5c8", "#166854");
  },

  elfLeg: (c: C) => {
    // Tall slender royal greave over emerald breeches
    shape(
      c,
      [
        [-14, -50],
        [14, -50],
        [16, -8],
        [11, 48],
        [-11, 48],
        [-15, -8],
      ],
      grad(c, -14, -48, 14, 48, [
        [0, "#144842"],
        [0.45, "#dbe8f2"],
        [1, "#7b97ad"],
      ]),
      INK,
      1.4,
    );
    shape(
      c,
      [
        [-9, -42],
        [6, -42],
        [8, 40],
        [-8, 40],
      ],
      grad(c, -8, -40, 8, 40, [
        [0, "#ffffff"],
        [1, "#9fb8cb"],
      ]),
      GOLD,
      1.0,
    );
    c.strokeStyle = GOLD;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-13, -24);
    c.lineTo(13, -14);
    c.moveTo(-12, 16);
    c.lineTo(11, 24);
    c.stroke();
  },

  elfBoot: (c: C) => {
    // Sleek pointed elven sabaton with upturned gold spur trim
    shape(
      c,
      [
        [-22, -40],
        [10, -40],
        [16, -4],
        [48, 12],
        [45, 33],
        [-30, 36],
        [-34, 16],
      ],
      grad(c, -22, -38, 42, 34, [
        [0, "#eef5fa"],
        [0.4, "#85a0b5"],
        [1, "#1c3645"],
      ]),
      INK,
      1.5,
    );
    shape(
      c,
      [
        [-18, -32],
        [2, -32],
        [10, 4],
        [36, 16],
        [-22, 22],
      ],
      "#dfebf5",
      GOLD,
      1.1,
    );
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-28, 28);
    c.lineTo(40, 26);
    c.stroke();
  },

  elfStarWing: (c: C) => {
    // Celestial golden crescent rib + layered translucent starlight plumes (non-insect!)
    c.globalAlpha = 0.88;
    for (let i = 0; i < 4; i++) {
      const yTop = -44 + i * 16;
      const xTip = 46 - i * 8;
      shape(
        c,
        [
          [-30, yTop * 0.45],
          [xTip * 0.6, yTop - 6],
          [xTip, yTop + 4],
          [xTip * 0.4, yTop + 16],
          [-26, yTop * 0.45 + 10],
        ],
        grad(c, -28, yTop, xTip, yTop + 12, [
          [0, "rgba(255, 250, 222, 0.92)"],
          [0.55, "rgba(146, 244, 212, 0.72)"],
          [1, "rgba(243, 214, 122, 0.22)"],
        ]),
        GOLD_HI,
        1.1,
      );
    }
    c.globalAlpha = 1;
    // Ornate gilded wing spine & crescent gem clasp
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(-30, 12);
    c.quadraticCurveTo(-8, -32, 34, -44);
    c.stroke();
    paintGem(c, -24, 6, 5, 7, "#fff3b2", "#c89632");
  },

  // === 1. 银壁盾士 (elf-shield) ===
  elfShieldShell: (c: C) => {
    shape(
      c,
      [
        [-26, -48],
        [26, -48],
        [32, -16],
        [24, 18],
        [34, 48],
        [10, 52],
        [0, 40],
        [-10, 52],
        [-32, 46],
        [-24, 16],
      ],
      grad(c, -26, -48, 26, 50, [
        [0, "#f2f8fc"],
        [0.45, "#9db8cc"],
        [1, "#165448"],
      ]),
      INK,
      1.6,
    );
    // Moon-silver breastplate core
    shape(
      c,
      [
        [-20, -44],
        [20, -44],
        [24, -12],
        [0, 12],
        [-24, -12],
      ],
      grad(c, -20, -44, 16, 12, [
        [0, "#ffffff"],
        [0.55, "#d8e9f5"],
        [1, "#708da3"],
      ]),
      GOLD,
      1.3,
    );
    // Royal emerald waist tassets & gold laurel belt
    c.strokeStyle = "#263a47";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(-24, 14);
    c.lineTo(24, 14);
    c.stroke();
    c.strokeStyle = GOLD;
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(-24, 13);
    c.lineTo(24, 13);
    c.stroke();
    paintGem(c, 2, -20, 7, 10, "#7effd0", "#136e58");
    paintGem(c, 2, 13, 5, 6, "#fff2ad", "#b88224");
  },
  elfShieldHead: (c: C) => {
    // Pointed elven ears protruding behind open-faced silver-winged helm
    paintElfEar(c, -16, -2, -0.35, 1.05, "#e8edf2", "#7cf5ca");
    // Face & noble chin
    shape(
      c,
      [
        [-14, -22],
        [22, -20],
        [28, 6],
        [16, 34],
        [-14, 32],
      ],
      "#f2ece4",
      INK,
      1.3,
    );
    // Sculpted moon-silver knight helm with emerald visor & gold noseguard
    shape(
      c,
      [
        [-26, 20],
        [-30, -14],
        [-14, -44],
        [12, -46],
        [30, -24],
        [34, 4],
        [20, 10],
        [-4, 14],
        [-14, 34],
      ],
      grad(c, -24, -44, 24, 24, [
        [0, "#ffffff"],
        [0.5, "#c9dde9"],
        [1, "#5c7a91"],
      ]),
      INK,
      1.5,
    );
    // Bright glowing starlight eye in visor shadow
    shape(
      c,
      [
        [2, -6],
        [26, -10],
        [24, 6],
        [4, 8],
      ],
      "#132530",
      GOLD,
      1.1,
    );
    oval(c, 16, -1, 5, 2.8, "#8effd4");
    oval(c, 18, -1.5, 2.2, 1.6, "#ffffff");
    // Helm gold crest ridge
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-20, -26);
    c.quadraticCurveTo(4, -42, 27, -20);
    c.stroke();
  },
  elfShieldCrown: (c: C) => {
    // Twin sweeping silver helm wings & emerald plume
    shape(
      c,
      [
        [-6, 36],
        [-42, -10],
        [-30, -34],
        [-10, 6],
      ],
      grad(c, -40, -34, -6, 34, [
        [0, "#ffffff"],
        [1, "#a7c3d9"],
      ]),
      GOLD,
      1.3,
    );
    shape(
      c,
      [
        [4, 36],
        [42, -8],
        [32, -34],
        [10, 8],
      ],
      grad(c, 40, -34, 4, 34, [
        [0, "#ffffff"],
        [1, "#7ff0c6"],
      ]),
      GOLD,
      1.3,
    );
    paintGem(c, 0, 22, 6, 9, "#7effd0", "#136e58");
  },
  elfShieldCape: (c: C) =>
    paintCloak(c, "#187a64", "#104c45", "#092b2d", "#e4f0e8", GOLD),
  elfTowerShield: (c: C) => {
    // Majestic Gothic pointed-arch moon-silver & emerald-core tower shield
    shape(
      c,
      [
        [0, -54],
        [36, -40],
        [40, 12],
        [22, 42],
        [0, 56],
        [-22, 42],
        [-40, 12],
        [-36, -40],
      ],
      grad(c, -38, -50, 38, 52, [
        [0, "#ffffff"],
        [0.45, "#cde2f0"],
        [1, "#5c7a91"],
      ]),
      INK,
      1.8,
    );
    // Royal emerald inner face
    shape(
      c,
      [
        [0, -45],
        [28, -33],
        [31, 10],
        [16, 34],
        [0, 46],
        [-16, 34],
        [-31, 10],
        [-28, -33],
      ],
      grad(c, -26, -42, 26, 44, [
        [0, "#2aa886"],
        [0.55, "#156354"],
        [1, "#0a3330"],
      ]),
      GOLD,
      2.0,
    );
    // Gold filigree cross struts
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(0, -44);
    c.lineTo(0, 44);
    c.moveTo(-28, -4);
    c.lineTo(28, -4);
    c.stroke();
    // Large central faceted emerald sunstone
    paintGem(c, 0, -4, 13, 18, "#8effd6", "#0d6952");
    oval(c, -3, -9, 3.2, 4.5, "#ffffff");
  },

  // === 2. 精灵箭手 (elf-archer) ===
  elfArcherShell: (c: C) => {
    // Sleek forest ranger tunic over ivory pleated shirt + quiver strap
    shape(
      c,
      [
        [-20, -46],
        [20, -46],
        [24, -14],
        [18, 12],
        [28, 48],
        [8, 50],
        [0, 36],
        [-10, 50],
        [-26, 44],
        [-18, 10],
      ],
      grad(c, -20, -46, 22, 48, [
        [0, "#1c7a62"],
        [0.55, "#124c44"],
        [1, "#0b2e2f"],
      ]),
      INK,
      1.5,
    );
    // Ivory inner tunic chest & collar
    shape(
      c,
      [
        [-10, -44],
        [12, -44],
        [14, -8],
        [0, 14],
        [-12, -8],
      ],
      grad(c, -10, -42, 12, 12, [
        [0, "#f7faf4"],
        [1, "#b8d2cb"],
      ]),
      GOLD,
      1.0,
    );
    // Diagonal quiver strap & gold fletching behind shoulder
    shape(
      c,
      [
        [-22, -44],
        [-14, -44],
        [18, 14],
        [10, 16],
      ],
      "#5c3e2a",
      GOLD,
      1.1,
    );
    for (let i = 0; i < 3; i++) {
      const fx = -24 + i * 5;
      const fy = -48 - i * 2;
      shape(
        c,
        [
          [fx, fy],
          [fx - 4, fy - 12],
          [fx + 3, fy - 8],
        ],
        GOLD_HI,
        GOLD_SHADE,
        0.8,
      );
    }
    paintGem(c, 2, -20, 4.5, 6, "#86ffcf", "#136e58");
  },
  elfArcherHead: (c: C) => {
    // Long pointed elven ear & flowing moon-silver locks under emerald ranger hood
    paintElfEar(c, -16, 0, -0.32, 1.15, "#f5ede6", GOLD);
    // Sculpted ranger hood silhouette
    shape(
      c,
      [
        [-42, 14],
        [-34, -22],
        [-10, -48],
        [18, -38],
        [32, -16],
        [18, 2],
        [-10, 26],
        [-30, 34],
      ],
      grad(c, -30, -46, 24, 28, [
        [0, "#248f74"],
        [0.55, "#14574a"],
        [1, "#0a2e2c"],
      ]),
      INK,
      1.5,
    );
    // Crisp pale-ivory elven face peeking cleanly out of hood
    shape(
      c,
      [
        [-8, -18],
        [24, -18],
        [30, 4],
        [22, 24],
        [4, 30],
        [-10, 16],
      ],
      "#f7f0e6",
      INK,
      1.3,
    );
    // Sleek silver fringe locks
    shape(
      c,
      [
        [-12, -26],
        [18, -28],
        [26, -12],
        [6, -10],
        [-14, 14],
      ],
      "#eef5fa",
      "#8ba8bf",
      1.0,
    );
    // Sharp golden-emerald elven eye
    oval(c, 18, -2, 4.2, 2.4, "#153038");
    oval(c, 19, -2, 2.6, 1.8, "#94ffd2");
    oval(c, 20, -2.5, 1.1, 1.1, "#ffffff");
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-28, -16);
    c.quadraticCurveTo(-4, -38, 22, -22);
    c.stroke();
  },
  elfArcherCrown: (c: C) => {
    // Swept gold feather & moonstone diadem
    shape(
      c,
      [
        [-22, 26],
        [-6, 12],
        [24, 22],
        [4, 28],
      ],
      GOLD,
      INK,
      1.0,
    );
    shape(
      c,
      [
        [-6, 16],
        [-28, -28],
        [-10, -18],
        [2, 12],
      ],
      GOLD_HI,
      GOLD_SHADE,
      1.0,
    );
    paintGem(c, 6, 18, 4.5, 6, "#88ffd4", "#157359");
  },
  elfArcherCape: (c: C) =>
    paintCloak(c, "#21876b", "#135246", "#0b2c2d", "#eff5ea", "#82ebb8"),
  elfLongbow: (c: C) => {
    // Ornate recurve ivory & gilded elven longbow with nocked moon-arrow
    c.strokeStyle = INK;
    c.lineWidth = 6.5;
    c.beginPath();
    c.moveTo(-12, -50);
    c.bezierCurveTo(22, -32, 14, -12, 14, 0);
    c.bezierCurveTo(14, 12, 22, 32, -12, 50);
    c.stroke();
    c.strokeStyle = grad(c, -10, -50, 18, 50, [
      [0, GOLD_HI],
      [0.3, "#eef4ea"],
      [0.5, GOLD],
      [0.7, "#eef4ea"],
      [1, GOLD_HI],
    ]);
    c.lineWidth = 4.2;
    c.beginPath();
    c.moveTo(-12, -50);
    c.bezierCurveTo(22, -32, 14, -12, 14, 0);
    c.bezierCurveTo(14, 12, 22, 32, -12, 50);
    c.stroke();
    // Silver bowstring pulled slightly & glowing silver-emerald arrow
    c.strokeStyle = "#dffdf2";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-12, -50);
    c.lineTo(-18, 0);
    c.lineTo(-12, 50);
    c.stroke();
    c.strokeStyle = "#f4ffe8";
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(-22, 0);
    c.lineTo(36, 0);
    c.stroke();
    shape(
      c,
      [
        [38, 0],
        [24, -6],
        [27, 0],
        [24, 6],
      ],
      "#94ffd6",
      GOLD,
      0.9,
    );
    paintGem(c, 14, 0, 4.5, 6.5, "#8effd4", "#156d55");
  },

  // === 3. 星辉咏使 (elf-chanter) ===
  elfChanterShell: (c: C) => {
    // Ivory & royal twilight celestial priestess vestments with golden starlight embroidery
    shape(
      c,
      [
        [-22, -48],
        [22, -48],
        [26, -12],
        [30, 48],
        [8, 52],
        [-8, 52],
        [-30, 46],
        [-26, -12],
      ],
      grad(c, -24, -48, 24, 52, [
        [0, "#fafcf8"],
        [0.45, "#dbe7f2"],
        [1, "#223c5c"],
      ]),
      INK,
      1.5,
    );
    // Deep sapphire-indigo center stole draped with gold stars
    shape(
      c,
      [
        [-9, -46],
        [11, -46],
        [14, 46],
        [-12, 46],
      ],
      grad(c, -10, -44, 10, 46, [
        [0, "#243d63"],
        [0.6, "#162945"],
        [1, "#0f1b30"],
      ]),
      GOLD,
      1.2,
    );
    // Golden star embroidery down stole
    for (const sy of [-12, 10, 30]) {
      paintGem(c, 1, sy, 3.8, 5.2, "#fff5b8", "#c89632");
    }
    paintGem(c, 1, -28, 6, 8, "#88ffd4", "#167058");
  },
  elfChanterHead: (c: C) => {
    // Serene ivory high-elf priestess with long flowing silver hair & gold crescent bindi
    paintElfEar(c, -14, 0, -0.3, 1.15, "#faf3eb", "#fff2aa");
    // Flowing moon-silver hair waterfall behind head
    shape(
      c,
      [
        [-30, 40],
        [-34, -18],
        [-14, -42],
        [18, -36],
        [22, 6],
        [-6, 44],
      ],
      grad(c, -28, -40, 14, 40, [
        [0, "#ffffff"],
        [0.55, "#d8e7f4"],
        [1, "#89a5be"],
      ]),
      INK,
      1.4,
    );
    // Face
    shape(
      c,
      [
        [-8, -20],
        [22, -20],
        [28, 4],
        [18, 28],
        [0, 32],
        [-12, 14],
      ],
      "#fcf6ef",
      INK,
      1.3,
    );
    // Soft silver bangs & golden circlet band
    shape(
      c,
      [
        [-12, -28],
        [18, -26],
        [24, -12],
        [4, -12],
        [-14, 14],
      ],
      "#f2f7fc",
      "#8ba5bd",
      0.9,
    );
    oval(c, 16, -2, 4, 2.4, "#153038");
    oval(c, 17, -2, 2.6, 1.8, "#ffe788");
    oval(c, 18, -2.5, 1.1, 1.1, "#ffffff");
    paintGem(c, 10, -16, 2.5, 3.8, "#fff6bc", "#c89632");
  },
  elfChanterCrown: (c: C) => {
    // Floating triple moon-phase gilded halo tiara
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(0, 14, 26, Math.PI * 1.12, Math.PI * 1.88);
    c.stroke();
    shape(
      c,
      [
        [-10, 14],
        [0, -28],
        [10, 14],
        [0, 22],
      ],
      GOLD,
      INK,
      1.1,
    );
    paintGem(c, 0, -4, 5.5, 8.5, "#fff7c2", "#c89632");
    oval(c, -22, 10, 4.5, 4.5, GOLD_HI);
    oval(c, 22, 10, 4.5, 4.5, GOLD_HI);
  },
  elfChanterCape: (c: C) =>
    paintCloak(c, "#eef5fc", "#9ec4da", "#223d61", "#fff5cc", GOLD_HI),
  elfStaff: (c: C) => {
    // Long silver-ivory scepter crowned by a golden crescent double-ring & faceted star crystal
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(0, 54);
    c.stroke();
    c.strokeStyle = grad(c, -3, -18, 3, 54, [
      [0, GOLD_HI],
      [0.4, "#eef5fa"],
      [1, GOLD_SHADE],
    ]);
    c.lineWidth = 3.8;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(0, 54);
    c.stroke();
    // Crescent cradle head
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(0, -34, 18, 0.25 * Math.PI, 0.75 * Math.PI, true);
    c.stroke();
    c.strokeStyle = GOLD;
    c.lineWidth = 2.0;
    c.beginPath();
    c.arc(0, -34, 23, Math.PI * 0.85, Math.PI * 2.15);
    c.stroke();
    // Faceted star-gem floating inside crescent
    paintGem(c, 0, -34, 9, 13, "#fff6be", "#6ce8c0");
    oval(c, -2, -39, 2.4, 3.2, "#ffffff");
  },

  // === 4. 精灵魔剑士 (elf-blade) ===
  elfBladeShell: (c: C) => {
    // Royal navy-black spellblade coat + asymmetric moon-silver breastplate & gold baldric
    shape(
      c,
      [
        [-22, -48],
        [22, -48],
        [26, -14],
        [19, 12],
        [32, 48],
        [10, 52],
        [0, 38],
        [-12, 52],
        [-30, 44],
        [-20, 8],
      ],
      grad(c, -22, -48, 22, 50, [
        [0, "#243b59"],
        [0.55, "#152538"],
        [1, "#0b1420"],
      ]),
      INK,
      1.6,
    );
    // Asymmetric moon-silver armor plates + ivory high collar
    shape(
      c,
      [
        [-20, -44],
        [14, -44],
        [18, -14],
        [-2, 10],
        [-22, -12],
      ],
      grad(c, -20, -44, 14, 10, [
        [0, "#ffffff"],
        [0.5, "#cbe0ee"],
        [1, "#6b88a0"],
      ]),
      GOLD,
      1.2,
    );
    // Diagonal gilded spell-sash + three tri-element runes
    c.strokeStyle = GOLD;
    c.lineWidth = 4.2;
    c.beginPath();
    c.moveTo(-20, 12);
    c.lineTo(22, 6);
    c.stroke();
    paintGem(c, -10, -24, 3.5, 5, "#ff8c52", "#9e2618");
    paintGem(c, 0, -18, 3.5, 5, "#80e2ff", "#1a6a9c");
    paintGem(c, 10, -12, 3.5, 5, "#fff4b0", "#b88224");
    paintGem(c, 2, 9, 5, 6.5, "#7effd0", "#136e58");
  },
  elfBladeHead: (c: C) => {
    // Proud royal High-Elf Spellblade with sweeping silver hair & sharp golden eyes
    paintElfEar(c, -15, 0, -0.34, 1.15, "#f5ede6", "#ffe488");
    // Sweeping swept-back silver mane
    shape(
      c,
      [
        [-38, 8],
        [-30, -24],
        [-8, -42],
        [20, -34],
        [26, -14],
        [-6, 18],
        [-24, 34],
      ],
      grad(c, -34, -40, 20, 26, [
        [0, "#ffffff"],
        [0.55, "#c8ddee"],
        [1, "#6b87a0"],
      ]),
      INK,
      1.5,
    );
    // Noble face
    shape(
      c,
      [
        [-8, -20],
        [22, -20],
        [28, 4],
        [18, 28],
        [0, 32],
        [-10, 14],
      ],
      "#f7efe6",
      INK,
      1.3,
    );
    // Forward silver lock over brow
    shape(
      c,
      [
        [2, -26],
        [26, -18],
        [16, -2],
        [-4, -8],
      ],
      "#eef6fc",
      "#7995ad",
      0.9,
    );
    // Fierce golden-amber spellblade eyes
    oval(c, 17, -2, 4.4, 2.5, "#142434");
    oval(c, 18, -2, 2.8, 1.8, "#ffdd78");
    oval(c, 19.2, -2.4, 1.1, 1.1, "#ffffff");
  },
  elfBladeCrown: (c: C) => {
    // Asymmetric gilded winglet circlet + three hovering elemental crystals (Flame/Frost/Arcane)
    shape(
      c,
      [
        [-18, 26],
        [-38, -6],
        [-24, -18],
        [-4, 18],
      ],
      GOLD_HI,
      GOLD_SHADE,
      1.1,
    );
    shape(
      c,
      [
        [-18, 26],
        [24, 20],
        [16, 28],
        [-18, 31],
      ],
      GOLD,
      INK,
      1.0,
    );
    paintGem(c, -18, -22, 4.5, 6.5, "#ff7d48", "#942214");
    paintGem(c, 0, -28, 4.5, 6.5, "#78dcff", "#1b6796");
    paintGem(c, 18, -22, 4.5, 6.5, "#fff4a8", "#b58220");
  },
  elfBladeCape: (c: C) =>
    paintCloak(c, "#213654", "#142138", "#0b1120", "#fae49c", GOLD_HI),
  elfRuneblade: (c: C) => {
    // Slender royal greatsword with winged gold crossguard & 3 elemental gems along the silver spine
    // Double-edged blade silhouette
    shape(
      c,
      [
        [0, -56],
        [9, -38],
        [7, 24],
        [-7, 24],
        [-9, -38],
      ],
      grad(c, -8, -54, 8, 24, [
        [0, "#ffffff"],
        [0.45, "#d8ecfc"],
        [1, "#6b88a4"],
      ]),
      INK,
      1.5,
    );
    // Razor bright highlight fuller down center
    c.strokeStyle = "#ffffff";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(0, -50);
    c.lineTo(0, 22);
    c.stroke();
    // Tri-elemental runestones set into blade spine
    paintGem(c, 0, -24, 3.2, 5.2, "#ff7842", "#9e2412");
    paintGem(c, 0, -6, 3.2, 5.2, "#78dcff", "#1c6c9e");
    paintGem(c, 0, 12, 3.2, 5.2, "#fff2a0", "#b88220");
    // Winged gilded crossguard & moon-emerald pommel
    shape(
      c,
      [
        [-22, 18],
        [-8, 22],
        [8, 22],
        [22, 18],
        [12, 29],
        [-12, 29],
      ],
      grad(c, -20, 18, 20, 28, [
        [0, GOLD_HI],
        [0.5, GOLD],
        [1, GOLD_SHADE],
      ]),
      INK,
      1.2,
    );
    c.strokeStyle = "#162d3d";
    c.lineWidth = 4.6;
    c.beginPath();
    c.moveTo(0, 29);
    c.lineTo(0, 48);
    c.stroke();
    paintGem(c, 0, 50, 5, 6, "#88ffd4", "#146e56");
  },
};
