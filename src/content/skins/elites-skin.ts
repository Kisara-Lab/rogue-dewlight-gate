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
    // Twin-winged obsidian-gold recurve demon bow (live bowstring & energy arrow rendered by @dewlight/action-a)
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
};
