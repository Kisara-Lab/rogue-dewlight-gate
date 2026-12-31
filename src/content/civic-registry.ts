import type { Bone, RigDefinition } from "@kisara-lab/action-a";
import { TIMING } from "./actions.ts";

/** Independent skeleton texture parts packed into the second atlas ("action-a-civic"). */
export const CIVIC_SKIN_PARTS = [
  "civicArm",
  "civicGlove",
  "civicLeg",
  "civicBoot",
  "civicJoint",
  "siviGuardHead",
  "siviGuardTorso",
  "siviGuardShield",
  "siviHalberd",
  "siviArcherHead",
  "siviArcherTorso",
  "siviLongbow",
  "siviCaptainHead",
  "siviCaptainTorso",
  "siviCaptainCloak",
  "siviGreatsword",
  "siviMageHead",
  "siviMageTorso",
  "siviMageStaff",
  "siviScoutHead",
  "siviScoutTorso",
  "siviScoutCloak",
  "siviScoutBow",
  "blacksmithHead",
  "blacksmithTorso",
  "blacksmithHammer",
  "bartenderHead",
  "bartenderTorso",
  "bartenderMug",
  "smugglerHead",
  "smugglerTorso",
  "smugglerLantern",
  "clerkHead",
  "clerkTorso",
  "clerkScroll",
  "archonHead",
  "archonTorso",
  "villagerHead",
  "villagerTorso",
] as const;

export type CivicPartId = (typeof CIVIC_SKIN_PARTS)[number];

export type CivicActorKind =
  | "sivi-guard"
  | "sivi-archer"
  | "sivi-captain"
  | "sivi-mage"
  | "sivi-scout"
  | "blacksmith"
  | "bartender"
  | "smuggler"
  | "clerk"
  | "archon"
  | "villager";

export type CivicRigData = Omit<RigDefinition, "actions" | "clip">;

type CivicSkinPart = {
  bone: string;
  texture: string;
  width: number;
  height: number;
  originY?: number;
  depth?: number;
};

const SPEC: Record<
  CivicActorKind,
  {
    head: CivicPartId;
    torso: CivicPartId;
    cloak?: CivicPartId;
    weapon?: { tex: CivicPartId; w: number; h: number; oy: number };
    offhand?: { tex: CivicPartId; w: number; h: number; oy: number };
    heavy?: boolean;
  }
> = {
  "sivi-guard": {
    head: "siviGuardHead",
    torso: "siviGuardTorso",
    weapon: { tex: "siviHalberd", w: 22, h: 78, oy: 0.78 },
    offhand: { tex: "siviGuardShield", w: 26, h: 42, oy: 0.5 },
    heavy: true,
  },
  "sivi-archer": {
    head: "siviArcherHead",
    torso: "siviArcherTorso",
    weapon: { tex: "siviLongbow", w: 20, h: 58, oy: 0.5 },
  },
  "sivi-captain": {
    head: "siviCaptainHead",
    torso: "siviCaptainTorso",
    cloak: "siviCaptainCloak",
    weapon: { tex: "siviGreatsword", w: 24, h: 86, oy: 0.78 },
    heavy: true,
  },
  "sivi-mage": {
    head: "siviMageHead",
    torso: "siviMageTorso",
    weapon: { tex: "siviMageStaff", w: 20, h: 72, oy: 0.74 },
  },
  "sivi-scout": {
    head: "siviScoutHead",
    torso: "siviScoutTorso",
    cloak: "siviScoutCloak",
    weapon: { tex: "siviScoutBow", w: 18, h: 52, oy: 0.5 },
  },
  blacksmith: {
    head: "blacksmithHead",
    torso: "blacksmithTorso",
    weapon: { tex: "blacksmithHammer", w: 22, h: 44, oy: 0.78 },
    heavy: true,
  },
  bartender: {
    head: "bartenderHead",
    torso: "bartenderTorso",
    offhand: { tex: "bartenderMug", w: 16, h: 18, oy: 0.5 },
  },
  smuggler: {
    head: "smugglerHead",
    torso: "smugglerTorso",
    offhand: { tex: "smugglerLantern", w: 18, h: 24, oy: 0.25 },
  },
  clerk: {
    head: "clerkHead",
    torso: "clerkTorso",
    offhand: { tex: "clerkScroll", w: 16, h: 22, oy: 0.5 },
  },
  archon: {
    head: "archonHead",
    torso: "archonTorso",
    cloak: "siviCaptainCloak",
    offhand: { tex: "clerkScroll", w: 16, h: 22, oy: 0.5 },
  },
  villager: {
    head: "villagerHead",
    torso: "villagerTorso",
  },
};

