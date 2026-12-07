import { grad, oval, shape, type C, type PartPainter } from "./draw-helpers.ts";

const OBS_INK = "#09040e";
const OBS_HI = "#5e4378";
const OBS_MID = "#2c1b3e";
const OBS_DARK = "#140b1f";
const EMBER_HI = "#ffb3e6";
const EMBER = "#e94fa8";
const MAGMA = "#ff6848";

function paintDemonHornCrown(c: C, spread = 16, height = 22, glowCol = EMBER) {
  for (const side of [-1, 1]) {
    shape(
      c,
      [
        [side * 4, 4],
        [side * (spread * 0.72), -height * 0.48],
        [side * spread, -height],
        [side * (spread * 0.42), -height * 0.6],
        [side * 8, 2],
      ],
      grad(c, 0, 4, side * spread, -height, [
        [0, OBS_MID],
        [0.65, "#462860"],
        [1, glowCol],
      ]),
      OBS_INK,
      1.3,
    );
  }
  oval(c, 0, 0, 4, 5, EMBER_HI);
}

function paintTatteredCloak(c: C, top: string, bot: string, trim: string) {
  shape(
    c,
    [
      [-14, -50],
      [14, -48],
      [28, 4],
      [34, 42],
      [16, 54],
      [4, 40],
      [-10, 56],
      [-28, 44],
      [-24, 0],
    ],
    grad(c, -22, -48, 26, 52, [
      [0, top],
      [1, bot],
    ]),
    OBS_INK,
    1.5,
  );
  c.strokeStyle = trim;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(-22, 22);
  c.lineTo(-10, 54);
  c.moveTo(14, 24);
  c.lineTo(16, 52);
  c.stroke();
}

