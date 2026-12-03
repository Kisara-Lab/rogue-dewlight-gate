import { grad, oval, shape, type C, type PartPainter } from "./draw-helpers.ts";

export const HERO_PAINTERS: Record<string, PartPainter> = {
  cape: (c: C) => {
    // Double-layered forest-dew traveler cloak with luminous inner lining & gilded leaf trim
    shape(
      c,
      [
        [-16, -52],
        [14, -49],
        [24, -4],
        [29, 34],
        [14, 51],
        [1, 38],
        [-12, 52],
        [-30, 44],
        [-24, 4],
      ],
      grad(c, -26, -50, 24, 50, [
        [0, "#3b877d"],
        [0.5, "#215956"],
        [1, "#123437"],
      ]),
      "#1b4041",
      1.4,
    );
    // Inner luminous mint lining peeking along trailing edge & leaf hem
    shape(
      c,
      [
        [3, -44],
        [14, -42],
        [25, 29],
        [13, 47],
        [2, 34],
      ],
      grad(c, 4, -42, 20, 46, [
        [0, "#6ebea6"],
        [0.65, "#9ee6cb"],
        [1, "#d8f9e4"],
      ]),
      "#7fd6be",
      0.9,
    );
    // Leaf-vein folds
    c.strokeStyle = "rgba(182, 240, 218, 0.55)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-14, -44);
    c.bezierCurveTo(-13, -4, -19, 22, -23, 39);
    c.moveTo(-4, -41);
    c.bezierCurveTo(-4, -2, -6, 22, -9, 43);
    c.stroke();
    // Shoulder clasp & gold filigree hem leaves
    oval(c, 0, -45, 7, 3.2, "#f0d68a");
    c.strokeStyle = "#f4df9e";
    c.lineWidth = 1.1;
    for (let i = 0; i < 4; i++) {
      const lx = -17 + i * 10,
        ly = 37 + (i % 2) * 4;
      oval(c, lx, ly, 3.6, 1.5, "rgba(247,228,162,.85)", -0.35);
    }
  },
  tunic: (c: C) => {
    // Deep-teal traveler coat over layered moon-white vest, sash & glowing dew brooch
    shape(
      c,
      [
        [-22, -45],
        [19, -45],
        [26, -16],
        [22, 13],
        [34, 44],
        [9, 51],
        [0, 39],
        [-11, 51],
        [-31, 41],
        [-21, 5],
      ],
      grad(c, -22, -45, 24, 50, [
        [0, "#2d6d68"],
        [0.55, "#1f4e4f"],
        [1, "#133236"],
      ]),
      "#488c82",
      1.2,
    );
    // Moon-white inner tunic panel & diagonal gold trim
    shape(
      c,
      [
        [-8, -42],
        [14, -42],
        [18, -12],
        [15, 38],
        [2, 34],
        [-6, 38],
      ],
      grad(c, -6, -40, 14, 38, [
        [0, "#f2f5dc"],
        [0.65, "#cde2c3"],
        [1, "#90c1ab"],
      ]),
      "#d8ecc8",
      0.9,
    );
    // Cross-lapel sash in emerald teal
    shape(
      c,
      [
        [-21, -42],
        [-2, -26],
        [-3, 10],
        [-22, 6],
      ],
      "#469685",
      "#9ce0c9",
      0.9,
    );
    // Gilded leather waist belt & glowing dew crystal buckle
    c.strokeStyle = "#4d382a";
    c.lineWidth = 6.2;
    c.beginPath();
    c.moveTo(-23, 12);
    c.lineTo(23, 8);
    c.stroke();
    c.strokeStyle = "#e8cc7c";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-22, 10);
    c.lineTo(22, 6);
    c.stroke();
    oval(c, 3, 9, 6.2, 7.2, "#f6de94");
    oval(c, 3, 9, 3.2, 4.2, "#7cf4da");
    oval(c, 2.2, 7.8, 1.3, 1.6, "#ffffff");
    // Chest dew brooch & gold collar embroidery
    oval(c, 1, -26, 4.2, 5.2, "#f0d586");
    oval(c, 1, -26, 2.2, 3.1, "#9afcf0");
    c.strokeStyle = "#f4e1a1";
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-15, -36);
    c.lineTo(1, -20);
    c.lineTo(14, -36);
    c.stroke();
  },
  hood: (c: C) => {
    // Deep-teal plush traveler hood + gilded brim + deep shadow framing glowing mint eyes
    shape(
      c,
      [
        [-44, 15],
        [-39, -18],
        [-25, -44],
        [-3, -55],
        [22, -43],
        [37, -20],
        [34, 24],
        [18, 39],
        [-12, 39],
        [-35, 31],
      ],
      grad(c, -28, -50, 26, 38, [
        [0, "#509c8e"],
        [0.5, "#296461"],
        [1, "#163b3e"],
      ]),
      "#204e4f",
      1.4,
    );
    // Soft moonlight highlight along hood crown fold
    shape(
      c,
      [
        [-35, 2],
        [-27, -28],
        [-6, -46],
        [10, -40],
        [-14, 10],
        [-26, 28],
      ],
      grad(c, -28, -42, 0, 24, [
        [0, "#9be0c8"],
        [1, "#3d857b"],
      ]),
      "#7dc9b3",
      0.8,
    );
    // Deep cowl interior shadow
    oval(c, 8, 1, 22, 29, "#0d2026");
    // Subtle lower scarf/collar wrap inside cowl
    shape(
      c,
      [
        [-10, 22],
        [28, 18],
        [22, 36],
        [-14, 37],
      ],
      "#2f726a",
      "#8cdbc4",
      1,
    );
    // Gilded leaf-trim cowl brim
    c.strokeStyle = "#f2db94";
    c.lineWidth = 2.4;
    c.beginPath();
    c.ellipse(5, 0, 24, 31, 0, -1.75, 1.5);
    c.stroke();
    // Forehead dewlight diamond mark
    shape(
      c,
      [
        [12, -19],
        [15, -14],
        [12, -9],
        [9, -14],
      ],
      "#a8fff0",
      "#ffffff",
      0.7,
    );
    // Luminous twin dew-mint traveler eyes inside shadow
    oval(c, 9, -2, 4.4, 5.2, "rgba(128, 255, 224, 0.35)");
    oval(c, 22, -2, 4.0, 5.0, "rgba(128, 255, 224, 0.35)");
    oval(c, 9, -2, 2.5, 3.6, "#b8ffef");
    oval(c, 22, -2, 2.3, 3.4, "#b8ffef");
    oval(c, 9.5, -3.2, 1.0, 1.3, "#ffffff");
    oval(c, 22.5, -3.2, 0.9, 1.2, "#ffffff");
    // Gilded throat clasp
    oval(c, -15, 29, 4.8, 4.8, "#f3da92");
    oval(c, -15, 29, 2.2, 2.2, "#7cf4da");
  },
  heroScarf: (c: C) => {
    // Flowing twin-tail translucent teal-to-mint ribbon scarf trailing backward (-x)
    shape(
      c,
      [
        [42, -16],
        [14, -22],
        [-26, -12],
        [-54, -22],
        [-38, -2],
        [-6, 0],
        [42, -4],
      ],
      grad(c, -52, -16, 40, -6, [
        [0, "#c8fff0"],
        [0.5, "#6ad7be"],
        [1, "#2f857b"],
      ]),
      "#b6ffea",
      1.1,
    );
    shape(
      c,
      [
        [42, -8],
        [10, -2],
        [-24, 16],
        [-56, 12],
        [-34, 28],
        [2, 14],
        [42, 4],
      ],
      grad(c, -54, 14, 40, 0, [
        [0, "#e6fff8"],
        [0.55, "#82e8cf"],
        [1, "#35968b"],
      ]),
      "#d8fff3",
      1.1,
    );
    c.strokeStyle = "rgba(248, 228, 162, 0.8)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(36, -10);
    c.quadraticCurveTo(-8, -12, -46, -16);
    c.moveTo(36, 0);
    c.quadraticCurveTo(-6, 12, -48, 16);
    c.stroke();
    oval(c, -50, -17, 3.2, 2.2, "#fff5ca");
    oval(c, -51, 15, 3.5, 2.4, "#ffffff");
  },
  heroCrest: (c: C) => {
    // Gilded hood-crest leaf plume + pale cyan silk ribbon
    shape(
      c,
      [
        [14, 34],
        [-4, 18],
        [-28, 12],
        [-42, -12],
        [-16, -6],
        [8, 16],
      ],
      grad(c, -40, -10, 12, 32, [
        [0, "#c6fff0"],
        [0.6, "#6fd4be"],
        [1, "#f2db94"],
      ]),
      "#e6ffef",
      1.0,
    );
    shape(
      c,
      [
        [10, 32],
        [2, 8],
        [-16, -24],
        [6, -6],
        [20, 22],
      ],
      grad(c, -14, -22, 18, 30, [
        [0, "#fff7d2"],
        [0.5, "#edd084"],
        [1, "#9c7e42"],
      ]),
      "#fff5c4",
      0.9,
    );
    oval(c, 12, 31, 4.5, 4.5, "#f5dc92");
  },
  heroArm: (c: C) => {
    shape(
      c,
      [
        [-16, -49],
        [15, -49],
        [20, -18],
        [13, 45],
        [-12, 48],
        [-19, -12],
      ],
      grad(c, -16, -48, 16, 46, [
        [0, "#3b847a"],
        [0.6, "#245c59"],
        [1, "#183e40"],
      ]),
      "#6cb8a6",
      1.1,
    );
    c.strokeStyle = "#f0d890";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-16, -42);
    c.lineTo(15, -42);
    c.moveTo(-12, 34);
    c.lineTo(12, 32);
    c.stroke();
  },
  heroGlove: (c: C) => {
    shape(
      c,
      [
        [-14, -48],
        [14, -48],
        [17, 12],
        [12, 44],
        [-11, 46],
        [-16, 8],
      ],
      grad(c, -14, -46, 14, 44, [
        [0, "#2d5d5d"],
        [0.55, "#467a72"],
        [1, "#d8efe0"],
      ]),
      "#8fd8c2",
      1.1,
    );
    // Gilded wrist bracer
    shape(
      c,
      [
        [-15, -36],
        [15, -38],
        [16, -12],
        [-15, -10],
      ],
      "#e6cb82",
      "#fff5cc",
      0.9,
    );
    oval(c, 0, -24, 3.2, 4.2, "#7ff5dc");
  },
  heroLeg: (c: C) => {
    shape(
      c,
      [
        [-14, -49],
        [14, -49],
        [17, -14],
        [12, 46],
        [-11, 48],
        [-16, -10],
      ],
      grad(c, -14, -48, 14, 46, [
        [0, "#1c4246"],
        [0.5, "#2b6060"],
        [1, "#18373a"],
      ]),
      "#509088",
      1.0,
    );
    oval(c, 3, -6, 6.5, 11, "#6eb5a4");
    c.strokeStyle = "#ead28c";
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(-13, 28);
    c.lineTo(13, 26);
    c.stroke();
  },
  heroBoot: (c: C) => {
    shape(
      c,
      [
        [-26, -38],
        [13, -40],
        [17, -5],
        [44, 15],
        [46, 33],
        [-34, 36],
        [-38, 16],
      ],
      grad(c, -30, -36, 40, 32, [
        [0, "#234f52"],
        [0.55, "#17373a"],
        [1, "#10282b"],
      ]),
      "#6dbcae",
      1.1,
    );
    shape(
      c,
      [
        [-23, -29],
        [4, -30],
        [8, 2],
        [28, 16],
        [-26, 18],
      ],
      "#38746e",
      "#78cab8",
      0.9,
    );
    // Leaf buckle & luminous mint sole edge
    oval(c, 8, -14, 6.5, 3.2, "#f0d78e", -0.2);
    c.strokeStyle = "#a8f7e3";
    c.lineWidth = 2.8;
    c.beginPath();
    c.moveTo(-33, 30);
    c.lineTo(42, 30);
    c.stroke();
  },
  sword: (c: C) => {
    // Crystal Dewlight Blade (originY: 0.76 preserved, razor mint-crystal core + gold vine guard)
    shape(
      c,
      [
        [0, -57],
        [-10, -28],
        [-6, 15],
        [0, 24],
        [8, 15],
        [10, -28],
      ],
      grad(c, -8, -56, 8, 22, [
        [0, "#f5fffb"],
        [0.45, "#9cf5e0"],
        [1, "#4ebea8"],
      ]),
      "#e6fff6",
      1.1,
    );
    // Silvery cutting bevel + inner crystal fuller
    shape(
      c,
      [
        [0, -54],
        [0, 21],
        [6.5, 12],
        [7, -27],
      ],
      "#f3fff7",
      "#ffffff",
      0.7,
    );
    shape(
      c,
      [
        [-2, -40],
        [2, -40],
        [2.5, 13],
        [-2.5, 13],
      ],
      grad(c, 0, -40, 0, 13, [
        [0, "#ffffff"],
        [0.5, "#9effea"],
        [1, "#55cdb6"],
      ]),
      "#c8fff2",
      0.6,
    );
    // Winged gilded vine crossguard with dew jewel
    shape(
      c,
      [
        [-25, 22],
        [-16, 15],
        [0, 22],
        [17, 15],
        [26, 22],
        [12, 29],
        [0, 31],
        [-12, 29],
      ],
      grad(c, -24, 16, 24, 30, [
        [0, "#ffeaa6"],
        [0.5, "#dfc072"],
        [1, "#9a7a3a"],
      ]),
      "#fff4c8",
      0.9,
    );
    oval(c, 0, 23, 3.6, 3.6, "#86ffeb");
    oval(c, -0.8, 22, 1.3, 1.3, "#ffffff");
    // Wrapped hilt & dew-orb pommel
    shape(
      c,
      [
        [-4.2, 30],
        [4.6, 30],
        [4.6, 48],
        [-4.2, 48],
      ],
      "#255250",
      "#68b5a4",
      0.8,
    );
    oval(c, 0, 52, 6, 5, "#ead288");
    oval(c, 0, 52, 2.8, 2.5, "#a6fff0");
  },
  lamp: (c: C) => {
    // Ornate bronze vine dew-lantern with warm golden firefly core & tassel
    c.strokeStyle = "#dfc278";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, -30, 11, 16, 0, 0, Math.PI * 2);
    c.stroke();
    shape(
      c,
      [
        [-18, -14],
        [18, -14],
        [23, 24],
        [0, 44],
        [-22, 24],
      ],
      grad(c, -18, -14, 18, 42, [
        [0, "#46766c"],
        [0.5, "#74b69f"],
        [1, "#335b55"],
      ]),
      "#f0dc9c",
      1.4,
    );
    const light = c.createRadialGradient(0, 11, 1, 0, 11, 26);
    light.addColorStop(0, "#ffffff");
    light.addColorStop(0.28, "#fff2ad");
    light.addColorStop(0.68, "#ffd07a");
    light.addColorStop(1, "rgba(126, 206, 178, 0.25)");
    oval(c, 0, 12, 16, 21, light);
    c.strokeStyle = "#f2df9e";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(0, -12);
    c.lineTo(0, 40);
    c.moveTo(-14, 8);
    c.lineTo(14, 8);
    c.stroke();
    // Tiny bronze top cap & tassel
    shape(
      c,
      [
        [-14, -14],
        [0, -21],
        [14, -14],
      ],
      "#d8ba70",
      "#fff2be",
      0.9,
    );
    oval(c, 0, 48, 3.2, 4.5, "#eed792");
  },
};
