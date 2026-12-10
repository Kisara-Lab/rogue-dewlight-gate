import type { CivicPartId } from "../civic-registry.ts";
import { grad, oval, shape, type C, type PartPainter } from "./draw-helpers.ts";

const INK = "#141d2e";
const SIVI_BLUE_HI = "#4a78b5";
const SIVI_BLUE = "#294a7a";
const SIVI_BLUE_DARK = "#192d4f";
const SILVER_HI = "#f4f8ff";
const SILVER = "#c8d9ed";
const GOLD = "#efd17e";

function paintArmourTorso(
  c: C,
  top: string,
  bot: string,
  trim: string,
  crest = false,
) {
  shape(
    c,
    [
      [-24, -46],
      [24, -46],
      [28, -14],
      [20, 42],
      [-20, 42],
      [-28, -14],
    ],
    grad(c, -24, -46, 24, 42, [
      [0, top],
      [1, bot],
    ]),
    INK,
    1.6,
  );
  c.strokeStyle = trim;
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-18, -38);
  c.lineTo(18, -38);
  c.moveTo(-19, 14);
  c.lineTo(19, 14);
  c.stroke();
  if (crest) {
    shape(
      c,
      [
        [0, -24],
        [10, -8],
        [0, 10],
        [-10, -8],
      ],
      SILVER_HI,
      GOLD,
      1.3,
    );
  }
}

function paintHumanoidHead(
  c: C,
  skin: string,
  hairOrHelm: string,
  eye: string,
  helmStyle: "open" | "hood" | "helm" | "crown" | "hat",
) {
  oval(c, 0, 2, 27, 29, skin);
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.stroke();
  if (helmStyle === "helm") {
    shape(
      c,
      [
        [-28, -6],
        [-22, -36],
        [0, -44],
        [24, -36],
        [29, -4],
        [14, -8],
        [-14, -8],
      ],
      grad(c, -26, -42, 26, -4, [
        [0, SILVER_HI],
        [1, "#7b93b5"],
      ]),
      INK,
      1.6,
    );
    shape(c, [[0, -44], [6, -56], [-6, -54]], GOLD, INK, 1.1);
  } else if (helmStyle === "hood") {
    shape(
      c,
      [
        [-30, 8],
        [-26, -34],
        [4, -42],
        [28, -24],
        [28, 4],
        [14, -14],
        [-12, -14],
      ],
      hairOrHelm,
      INK,
      1.6,
    );
  } else if (helmStyle === "crown") {
    shape(
      c,
      [
        [-26, -8],
        [-24, -30],
        [-8, -38],
        [16, -36],
        [26, -12],
      ],
      hairOrHelm,
      INK,
      1.4,
    );
    shape(
      c,
      [
        [-16, -28],
        [-10, -42],
        [0, -30],
        [10, -42],
        [16, -28],
      ],
      GOLD,
      INK,
      1.2,
    );
  } else if (helmStyle === "hat") {
    oval(c, 0, -24, 34, 8, hairOrHelm);
    shape(c, [[-20, -24], [-16, -44], [16, -44], [20, -24]], hairOrHelm, INK, 1.4);
  } else {
    shape(
      c,
      [
        [-27, -4],
        [-24, -30],
        [0, -36],
        [24, -28],
        [27, -2],
        [14, -14],
        [-12, -14],
      ],
      hairOrHelm,
      INK,
      1.4,
    );
  }
  oval(c, 10, 2, 3.2, 4, eye);
  oval(c, -2, 2, 2.6, 3.6, eye);
}

