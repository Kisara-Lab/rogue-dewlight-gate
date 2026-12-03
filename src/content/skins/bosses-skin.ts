import {
  grad,
  oval,
  paintBossBoot,
  paintBossLimb,
  paintDefaultShellOrHead,
  paintSproutOrCrown,
  paintTintedCape,
  shape,
  type C,
  type PartPainter,
} from "./draw-helpers.ts";

const paintTwinHead: PartPainter = (c: C, part: string) => {
  const left = part === "twinHeadLeft";
  shape(
    c,
    [
      [0, -42],
      [34, -14],
      [22, 30],
      [0, 42],
      [-22, 30],
      [-34, -14],
    ],
    grad(c, -30, -40, 30, 40, [
      [0, left ? "#e2f8ff" : "#ffe6f3"],
      [0.6, left ? "#7ebbd6" : "#d98eb4"],
      [1, "#334866"],
    ]),
    "#ffffff",
  );
  // Ceremonial lunar/solar half-veil
  oval(
    c,
    left ? -8 : 8,
    -2,
    14,
    24,
    left ? "rgba(130,224,255,.55)" : "rgba(255,180,220,.55)",
  );
  oval(c, 12, -5, 4, 5.5, "#283f54");
  oval(c, 13, -6, 1.6, 2, "#fff7cf");
};
const paintTwinWing: PartPainter = (c: C, part: string) => {
  const left = part === "twinWingLeft";
  const fill = left ? "rgba(130,224,248,.68)" : "rgba(247,165,205,.68)";
  const rim = left ? "#e6fbff" : "#fff0f8";
  const accent = left ? "#7ac7e8" : "#e27eb2";
  // Sweeping ribbon-wing arcs from center shoulder root
  shape(
    c,
    [
      [0, 12],
      [-46, -34],
      [-56, -48],
      [-26, -24],
      [0, -4],
      [26, -24],
      [56, -48],
      [46, -34],
    ],
    fill,
    rim,
    1.5,
  );
  shape(
    c,
    [
      [0, 14],
      [-40, 8],
      [-54, 34],
      [-22, 22],
      [0, 16],
      [22, 22],
      [54, 34],
      [40, 8],
    ],
    accent,
    rim,
    1.2,
  );
  oval(c, 0, 6, 8, 8, rim);
};
const paintTwinBlade: PartPainter = (c: C, part: string) => {
  const left = part === "twinBladeLeft";
  shape(
    c,
    [
      [0, -58],
      [-8, -28],
      [-5, 22],
      [5, 22],
      [8, -28],
    ],
    left ? "#aeeeff" : "#ffc7e3",
    "#ffffff",
    1.4,
  );
  shape(
    c,
    [
      [-18, 22],
      [0, 14],
      [18, 22],
      [0, 30],
    ],
    left ? "#54a2c4" : "#d46496",
    "#fff5d6",
  );
  shape(
    c,
    [
      [-3, 30],
      [3, 30],
      [3, 52],
      [-3, 52],
    ],
    left ? "#2c546e" : "#5e223d",
  );
};

