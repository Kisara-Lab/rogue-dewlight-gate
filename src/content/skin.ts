import Phaser from "phaser";
import {
  createRig,
  SKIN_PARTS,
  SKIN_VARIANT_EXTRAS,
  SKIN_VARIANT_LEGS,
  SKIN_VARIANTS,
} from "./rigs.ts";

type C = CanvasRenderingContext2D;
const S = 3,
  W = 128,
  H = 128;

function shape(
  c: C,
  points: number[][],
  fill: string | CanvasGradient,
  stroke = "#345955",
  lineWidth = 1,
) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = stroke;
  c.lineWidth = lineWidth;
  c.stroke();
}

function oval(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.2, rx), Math.max(0.2, ry), angle, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function grad(
  c: C,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly (readonly [number, string])[],
) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}

export const PARTS: readonly string[] = SKIN_PARTS;

/** One cached, high resolution Canvas atlas shared by every ACTION-A actor. */
export function ensureSkin(scene: Phaser.Scene) {
  if (scene.textures.exists("action-a")) return;
  const cols = 10;
  const rows = Math.ceil(PARTS.length / cols);
  // Phaser createCanvas requests willReadFrequently:true, which is appropriate
  // for pixel editing but expensive for our immutable, rotated render atlas.
  const surface = document.createElement("canvas");
  surface.width = W * S * cols;
  surface.height = H * S * rows;
  surface.getContext("2d", { willReadFrequently: false });
  const atlas = scene.textures.addCanvas("action-a", surface)!;
  // Readback is restricted to a small scratch surface. Reading the final atlas
  // repeatedly can force Chromium to use a CPU-backed render source.
  const scratch = document.createElement("canvas");
  scratch.width = W * S;
  scratch.height = H * S;
  const c = scratch.getContext("2d", { willReadFrequently: true })!;
  const sizes: Record<string, { width: number; height: number }> = {
    leg: { width: 15, height: 42 },
    limb: { width: 23, height: 42 },
    boot: { width: 29, height: 17 },
    joint: { width: 24, height: 24 },
  };
  const registerSize = (name: string | undefined, w: number, h: number) => {
    if (!name) return;
    const previous = sizes[name] ?? { width: 0, height: 0 };
    sizes[name] = {
      width: Math.max(previous.width, Math.min(124, w)),
      height: Math.max(previous.height, Math.min(124, h)),
    };
  };
  for (const kind of ["hero", "moss", "moth", "guardian"] as const)
    for (const skin of createRig(kind).skin)
      registerSize(skin.texture, skin.width, skin.height);
  for (const overrides of Object.values(SKIN_VARIANTS))
    for (const ov of Object.values(overrides))
      if (ov) registerSize(ov.texture, ov.width ?? 64, ov.height ?? 64);
  for (const extras of Object.values(SKIN_VARIANT_EXTRAS))
    for (const extra of extras ?? [])
      registerSize(extra.texture, extra.width, extra.height);
  for (const leg of Object.values(SKIN_VARIANT_LEGS)) {
    if (!leg) continue;
    registerSize(leg.legFrame, leg.width ?? 16, 42);
    registerSize(leg.shinFrame, leg.shin ?? 14, 42);
    registerSize(leg.jointFrame, leg.knee ?? 18, leg.knee ?? 18);
    registerSize(
      leg.bootFrame,
      leg.bootFrame ? (leg.footWidth ?? 29) : 29,
      leg.footHeight ?? 17,
    );
  }

  PARTS.forEach((part, index) => {
    const col = index % cols,
      row = Math.floor(index / cols);
    c.clearRect(0, 0, scratch.width, scratch.height);
    c.save();
    c.scale(S, S);
    c.translate(64, 64);

    const teal = grad(c, -30, -40, 30, 40, [
      [0, "#a6cbb4"],
      [0.45, "#568f85"],
      [1, "#294f55"],
    ]);

    if (part === "joint") {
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
    } else if (part === "cape") {
      shape(
        c,
        [
          [-18, -50],
          [15, -48],
          [26, 29],
          [14, 48],
          [-3, 39],
          [-28, 49],
          [-23, 4],
        ],
        grad(c, -22, -48, 22, 48, [
          [0, "#4c968b"],
          [0.55, "#2f6e69"],
          [1, "#1e4b4d"],
        ]),
        "#295350",
      );
      c.strokeStyle = "#d9eab8";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-14, -43);
      c.bezierCurveTo(-12, -3, -20, 25, -22, 40);
      c.stroke();
      shape(
        c,
        [
          [0, -43],
          [11, -38],
          [15, 36],
          [1, 31],
        ],
        "#76b59f",
        "#76b59f",
      );
      // Leaf filigree embroidery along hem
      c.strokeStyle = "#f2dfa6";
      c.lineWidth = 0.9;
      for (let i = 0; i < 4; i++) {
        const lx = -16 + i * 9,
          ly = 33 + (i % 2) * 3;
        oval(c, lx, ly, 3.2, 1.4, "rgba(243,225,165,.78)", -0.4);
      }
    } else if (part === "tunic") {
      shape(
        c,
        [
          [-21, -43],
          [17, -43],
          [25, -15],
          [21, 15],
          [32, 40],
          [5, 49],
          [-29, 39],
          [-20, 5],
        ],
        grad(c, -22, -42, 24, 46, [
          [0, "#ececd0"],
          [0.6, "#d2d9b0"],
          [1, "#a7bf9e"],
        ]),
      );
      shape(
        c,
        [
          [-21, -40],
          [-5, -33],
          [-3, 27],
          [-23, 37],
          [-18, 0],
        ],
        "#5b9785",
      );
      shape(
        c,
        [
          [7, -36],
          [18, -41],
          [23, -13],
          [15, 0],
          [14, 38],
          [5, 42],
        ],
        "#b8cba7",
      );
      c.strokeStyle = "#bea568";
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(-22, 12);
      c.lineTo(21, 8);
      c.stroke();
      oval(c, 2, 10, 5.5, 6.5, "#f3da9b");
      oval(c, 2, 10, 2.5, 3.5, "#74d4be");
      c.strokeStyle = "#fff8dc";
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-2, -32);
      c.lineTo(-1, 5);
      c.stroke();
    } else if (part === "limb" || part === "leg" || part === "glove") {
      shape(
        c,
        [
          [-15, -49],
          [13, -49],
          [18, -23],
          [12, 45],
          [-10, 48],
          [-18, -14],
        ],
        part === "glove" ? "#d9d9b4" : part === "leg" ? "#3c635f" : "#80a997",
      );
      shape(
        c,
        [
          [-12, -41],
          [-4, -43],
          [-1, 35],
          [-9, 40],
        ],
        "#b9ccae",
        "#b9ccae",
      );
      c.strokeStyle = "#e8dca9";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-13, 24);
      c.lineTo(13, 22);
      c.stroke();
    } else if (part === "boot") {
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
    } else if (part === "hood") {
      shape(
        c,
        [
          [-39, 12],
          [-37, -20],
          [-22, -43],
          [0, -52],
          [23, -40],
          [38, -18],
          [35, 27],
          [18, 39],
          [-10, 38],
          [-32, 29],
        ],
        grad(c, -26, -46, 26, 36, [
          [0, "#e9ecc9"],
          [0.65, "#cfd9b2"],
          [1, "#9ab69c"],
        ]),
      );
      oval(c, 5, -2, 24, 32, "#2c4950");
      oval(c, 9, -4, 18, 25, "#eff0d9");
      shape(
        c,
        [
          [-35, 0],
          [-26, -26],
          [-9, -42],
          [-15, 14],
          [-25, 29],
        ],
        "#8cb59e",
        "#8cb59e",
      );
      c.strokeStyle = "#faf0cc";
      c.lineWidth = 2.1;
      c.beginPath();
      c.ellipse(4, -1, 25, 34, 0, -1.8, 1.6);
      c.stroke();
      oval(c, 16, -5, 2.4, 2.5, "#22464a");
      oval(c, 16.6, -6, 0.9, 0.9, "#fff6d1");
      c.strokeStyle = "#b5ac84";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(10, 10);
      c.quadraticCurveTo(14, 13, 18, 10);
      c.stroke();
      shape(
        c,
        [
          [-33, 27],
          [-6, 23],
          [24, 30],
          [12, 44],
          [-16, 41],
        ],
        "#b7cba6",
      );
      oval(c, -17, 28, 4.2, 4.2, "#f3da9b");
    } else if (
      part.endsWith("Shell") ||
      part === "shell" ||
      part === "guardianHead" ||
      part === "mask" ||
      part === "mothHead"
    ) {
      if (part === "spitterShell") {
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
      } else if (part === "crusherShell") {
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
      } else if (part === "stalkerShell") {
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
      } else if (part === "sporeShell") {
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
      } else if (part === "twinShell") {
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
      } else if (part === "twinShellRight") {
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
      } else if (part === "mirrorShell") {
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
      } else if (part === "finalShell") {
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
      } else {
        oval(
          c,
          0,
          0,
          part === "shell" || part.endsWith("Shell") ? 48 : 43,
          part === "shell" || part.endsWith("Shell") ? 43 : 39,
          teal,
        );
        if (part === "shell" || part.endsWith("Shell")) {
          for (let i = 0; i < 7; i++) {
            const a = (i * Math.PI) / 3.5;
            shape(
              c,
              [
                [Math.cos(a) * 29, Math.sin(a) * 25],
                [Math.cos(a) * 45, Math.sin(a) * 38],
                [Math.cos(a + 0.7) * 37, Math.sin(a + 0.7) * 30],
              ],
              i % 2 ? "#82ae99" : "#4c847e",
            );
          }
          c.strokeStyle = "#c6d3a6";
          c.lineWidth = 1.1;
          c.beginPath();
          c.ellipse(-3, -3, 32, 31, -0.2, 0, Math.PI * 2);
          c.stroke();
        } else {
          shape(
            c,
            [
              [0, -37],
              [32, -16],
              [22, 25],
              [0, 37],
              [-22, 25],
              [-32, -16],
            ],
            part === "mothHead" ? "#dcd5b5" : "#c1d7b6",
          );
          oval(c, -13, -3, 4, 6, "#395953");
          oval(c, 13, -3, 4, 6, "#395953");
          oval(c, -12, -5, 1.5, 2, "#fff2b9");
          oval(c, 14, -5, 1.5, 2, "#fff2b9");
          shape(
            c,
            [
              [0, -28],
              [-5, -14],
              [5, -14],
            ],
            "#e9e2b6",
          );
          c.strokeStyle = "#84a591";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(-17, 15);
          c.quadraticCurveTo(0, 26, 17, 15);
          c.stroke();
        }
        if (part === "guardianShell") {
          c.strokeStyle = "#dce5bc";
          c.lineWidth = 1;
          for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.moveTo(-29 + i * 13, 27);
            c.lineTo(-25 + i * 12, 10);
            c.lineTo(-31 + i * 12, -5);
            c.stroke();
          }
          shape(
            c,
            [
              [0, -24],
              [-12, -4],
              [0, 14],
              [12, -4],
            ],
            "#cceddb",
            "#f6ecc5",
          );
          shape(
            c,
            [
              [0, -17],
              [-5, -4],
              [0, 7],
              [5, -4],
            ],
            "#f5efba",
            "#f5efba",
          );
          for (const side of [-1, 1]) {
            oval(c, side * 34, -14, 10, 7, "#c1d1a4");
            oval(c, side * 38, 15, 7, 4, "#98b593");
          }
          c.strokeStyle = "#2c5956";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-17, -35);
          c.lineTo(-10, -21);
          c.lineTo(-14, -10);
          c.moveTo(22, 15);
          c.lineTo(13, 23);
          c.lineTo(17, 36);
          c.stroke();
        } else if (part === "mossShell") {
          for (let i = 0; i < 11; i++) {
            const a = Math.PI + (i * Math.PI) / 10,
              x = Math.cos(a) * 39,
              y = Math.sin(a) * 35;
            c.save();
            c.translate(x, y);
            c.rotate(a + Math.PI / 2);
            shape(
              c,
              [
                [-9, 3],
                [0, -18],
                [9, 3],
              ],
              i % 2 ? "#88ac81" : "#b3c89a",
              "#648f78",
            );
            c.restore();
          }
          c.strokeStyle = "#cbd8b0";
          c.lineWidth = 1;
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.moveTo(-24 + i * 15, 5);
            c.quadraticCurveTo(-31 + i * 16, 20, -22 + i * 14, 33);
            c.stroke();
          }
          for (let i = 0; i < 7; i++)
            oval(c, -28 + i * 9, -9 + (i % 2) * 9, 1.4, 2.2, "#e4e7bb");
        }
      }
    } else if (part === "spitterHead") {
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
    } else if (part === "crusherHead") {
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
    } else if (part === "stalkerHead") {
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
    } else if (part === "sporeHead") {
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
    } else if (part === "sporeBulb") {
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
    } else if (part === "twinHeadLeft" || part === "twinHeadRight") {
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
    } else if (part === "mirrorHead") {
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
    } else if (part === "finalHead") {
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
    } else if (part === "wing" || part === "sporeWing") {
      const spore = part === "sporeWing";
      shape(
        c,
        [
          [0, 43],
          [-46, 5],
          [-45, -38],
          [-28, -52],
          [8, -31],
          [39, -43],
          [49, -20],
          [35, 10],
        ],
        spore ? "rgba(218,248,150,.72)" : "#c5dacc",
        spore ? "#97bd64" : "#799e9a",
      );
      c.globalAlpha = 0.65;
      shape(
        c,
        [
          [0, 35],
          [-35, -29],
          [-25, -38],
          [2, -10],
          [31, -32],
          [32, -4],
        ],
        spore ? "#b8e678" : "#85b8b0",
      );
      c.globalAlpha = 1;
      c.strokeStyle = spore ? "#f5ffcb" : "#edf0cd";
      c.lineWidth = 1.5;
      for (const x of [-30, -10, 15, 32]) {
        c.beginPath();
        c.moveTo(0, 38);
        c.quadraticCurveTo(x * 0.3, -4, x, -27);
        c.stroke();
      }
      oval(c, -24, -17, 6, 10, spore ? "#f7f5a6" : "#f1e3b5");
      oval(c, 23, -11, 5, 8, spore ? "#e2f598" : "#e6dcb1");
    } else if (part === "sprout" || part === "crown") {
      c.strokeStyle = "#4f7360";
      c.lineWidth = part === "crown" ? 5 : 3;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * 10, 42);
        c.lineTo(side * 31, -10);
        c.lineTo(side * 24, -40);
        c.moveTo(side * 29, 0);
        c.lineTo(side * 47, -22);
        c.stroke();
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(side * (24 + j * 8), -24 + j * 14);
          c.rotate(side * 0.5);
          oval(c, 0, 0, 11, 5, "#c4d6a0");
          c.restore();
        }
        shape(
          c,
          [
            [side * 24, -46],
            [side * 24 - 5, -31],
            [side * 24 + 5, -31],
          ],
          "#dfedc7",
        );
      }
    } else if (part === "spitterCrown") {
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
    } else if (part === "crusherCrown") {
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
    } else if (part === "stalkerCrown") {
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
    } else if (part === "sporeCrown") {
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
    } else if (part === "twinCrownLeft" || part === "twinCrownRight") {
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
    } else if (part === "mirrorCrown") {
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
    } else if (part === "finalCrown") {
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
    } else if (part.endsWith("Cape")) {
      const palette: Record<string, [string, string]> = {
        spitterCape: ["#2e6e54", "#9ee6b2"],
        crusherCape: ["#574d44", "#a8987d"],
        stalkerCape: ["#421933", "#e87aa8"],
        sporeCape: ["rgba(162,224,104,.55)", "#e6ffb5"],
        twinCape: ["#5fa6c4", "#e3f8ff"],
        twinCapeRight: ["#b55685", "#ffe3f2"],
        mirrorCape: ["rgba(155,195,245,.75)", "#ffffff"],
        finalCape: ["#2a141c", "#ff9e5e"],
      };
      const [fill, rim] = palette[part] ?? ["#387e77", "#c3dbb1"];
      shape(
        c,
        [
          [-18, -42],
          [18, -42],
          [32, 30],
          [12, 46],
          [-6, 36],
          [-30, 48],
        ],
        fill,
        rim,
        1.2,
      );
    } else if (
      part === "twinLimbLeft" ||
      part === "twinLimbRight" ||
      part === "mirrorLimb" ||
      part === "finalLimb"
    ) {
      const fills: Record<string, [string, string, string]> = {
        twinLimbLeft: ["#73bed8", "#dff8ff", "#2e4f68"],
        twinLimbRight: ["#d978a6", "#ffe3f1", "#612543"],
        mirrorLimb: ["#a8cbff", "#ffffff", "#43538a"],
        finalLimb: ["#4e2c2b", "#ffaa63", "#1d0e16"],
      };
      const [main, trim, edge] = fills[part];
      shape(
        c,
        [
          [-15, -49],
          [13, -49],
          [18, -22],
          [13, 45],
          [-11, 48],
          [-18, -14],
        ],
        main,
        edge,
      );
      shape(
        c,
        [
          [-12, -42],
          [-4, -44],
          [-2, 34],
          [-10, 40],
        ],
        trim,
        trim,
      );
      c.strokeStyle = trim;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-14, 24);
      c.lineTo(14, 22);
      c.stroke();
    } else if (
      part === "twinBootLeft" ||
      part === "twinBootRight" ||
      part === "mirrorBoot" ||
      part === "finalBoot"
    ) {
      const fills: Record<string, [string, string, string]> = {
        twinBootLeft: ["#2f5870", "#95dcf0", "#e6fbff"],
        twinBootRight: ["#682848", "#eb8eba", "#ffe6f3"],
        mirrorBoot: ["#3f4f85", "#bdd9ff", "#ffffff"],
        finalBoot: ["#261318", "#6b3830", "#ffba75"],
      };
      const [base, hi, rim] = fills[part];
      shape(
        c,
        [
          [-25, -37],
          [12, -40],
          [16, -6],
          [42, 12],
          [43, 33],
          [-34, 36],
          [-38, 18],
        ],
        base,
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
        hi,
      );
      c.strokeStyle = rim;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-32, 27);
      c.lineTo(36, 27);
      c.stroke();
    } else if (part === "twinWingLeft" || part === "twinWingRight") {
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
    } else if (part === "mirrorWing") {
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
    } else if (part === "finalWing") {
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
    } else if (part === "dewClub") {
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
    } else if (part === "twinBladeLeft" || part === "twinBladeRight") {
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
    } else if (part === "mirrorBlade") {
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
    } else if (part === "finalBlade") {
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
    } else if (part === "sword") {
      shape(
        c,
        [
          [0, -56],
          [-9, -29],
          [-5, 14],
          [0, 24],
          [7, 14],
          [9, -29],
        ],
        "#b8e7dc",
        "#e0f5df",
      );
      shape(
        c,
        [
          [0, -51],
          [0, 20],
          [5, 10],
          [5, -28],
        ],
        "#f1f6d8",
        "#f1f6d8",
      );
      shape(
        c,
        [
          [-23, 24],
          [-16, 18],
          [0, 24],
          [17, 18],
          [24, 24],
          [5, 30],
          [-5, 30],
        ],
        "#d7c68c",
      );
      shape(
        c,
        [
          [-4, 30],
          [5, 30],
          [5, 48],
          [-4, 48],
        ],
        "#426e68",
      );
      oval(c, 0, 51, 6, 5, "#d8cea1");
    } else if (part === "lamp") {
      c.strokeStyle = "#d0c18b";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(0, -29, 12, 17, 0, 0, Math.PI * 2);
      c.stroke();
      shape(
        c,
        [
          [-20, -12],
          [20, -12],
          [24, 27],
          [0, 46],
          [-23, 27],
        ],
        "#8ab9a1",
        "#e7dfb5",
      );
      const light = c.createRadialGradient(0, 12, 1, 0, 12, 27);
      light.addColorStop(0, "#fff9c9");
      light.addColorStop(0.4, "#e5f5be");
      light.addColorStop(1, "#85bba3");
      oval(c, 0, 14, 16, 22, light);
      c.strokeStyle = "#e4e2b6";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -10);
      c.lineTo(0, 39);
      c.stroke();
    }

    c.restore();
    const pixels = c.getImageData(0, 0, W * S, H * S).data;
    let minX = W * S,
      minY = H * S,
      maxX = 0,
      maxY = 0;
    for (let y = 0; y < H * S; y++)
      for (let x = 0; x < W * S; x++)
        if (pixels[(y * W * S + x) * 4 + 3]) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
    if (maxX < minX || maxY < minY) {
      minX = minY = 0;
      maxX = W * S - 1;
      maxY = H * S - 1;
    }
    const pad = 3;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(W * S - 1, maxX + pad);
    maxY = Math.min(H * S - 1, maxY + pad);
    const size = sizes[part] ?? { width: 64, height: 64 };
    const width = Math.ceil(size.width * S),
      height = Math.ceil(size.height * S);
    atlas.context.drawImage(
      scratch,
      minX,
      minY,
      maxX - minX + 1,
      maxY - minY + 1,
      col * W * S + 3,
      row * H * S + 3,
      width,
      height,
    );
    atlas.add(part, 0, col * W * S, row * H * S, width + 6, height + 6);
  });
  atlas.refresh();
}