/** 1:1 painters for every part in CIVIC_SKIN_PARTS ("action-a-civic" atlas). */
export const CIVIC_PART_PAINTERS: Record<CivicPartId, PartPainter> = {
  civicArm: (c) => {
    shape(
      c,
      [
        [-13, -46],
        [13, -46],
        [16, 44],
        [-12, 46],
      ],
      grad(c, -12, -46, 14, 46, [
        [0, "#6689b8"],
        [1, SIVI_BLUE_DARK],
      ]),
      INK,
      1.4,
    );
    oval(c, 0, -36, 15, 11, SILVER);
  },
  civicGlove: (c) => {
    shape(
      c,
      [
        [-12, -44],
        [12, -44],
        [14, 42],
        [-10, 44],
      ],
      grad(c, -12, -44, 12, 44, [
        [0, SILVER],
        [1, "#4e5c72"],
      ]),
      INK,
      1.4,
    );
  },
  civicLeg: (c) => {
    shape(
      c,
      [
        [-13, -48],
        [13, -48],
        [11, 46],
        [-11, 46],
      ],
      grad(c, -12, -48, 12, 46, [
        [0, "#465872"],
        [1, "#222c3c"],
      ]),
      INK,
      1.3,
    );
  },
  civicBoot: (c) => {
    shape(
      c,
      [
        [-22, -12],
        [18, -12],
        [36, 8],
        [34, 16],
        [-24, 16],
      ],
      "#362822",
      INK,
      1.5,
    );
    oval(c, -6, -8, 14, 4, SILVER);
  },
  civicJoint: (c) => {
    oval(c, 0, 0, 22, 22, "#41546e");
    c.strokeStyle = SILVER;
    c.lineWidth = 2.2;
    c.stroke();
  },
  siviGuardHead: (c) => paintHumanoidHead(c, "#f2d8c4", SILVER, "#203452", "helm"),
  siviGuardTorso: (c) => paintArmourTorso(c, SIVI_BLUE_HI, SIVI_BLUE_DARK, SILVER, true),
  siviGuardShield: (c) => {
    shape(
      c,
      [
        [-24, -46],
        [24, -46],
        [26, 12],
        [0, 50],
        [-26, 12],
      ],
      grad(c, -24, -46, 24, 50, [
        [0, SIVI_BLUE_HI],
        [1, SIVI_BLUE_DARK],
      ]),
      SILVER_HI,
      2.2,
    );
    shape(c, [[0, -24], [10, -2], [0, 22], [-10, -2]], GOLD, INK, 1.2);
  },
  siviHalberd: (c) => {
    shape(c, [[-3, -48], [3, -48], [3, 54], [-3, 54]], "#594132", INK, 1.2);
    shape(c, [[0, -58], [18, -32], [2, -16], [-12, -32]], SILVER_HI, INK, 1.5);
  },
  siviArcherHead: (c) => paintHumanoidHead(c, "#f4dac6", SIVI_BLUE, "#243b59", "hood"),
  siviArcherTorso: (c) => paintArmourTorso(c, "#3d6a9c", "#20385e", "#d9c28a", false),
  siviLongbow: (c) => {
    c.strokeStyle = "#8a5a36";
    c.lineWidth = 4.2;
    c.beginPath();
    c.arc(-8, 0, 52, -Math.PI * 0.42, Math.PI * 0.42);
    c.stroke();
    c.strokeStyle = "#eef4ff";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(4, -49);
    c.lineTo(4, 49);
    c.stroke();
  },
  siviCaptainHead: (c) => paintHumanoidHead(c, "#f6dfc9", "#e6c373", "#1d3557", "crown"),
  siviCaptainTorso: (c) => paintArmourTorso(c, "#4d7ec2", "#1e3761", GOLD, true),
  siviCaptainCloak: (c) => {
    shape(
      c,
      [
        [-16, -50],
        [18, -50],
        [34, 46],
        [-28, 48],
      ],
      grad(c, -20, -50, 28, 48, [
        [0, "#2f5792"],
        [1, "#142748"],
      ]),
      GOLD,
      1.8,
    );
  },
  siviGreatsword: (c) => {
    shape(c, [[-6, -58], [0, -64], [6, -58], [8, 28], [-8, 28]], SILVER_HI, INK, 1.5);
    shape(c, [[-20, 26], [20, 26], [20, 34], [-20, 34]], GOLD, INK, 1.4);
    shape(c, [[-4, 34], [4, 34], [4, 56], [-4, 56]], "#3b2c25", INK, 1.2);
  },
  siviMageHead: (c) => paintHumanoidHead(c, "#f4dfd2", "#283e75", "#76c8ff", "hat"),
  siviMageTorso: (c) => paintArmourTorso(c, "#364f94", "#1b2652", GOLD, true),
  siviMageStaff: (c) => {
    shape(c, [[-3, -40], [3, -40], [3, 56], [-3, 56]], "#75523b", INK, 1.2);
    oval(c, 0, -48, 13, 13, "#7ce2ff");
    c.strokeStyle = GOLD;
    c.lineWidth = 2.4;
    c.stroke();
  },
  siviScoutHead: (c) => paintHumanoidHead(c, "#f7e1ce", "#b5643c", "#355e4b", "open"),
  siviScoutTorso: (c) => paintArmourTorso(c, "#3f7a68", "#244743", "#ebd292", false),
  siviScoutCloak: (c) => {
    shape(
      c,
      [
        [-14, -48],
        [16, -48],
        [28, 44],
        [-24, 46],
      ],
      "#366858",
      "#d9c38c",
      1.6,
    );
  },
  siviScoutBow: (c) => {
    c.strokeStyle = "#a36c3e";
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(-6, 0, 44, -Math.PI * 0.42, Math.PI * 0.42);
    c.stroke();
    c.strokeStyle = "#f2f8e8";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(4, -41);
    c.lineTo(4, 41);
    c.stroke();
  },
  blacksmithHead: (c) => paintHumanoidHead(c, "#e0b392", "#47352c", "#241914", "open"),
  blacksmithTorso: (c) => {
    paintArmourTorso(c, "#8f4e32", "#4d2b1d", "#d9b06a", false);
    shape(c, [[-18, -26], [18, -26], [22, 44], [-22, 44]], "#593524", "#c79a58", 1.5);
  },
  blacksmithHammer: (c) => {
    shape(c, [[-3, -24], [3, -24], [3, 46], [-3, 46]], "#6b472f", INK, 1.2);
    shape(c, [[-20, -48], [20, -48], [20, -22], [-20, -22]], "#626d7a", "#f5a25d", 1.8);
  },
  bartenderHead: (c) => paintHumanoidHead(c, "#f0ccb0", "#7d543c", "#2c221e", "open"),
  bartenderTorso: (c) => paintArmourTorso(c, "#c79958", "#6b4228", "#f7ecd0", false),
  bartenderMug: (c) => {
    shape(c, [[-14, -22], [14, -22], [16, 26], [-16, 26]], "#9c6236", INK, 1.5);
    oval(c, 0, -22, 16, 8, "#fff7df");
  },
  smugglerHead: (c) => paintHumanoidHead(c, "#cbb2c9", "#2a193b", "#c07aff", "hood"),
  smugglerTorso: (c) => paintArmourTorso(c, "#38214f", "#180d26", "#9f6bff", false),
  smugglerLantern: (c) => {
    shape(c, [[-12, -24], [12, -24], [16, 24], [-16, 24]], "#261438", "#b98aff", 1.6);
    oval(c, 0, 0, 9, 12, "#cf7eff");
  },
  clerkHead: (c) => paintHumanoidHead(c, "#ecd4c0", "#454a5c", "#1e2636", "hat"),
  clerkTorso: (c) => paintArmourTorso(c, "#4a536b", "#262c3d", "#e3d6b4", false),
  clerkScroll: (c) => {
    shape(c, [[-12, -30], [12, -30], [12, 30], [-12, 30]], "#f2e5c2", "#8f6d3b", 1.6);
    oval(c, 0, 0, 5, 5, "#b33d3d");
  },
  archonHead: (c) => paintHumanoidHead(c, "#ecd0b8", "#3d1b2c", GOLD, "crown"),
  archonTorso: (c) => paintArmourTorso(c, "#6d2945", "#351122", GOLD, true),
  villagerHead: (c) => paintHumanoidHead(c, "#f0ccb2", "#8f5f3c", "#2b211a", "open"),
  villagerTorso: (c) => paintArmourTorso(c, "#8c6e4e", "#4d3b29", "#d9caa6", false),
};