export const BOSS_PAINTERS: Record<string, PartPainter> = {
  guardianShell: paintDefaultShellOrHead,
  guardianHead: paintDefaultShellOrHead,
  crown: paintSproutOrCrown,
  twinShell: (c: C) => {
    // Graceful dancer stained-glass light armor with silk sash lines
    shape(
      c,
      [
        [-28, -44],
        [28, -44],
        [40, -14],
        [26, 38],
        [0, 48],
        [-26, 38],
        [-40, -14],
      ],
      grad(c, -32, -44, 32, 46, [
        [0, "#d2eef5"],
        [0.45, "#6aa4b8"],
        [1, "#2f536e"],
      ]),
      "#28475e",
    );
    shape(
      c,
      [
        [0, -36],
        [-14, -4],
        [0, 36],
        [14, -4],
      ],
      "#fff3cf",
      "#b6e6f5",
    );
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 24, -40],
          [side * 44, -24],
          [side * 34, -4],
        ],
        "#8cc8dc",
        "#e8f9ff",
      );
    }
  },
  twinShellRight: (c: C) => {
    // Warm solar-rose stained-glass dancer corset with golden sashes
    shape(
      c,
      [
        [-26, -45],
        [26, -45],
        [38, -14],
        [24, 38],
        [0, 48],
        [-24, 38],
        [-38, -14],
      ],
      grad(c, -32, -44, 32, 46, [
        [0, "#ffe4ef"],
        [0.45, "#df79a9"],
        [1, "#662849"],
      ]),
      "#4f1b37",
    );
    shape(
      c,
      [
        [0, -36],
        [-14, -4],
        [0, 36],
        [14, -4],
      ],
      "#fff4cc",
      "#ffc4e0",
    );
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 22, -40],
          [side * 42, -24],
          [side * 32, -4],
        ],
        "#f5a2c9",
        "#fff2fa",
      );
    }
  },
  mirrorShell: (c: C) => {
    // Faceted crystalline prism breastplate with rainbow core
    shape(
      c,
      [
        [0, -48],
        [42, -26],
        [38, 22],
        [0, 48],
        [-38, 22],
        [-42, -26],
      ],
      grad(c, -40, -44, 40, 44, [
        [0, "#e5f2ff"],
        [0.45, "#8daee6"],
        [0.75, "#c59be6"],
        [1, "#415482"],
      ]),
      "#dff4ff",
      1.4,
    );
    shape(
      c,
      [
        [0, -32],
        [-20, -4],
        [0, 26],
        [20, -4],
      ],
      grad(c, -20, -28, 20, 28, [
        [0, "#ffffff"],
        [0.5, "#aef5ff"],
        [1, "#f4bdf2"],
      ]),
      "#ffffff",
    );
    c.strokeStyle = "#f2d894";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-36, -18);
    c.lineTo(-14, -4);
    c.lineTo(-28, 20);
    c.moveTo(36, -18);
    c.lineTo(14, -4);
    c.lineTo(28, 20);
    c.stroke();
  },
  finalShell: (c: C) => {
    // Sovereign charred-obsidian & molten-gold briar armor with blazing sun core
    shape(
      c,
      [
        [-36, -44],
        [36, -44],
        [48, -12],
        [36, 36],
        [0, 49],
        [-36, 36],
        [-48, -12],
      ],
      grad(c, -44, -44, 44, 48, [
        [0, "#5e3c38"],
        [0.5, "#362026"],
        [1, "#190f18"],
      ]),
      "#e69d67",
      1.4,
    );
    oval(c, 0, -2, 20, 22, "rgba(255,140,78,.36)");
    shape(
      c,
      [
        [0, -26],
        [-14, -2],
        [0, 24],
        [14, -2],
      ],
      "#ffaa64",
      "#fff2ba",
      1.3,
    );
    oval(c, 0, -2, 6, 8, "#fffce0");
    c.strokeStyle = "#ffb970";
    c.lineWidth = 2;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(side * 16, -34);
      c.lineTo(side * 34, -14);
      c.lineTo(side * 24, 18);
      c.stroke();
    }
  },
  twinHeadLeft: paintTwinHead,
  twinHeadRight: paintTwinHead,
  mirrorHead: (c: C) => {
    shape(
      c,
      [
        [0, -44],
        [32, 0],
        [0, 44],
        [-32, 0],
      ],
      grad(c, -30, -40, 30, 40, [
        [0, "#ffffff"],
        [0.45, "#a6d6ff"],
        [0.8, "#d4aaf5"],
        [1, "#4c5c94"],
      ]),
      "#ffffff",
      1.5,
    );
    c.strokeStyle = "#f5dc95";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -40);
    c.lineTo(0, 40);
    c.moveTo(-28, 0);
    c.lineTo(28, 0);
    c.stroke();
  },
  finalHead: (c: C) => {
    shape(
      c,
      [
        [-34, -22],
        [0, -44],
        [34, -22],
        [26, 30],
        [0, 42],
        [-26, 30],
      ],
      grad(c, -30, -42, 30, 40, [
        [0, "#4b2c2a"],
        [0.5, "#28151d"],
        [1, "#120911"],
      ]),
      "#ffb978",
      1.4,
    );
    // Tri-eyed eclipse gaze
    for (const [ex, ey, r] of [
      [-13, -3, 4],
      [13, -3, 4],
      [0, -18, 5],
    ]) {
      oval(c, ex, ey, r, r * 1.1, "#ffae5c");
      oval(c, ex, ey, r * 0.45, r * 0.5, "#fffbe0");
    }
  },
  twinCrownLeft: (c: C, part: string) => {
    const left = part === "twinCrownLeft";
    c.strokeStyle = left ? "#bfefff" : "#ffc7e2";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, 6, 36, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 12, 36],
          [side * 38, -26],
          [side * 20, 20],
        ],
        left ? "#84d9f5" : "#f5a0cb",
        "#ffffff",
      );
    }
    oval(c, 0, -24, 9, 9, left ? "#e0fbff" : "#ffe8b5");
  },
  twinCrownRight: (c: C, part: string) => {
    const left = part === "twinCrownLeft";
    c.strokeStyle = left ? "#bfefff" : "#ffc7e2";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, 6, 36, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 12, 36],
          [side * 38, -26],
          [side * 20, 20],
        ],
        left ? "#84d9f5" : "#f5a0cb",
        "#ffffff",
      );
    }
    oval(c, 0, -24, 9, 9, left ? "#e0fbff" : "#ffe8b5");
  },
  mirrorCrown: (c: C) => {
    for (let i = -2; i <= 2; i++) {
      const ax = i * 18,
        top = -44 + Math.abs(i) * 10;
      shape(
        c,
        [
          [ax - 7, 20],
          [ax, top],
          [ax + 7, 20],
          [ax, 30],
        ],
        i % 2 ? "#c7e6ff" : "#ebc7ff",
        "#ffffff",
      );
    }
  },
  finalCrown: (c: C) => {
    // Sovereign blazing sun-thorn crown
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.88 + (i * Math.PI * 0.76) / 6;
      const tip = 50 + (i % 2) * 8;
      shape(
        c,
        [
          [Math.cos(a - 0.14) * 14, 28 + Math.sin(a - 0.14) * 14],
          [Math.cos(a) * tip, 28 + Math.sin(a) * tip],
          [Math.cos(a + 0.14) * 14, 28 + Math.sin(a + 0.14) * 14],
        ],
        i % 2 ? "#ff9e58" : "#ffd584",
        "#fff7ce",
      );
    }
    oval(c, 0, 12, 12, 12, "#ffe59c");
  },
  twinCape: paintTintedCape,
  twinCapeRight: paintTintedCape,
  mirrorCape: paintTintedCape,
  finalCape: paintTintedCape,
  twinLimbLeft: paintBossLimb,
  twinLimbRight: paintBossLimb,
  mirrorLimb: paintBossLimb,
  finalLimb: paintBossLimb,
  twinBootLeft: paintBossBoot,
  twinBootRight: paintBossBoot,
  mirrorBoot: paintBossBoot,
  finalBoot: paintBossBoot,
  twinWingLeft: paintTwinWing,
  twinWingRight: paintTwinWing,
  mirrorWing: (c: C) => {
    // Symmetrical floating stained-glass prism pinions
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const dy = -26 + i * 24;
        const reach = 52 - i * 8;
        shape(
          c,
          [
            [side * 10, dy + 6],
            [side * reach, dy - 16],
            [side * (reach - 10), dy + 14],
          ],
          i % 2 ? "rgba(210,235,255,.82)" : "rgba(230,192,255,.78)",
          "#ffffff",
          1.4,
        );
      }
    }
  },
  finalWing: (c: C) => {
    // Towering charred obsidian & solar flame pinions
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [side * 6, 18],
          [side * 56, -44],
          [side * 46, 0],
          [side * 54, 24],
          [side * 24, 34],
        ],
        grad(c, side * 10, -40, side * 56, 30, [
          [0, "#ffaa5c"],
          [0.5, "#6b2b2b"],
          [1, "#221018"],
        ]),
        "#ffd38a",
        1.5,
      );
      shape(
        c,
        [
          [side * 14, 12],
          [side * 46, -24],
          [side * 34, 8],
        ],
        "#ff934f",
        "#fff3bf",
      );
    }
  },
  dewClub: (c: C) => {
    // Heavy ancient moss & amber-heart stone scepter
    shape(
      c,
      [
        [-4, -22],
        [4, -22],
        [5, 52],
        [-5, 52],
      ],
      "#587863",
      "#b6cca0",
    );
    shape(
      c,
      [
        [-16, -54],
        [16, -54],
        [22, -32],
        [12, -16],
        [-12, -16],
        [-22, -32],
      ],
      grad(c, -18, -54, 18, -16, [
        [0, "#a7c499"],
        [0.5, "#5c8c7b"],
        [1, "#2b524d"],
      ]),
      "#d8ecc0",
      1.5,
    );
    oval(c, 0, -36, 6, 8, "#fff2ad");
  },
  twinBladeLeft: paintTwinBlade,
  twinBladeRight: paintTwinBlade,
  mirrorBlade: (c: C) => {
    // Crystalline faceted prism lance
    shape(
      c,
      [
        [0, -58],
        [-12, -22],
        [-7, 22],
        [7, 22],
        [12, -22],
      ],
      grad(c, -10, -58, 10, 22, [
        [0, "#ffffff"],
        [0.5, "#a8e6ff"],
        [1, "#dcaeff"],
      ]),
      "#ffffff",
      1.5,
    );
    shape(
      c,
      [
        [-20, 20],
        [0, 12],
        [20, 20],
        [0, 30],
      ],
      "#f0d592",
      "#ffffff",
    );
    shape(
      c,
      [
        [-4, 30],
        [4, 30],
        [4, 52],
        [-4, 52],
      ],
      "#4c5c94",
    );
  },
  finalBlade: (c: C) => {
    // Blazing solar-halberd & volcanic edge
    shape(
      c,
      [
        [0, -58],
        [-15, -30],
        [-9, 20],
        [9, 20],
        [15, -30],
      ],
      grad(c, -14, -56, 14, 20, [
        [0, "#fff2ad"],
        [0.4, "#ff974d"],
        [1, "#5c2020"],
      ]),
      "#ffdf9e",
      1.6,
    );
    shape(
      c,
      [
        [-24, 18],
        [0, 10],
        [24, 18],
        [10, 28],
        [-10, 28],
      ],
      "#381c22",
      "#ffb673",
    );
    shape(
      c,
      [
        [-4, 28],
        [4, 28],
        [4, 54],
        [-4, 54],
      ],
      "#291319",
      "#e09a64",
    );
    oval(c, 0, -24, 4, 10, "#fffbe0");
  },
};