/** Construct an isolated humanoid RigData for town NPCs and Sivi forces. */
export function createCivicRig(kind: CivicActorKind): CivicRigData {
  const spec = SPEC[kind];
  const heavy = !!spec.heavy;
  const leg = heavy ? 21 : 19;
  const hipY = heavy ? -39 : -35;
  const torsoY = heavy ? -11 : -9;
  const upper = heavy ? 16 : 14;
  const lower = heavy ? 14 : 12;
  const shoulder = heavy ? 10 : 9;

  const bones: Bone[] = [
    { name: "root", rest: {} },
    { name: "hip", parent: "root", rest: { y: hipY } },
    { name: "cape", parent: "hip", rest: { x: -5, y: torsoY - 7 } },
    { name: "torso", parent: "hip", rest: { y: torsoY } },
    { name: "head", parent: "torso", rest: { y: heavy ? -22 : -20 } },
    { name: "crown", parent: "head", rest: { y: heavy ? -17 : -15 } },
    { name: "armBack", parent: "torso", rest: { x: -shoulder, y: -8, rotation: 0.22 } },
    { name: "foreBack", parent: "armBack", rest: { y: upper, rotation: -0.35 } },
    { name: "lamp", parent: "foreBack", rest: { y: lower } },
    { name: "arm", parent: "torso", rest: { x: shoulder, y: -8, rotation: -0.22 } },
    { name: "fore", parent: "arm", rest: { y: upper, rotation: -0.32 } },
    { name: "weapon", parent: "fore", rest: { y: lower, rotation: 0.2 } },
    { name: "shoulderBack", parent: "armBack", rest: {} },
    { name: "elbowBack", parent: "foreBack", rest: {} },
    { name: "shoulderFront", parent: "arm", rest: {} },
    { name: "elbowFront", parent: "fore", rest: {} },
  ];

  const armW = heavy ? 10 : 8.5;
  const armH = heavy ? 17 : 15;
  const skin: CivicSkinPart[] = [
    ...(spec.cloak
      ? [
          {
            bone: "cape",
            texture: spec.cloak,
            width: heavy ? 44 : 36,
            height: heavy ? 50 : 44,
            originY: 0.08,
            depth: -4,
          },
        ]
      : []),
    {
      bone: "torso",
      texture: spec.torso,
      width: heavy ? 36 : 30,
      height: heavy ? 40 : 34,
      originY: 0.34,
      depth: 0,
    },
    {
      bone: "head",
      texture: spec.head,
      width: heavy ? 34 : 30,
      height: heavy ? 36 : 33,
      originY: 0.56,
      depth: 2,
    },
    {
      bone: "armBack",
      texture: "civicArm",
      width: armW,
      height: armH,
      originY: 0.1,
      depth: -3,
    },
    {
      bone: "foreBack",
      texture: "civicGlove",
      width: armW,
      height: armH,
      originY: 0.1,
      depth: -2,
    },
    {
      bone: "arm",
      texture: "civicArm",
      width: armW,
      height: armH,
      originY: 0.1,
      depth: 3,
    },
    {
      bone: "fore",
      texture: "civicGlove",
      width: armW,
      height: armH,
      originY: 0.1,
      depth: 4,
    },
    { bone: "shoulderBack", texture: "civicJoint", width: 7, height: 7, depth: -3.1 },
    { bone: "elbowBack", texture: "civicJoint", width: 7, height: 7, depth: -2.1 },
    { bone: "shoulderFront", texture: "civicJoint", width: 7, height: 7, depth: 2.9 },
    { bone: "elbowFront", texture: "civicJoint", width: 7, height: 7, depth: 3.9 },
  ];

  if (spec.weapon) {
    skin.push({
      bone: "weapon",
      texture: spec.weapon.tex,
      width: spec.weapon.w,
      height: spec.weapon.h,
      originY: spec.weapon.oy,
      depth: 5,
    });
  }
  if (spec.offhand) {
    skin.push({
      bone: "lamp",
      texture: spec.offhand.tex,
      width: spec.offhand.w,
      height: spec.offhand.h,
      originY: spec.offhand.oy,
      depth: -1.5,
    });
  }

  return {
    kind,
    bones,
    skin,
    legSkin: {
      width: heavy ? 9 : 7.5,
      shin: heavy ? 7.5 : 6,
      knee: 8,
      ankle: 7,
      footWidth: heavy ? 20 : 17,
      footHeight: 10,
      legFrame: "civicLeg",
      shinFrame: "civicLeg",
      jointFrame: "civicJoint",
      bootFrame: "civicBoot",
    },
    support: {
      enabled: true,
      shift: heavy ? 4.5 : 3.5,
      response: 16,
      counterLean: 0.014,
      lift: 10,
    },
    bob: heavy ? 2.0 : 1.8,
    sway: 1.4,
    lean: 0.1,
    knees: [-1, -1],
    leg,
    footSpan: heavy ? 9 : 7,
    stride: heavy ? 76 : 68,
    stance: 0.58,
    arms: {
      front: { upper, lower },
      back: { upper, lower },
    },
    slots: {
      root: "root",
      hip: "hip",
      chest: "torso",
      head: "head",
      front: {
        upper: "arm",
        lower: "fore",
        end: "weapon",
        shoulder: "shoulderFront",
        elbow: "elbowFront",
      },
      back: {
        upper: "armBack",
        lower: "foreBack",
        end: "lamp",
        shoulder: "shoulderBack",
        elbow: "elbowBack",
      },
      sway: "cape",
      ornament: "crown",
      dangle: "lamp",
      upperBody: new Set([
        "root",
        "torso",
        "head",
        "arm",
        "fore",
        "weapon",
        "armBack",
        "foreBack",
      ]),
      core: new Set(["torso", "head"]),
      soft: new Set(["cape"]),
    },
    bladeLength:
      kind === "sivi-captain"
        ? 68
        : kind === "sivi-guard"
          ? 58
          : kind === "sivi-mage"
            ? 56
            : kind === "sivi-archer" || kind === "sivi-scout"
              ? 34
              : kind === "blacksmith"
                ? 30
                : 24,
    extent: 128,
    flying: false,
    armed: !!spec.weapon,
    weaponStyle:
      kind === "sivi-captain"
        ? "greatsword"
        : kind === "sivi-guard"
          ? "shield"
          : kind === "sivi-archer" || kind === "sivi-scout"
            ? "bow"
            : kind === "sivi-mage"
              ? "staff"
              : kind === "blacksmith"
                ? "blade"
                : undefined,
    twoHanded: kind === "sivi-captain",
    pommelOffset: kind === "sivi-captain" ? 15 : undefined,
    bowSpan: kind === "sivi-archer" || kind === "sivi-scout" ? 32 : undefined,
    shieldCenter: kind === "sivi-guard" ? { x: 4, y: 2 } : undefined,
    doll: {
      stiffness: 70,
      damping: 5,
      gravity: 150,
      cone: 1.6,
      headLag: 0.028,
      headLimit: 0.36,
      spine: 0.05,
      spineLimit: 0.75,
      curl: 0.34,
      jolt: 9,
    },
    motion: {
      trustVelocity: true,
      runSpeed: kind === "sivi-captain" ? 310 : heavy ? 245 : 260,
      swaySpeed: heavy ? 120 : 100,
      swayAmount: heavy ? 1.8 : 1.4,
      landDip: heavy ? 11 : 9,
      capeRate: heavy ? 11 : 12,
      ornamentRate: 9,
      shadowWidth: heavy ? 50 : 34,
      impulseGain: 1.75,
      combatEnvelope: TIMING.attack,
      startPush: TIMING.start,
      landSquash: TIMING.land,
      attention:
        kind === "sivi-archer" || kind === "sivi-scout"
          ? [26, 10]
          : heavy
            ? [24, 9]
            : [22, 9],
    },
  };
}
