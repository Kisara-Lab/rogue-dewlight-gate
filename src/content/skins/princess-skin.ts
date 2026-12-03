import { grad, oval, type C, type PartPainter } from "./draw-helpers.ts";

const INK = "#1b1032";
const SKIN_HI = "#fff8f2";
const SKIN_LO = "#f3d5c8";
const HAIR_HI = "#f4f5ff";
const HAIR_MID = "#b8b4eb";
const HAIR_DEEP = "#4f408e";
const HAIR_SHADE = "#281956";
const IVORY = "#faf6fc";
const IVORY_SHADE = "#d8cfea";
const VIOLET = "#5e3c96";
const VIOLET_MID = "#3b2269";
const VIOLET_DEEP = "#1d0f3c";
const GOLD_HI = "#fff6cf";
const GOLD = "#eec664";
const GOLD_SHADE = "#b07f26";
const ROSE_HI = "#ffe8f3";
const ROSE = "#ed9ece";

function diamondGem(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  hi: string,
  lo: string,
) {
  c.beginPath();
  c.moveTo(x, y - ry);
  c.lineTo(x + rx, y);
  c.lineTo(x, y + ry);
  c.lineTo(x - rx, y);
  c.closePath();
  c.fillStyle = grad(c, x - rx, y - ry, x + rx, y + ry, [
    [0, hi],
    [1, lo],
  ]);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 0.85;
  c.stroke();
  oval(c, x - rx * 0.28, y - ry * 0.28, rx * 0.26, ry * 0.26, "#ffffff");
}

function slimLimb(
  c: C,
  topW: number,
  botW: number,
  hi: string,
  mid: string,
  lo: string,
  cuffColor: string,
) {
  c.beginPath();
  c.moveTo(-topW, -48);
  c.quadraticCurveTo(topW * 1.15, -49, topW, -46);
  c.bezierCurveTo(topW * 1.2, -14, botW * 1.15, 16, botW, 47);
  c.quadraticCurveTo(0, 50, -botW, 47);
  c.bezierCurveTo(-botW * 1.15, 16, -topW * 1.15, -14, -topW, -48);
  c.closePath();
  c.fillStyle = grad(c, -topW, -48, topW, 48, [
    [0, hi],
    [0.5, mid],
    [1, lo],
  ]);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 1.0;
  c.stroke();
  c.strokeStyle = cuffColor;
  c.lineWidth = 2.0;
  c.beginPath();
  c.moveTo(-botW * 0.95, 34);
  c.quadraticCurveTo(0, 38, botW * 0.95, 34);
  c.stroke();
}

