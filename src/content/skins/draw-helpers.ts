export type C = CanvasRenderingContext2D;

export function shape(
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

export function oval(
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

export function grad(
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

export type PartPainter = (c: C, part: string) => void;

export function tealGrad(c: C) {
  return grad(c, -30, -40, 30, 40, [
    [0, "#a6cbb4"],
    [0.45, "#568f85"],
    [1, "#294f55"],
  ]);
}

export function paintLimbSet(c: C, part: string) {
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
}

export function paintDefaultShellOrHead(c: C, part: string) {
  const teal = tealGrad(c);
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

export function paintWing(c: C, part: string) {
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
}

export function paintSproutOrCrown(c: C, part: string) {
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
}

export function paintTintedCape(c: C, part: string) {
  const palette: Record<string, [string, string]> = {
    spitterCape: ["#2e6e54", "#9ee6b2"],
    crusherCape: ["#574d44", "#a8987d"],
    stalkerCape: ["#421933", "#e87aa8"],
    sporeCape: ["rgba(162,224,104,.55)", "#e6ffb5"],
    thunderCape: ["#1a2952", "#7ceeff"],
    lotusCape: ["#4a101d", "#ff8e6b"],
    knightCape: ["#241033", "#c484ff"],
    witchCape: ["#251442", "#c084fc"],
    frostCape: ["#1c3b52", "#9be8ff"],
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
}

export function paintBossLimb(c: C, part: string) {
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
}

export function paintBossBoot(c: C, part: string) {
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
}