export const OUTLAND_PAINTERS: Record<string, PartPainter> = {
  abyssArm(c) {
    shape(
      c,
      [
        [-5, -10],
        [5, -10],
        [6, 10],
        [-6, 10],
      ],
      grad(c, -6, -10, 6, 10, [
        [0, OBS_HI],
        [1, OBS_DARK],
      ]),
      OBS_INK,
      1.3,
    );
    oval(c, 0, -5, 4, 2.5, EMBER);
  },
  abyssGlove(c) {
    shape(
      c,
      [
        [-5, -8],
        [5, -8],
        [6, 6],
        [0, 10],
        [-6, 6],
      ],
      grad(c, -5, -8, 5, 10, [
        [0, "#3e2754"],
        [1, "#160c22"],
      ]),
      OBS_INK,
      1.3,
    );
  },
  abyssLeg(c) {
    shape(
      c,
      [
        [-5, -11],
        [5, -11],
        [4.5, 11],
        [-4.5, 11],
      ],
      grad(c, -5, -11, 5, 11, [
        [0, OBS_MID],
        [1, OBS_DARK],
      ]),
      OBS_INK,
      1.2,
    );
  },
  abyssBoot(c) {
    shape(
      c,
      [
        [-8, -5],
        [7, -5],
        [12, 3],
        [9, 7],
        [-9, 7],
      ],
      grad(c, -9, -5, 12, 7, [
        [0, "#4a2c62"],
        [1, OBS_DARK],
      ]),
      OBS_INK,
      1.3,
    );
    oval(c, 2, 0, 2.2, 2.2, EMBER_HI);
  },

  // 1. 渊铁戟兵
  halberdierShell(c) {
    shape(
      c,
      [
        [-19, -22],
        [19, -22],
        [16, 18],
        [0, 24],
        [-16, 18],
      ],
      grad(c, 0, -22, 0, 24, [
        [0, "#4d3266"],
        [0.55, "#231434"],
        [1, "#11081b"],
      ]),
      OBS_INK,
      1.7,
    );
    shape(
      c,
      [
        [-10, -14],
        [10, -14],
        [0, 12],
      ],
      "rgba(233,79,168,0.45)",
      EMBER_HI,
      1,
    );
  },
  halberdierHead(c) {
    shape(
      c,
      [
        [-12, -14],
        [12, -14],
        [14, 6],
        [0, 16],
        [-14, 6],
      ],
      grad(c, 0, -14, 0, 16, [
        [0, OBS_HI],
        [1, OBS_DARK],
      ]),
      OBS_INK,
      1.5,
    );
    oval(c, 5, 1, 3.6, 2.2, EMBER_HI);
  },
  halberdierCrown(c) {
    paintDemonHornCrown(c, 15, 22, EMBER_HI);
  },
  halberdierCape(c) {
    paintTatteredCloak(c, "#2b163d", "#0f0718", "rgba(233,79,168,0.5)");
  },
  abyssHalberd(c) {
    // Pole shaft
    c.strokeStyle = "#48345e";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 48);
    c.lineTo(0, -34);
    c.stroke();
    // Crescent obsidian axe blade + spear tip
    shape(
      c,
      [
        [0, -54],
        [8, -32],
        [16, -20],
        [5, -8],
        [-4, -22],
        [-6, -34],
      ],
      grad(c, -6, -54, 16, -8, [
        [0, "#ffd4f0"],
        [0.45, EMBER],
        [1, "#2a1440"],
      ]),
      OBS_INK,
      1.4,
    );
  },

  // 2. 裂隙灯翼魔
  impShell(c) {
    shape(
      c,
      [
        [-13, -18],
        [13, -18],
        [10, 16],
        [0, 22],
        [-10, 16],
      ],
      grad(c, 0, -18, 0, 22, [
        [0, "#512352"],
        [1, "#180a22"],
      ]),
      OBS_INK,
      1.5,
    );
    oval(c, 0, -2, 5, 5, MAGMA);
  },
  impHead(c) {
    oval(c, 0, 0, 12, 13, OBS_MID);
    c.strokeStyle = OBS_INK;
    c.lineWidth = 1.4;
    c.stroke();
    oval(c, 5, -1, 3.4, 2.5, "#ffae78");
  },
  impCrown(c) {
    paintDemonHornCrown(c, 18, 24, MAGMA);
  },
  impCape(c) {
    paintTatteredCloak(c, "#381238", "#120616", "rgba(255,104,72,0.5)");
  },
  impWing(c) {
    shape(
      c,
      [
        [0, 4],
        [-12, -20],
        [-28, -24],
        [-22, -2],
        [-30, 8],
        [-14, 12],
        [-4, 16],
      ],
      grad(c, 0, 0, -28, -14, [
        [0, "#3b173c"],
        [0.7, "#702458"],
        [1, "rgba(255,96,154,0.8)"],
      ]),
      OBS_INK,
      1.3,
    );
  },
  impLantern(c) {
    c.strokeStyle = "#8a68a6";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 18);
    c.lineTo(0, -12);
    c.stroke();
    shape(
      c,
      [
        [-9, -6],
        [0, -18],
        [9, -6],
        [7, 14],
        [-7, 14],
      ],
      "#1c0d28",
      OBS_INK,
      1.4,
    );
    oval(c, 0, 3, 5, 7, MAGMA);
    oval(c, 0, 3, 2.5, 4, "#fff0c2");
  },

  // 3. 窃光弩手
  arbalestShell(c) {
    shape(
      c,
      [
        [-16, -20],
        [16, -20],
        [13, 18],
        [0, 23],
        [-13, 18],
      ],
      grad(c, 0, -20, 0, 23, [
        [0, "#433163"],
        [1, "#140b24"],
      ]),
      OBS_INK,
      1.5,
    );
    oval(c, 0, -4, 4, 6, "#d794ff");
  },
  arbalestHead(c) {
    shape(
      c,
      [
        [-11, -15],
        [11, -15],
        [10, 10],
        [0, 16],
        [-12, 8],
      ],
      grad(c, -8, -14, 10, 14, [
        [0, "#362452"],
        [1, OBS_DARK],
      ]),
      OBS_INK,
      1.4,
    );
    oval(c, 4.5, 0, 4, 2, "#ffd1ff");
  },
  arbalestCrown(c) {
    paintDemonHornCrown(c, 13, 19, "#d984ff");
  },
  arbalestCape(c) {
    paintTatteredCloak(c, "#251942", "#0c071a", "rgba(215,148,255,0.5)");
  },
  abyssCrossbow(c) {
    shape(
      c,
      [
        [-3, -24],
        [16, -14],
        [18, 0],
        [16, 14],
        [-3, 24],
        [4, 0],
      ],
      grad(c, -2, -24, 18, 24, [
        [0, "#5a3d7a"],
        [1, "#1d1030"],
      ]),
      OBS_INK,
      1.5,
    );
    c.strokeStyle = "#f2a6ff";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(14, -14);
    c.lineTo(-4, 0);
    c.lineTo(14, 14);
    c.stroke();
    oval(c, 8, 0, 4, 4, "#ffe2ff");
  },

  // 4. 铸渊链锤重铠
  bruteShell(c) {
    shape(
      c,
      [
        [-25, -24],
        [25, -24],
        [22, 20],
        [0, 26],
        [-22, 20],
      ],
      grad(c, 0, -24, 0, 26, [
        [0, "#5c2f4f"],
        [0.5, "#2b1328"],
        [1, "#110612"],
      ]),
      OBS_INK,
      1.9,
    );
    oval(c, 0, -3, 8, 6, MAGMA);
  },
  bruteHead(c) {
    shape(
      c,
      [
        [-15, -14],
        [15, -14],
        [17, 8],
        [0, 17],
        [-17, 8],
      ],
      grad(c, 0, -14, 0, 17, [
        [0, "#4f2744"],
        [1, "#19091a"],
      ]),
      OBS_INK,
      1.6,
    );
    c.fillStyle = "#ffae70";
    c.fillRect(-6, -2, 16, 3);
  },
  bruteCrown(c) {
    paintDemonHornCrown(c, 22, 26, MAGMA);
  },
  bruteCape(c) {
    paintTatteredCloak(c, "#3d182e", "#130710", "rgba(255,104,72,0.58)");
  },
  abyssFlail(c) {
    c.strokeStyle = "#69517d";
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(0, 46);
    c.lineTo(0, -18);
    c.stroke();
    // Massive spiked abyssal forge maul head
    shape(
      c,
      [
        [-16, -46],
        [16, -46],
        [20, -26],
        [16, -12],
        [-16, -12],
        [-20, -26],
      ],
      grad(c, -18, -46, 18, -12, [
        [0, "#ff9268"],
        [0.45, "#4f223d"],
        [1, "#160916"],
      ]),
      OBS_INK,
      1.8,
    );
    oval(c, 0, -28, 7, 7, MAGMA);
  },

  // 5. 窃光铸司（精英）
  forgemasterShell(c) {
    shape(
      c,
      [
        [-16, -22],
        [16, -22],
        [20, 20],
        [0, 26],
        [-20, 20],
      ],
      grad(c, 0, -22, 0, 26, [
        [0, "#4c286e"],
        [0.6, "#221038"],
        [1, "#0d0618"],
      ]),
      OBS_INK,
      1.6,
    );
    oval(c, 0, -4, 6, 8, EMBER_HI);
  },
  forgemasterHead(c) {
    shape(
      c,
      [
        [-12, -16],
        [12, -16],
        [10, 12],
        [0, 18],
        [-10, 12],
      ],
      grad(c, 0, -16, 0, 18, [
        [0, "#422260"],
        [1, "#140924"],
      ]),
      OBS_INK,
      1.5,
    );
    oval(c, 4, 0, 4.5, 2.5, "#ffd9ff");
  },
  forgemasterCrown(c) {
    paintDemonHornCrown(c, 19, 28, EMBER_HI);
    oval(c, 0, -14, 4, 7, "#ff9ef0");
  },
  forgemasterCape(c) {
    paintTatteredCloak(c, "#38185a", "#10061f", "rgba(255,158,240,0.62)");
  },
  forgemasterRod(c) {
    c.strokeStyle = "#5c427a";
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(0, 44);
    c.lineTo(0, -28);
    c.stroke();
    // Inverted black prism finial
    shape(
      c,
      [
        [0, -52],
        [14, -34],
        [0, -16],
        [-14, -34],
      ],
      grad(c, -12, -52, 12, -16, [
        [0, EMBER_HI],
        [0.5, EMBER],
        [1, "#190a2b"],
      ]),
      OBS_INK,
      1.5,
    );
  },
};