export const PRINCESS_PAINTERS: Record<string, PartPainter> = {
  /** Hourglass off-shoulder ivory & twilight-violet star-chiffon ballgown (bbox ~64x108 -> 44x74). */
  princessShell: (c: C) => {
    // 1. Delicate off-shoulder porcelain collar & ivory puff/pearl bustier
    c.beginPath();
    c.moveTo(-19, -51);
    c.quadraticCurveTo(0, -47, 19, -51);
    c.bezierCurveTo(23, -44, 18, -32, 11, -18);
    c.lineTo(-11, -18);
    c.bezierCurveTo(-18, -32, -23, -44, -19, -51);
    c.closePath();
    c.fillStyle = grad(c, -18, -50, 18, -18, [
      [0, SKIN_HI],
      [0.35, IVORY],
      [1, IVORY_SHADE],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.2;
    c.stroke();

    // 2. Sheer pearl-moonlight inner pleated underskirt (revealed down center slit)
    c.beginPath();
    c.moveTo(-12, -18);
    c.lineTo(12, -18);
    c.bezierCurveTo(19, 8, 25, 34, 24, 52);
    c.quadraticCurveTo(8, 56, 0, 52);
    c.quadraticCurveTo(-8, 56, -24, 52);
    c.bezierCurveTo(-25, 34, -19, 8, -12, -18);
    c.closePath();
    c.fillStyle = grad(c, 0, -18, 0, 54, [
      [0, IVORY],
      [0.55, "#ebe6ff"],
      [1, "#c8bef2"],
    ]);
    c.fill();
    c.strokeStyle = GOLD;
    c.lineWidth = 1.0;
    c.stroke();

    // Delicate pleated folds on center underskirt
    c.strokeStyle = "rgba(128, 102, 186, 0.35)";
    c.lineWidth = 0.9;
    for (const px of [-6, 0, 6]) {
      c.beginPath();
      c.moveTo(px * 0.5, -16);
      c.quadraticCurveTo(px * 1.4, 20, px * 1.8, 52);
      c.stroke();
    }

    // 3. Sculpted twilight-violet corset waist + sweeping high-slit velvet overskirt
    // Left draped overskirt panel
    c.beginPath();
    c.moveTo(-11, -18);
    c.quadraticCurveTo(-2, -16, -2, -12);
    c.bezierCurveTo(-10, 12, -18, 34, -31, 46);
    c.quadraticCurveTo(-22, 54, -10, 52);
    c.bezierCurveTo(-16, 30, -12, 8, -11, -18);
    c.closePath();
    c.fillStyle = grad(c, -28, -18, -10, 52, [
      [0, VIOLET],
      [0.55, VIOLET_MID],
      [1, VIOLET_DEEP],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.25;
    c.stroke();

    // Right draped overskirt panel
    c.beginPath();
    c.moveTo(11, -18);
    c.quadraticCurveTo(2, -16, 2, -12);
    c.bezierCurveTo(10, 12, 18, 34, 31, 46);
    c.quadraticCurveTo(22, 54, 10, 52);
    c.bezierCurveTo(16, 30, 12, 8, 11, -18);
    c.closePath();
    c.fillStyle = grad(c, 10, -18, 28, 52, [
      [0, VIOLET],
      [0.55, VIOLET_MID],
      [1, VIOLET_DEEP],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.25;
    c.stroke();

    // Cinched corset bodice V-panel
    c.beginPath();
    c.moveTo(-14, -44);
    c.quadraticCurveTo(0, -39, 14, -44);
    c.bezierCurveTo(12, -31, 11, -22, 11, -16);
    c.quadraticCurveTo(0, -11, -11, -16);
    c.bezierCurveTo(-11, -22, -12, -31, -14, -44);
    c.closePath();
    c.fillStyle = grad(c, 0, -44, 0, -12, [
      [0, VIOLET],
      [0.65, VIOLET_MID],
      [1, VIOLET_DEEP],
    ]);
    c.fill();
    c.strokeStyle = GOLD;
    c.lineWidth = 1.2;
    c.stroke();

    // Gold filigree sash, starlit skirt lace hem & pearl neckline
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-18, -49);
    c.quadraticCurveTo(0, -44, 18, -49);
    c.moveTo(-12, -16);
    c.quadraticCurveTo(0, -10, 12, -16);
    c.moveTo(-29, 45);
    c.quadraticCurveTo(-20, 52, -11, 50);
    c.moveTo(29, 45);
    c.quadraticCurveTo(20, 52, 11, 50);
    c.stroke();

    // Rose-amethyst brooch at collarbone & gold star at waist
    diamondGem(c, 0, -37, 4.2, 5.6, ROSE_HI, "#a8367c");
    diamondGem(c, 0, -14, 3.8, 4.8, GOLD_HI, GOLD_SHADE);
    for (const [sx, sy] of [
      [-18, 28],
      [18, 28],
      [-23, 40],
      [23, 40],
    ] as const) {
      oval(c, sx, sy, 1.4, 1.4, GOLD_HI);
    }
  },

  /** Expressive serene fairy-tale high-elf face with silver-lavender locks & amethyst-gold jewel eyes (bbox ~88x106 -> 40x48). */
  princessHead: (c: C) => {
    // 1. Deep dark-violet back hair mass behind neck/ear so glowing porcelain face pops clearly!
    c.beginPath();
    c.moveTo(-16, -42);
    c.bezierCurveTo(6, -54, 30, -40, 32, -18);
    c.bezierCurveTo(34, 8, 26, 36, 12, 48);
    c.quadraticCurveTo(-8, 54, -26, 46);
    c.bezierCurveTo(-42, 30, -44, -8, -32, -32);
    c.quadraticCurveTo(-24, -40, -16, -42);
    c.closePath();
    c.fillStyle = grad(c, -30, -46, 22, 48, [
      [0, HAIR_HI],
      [0.36, HAIR_MID],
      [0.72, HAIR_DEEP],
      [1, HAIR_SHADE],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.3;
    c.stroke();

    // 2. Crisp long slender pointed elven ear sweeping cleanly backward (-X) + pearl drop earring
    c.beginPath();
    c.moveTo(-6, -2);
    c.quadraticCurveTo(-24, -18, -42, -23);
    c.quadraticCurveTo(-28, -4, -12, 8);
    c.closePath();
    c.fillStyle = grad(c, -40, -22, -8, 6, [
      [0, SKIN_HI],
      [1, SKIN_LO],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.1;
    c.stroke();
    c.strokeStyle = "#d4a89c";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-32, -16);
    c.quadraticCurveTo(-20, -6, -11, 2);
    c.stroke();
    oval(c, -10, 10, 2.0, 2.6, GOLD);
    diamondGem(c, -10, 16, 2.2, 3.0, ROSE_HI, "#ba428c");

    // 3. Soft curved porcelain oval face (+X facing side)
    c.beginPath();
    c.moveTo(-4, -22);
    c.quadraticCurveTo(18, -26, 27, -12);
    c.bezierCurveTo(32, -2, 31, 14, 22, 24);
    c.quadraticCurveTo(12, 31, -2, 24);
    c.bezierCurveTo(-9, 14, -9, -8, -4, -22);
    c.closePath();
    c.fillStyle = grad(c, -4, -22, 28, 26, [
      [0, SKIN_HI],
      [0.7, "#fbe7dc"],
      [1, SKIN_LO],
    ]);
    c.fill();
    c.strokeStyle = "#7a5374";
    c.lineWidth = 1.1;
    c.stroke();

    // Soft rose-peach cheek blush
    oval(c, 16, 9, 5.2, 2.8, "rgba(244, 152, 174, 0.36)");

    // 4. Swept lavender-silver side locks & parted frontal bangs framing eye cleanly
    // Back-framing side tress down left cheek
    c.beginPath();
    c.moveTo(-12, -32);
    c.bezierCurveTo(-20, -10, -24, 16, -20, 44);
    c.bezierCurveTo(-12, 48, -6, 36, -6, 12);
    c.bezierCurveTo(-6, -6, 2, -20, 10, -32);
    c.closePath();
    c.fillStyle = grad(c, -18, -32, -10, 44, [
      [0, HAIR_HI],
      [0.5, HAIR_MID],
      [1, HAIR_DEEP],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.0;
    c.stroke();

    // Sweeping crown-hugging bangs & glossy silver-violet front wisps (stops cleanly above eye!)
    c.beginPath();
    c.moveTo(-18, -34);
    c.quadraticCurveTo(6, -46, 28, -26);
    c.quadraticCurveTo(22, -18, 12, -14);
    c.quadraticCurveTo(2, -16, -8, -2);
    c.quadraticCurveTo(-16, -16, -18, -34);
    c.closePath();
    c.fillStyle = grad(c, -14, -40, 24, -14, [
      [0, HAIR_HI],
      [0.6, HAIR_MID],
      [1, "#7c72c4"],
    ]);
    c.fill();
    c.strokeStyle = "#48377c";
    c.lineWidth = 1.0;
    c.stroke();

    // Delicate silver-white hair gloss arc
    c.strokeStyle = "rgba(255, 255, 255, 0.85)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-14, -30);
    c.quadraticCurveTo(4, -39, 19, -29);
    c.stroke();

    // 5. Large Amethyst-Gold Jewel Eye (high readability & serene fairy-tale beauty)
    // Eyebrow
    c.strokeStyle = "#6c5ea8";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(11, -12);
    c.quadraticCurveTo(19, -15, 26, -11);
    c.stroke();

    // Eye sclera + almond iris
    oval(c, 19, -2, 5.2, 4.2, "#ffffff");
    c.beginPath();
    c.ellipse(19.6, -1.8, 3.8, 3.9, 0, 0, Math.PI * 2);
    c.fillStyle = grad(c, 18, -6, 21, 3, [
      [0, "#3b176e"],
      [0.45, "#8c4ed4"],
      [0.85, "#f5be6c"],
      [1, "#ffe89e"],
    ]);
    c.fill();
    oval(c, 19.6, -2.0, 1.8, 2.0, "#1d0938");
    // Double jewel catchlights
    oval(c, 18.2, -3.6, 1.4, 1.4, "#ffffff");
    oval(c, 21.0, -0.4, 0.85, 0.85, "#fff7d6");
    // Dark plum sweeping upper eyelash + delicate lower rim
    c.strokeStyle = "#1c0936";
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(13, -3.5);
    c.quadraticCurveTo(19, -8, 26, -4.5);
    c.stroke();
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(15, 2.2);
    c.quadraticCurveTo(20, 3.2, 24.5, 1.5);
    c.stroke();

    // Delicate soft nose & poised slight smile
    c.strokeStyle = "#d49c96";
    c.lineWidth = 1.0;
    c.beginPath();
    c.moveTo(27, 4);
    c.quadraticCurveTo(28.5, 6.5, 26.5, 8);
    c.stroke();
    c.strokeStyle = "#d0788c";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(17, 15.5);
    c.quadraticCurveTo(21, 17.5, 24.5, 15);
    c.stroke();
  },

  /** Airy gold crescent-moon filigree tiara (bbox ~84x56 -> 42x28). */
  princessCrown: (c: C) => {
    // Sweeping gold crescent circlet base
    c.beginPath();
    c.moveTo(-40, 14);
    c.quadraticCurveTo(0, 26, 40, 14);
    c.quadraticCurveTo(0, 30, -40, 14);
    c.closePath();
    c.fillStyle = grad(c, -40, 12, 40, 26, [
      [0, GOLD_HI],
      [0.5, GOLD],
      [1, GOLD_SHADE],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.0;
    c.stroke();

    // Delicate open laurel-wing curves sweeping upward
    for (const sx of [-1, 1]) {
      c.beginPath();
      c.moveTo(sx * 6, 17);
      c.bezierCurveTo(sx * 16, 4, sx * 24, -12, sx * 36, -18);
      c.bezierCurveTo(sx * 28, -4, sx * 22, 8, sx * 16, 17);
      c.closePath();
      c.fillStyle = grad(c, sx * 8, -16, sx * 34, 16, [
        [0, GOLD_HI],
        [0.65, GOLD],
        [1, GOLD_SHADE],
      ]);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 0.9;
      c.stroke();
      oval(c, sx * 28, -2, 2.4, 2.4, "#e6f6ff");
    }

    // Slender central morning-star spire + floating crescent ring
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(0, 4, 24, Math.PI * 1.18, Math.PI * 1.82);
    c.stroke();

    c.beginPath();
    c.moveTo(0, -27);
    c.quadraticCurveTo(6, -6, 5, 16);
    c.lineTo(-5, 16);
    c.quadraticCurveTo(-6, -6, 0, -27);
    c.closePath();
    c.fillStyle = GOLD_HI;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 0.9;
    c.stroke();

    diamondGem(c, 0, 2, 5.2, 7.6, ROSE_HI, "#b83a84");
    diamondGem(c, -21, 15, 2.6, 3.6, "#aef6ff", "#2c74b0");
    diamondGem(c, 21, 15, 2.6, 3.6, "#aef6ff", "#2c74b0");
  },

  /** Translucent twilight starry veil cloak with twin flowing ribbons (bbox ~80x104 -> 62x80). */
  princessCape: (c: C) => {
    c.beginPath();
    c.moveTo(-16, -50);
    c.quadraticCurveTo(0, -46, 16, -50);
    c.bezierCurveTo(26, -18, 36, 14, 39, 44);
    c.quadraticCurveTo(24, 54, 10, 42);
    c.quadraticCurveTo(0, 52, -12, 44);
    c.quadraticCurveTo(-26, 55, -39, 46);
    c.bezierCurveTo(-36, 14, -26, -18, -16, -50);
    c.closePath();
    c.fillStyle = grad(c, -28, -50, 28, 52, [
      [0, "rgba(86, 48, 142, 0.88)"],
      [0.5, "rgba(48, 23, 86, 0.82)"],
      [1, "rgba(24, 10, 48, 0.72)"],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.25;
    c.stroke();

    // Soft rose-lavender silk inner trim & draped fold
    c.beginPath();
    c.moveTo(6, -45);
    c.quadraticCurveTo(16, -43, 18, -32);
    c.bezierCurveTo(28, 4, 32, 26, 34, 42);
    c.quadraticCurveTo(22, 48, 14, 38);
    c.bezierCurveTo(16, 16, 12, -14, 6, -45);
    c.closePath();
    c.fillStyle = "rgba(244, 182, 224, 0.28)";
    c.fill();

    c.strokeStyle = GOLD;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-37, 44);
    c.quadraticCurveTo(-24, 53, -12, 43);
    c.quadraticCurveTo(0, 51, 10, 41);
    c.quadraticCurveTo(24, 52, 37, 43);
    c.stroke();

    for (const [sx, sy, r] of [
      [-12, -12, 1.8],
      [12, 2, 2.2],
      [-18, 20, 1.6],
      [18, 24, 1.8],
      [0, 32, 2.0],
    ] as const) {
      oval(c, sx, sy, r, r, GOLD_HI);
    }
  },

  /** Ethereal 6-plume translucent seraphic starlight wing (anchored in back, bbox ~108x96 -> 74x66). */
  princessWing: (c: C) => {
    // 6 graceful arched light plumes fanning out from root (+46, +30) up toward top-left (-52, -46)
    const plumes = [
      { tx: -48, ty: -44, mx: -2, my: -36, bx: 18, by: -8, a: 0.72 },
      { tx: -52, ty: -24, mx: -6, my: -18, bx: 20, by: 2, a: 0.66 },
      { tx: -46, ty: -4, mx: -4, my: -2, bx: 22, by: 10, a: 0.6 },
      { tx: -36, ty: 16, mx: 2, my: 14, bx: 24, by: 18, a: 0.54 },
      { tx: -22, ty: 32, mx: 10, my: 26, bx: 28, by: 24, a: 0.46 },
      { tx: -6, ty: 44, mx: 18, my: 36, bx: 34, by: 30, a: 0.38 },
    ];
    for (const pl of plumes) {
      c.beginPath();
      c.moveTo(46, 30);
      c.quadraticCurveTo(pl.mx, pl.my, pl.tx, pl.ty);
      c.bezierCurveTo(pl.tx * 0.75 + 6, pl.ty + 10, pl.bx, pl.by + 6, 46, 30);
      c.closePath();
      c.fillStyle = grad(c, pl.tx, pl.ty, 46, 30, [
        [0, `rgba(255, 246, 252, ${pl.a})`],
        [0.55, `rgba(242, 168, 218, ${pl.a * 0.72})`],
        [1, `rgba(154, 108, 224, ${pl.a * 0.25})`],
      ]);
      c.fill();
      c.strokeStyle = `rgba(255, 240, 198, ${pl.a * 0.92})`;
      c.lineWidth = 1.1;
      c.stroke();
    }
    oval(c, 42, 28, 5, 6, ROSE_HI);
    diamondGem(c, 44, 28, 3.6, 4.8, "#ffffff", "#d068a6");
  },

  /** Aristocratic slender Morning-Star rapier-greatsword (bbox ~26x116 -> 24x108). */
  princessBlade: (c: C) => {
    c.beginPath();
    c.moveTo(0, -56);
    c.bezierCurveTo(4.5, -36, 5.5, 0, 5, 20);
    c.lineTo(-5, 20);
    c.bezierCurveTo(-5.5, 0, -4.5, -36, 0, -56);
    c.closePath();
    c.fillStyle = grad(c, -5, -56, 5, 20, [
      [0, "#ffffff"],
      [0.45, "#f2ebff"],
      [0.85, "#a690e4"],
      [1, "#5c429e"],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.15;
    c.stroke();

    c.strokeStyle = "#ffffff";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -50);
    c.lineTo(0, 18);
    c.stroke();

    diamondGem(c, 0, -24, 2.2, 4.0, ROSE_HI, "#b84492");
    diamondGem(c, 0, -4, 2.4, 4.4, GOLD_HI, GOLD_SHADE);

    // Swept crescent-moon gold crossguard
    c.beginPath();
    c.moveTo(-12, 14);
    c.quadraticCurveTo(0, 26, 12, 14);
    c.quadraticCurveTo(7, 25, 0, 27);
    c.quadraticCurveTo(-7, 25, -12, 14);
    c.closePath();
    c.fillStyle = grad(c, -12, 14, 12, 27, [
      [0, GOLD_HI],
      [0.5, GOLD],
      [1, GOLD_SHADE],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.0;
    c.stroke();

    c.strokeStyle = VIOLET_DEEP;
    c.lineWidth = 3.6;
    c.beginPath();
    c.moveTo(0, 27);
    c.lineTo(0, 49);
    c.stroke();
    diamondGem(c, 0, 52, 3.6, 4.8, ROSE_HI, "#b64292");
  },

  princessArm: (c: C) => slimLimb(c, 8, 7, SKIN_HI, "#faece4", SKIN_LO, GOLD),

  princessGlove: (c: C) =>
    slimLimb(c, 8, 6.5, VIOLET, VIOLET_MID, VIOLET_DEEP, GOLD_HI),

  princessLeg: (c: C) =>
    slimLimb(c, 7.5, 5.5, "#ffffff", "#efe8ff", "#cdc0eb", GOLD),

  /** Dainty pointed twilight-violet court heel with gold trim. */
  princessBoot: (c: C) => {
    c.beginPath();
    c.moveTo(-10, -20);
    c.quadraticCurveTo(4, -20, 12, -8);
    c.quadraticCurveTo(26, 4, 34, 12);
    c.quadraticCurveTo(22, 18, -14, 16);
    c.bezierCurveTo(-18, 6, -15, -12, -10, -20);
    c.closePath();
    c.fillStyle = grad(c, -12, -18, 30, 16, [
      [0, VIOLET],
      [0.6, VIOLET_MID],
      [1, VIOLET_DEEP],
    ]);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.2;
    c.stroke();
    c.strokeStyle = GOLD_HI;
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-12, -14);
    c.quadraticCurveTo(0, -11, 8, -12);
    c.stroke();
  },
};
