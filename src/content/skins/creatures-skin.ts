import {
  grad,
  oval,
  paintDefaultShellOrHead,
  paintLimbSet,
  paintSproutOrCrown,
  paintTintedCape,
  paintWing,
  shape,
  type C,
  type PartPainter,
} from "./draw-helpers.ts";

export const CREATURE_PAINTERS: Record<string, PartPainter> = {
  joint: (c: C) => {
    shape(
      c,
      [
        [-20, -12],
        [-8, -23],
        [13, -20],
        [23, -5],
        [18, 15],
        [2, 23],
        [-17, 16],
      ],
      "#94b5a0",
      "#658d7c",
    );
    shape(
      c,
      [
        [-16, -10],
        [-7, -19],
        [8, -17],
        [12, 5],
        [-2, 16],
        [-15, 10],
      ],
      "#c1cdb0",
      "#c1cdb0",
    );
  },
  limb: paintLimbSet,
  leg: paintLimbSet,
  glove: paintLimbSet,
  boot: (c: C) => {
    shape(
      c,
      [
        [-25, -37],
        [12, -40],
        [15, -6],
        [41, 13],
        [43, 33],
        [-33, 36],
        [-37, 18],
      ],
      "#3d6261",
    );
    shape(
      c,
      [
        [-24, -29],
        [-4, -30],
        [0, 4],
        [22, 15],
        [-25, 17],
      ],
      "#8ba897",
    );
    c.strokeStyle = "#ebdca9";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-32, 27);
    c.lineTo(35, 27);
    c.stroke();
  },
  shell: paintDefaultShellOrHead,
  mossShell: paintDefaultShellOrHead,
  mask: paintDefaultShellOrHead,
  mothHead: paintDefaultShellOrHead,
  wing: paintWing,
  sprout: paintSproutOrCrown,
  spitterShell: (c: C) => {
    // Slender thorny emerald calyx body + glowing chartreuse venom sac
    shape(
      c,
      [
        [-14, -46],
        [14, -46],
        [29, -14],
        [24, 34],
        [0, 48],
        [-24, 34],
        [-29, -14],
      ],
      grad(c, -24, -44, 24, 44, [
        [0, "#6dc69e"],
        [0.5, "#2f745e"],
        [1, "#183e38"],
      ]),
      "#244e44",
    );
    oval(c, 0, 8, 16, 21, "#9af59b");
    oval(c, 0, 6, 9, 13, "#ebffd1");
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 16, -34],
          [side * 38, -22],
          [side * 22, -4],
        ],
        "#4ea37e",
        "#b9efc6",
      );
      shape(
        c,
        [
          [side * 15, 2],
          [side * 35, 16],
          [side * 18, 28],
        ],
        "#3c8767",
        "#9cdcb2",
      );
    }
  },
  crusherShell: (c: C) => {
    // Massive ancient granite breastplate with glowing gold rune fissures
    shape(
      c,
      [
        [-36, -42],
        [36, -42],
        [47, -12],
        [40, 34],
        [18, 46],
        [-18, 46],
        [-40, 34],
        [-47, -12],
      ],
      grad(c, -40, -42, 40, 46, [
        [0, "#918677"],
        [0.55, "#5f5348"],
        [1, "#332c28"],
      ]),
      "#28221e",
      1.4,
    );
    // Moss-capped stone shoulder blocks
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 18, -42],
          [side * 46, -36],
          [side * 44, -12],
          [side * 22, -16],
        ],
        "#6b8461",
        "#b8cc9e",
      );
    }
    // Glowing gold rune fissures
    c.strokeStyle = "#ffd98c";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-22, -26);
    c.lineTo(-8, -6);
    c.lineTo(-16, 18);
    c.moveTo(20, -24);
    c.lineTo(10, 0);
    c.lineTo(18, 22);
    c.moveTo(-8, -6);
    c.lineTo(10, 0);
    c.stroke();
    oval(c, 0, -2, 9, 9, "#ffe9a8");
  },
  stalkerShell: (c: C) => {
    // Sleek crimson-plum assassin coat with sharp dark-feather collar
    shape(
      c,
      [
        [-15, -45],
        [15, -45],
        [27, -18],
        [19, 34],
        [0, 48],
        [-19, 34],
        [-27, -18],
      ],
      grad(c, -22, -45, 22, 45, [
        [0, "#9b4f74"],
        [0.5, "#592544"],
        [1, "#2a1226"],
      ]),
      "#240e20",
    );
    shape(
      c,
      [
        [0, -40],
        [-14, 2],
        [0, 38],
        [14, 2],
      ],
      "#d86894",
      "#ffd3e5",
    );
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 14, -44],
          [side * 37, -34],
          [side * 26, -10],
        ],
        "#702e53",
        "#e88bb0",
      );
    }
    oval(c, 0, -14, 4, 7, "#fff2c2");
  },
  sporeShell: (c: C) => {
    // Translucent swollen bioluminescent fungal sac
    oval(
      c,
      0,
      2,
      44,
      40,
      grad(c, -30, -35, 30, 40, [
        [0, "#e5ff9c"],
        [0.45, "#94cf5a"],
        [1, "#3f6939"],
      ]),
    );
    oval(c, -5, 4, 24, 22, "rgba(255,248,180,.52)");
    oval(c, -6, 2, 11, 10, "#fffbe0");
    c.strokeStyle = "rgba(232,255,180,.65)";
    c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      c.beginPath();
      c.moveTo(0, 2);
      c.quadraticCurveTo(
        Math.cos(a + 0.3) * 20,
        Math.sin(a + 0.3) * 18,
        Math.cos(a) * 40,
        2 + Math.sin(a) * 35,
      );
      c.stroke();
    }
  },
  spitterHead: (c: C) => {
    shape(
      c,
      [
        [0, -42],
        [31, -8],
        [20, 32],
        [0, 42],
        [-20, 32],
        [-31, -8],
      ],
      grad(c, -28, -40, 28, 40, [
        [0, "#b8f2ca"],
        [0.6, "#57a685"],
        [1, "#265548"],
      ]),
      "#d8ffe6",
    );
    oval(c, 8, -3, 8, 9, "#1c3e38");
    oval(c, 10, -4, 4.5, 5, "#bfffb2");
    oval(c, 11, -5, 1.8, 1.8, "#ffffff");
  },
  crusherHead: (c: C) => {
    shape(
      c,
      [
        [-34, -36],
        [34, -36],
        [38, 22],
        [20, 38],
        [-20, 38],
        [-38, 22],
      ],
      grad(c, -34, -36, 34, 38, [
        [0, "#a89d8b"],
        [0.55, "#695d51"],
        [1, "#37302a"],
      ]),
      "#d2be9e",
      1.5,
    );
    oval(c, -13, -4, 5, 4, "#ffca6e");
    oval(c, 13, -4, 5, 4, "#ffca6e");
    oval(c, -13, -4, 2, 2, "#fff9dc");
    oval(c, 13, -4, 2, 2, "#fff9dc");
    c.strokeStyle = "#312922";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-22, 18);
    c.lineTo(-8, 13);
    c.lineTo(8, 16);
    c.lineTo(22, 12);
    c.stroke();
  },
  stalkerHead: (c: C) => {
    shape(
      c,
      [
        [0, -44],
        [28, -14],
        [18, 34],
        [0, 42],
        [-18, 34],
        [-28, -14],
      ],
      grad(c, -26, -42, 26, 40, [
        [0, "#f2c6d9"],
        [0.55, "#9c476e"],
        [1, "#34142b"],
      ]),
      "#ffd8e8",
    );
    oval(c, 10, -4, 7, 3, "#ff99ba", -0.25);
    oval(c, -9, -4, 6, 2.5, "#ff99ba", 0.25);
    oval(c, 12, -5, 2, 1.5, "#ffffff");
  },
  sporeHead: (c: C) => {
    shape(
      c,
      [
        [-38, 6],
        [-26, -26],
        [0, -38],
        [26, -26],
        [38, 6],
        [22, 28],
        [-22, 28],
      ],
      grad(c, -30, -34, 30, 28, [
        [0, "#e6f5a4"],
        [0.55, "#8cb558"],
        [1, "#3b5932"],
      ]),
      "#eaffbc",
    );
    oval(c, -12, 6, 4.5, 5.5, "#42331b");
    oval(c, 12, 6, 4.5, 5.5, "#42331b");
    oval(c, -11, 4, 2, 2, "#ffe596");
    oval(c, 13, 4, 2, 2, "#ffe596");
  },
  sporeBulb: (c: C) => {
    oval(
      c,
      0,
      0,
      36,
      38,
      grad(c, -24, -24, 24, 32, [
        [0, "#d9ff99"],
        [0.5, "#7ebd4c"],
        [1, "#2f5730"],
      ]),
    );
    oval(c, 0, -4, 15, 16, "rgba(255,244,175,.6)");
  },
  sporeWing: paintWing,
  spitterCrown: (c: C) => {
    for (const ang of [-0.55, 0, 0.55]) {
      c.save();
      c.translate(0, 32);
      c.rotate(ang);
      shape(
        c,
        [
          [-7, 0],
          [0, -56],
          [7, 0],
        ],
        "#59b88c",
        "#dcffe9",
      );
      oval(c, 0, -48, 3.5, 5, "#e6ffc9");
      c.restore();
    }
  },
  crusherCrown: (c: C) => {
    for (const [bx, tx, h] of [
      [-22, -32, -40],
      [0, 2, -26],
      [22, 34, -44],
    ]) {
      shape(
        c,
        [
          [bx - 10, 36],
          [tx, h],
          [bx + 12, 36],
        ],
        "#75685b",
        "#d8c39e",
      );
    }
  },
  stalkerCrown: (c: C) => {
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 8, 36],
          [side * 40, -14],
          [side * 24, -46],
          [side * 20, 6],
        ],
        "#632346",
        "#ff9fc2",
      );
    }
  },
  sporeCrown: (c: C) => {
    shape(
      c,
      [
        [-34, 24],
        [-22, -18],
        [0, -28],
        [22, -18],
        [34, 24],
      ],
      "#94c45c",
      "#eaffba",
    );
    oval(c, -10, 4, 4, 4, "#fff2ad");
    oval(c, 12, -2, 3, 3, "#fff2ad");
  },
  spitterCape: paintTintedCape,
  crusherCape: paintTintedCape,
  stalkerCape: paintTintedCape,
  sporeCape: paintTintedCape,
};
