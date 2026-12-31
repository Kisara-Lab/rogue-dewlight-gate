import {
  grad,
  oval,
  paintTintedCape,
  shape,
  type C,
  type PartPainter,
} from "./draw-helpers.ts";

export const ELITE_PAINTERS: Record<string, PartPainter> = {
  thunderShell: (c: C) => {
    // Midnight-indigo & electric-cyan assassin cuirass with lightning crest
    shape(
      c,
      [
        [-16, -46],
        [16, -46],
        [30, -18],
        [20, 34],
        [0, 48],
        [-20, 34],
        [-30, -18],
      ],
      grad(c, -24, -46, 24, 46, [
        [0, "#354b8c"],
        [0.5, "#192248"],
        [1, "#0b1026"],
      ]),
      "#7ceeff",
      1.3,
    );
    // Jagged lightning sigil
    shape(
      c,
      [
        [6, -34],
        [-10, -2],
        [2, -2],
        [-6, 30],
        [12, -8],
        [0, -8],
      ],
      "#fff2a8",
      "#7ceeff",
      1.1,
    );
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 15, -45],
          [side * 40, -34],
          [side * 27, -12],
        ],
        "#243568",
        "#9ef6ff",
      );
    }
  },
  thunderHead: (c: C) => {
    shape(
      c,
      [
        [0, -45],
        [30, -16],
        [20, 34],
        [0, 43],
        [-20, 34],
        [-30, -16],
      ],
      grad(c, -26, -42, 26, 42, [
        [0, "#3b4c80"],
        [0.55, "#182142"],
        [1, "#0a0e20"],
      ]),
      "#9ef6ff",
      1.3,
    );
    // Glowing lightning visor eye slit
    shape(
      c,
      [
        [-16, -6],
        [22, -10],
        [16, 2],
        [-12, 0],
      ],
      "#7ceeff",
      "#ffffff",
    );
    oval(c, 11, -5, 3.2, 2.2, "#fff9cc");
  },
  thunderCrown: (c: C) => {
    // Twin jagged cyan-gold lightning horns
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 8, 36],
          [side * 22, 2],
          [side * 12, 0],
          [side * 38, -46],
          [side * 24, -4],
          [side * 34, -2],
        ],
        "#2a3f78",
        "#9ef6ff",
        1.3,
      );
    }
    oval(c, 0, 12, 6, 6, "#fff2a8");
  },
  thunderCape: paintTintedCape,
  thunderBlade: (c: C) => {
    // Curved electric-cyan & gold lightning odachi
    shape(
      c,
      [
        [3, -58],
        [-6, -30],
        [-4, 22],
        [3, 22],
        [7, -26],
      ],
      grad(c, -6, -56, 6, 22, [
        [0, "#ffffff"],
        [0.45, "#8ef6ff"],
        [1, "#2a699e"],
      ]),
      "#d8fbff",
      1.3,
    );
    shape(
      c,
      [
        [-16, 22],
        [0, 16],
        [16, 22],
        [0, 28],
      ],
      "#ffdf85",
      "#fffbe0",
    );
    shape(
      c,
      [
        [-3, 28],
        [3, 28],
        [3, 52],
        [-3, 52],
      ],
      "#1b284d",
      "#7ceeff",
    );
  },
  lotusShell: (c: C) => {
    // Obsidian-crimson demon hunter cuirass with burning lotus core & gilded trim
    shape(
      c,
      [
        [-17, -46],
        [17, -46],
        [31, -18],
        [21, 34],
        [0, 48],
        [-21, 34],
        [-31, -18],
      ],
      grad(c, -26, -46, 26, 46, [
        [0, "#6e1b2c"],
        [0.5, "#3b0f1e"],
        [1, "#190710"],
      ]),
      "#ff7b6b",
      1.3,
    );
    // Glowing crimson lotus core & golden ribs
    oval(c, 0, -4, 11, 13, "rgba(255, 102, 84, 0.45)");
    shape(
      c,
      [
        [0, -24],
        [10, -4],
        [0, 16],
        [-10, -4],
      ],
      grad(c, 0, -22, 0, 16, [
        [0, "#fff5cc"],
        [0.45, "#ff6b57"],
        [1, "#b3192b"],
      ]),
      "#ffd88a",
      1.1,
    );
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 15, -45],
          [side * 42, -32],
          [side * 28, -10],
        ],
        "#4f1221",
        "#ff9e7a",
      );
    }
  },
  lotusHead: (c: C) => {
    // Crimson-obsidian ranger hood & gilded half-mask with fiery golden eyes
    shape(
      c,
      [
        [-38, 12],
        [-32, -22],
        [-16, -44],
        [2, -52],
        [24, -38],
        [36, -14],
        [32, 24],
        [16, 38],
        [-14, 38],
        [-34, 28],
      ],
      grad(c, -28, -48, 26, 36, [
        [0, "#8f2234"],
        [0.55, "#47111e"],
        [1, "#1e0810"],
      ]),
      "#ff8870",
      1.3,
    );
    oval(c, 6, 0, 20, 27, "#14060c");
    // Gilded half-mask plate across cheeks & brow
    shape(
      c,
      [
        [-12, -16],
        [24, -18],
        [26, 6],
        [10, 22],
        [-14, 14],
      ],
      grad(c, -12, -16, 24, 20, [
        [0, "#f5d487"],
        [0.6, "#c98b44"],
        [1, "#6b3822"],
      ]),
      "#fff0b8",
      1.0,
    );
    oval(c, 8, -4, 3.4, 3.2, "#ffe680");
    oval(c, 20, -4, 3.2, 3.0, "#ffe680");
    oval(c, 8.5, -4.5, 1.3, 1.4, "#ffffff");
    oval(c, 20.5, -4.5, 1.2, 1.3, "#ffffff");
    oval(c, 14, -22, 3.2, 4.2, "#ff6859");
  },
  lotusCrown: (c: C) => {
    // Blazing 5-petal crimson-gold lotus fire crown
    for (let i = -2; i <= 2; i++) {
      const ang = i * 0.34;
      const tipX = Math.sin(ang) * 44;
      const tipY = 26 - Math.cos(ang) * 58;
      shape(
        c,
        [
          [i * 4 - 8, 28],
          [tipX, tipY],
          [i * 4 + 8, 28],
        ],
        grad(c, 0, tipY, 0, 28, [
          [0, "#fff2a8"],
          [0.45, "#ff5c54"],
          [1, "#6b1222"],
        ]),
        "#ffd088",
        1.1,
      );
    }
    oval(c, 0, 14, 8, 8, "#ff9270");
    oval(c, 0, 14, 4, 4, "#fffbe0");
  },
  lotusCape: paintTintedCape,
  lotusBow: (c: C) => {
    // Twin-winged obsidian-gold recurve demon bow (live bowstring & energy arrow rendered by @kisara-lab/action-a)
    // Upper bow limb
    shape(
      c,
      [
        [-4, -2],
        [16, -24],
        [22, -44],
        [7, -58],
        [11, -40],
        [4, -20],
        [-8, -2],
      ],
      grad(c, -6, -58, 22, -2, [
        [0, "#ffd884"],
        [0.45, "#a62436"],
        [1, "#2a0b15"],
      ]),
      "#ffbe82",
      1.2,
    );
    // Lower bow limb
    shape(
      c,
      [
        [-4, 2],
        [16, 24],
        [22, 44],
        [7, 58],
        [11, 40],
        [4, 20],
        [-8, 2],
      ],
      grad(c, -6, 58, 22, 2, [
        [0, "#ffd884"],
        [0.45, "#a62436"],
        [1, "#2a0b15"],
      ]),
      "#ffbe82",
      1.2,
    );
    // Gilded string nock tips aligned to crop center x=7
    oval(c, 7, -55, 2.8, 2.8, "#ffe49c");
    oval(c, 7, 55, 2.8, 2.8, "#ffe49c");
    // Center grip lotus crest
    oval(c, -2, 0, 6.5, 8.5, "#f0c975");
    oval(c, -2, 0, 3.2, 4.5, "#ff5c54");
  },
  knightShell: (c: C) => {
    // Obsidian-violet heavy knight breastplate + spiked gilded pauldrons + rune core
    shape(
      c,
      [
        [-24, -46],
        [24, -46],
        [36, -16],
        [24, 38],
        [0, 50],
        [-24, 38],
        [-36, -16],
      ],
      grad(c, -30, -46, 30, 48, [
        [0, "#3d2266"],
        [0.5, "#1f1238"],
        [1, "#0c071a"],
      ]),
      "#c484ff",
      1.4,
    );
    // Gilded rib plates
    c.strokeStyle = "#e6c373";
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(-24, -18);
    c.lineTo(0, -6);
    c.lineTo(24, -18);
    c.moveTo(-20, 4);
    c.lineTo(0, 16);
    c.lineTo(20, 4);
    c.stroke();
    // Pulsing violet runic core
    oval(c, 0, -4, 9.5, 11.5, "rgba(186, 114, 255, 0.42)");
    oval(c, 0, -4, 5.5, 7, "#d99cff");
    oval(c, -1, -6, 2.2, 2.8, "#ffffff");
    // Spiked shoulder pauldrons
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 16, -46],
          [side * 46, -38],
          [side * 34, -8],
          [side * 18, -18],
        ],
        grad(c, side * 16, -46, side * 44, -10, [
          [0, "#e8c474"],
          [0.55, "#45246b"],
          [1, "#180b29"],
        ]),
        "#ffe099",
        1.2,
      );
    }
  },
  knightHead: (c: C) => {
    // Full obsidian-gold winged knight helm with glowing violet eyes in T-visor slit
    shape(
      c,
      [
        [-34, 10],
        [-30, -24],
        [-14, -48],
        [0, -54],
        [18, -46],
        [32, -20],
        [28, 28],
        [8, 42],
        [-12, 42],
        [-30, 28],
      ],
      grad(c, -28, -50, 28, 40, [
        [0, "#462970"],
        [0.55, "#1f1238"],
        [1, "#0d081c"],
      ]),
      "#c994ff",
      1.4,
    );
    // Gilded crest brow & T-visor shadow
    shape(
      c,
      [
        [-14, -36],
        [16, -34],
        [24, -10],
        [-2, -10],
        [-8, -16],
      ],
      "#e6c275",
      "#fff0ba",
      1.0,
    );
    shape(
      c,
      [
        [-10, -8],
        [25, -8],
        [22, 2],
        [10, 2],
        [10, 24],
        [3, 24],
        [3, 2],
        [-10, 2],
      ],
      "#080412",
      "#945ce6",
      0.9,
    );
    // Burning violet eyes inside slit
    oval(c, 3, -3, 3.4, 2.4, "#d98cff");
    oval(c, 17, -3, 3.2, 2.2, "#d98cff");
    oval(c, 3.5, -3.5, 1.3, 1.1, "#ffffff");
    oval(c, 17.5, -3.5, 1.2, 1.0, "#ffffff");
  },
  knightCrown: (c: C) => {
    // Towering obsidian-gold demonic knight horns & flowing violet plume
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 8, 34],
          [side * 16, 2],
          [side * 42, -38],
          [side * 30, -52],
          [side * 22, -18],
          [side * 30, 12],
        ],
        grad(c, 0, -50, 0, 32, [
          [0, "#ffe49c"],
          [0.45, "#b3843e"],
          [1, "#2a1647"],
        ]),
        "#ffebad",
        1.2,
      );
    }
    // Central flowing violet flame plume
    shape(
      c,
      [
        [0, -52],
        [-14, -14],
        [-8, 28],
        [8, 28],
        [14, -14],
      ],
      grad(c, 0, -50, 0, 26, [
        [0, "#f5d8ff"],
        [0.5, "#b46cff"],
        [1, "#411775"],
      ]),
      "#e6bdff",
      1.0,
    );
    oval(c, 0, 16, 6.5, 6.5, "#ffe499");
    oval(c, 0, 16, 3.2, 3.2, "#ffffff");
  },
  knightCape: paintTintedCape,
  knightBlade: (c: C) => {
    // Heavy obsidian-violet runeblade greatsword (originY: 0.78)
    shape(
      c,
      [
        [0, -58],
        [-14, -32],
        [-12, 22],
        [0, 26],
        [12, 22],
        [14, -32],
      ],
      grad(c, -12, -56, 12, 24, [
        [0, "#e6c9ff"],
        [0.35, "#6b2eb8"],
        [0.85, "#230f42"],
        [1, "#120724"],
      ]),
      "#dfb8ff",
      1.4,
    );
    // Glowing runic fuller down center
    shape(
      c,
      [
        [-2.6, -46],
        [2.6, -46],
        [3.2, 16],
        [-3.2, 16],
      ],
      grad(c, 0, -46, 0, 16, [
        [0, "#ffffff"],
        [0.5, "#cf8cff"],
        [1, "#8238e0"],
      ]),
      "#f2d4ff",
      0.7,
    );
    // Bat-wing gilded crossguard & violet jewel
    shape(
      c,
      [
        [-28, 22],
        [-16, 13],
        [0, 21],
        [16, 13],
        [28, 22],
        [14, 30],
        [0, 32],
        [-14, 30],
      ],
      grad(c, -26, 14, 26, 30, [
        [0, "#ffe89e"],
        [0.5, "#c49444"],
        [1, "#5c3b1a"],
      ]),
      "#fff3c4",
      1.0,
    );
    oval(c, 0, 23, 4.2, 4.2, "#c878ff");
    oval(c, 0, 23, 1.8, 1.8, "#ffffff");
    // Heavy grip & pommel orb
    shape(
      c,
      [
        [-4.5, 31],
        [4.5, 31],
        [4.5, 50],
        [-4.5, 50],
      ],
      "#1b0e30",
      "#945ce6",
      0.9,
    );
    oval(c, 0, 54, 6.5, 5.5, "#e6c478");
    oval(c, 0, 54, 3, 2.5, "#d88cff");
  },
  lotusArm: (c: C) => {
    shape(
      c,
      [
        [-11, -48],
        [11, -48],
        [9, 46],
        [0, 50],
        [-9, 46],
      ],
      grad(c, -10, -48, 10, 48, [
        [0, "#8f2234"],
        [0.5, "#42111d"],
        [1, "#1c0810"],
      ]),
      "#ff8a70",
      1.1,
    );
    shape(
      c,
      [
        [-12, -46],
        [12, -46],
        [10, -28],
        [0, -24],
        [-10, -28],
      ],
      "#eec664",
      "#fff3c4",
      0.9,
    );
  },
  lotusGlove: (c: C) => {
    shape(
      c,
      [
        [-10, -46],
        [10, -46],
        [8, 42],
        [0, 50],
        [-8, 42],
      ],
      grad(c, -9, -46, 9, 48, [
        [0, "#f2cf78"],
        [0.4, "#851e30"],
        [1, "#260913"],
      ]),
      "#ffd884",
      1.1,
    );
    oval(c, 0, 22, 4, 5, "#ff6859");
  },
  lotusLeg: (c: C) => {
    shape(
      c,
      [
        [-11, -48],
        [11, -48],
        [8.5, 46],
        [0, 49],
        [-8.5, 46],
      ],
      grad(c, -10, -48, 10, 48, [
        [0, "#4f1322"],
        [0.55, "#260913"],
        [1, "#12040a"],
      ]),
      "#ff7b6b",
      1.1,
    );
    shape(
      c,
      [
        [-9, -6],
        [0, -14],
        [9, -6],
        [0, 6],
      ],
      "#e8bf68",
      "#fff0b8",
      0.9,
    );
  },
  lotusBoot: (c: C) => {
    shape(
      c,
      [
        [-14, -18],
        [8, -18],
        [24, 4],
        [28, 15],
        [-16, 15],
        [-18, 2],
      ],
      grad(c, -16, -18, 24, 15, [
        [0, "#8f2234"],
        [0.5, "#3a0e19"],
        [1, "#16050c"],
      ]),
      "#ff9878",
      1.1,
    );
    oval(c, 4, -3, 5, 3.5, "#f0c975");
  },
  knightArm: (c: C) => {
    shape(
      c,
      [
        [-13, -48],
        [13, -48],
        [11, 46],
        [0, 50],
        [-11, 46],
      ],
      grad(c, -12, -48, 12, 48, [
        [0, "#5e3c96"],
        [0.5, "#2b164d"],
        [1, "#140929"],
      ]),
      "#dfb8ff",
      1.2,
    );
    shape(
      c,
      [
        [-14, -48],
        [14, -48],
        [12, -24],
        [0, -18],
        [-12, -24],
      ],
      "#e8c26e",
      "#fff2ba",
      1.0,
    );
  },
  knightGlove: (c: C) => {
    shape(
      c,
      [
        [-12, -46],
        [12, -46],
        [10, 44],
        [0, 52],
        [-10, 44],
      ],
      grad(c, -11, -46, 11, 48, [
        [0, "#e6c478"],
        [0.35, "#422170"],
        [1, "#160a2b"],
      ]),
      "#f2d4ff",
      1.2,
    );
    oval(c, 0, 20, 4.5, 5.5, "#b56bff");
    oval(c, 0, 20, 2, 2.5, "#ffffff");
  },
  knightLeg: (c: C) => {
    shape(
      c,
      [
        [-13, -48],
        [13, -48],
        [10.5, 46],
        [0, 50],
        [-10.5, 46],
      ],
      grad(c, -12, -48, 12, 48, [
        [0, "#3b2266"],
        [0.55, "#1f0f3b"],
        [1, "#0d061c"],
      ]),
      "#c894ff",
      1.2,
    );
    shape(
      c,
      [
        [-11, -6],
        [0, -15],
        [11, -6],
        [0, 7],
      ],
      "#e6c270",
      "#fff2ba",
      0.9,
    );
  },
  knightBoot: (c: C) => {
    shape(
      c,
      [
        [-16, -20],
        [10, -20],
        [28, 3],
        [30, 16],
        [-18, 16],
        [-20, 2],
      ],
      grad(c, -18, -20, 26, 16, [
        [0, "#4b2b82"],
        [0.5, "#21103d"],
        [1, "#0d061c"],
      ]),
      "#e6c478",
      1.2,
    );
    oval(c, 6, -3, 5.5, 4, "#c878ff");
  },
  riftSwordShell: (c: C) => {
    // Sleek dark obsidian scout coat with crimson rift trim
    shape(
      c,
      [
        [0, -44],
        [-22, -26],
        [-19, 34],
        [0, 44],
        [19, 34],
        [22, -26],
      ],
      grad(c, -22, -44, 22, 44, [
        [0, "#2c1b3a"],
        [0.45, "#170e24"],
        [1, "#0b0614"],
      ]),
      "#b878ff",
      1.2,
    );
    shape(
      c,
      [
        [-8, -28],
        [0, 20],
        [8, -28],
        [0, -14],
      ],
      "#6e1a36",
      "#ff789e",
      0.9,
    );
    oval(c, 0, -24, 4.5, 5.5, "#ff5c8a");
  },
  riftSwordHead: (c: C) => {
    // Pale face & dark silver-violet iron half-visor with single crimson optic
    oval(c, 0, 2, 34, 38, "#140b1c");
    c.strokeStyle = "#b878ff";
    c.lineWidth = 1.2;
    c.stroke();
    shape(
      c,
      [
        [-30, -14],
        [30, -14],
        [34, 18],
        [0, 34],
        [-34, 18],
      ],
      grad(c, -30, -14, 30, 34, [
        [0, "#3b234f"],
        [0.5, "#1f122d"],
        [1, "#0d0614"],
      ]),
      "#dfbdff",
      1.1,
    );
    shape(
      c,
      [
        [6, -4],
        [26, -8],
        [24, 4],
        [8, 6],
      ],
      "#ff4c7a",
      "#ffd4e2",
      0.8,
    );
    oval(c, 16, -1, 3.2, 3.2, "#ffffff");
  },
  riftSwordCrown: (c: C) => {
    // Swept dark-gold & obsidian scout horns
    shape(
      c,
      [
        [-36, 12],
        [-14, -26],
        [0, -10],
        [14, -26],
        [36, 12],
        [16, 18],
        [0, 12],
        [-16, 18],
      ],
      grad(c, -30, -26, 30, 18, [
        [0, "#d8b26a"],
        [0.5, "#3a1e52"],
        [1, "#140921"],
      ]),
      "#f2d494",
      1.1,
    );
    oval(c, 0, -4, 4.2, 4.2, "#ff5c8a");
  },
  riftSwordCape: paintTintedCape,
  riftSwordBlade: (c: C) => {
    // Slender abyssal rapier/estoc (originY: 0.78)
    shape(
      c,
      [
        [0, -58],
        [-7.5, -28],
        [-6, 22],
        [0, 26],
        [6, 22],
        [7.5, -28],
      ],
      grad(c, -6, -56, 6, 24, [
        [0, "#ffe0ee"],
        [0.4, "#b84aff"],
        [0.85, "#2b0d42"],
        [1, "#12061e"],
      ]),
      "#f2c4ff",
      1.2,
    );
    shape(
      c,
      [
        [-22, 23],
        [0, 17],
        [22, 23],
        [0, 29],
      ],
      "#d4ab62",
      "#fff0b8",
      0.9,
    );
    shape(
      c,
      [
        [-3.5, 29],
        [3.5, 29],
        [3.5, 48],
        [-3.5, 48],
      ],
      "#1c0c2e",
      "#9d5ce6",
      0.8,
    );
    oval(c, 0, 23, 3.6, 3.6, "#ff5c8a");
  },
  riftSaberShell: (c: C) => {
    // Wide-sleeved indigo-ink ronin haori with blood-crimson obi sash
    shape(
      c,
      [
        [0, -44],
        [-28, -22],
        [-24, 36],
        [0, 44],
        [24, 36],
        [28, -22],
      ],
      grad(c, -26, -42, 26, 44, [
        [0, "#1c2438"],
        [0.5, "#101321"],
        [1, "#070812"],
      ]),
      "#ff6b78",
      1.2,
    );
    shape(
      c,
      [
        [-22, 10],
        [22, 4],
        [22, 20],
        [-22, 26],
      ],
      "#8c192b",
      "#ff9ca6",
      0.9,
    );
  },
  riftSaberHead: (c: C) => {
    // Oni fang half-mask with cyan-crimson glowing eyes
    oval(c, 0, 2, 34, 38, "#10121e");
    c.strokeStyle = "#ff7888";
    c.lineWidth = 1.2;
    c.stroke();
    shape(
      c,
      [
        [-32, -2],
        [32, -2],
        [28, 28],
        [0, 36],
        [-28, 28],
      ],
      grad(c, -30, 0, 30, 36, [
        [0, "#2b2f45"],
        [0.6, "#161826"],
        [1, "#0a0b14"],
      ]),
      "#ff8a96",
      1.1,
    );
    // White fangs along lower mask
    shape(
      c,
      [
        [-16, 20],
        [-11, 8],
        [-6, 20],
      ],
      "#f2e8dc",
      "#ffffff",
      0.7,
    );
    shape(
      c,
      [
        [6, 20],
        [11, 8],
        [16, 20],
      ],
      "#f2e8dc",
      "#ffffff",
      0.7,
    );
    oval(c, 16, -9, 4.5, 3, "#ff5470");
    oval(c, -10, -9, 3.8, 2.8, "#6ee8ff");
  },
  riftSaberCrown: (c: C) => {
    // Wide lacquered black kasa bamboo hat with crimson rim trim
    shape(
      c,
      [
        [-58, 18],
        [-28, -14],
        [0, -28],
        [28, -14],
        [58, 18],
        [26, 24],
        [0, 20],
        [-26, 24],
      ],
      grad(c, -56, -24, 56, 24, [
        [0, "#383d59"],
        [0.45, "#191c2b"],
        [1, "#0a0b12"],
      ]),
      "#ff7b8a",
      1.3,
    );
    shape(
      c,
      [
        [-52, 16],
        [0, 12],
        [52, 16],
      ],
      "#8a1a2b",
      "#ff98a4",
      1.0,
    );
  },
  riftSaberCape: paintTintedCape,
  riftSaberBlade: (c: C) => {
    // Curved blood-moon katana / odachi (originY: 0.78)
    shape(
      c,
      [
        [-2, -60],
        [-10, -34],
        [-7, 22],
        [2, 24],
        [4, -30],
      ],
      grad(c, -8, -58, 6, 24, [
        [0, "#ffe4e8"],
        [0.35, "#ff4d6a"],
        [0.8, "#291024"],
        [1, "#120612"],
      ]),
      "#ffb8c4",
      1.3,
    );
    shape(
      c,
      [
        [-16, 21],
        [14, 21],
        [14, 27],
        [-16, 27],
      ],
      "#d4ab62",
      "#fff0b8",
      0.9,
    );
    shape(
      c,
      [
        [-3.5, 27],
        [3.5, 27],
        [3.5, 50],
        [-3.5, 50],
      ],
      "#1c0e1c",
      "#ff667e",
      0.8,
    );
  },
  riftArm: (c: C) => {
    shape(
      c,
      [
        [-11, -48],
        [11, -48],
        [9, 46],
        [0, 50],
        [-9, 46],
      ],
      grad(c, -10, -48, 10, 48, [
        [0, "#35214a"],
        [0.5, "#191026"],
        [1, "#0b0714"],
      ]),
      "#c994ff",
      1.1,
    );
    oval(c, 0, -34, 9, 6, "#8c2038");
  },
  riftGlove: (c: C) => {
    shape(
      c,
      [
        [-10, -46],
        [10, -46],
        [8, 42],
        [0, 50],
        [-8, 42],
      ],
      grad(c, -9, -46, 9, 48, [
        [0, "#9e2540"],
        [0.4, "#241336"],
        [1, "#0b0614"],
      ]),
      "#e8bdff",
      1.1,
    );
    oval(c, 0, 20, 4, 5, "#ff5c8a");
  },
  riftLeg: (c: C) => {
    shape(
      c,
      [
        [-11, -48],
        [11, -48],
        [9, 46],
        [0, 49],
        [-9, 46],
      ],
      grad(c, -10, -48, 10, 48, [
        [0, "#241638"],
        [0.55, "#120c1f"],
        [1, "#080512"],
      ]),
      "#a878eb",
      1.1,
    );
    oval(c, 0, -6, 8, 5, "#9c2540");
  },
  riftBoot: (c: C) => {
    shape(
      c,
      [
        [-14, -18],
        [8, -18],
        [24, 4],
        [28, 15],
        [-16, 15],
        [-18, 2],
      ],
      grad(c, -16, -18, 24, 15, [
        [0, "#3d2254"],
        [0.5, "#190d29"],
        [1, "#090412"],
      ]),
      "#d4ab62",
      1.1,
    );
    oval(c, 4, -3, 4.5, 3, "#ff5c8a");
  },
  witchShell: (c: C) => {
    // Indigo-violet astral witch dress robe with gilded waist sigil
    shape(
      c,
      [
        [-14, -44],
        [14, -44],
        [24, -12],
        [28, 38],
        [0, 48],
        [-28, 38],
        [-24, -12],
      ],
      grad(c, -22, -44, 22, 46, [
        [0, "#3b235c"],
        [0.48, "#1e1236"],
        [1, "#0d081d"],
      ]),
      "#d8a8ff",
      1.3,
    );
    shape(
      c,
      [
        [-8, -28],
        [8, -28],
        [4, 28],
        [0, 38],
        [-4, 28],
      ],
      "#ffd280",
      "#fff4d6",
      0.9,
    );
    oval(c, 0, -14, 5.5, 6.5, "#c084fc");
    oval(c, 0, -14, 2.5, 3, "#fff6d6");
  },
  witchHead: (c: C) => {
    // Pale face framed by midnight-violet locks and bright astral gold-magenta eyes
    oval(c, 0, 2, 33, 37, "#160d26");
    c.strokeStyle = "#d8a8ff";
    c.lineWidth = 1.2;
    c.stroke();
    shape(
      c,
      [
        [-28, -26],
        [28, -26],
        [32, 16],
        [18, 34],
        [0, 24],
        [-18, 34],
        [-32, 16],
      ],
      grad(c, -28, -26, 28, 32, [
        [0, "#2f1b4c"],
        [0.6, "#180d2c"],
        [1, "#0c0717"],
      ]),
      "#a86eff",
      1.1,
    );
    oval(c, 12, 4, 4.5, 3.2, "#ffd280");
    oval(c, -8, 4, 4, 3, "#e879f9");
  },
  witchCrown: (c: C) => {
    // Iconic wide-brimmed pointed rift-witch hat with crescent gold trim
    shape(
      c,
      [
        [-52, 24],
        [-22, 12],
        [-10, -40],
        [8, -32],
        [22, 12],
        [52, 24],
        [22, 29],
        [-22, 29],
      ],
      grad(c, -42, -40, 42, 28, [
        [0, "#3b215e"],
        [0.55, "#1b0e32"],
        [1, "#0c0618"],
      ]),
      "#f2cb78",
      1.3,
    );
    shape(
      c,
      [
        [-20, 11],
        [20, 11],
        [22, 18],
        [-22, 18],
      ],
      "#c084fc",
      "#ffe699",
      0.9,
    );
    oval(c, 8, 14, 4, 4, "#fff4d6");
  },
  witchCape: paintTintedCape,
  witchStaff: (c: C) => {
    // Crescent moon astral staff cradling a bright violet-gold orb
    shape(
      c,
      [
        [-3.2, -32],
        [3.2, -32],
        [2.6, 52],
        [-2.6, 52],
      ],
      grad(c, -3, -32, 3, 52, [
        [0, "#ffd280"],
        [0.45, "#5b328a"],
        [1, "#1e0f36"],
      ]),
      "#f5d68a",
      1.1,
    );
    shape(
      c,
      [
        [-22, -28],
        [-8, -50],
        [0, -40],
        [16, -48],
        [22, -24],
        [10, -14],
        [0, -24],
        [-12, -14],
      ],
      grad(c, -20, -50, 20, -14, [
        [0, "#ffe494"],
        [0.5, "#b36eff"],
        [1, "#4c1d95"],
      ]),
      "#fff2cc",
      1.1,
    );
    oval(c, 0, -34, 8.5, 8.5, "#c084fc");
    oval(c, 0, -34, 4.2, 4.2, "#fff8dc");
  },
  witchArm: (c: C) => {
    shape(
      c,
      [
        [-9, -46],
        [9, -46],
        [8, 44],
        [0, 48],
        [-8, 44],
      ],
      grad(c, -9, -46, 9, 46, [
        [0, "#3a2159"],
        [0.55, "#1b0e30"],
        [1, "#0b0616"],
      ]),
      "#d8a8ff",
      1.1,
    );
  },
  witchGlove: (c: C) => {
    shape(
      c,
      [
        [-9, -44],
        [9, -44],
        [7.5, 42],
        [0, 48],
        [-7.5, 42],
      ],
      grad(c, -8, -44, 8, 46, [
        [0, "#7e3af2"],
        [0.45, "#23123d"],
        [1, "#0d071c"],
      ]),
      "#ffd280",
      1.1,
    );
  },
  frostShell: (c: C) => {
    // Old Gardener climate automaton cuirass: weathered bronze-teal armor + glowing cyan frost reactor
    shape(
      c,
      [
        [-22, -46],
        [22, -46],
        [34, -14],
        [22, 36],
        [0, 50],
        [-22, 36],
        [-34, -14],
      ],
      grad(c, -28, -46, 28, 48, [
        [0, "#46707a"],
        [0.5, "#1f3c4a"],
        [1, "#0d1f2b"],
      ]),
      "#9be8ff",
      1.5,
    );
    shape(
      c,
      [
        [0, -24],
        [13, -4],
        [0, 18],
        [-13, -4],
      ],
      "#7ee8ff",
      "#e8fbff",
      1.3,
    );
    oval(c, 0, -4, 6.5, 6.5, "#ffffff");
  },
  frostHead: (c: C) => {
    shape(
      c,
      [
        [0, -44],
        [28, -16],
        [24, 30],
        [0, 42],
        [-24, 30],
        [-28, -16],
      ],
      grad(c, -24, -44, 24, 42, [
        [0, "#5b8691"],
        [0.55, "#23424f"],
        [1, "#10232e"],
      ]),
      "#a8efff",
      1.4,
    );
    shape(
      c,
      [
        [-14, -8],
        [18, -12],
        [14, 4],
        [-12, 2],
      ],
      "#8beeff",
      "#ffffff",
    );
  },
  frostCrown: (c: C) => {
    for (const sx of [-1, 1]) {
      shape(
        c,
        [
          [sx * 8, 8],
          [sx * 24, -36],
          [sx * 14, -10],
          [sx * 36, -24],
          [sx * 20, 14],
        ],
        grad(c, sx * 10, -36, sx * 32, 14, [
          [0, "#d8f9ff"],
          [0.6, "#69cce8"],
          [1, "#2a5669"],
        ]),
        "#e8fbff",
        1.1,
      );
    }
    shape(
      c,
      [
        [0, -44],
        [10, -10],
        [0, 12],
        [-10, -10],
      ],
      "#a8f2ff",
      "#ffffff",
      1.2,
    );
  },
  frostCape: paintTintedCape,
  frostHalberd: (c: C) => {
    // Long bronze-iron polearm shaft + crescent frost-crystal halberd head
    shape(
      c,
      [
        [-3.5, -42],
        [3.5, -42],
        [3.2, 62],
        [-3.2, 62],
      ],
      grad(c, -3, -42, 3, 62, [
        [0, "#9be8ff"],
        [0.35, "#3a6270"],
        [1, "#19303b"],
      ]),
      "#bfefff",
      1.1,
    );
    shape(
      c,
      [
        [0, -68],
        [12, -36],
        [28, -22],
        [10, 4],
        [0, -6],
        [-16, -18],
        [-10, -38],
      ],
      grad(c, -16, -68, 28, 4, [
        [0, "#ffffff"],
        [0.45, "#7ee8ff"],
        [1, "#2a7599"],
      ]),
      "#eefcff",
      1.4,
    );
    oval(c, 2, -26, 5.5, 5.5, "#ffffff");
  },
  frostArm: (c: C) => {
    shape(
      c,
      [
        [-10, -46],
        [10, -46],
        [9, 44],
        [0, 50],
        [-9, 44],
      ],
      grad(c, -10, -46, 10, 48, [
        [0, "#4f7c87"],
        [0.55, "#23424f"],
        [1, "#10232e"],
      ]),
      "#9be8ff",
      1.2,
    );
  },
  frostGlove: (c: C) => {
    shape(
      c,
      [
        [-11, -44],
        [11, -44],
        [9, 42],
        [0, 50],
        [-9, 42],
      ],
      grad(c, -10, -44, 10, 48, [
        [0, "#7ee8ff"],
        [0.45, "#285060"],
        [1, "#102430"],
      ]),
      "#d8f9ff",
      1.2,
    );
  },
  frostLeg: (c: C) => {
    shape(
      c,
      [
        [-10, -46],
        [10, -46],
        [9, 46],
        [0, 50],
        [-9, 46],
      ],
      grad(c, -9, -46, 9, 48, [
        [0, "#48717d"],
        [0.55, "#1f3d4a"],
        [1, "#0f222c"],
      ]),
      "#9be8ff",
      1.1,
    );
  },
  frostBoot: (c: C) => {
    shape(
      c,
      [
        [-22, -16],
        [16, -20],
        [24, 16],
        [-20, 18],
      ],
      grad(c, -20, -18, 22, 18, [
        [0, "#5f8c98"],
        [0.5, "#254554"],
        [1, "#10222c"],
      ]),
      "#bfefff",
      1.2,
    );
  },
  chimeShell: (c: C) => {
    // Sleek jade-bronze wind-chime automaton bodice with acoustic core
    shape(
      c,
      [
        [0, -46],
        [22, -22],
        [16, 36],
        [0, 48],
        [-16, 36],
        [-22, -22],
      ],
      grad(c, -20, -46, 20, 46, [
        [0, "#3a7d72"],
        [0.52, "#194740"],
        [1, "#0b2420"],
      ]),
      "#b8f7d4",
      1.3,
    );
    shape(
      c,
      [
        [-18, -26],
        [0, -12],
        [18, -26],
        [12, -4],
        [0, 4],
        [-12, -4],
      ],
      grad(c, -16, -26, 16, 4, [
        [0, "#ffe89e"],
        [1, "#b58235"],
      ]),
      "#fff4c8",
      1.0,
    );
    oval(c, 0, 14, 5, 6.5, "#a4ffd8");
    oval(c, 0, 14, 2.4, 3, "#ffffff");
  },
  chimeHead: (c: C) => {
    shape(
      c,
      [
        [0, -42],
        [25, -14],
        [20, 28],
        [0, 40],
        [-20, 28],
        [-25, -14],
      ],
      grad(c, -22, -42, 22, 40, [
        [0, "#4e9688"],
        [0.55, "#1d4e46"],
        [1, "#0e2924"],
      ]),
      "#d0ffea",
      1.2,
    );
    // Brass acoustic visor slit with luminous jade optic
    shape(
      c,
      [
        [-12, -6],
        [16, -10],
        [14, 3],
        [-10, 4],
      ],
      "#f2cd72",
      "#fff7d4",
      0.9,
    );
    oval(c, 5, -3, 3.2, 3.2, "#a8ffe0");
  },
  chimeCrown: (c: C) => {
    // Crescent brass chime arch + twin hanging acoustic bells
    shape(
      c,
      [
        [-38, -8],
        [-14, -36],
        [0, -18],
        [14, -36],
        [38, -8],
        [20, 12],
        [0, 4],
        [-20, 12],
      ],
      grad(c, -30, -36, 30, 12, [
        [0, "#fff0b2"],
        [0.5, "#d6a44e"],
        [1, "#704d1e"],
      ]),
      "#fff6d4",
      1.1,
    );
    for (const sx of [-1, 1]) {
      shape(
        c,
        [
          [sx * 24, 4],
          [sx * 16, 22],
          [sx * 32, 22],
        ],
        "#8ceec7",
        "#ffffff",
        0.9,
      );
    }
    oval(c, 0, -14, 4.5, 4.5, "#b8ffe2");
  },
  chimeCape: paintTintedCape,
  chimeWing: (c: C) => {
    // Translucent emerald-glass wing vanes framed in brass ribs + miniature chime bell
    c.save();
    for (let i = 0; i < 3; i++) {
      const ang = -0.34 + i * 0.28;
      c.save();
      c.rotate(ang);
      shape(
        c,
        [
          [-4, 8],
          [6 - i * 2, -46 + i * 6],
          [18 - i * 3, -38 + i * 6],
          [10, 10],
        ],
        grad(c, -2, -46, 16, 10, [
          [0, "#c8ffe8"],
          [0.5, "#6ee2b8"],
          [1, "rgba(24, 78, 70, 0.72)"],
        ]),
        "#f7e19c",
        1.1,
      );
      c.restore();
    }
    shape(
      c,
      [
        [8, 12],
        [1, 30],
        [15, 30],
      ],
      "#e8be66",
      "#fff4c4",
      0.9,
    );
    oval(c, 8, 33, 2.8, 2.8, "#b8ffe6");
    c.restore();
  },
  chimeLance: (c: C) => {
    // Tuning-fork acoustic wind lance (originY: 0.74)
    shape(
      c,
      [
        [-2.8, -32],
        [2.8, -32],
        [2.5, 58],
        [-2.5, 58],
      ],
      grad(c, -3, -32, 3, 58, [
        [0, "#f5dc93"],
        [0.45, "#876028"],
        [1, "#2a1f10"],
      ]),
      "#fff2be",
      1.0,
    );
    // Twin resonant fork prongs + jade soundstone core
    shape(
      c,
      [
        [0, -68],
        [12, -32],
        [6, -12],
        [-6, -12],
        [-12, -32],
      ],
      grad(c, -10, -68, 10, -12, [
        [0, "#ffffff"],
        [0.45, "#8ef7cd"],
        [1, "#216e5e"],
      ]),
      "#e8fff4",
      1.3,
    );
    shape(
      c,
      [
        [-16, -18],
        [0, -6],
        [16, -18],
        [10, -10],
        [-10, -10],
      ],
      "#eec96b",
      "#fff7d6",
      0.9,
    );
    oval(c, 0, -24, 4.5, 5.5, "#b8ffe8");
  },
  chimeArm: (c: C) => {
    shape(
      c,
      [
        [-8, -46],
        [8, -46],
        [7, 44],
        [0, 50],
        [-7, 44],
      ],
      grad(c, -8, -46, 8, 48, [
        [0, "#468d7f"],
        [0.55, "#194740"],
        [1, "#0b2420"],
      ]),
      "#c8ffe8",
      1.1,
    );
  },
  chimeGlove: (c: C) => {
    shape(
      c,
      [
        [-9, -44],
        [9, -44],
        [8, 42],
        [0, 50],
        [-8, 42],
      ],
      grad(c, -8, -44, 8, 48, [
        [0, "#eec96b"],
        [0.45, "#235c52"],
        [1, "#0d2924"],
      ]),
      "#fff4c4",
      1.1,
    );
  },
  chimeLeg: (c: C) => {
    shape(
      c,
      [
        [-8, -46],
        [8, -46],
        [7, 46],
        [0, 50],
        [-7, 46],
      ],
      grad(c, -8, -46, 8, 48, [
        [0, "#3e8073"],
        [0.55, "#17423b"],
        [1, "#0b2420"],
      ]),
      "#b8f7dc",
      1.0,
    );
  },
  chimeBoot: (c: C) => {
    shape(
      c,
      [
        [-18, -14],
        [14, -18],
        [24, 10],
        [0, 16],
        [-18, 12],
      ],
      grad(c, -18, -16, 22, 16, [
        [0, "#d8af56"],
        [0.5, "#1f544b"],
        [1, "#0c2420"],
      ]),
      "#ffeeb8",
      1.1,
    );
  },
  prismShell: (c: C) => {
    // Ivory-platinum optical astrolabe vestment with sapphire prism core
    shape(
      c,
      [
        [0, -46],
        [22, -20],
        [16, 36],
        [0, 48],
        [-16, 36],
        [-22, -20],
      ],
      grad(c, -20, -46, 20, 46, [
        [0, "#3b486b"],
        [0.5, "#1b243b"],
        [1, "#0c1221"],
      ]),
      "#fff2cc",
      1.3,
    );
    shape(
      c,
      [
        [0, -24],
        [13, -4],
        [0, 16],
        [-13, -4],
      ],
      grad(c, -12, -24, 12, 16, [
        [0, "#ffffff"],
        [0.5, "#9eeeff"],
        [1, "#ff9ed6"],
      ]),
      "#fff8d6",
      1.1,
    );
  },
  prismHead: (c: C) => {
    shape(
      c,
      [
        [0, -42],
        [24, -14],
        [19, 28],
        [0, 40],
        [-19, 28],
        [-24, -14],
      ],
      grad(c, -22, -42, 22, 40, [
        [0, "#e6eef8"],
        [0.45, "#2b3754"],
        [1, "#101729"],
      ]),
      "#fff4cf",
      1.2,
    );
    // Single golden-cyan monocle prism lens
    oval(c, 5, -3, 6.5, 6.5, "#9ef2ff");
    oval(c, 5, -3, 3, 3, "#ffffff");
  },
  prismCrown: (c: C) => {
    // Tri-prism sundial halo crown
    shape(
      c,
      [
        [0, -46],
        [10, -14],
        [0, 4],
        [-10, -14],
      ],
      grad(c, -10, -46, 10, 4, [
        [0, "#ffffff"],
        [0.5, "#ffe48a"],
        [1, "#8ceeff"],
      ]),
      "#fff7d6",
      1.2,
    );
    for (const sx of [-1, 1]) {
      shape(
        c,
        [
          [sx * 10, 4],
          [sx * 36, -24],
          [sx * 24, 14],
        ],
        grad(c, sx * 10, -24, sx * 36, 14, [
          [0, "#fff0b2"],
          [1, "#8b7236"],
        ]),
        "#ffffff",
        1.0,
      );
    }
  },
  prismCape: paintTintedCape,
  prismRod: (c: C) => {
    // Faceted crystal prism refractor rod (originY: 0.72)
    shape(
      c,
      [
        [-2.8, -32],
        [2.8, -32],
        [2.5, 58],
        [-2.5, 58],
      ],
      grad(c, -3, -32, 3, 58, [
        [0, "#fff2bd"],
        [0.45, "#6b5932"],
        [1, "#1b2236"],
      ]),
      "#fff6d4",
      1.0,
    );
    shape(
      c,
      [
        [0, -70],
        [14, -44],
        [0, -18],
        [-14, -44],
      ],
      grad(c, -14, -70, 14, -18, [
        [0, "#ffffff"],
        [0.45, "#9ef2ff"],
        [1, "#ff9cd2"],
      ]),
      "#ffffff",
      1.4,
    );
    oval(c, 0, -44, 4.5, 4.5, "#ffffff");
  },
  prismArm: (c: C) => {
    shape(
      c,
      [
        [-8, -46],
        [8, -46],
        [7, 44],
        [0, 50],
        [-7, 44],
      ],
      grad(c, -8, -46, 8, 48, [
        [0, "#49577d"],
        [0.55, "#1f2942"],
        [1, "#0d1324"],
      ]),
      "#fff0bf",
      1.1,
    );
  },
  prismGlove: (c: C) => {
    shape(
      c,
      [
        [-9, -44],
        [9, -44],
        [8, 42],
        [0, 50],
        [-8, 42],
      ],
      grad(c, -8, -44, 8, 48, [
        [0, "#ffe48a"],
        [0.45, "#2a3859"],
        [1, "#0d1324"],
      ]),
      "#ffffff",
      1.1,
    );
  },
  prismLeg: (c: C) => {
    shape(
      c,
      [
        [-8, -46],
        [8, -46],
        [7, 46],
        [0, 50],
        [-7, 46],
      ],
      grad(c, -8, -46, 8, 48, [
        [0, "#3b4769"],
        [0.55, "#192238"],
        [1, "#0c1221"],
      ]),
      "#c8ecff",
      1.0,
    );
  },
  prismBoot: (c: C) => {
    shape(
      c,
      [
        [-18, -14],
        [14, -18],
        [24, 10],
        [0, 16],
        [-18, 12],
      ],
      grad(c, -18, -16, 22, 16, [
        [0, "#ffe48a"],
        [0.5, "#23304d"],
        [1, "#0c1221"],
      ]),
      "#fff4cf",
      1.1,
    );
  },
};
