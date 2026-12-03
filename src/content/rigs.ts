import type { Bone } from "@dewlight/action-a";
import { TIMING } from "./actions.ts";
import type { ActorKind, Rig, RigData } from "./skin-registry.ts";

export * from "./skin-registry.ts";
export { getClip } from "./clips.ts";

/** Rig data; the behaviour hooks are attached in actors.ts. */
export function createRig(kind: ActorKind): RigData {
  const boss = kind === "guardian",
    hero = kind === "hero",
    elf = kind === "elf" || kind === "elf-float",
    elfFloat = kind === "elf-float",
    moth = kind === "moth";
  const leg = boss ? 33 : elf ? 22 : hero ? 19 : moth ? 12 : 15;
  const hipY = boss ? -49 : elf ? -34 : hero ? -30 : moth ? -22 : -21;
  const torsoY = boss ? -15 : elf ? -10 : hero ? -9 : -8;
  const bones: Bone[] = [
    { name: "root", rest: {} },
    { name: "hip", parent: "root", rest: { y: hipY } },
    { name: "cape", parent: "hip", rest: { x: -5, y: torsoY - 7 } },
    { name: "wingBack", parent: "hip", rest: { x: -7, y: -12 } },
    { name: "torso", parent: "hip", rest: { y: torsoY } },
    { name: "armBack", parent: "torso", rest: { x: -8, y: -7, rotation: 0.2 } },
    {
      name: "foreBack",
      parent: "armBack",
      rest: { y: hero ? 12 : elf ? 14 : boss ? 23 : 10, rotation: -0.3 },
    },
    {
      name: "head",
      parent: "torso",
      rest: { y: boss ? -28 : elf ? -21 : hero ? -19 : -12 },
    },
    {
      name: "crown",
      parent: "head",
      rest: { y: boss ? -24 : elf ? -15 : hero ? -14 : -8 },
    },
    { name: "wingFront", parent: "hip", rest: { x: 5, y: -11 } },
    {
      name: "arm",
      parent: "torso",
      rest: {
        x: elf ? 10 : hero ? 9 : boss ? 34 : 12,
        y: -7,
        rotation: -0.2,
      },
    },
    {
      name: "fore",
      parent: "arm",
      rest: { y: hero ? 12 : elf ? 14 : boss ? 23 : 10, rotation: -0.4 },
    },
    {
      name: "weapon",
      parent: "fore",
      rest: {
        y: elf ? 13 : hero ? 11 : boss ? 20 : 9,
        rotation: hero ? 1 : 0,
      },
    },
    { name: "lamp", parent: "foreBack", rest: { y: 12 } },
  ];
  const skin: Rig["skin"] = [
    {
      bone: "cape",
      texture: "cape",
      width: hero ? 34 : elfFloat ? 48 : elf ? 42 : boss ? 60 : 30,
      height: hero ? 40 : elfFloat ? 60 : elf ? 52 : boss ? 46 : 25,
      originY: 0,
      depth: -4,
    },
    {
      bone: "torso",
      texture: hero
        ? "tunic"
        : boss
          ? "guardianShell"
          : elf
            ? "elfBladeShell"
            : moth
              ? "shell"
              : "mossShell",
      width: hero ? 28 : elf ? 28 : boss ? 88 : 38,
      height: hero ? 31 : elf ? 36 : boss ? 73 : 29,
      originY: 0.35,
    },
    {
      bone: "armBack",
      texture: hero ? "heroArm" : elf ? "elfArm" : "limb",
      width: hero ? 9 : elf ? 10 : boss ? 20 : 8,
      height: hero ? 15 : elf ? 17 : boss ? 27 : 12,
      originY: 0.1,
      depth: -3,
    },
    {
      bone: "foreBack",
      texture: hero ? "heroGlove" : elf ? "elfGlove" : "glove",
      width: hero ? 9 : elf ? 10 : boss ? 22 : 9,
      height: hero ? 15 : elf ? 16 : boss ? 25 : 12,
      originY: 0.1,
      depth: -2,
    },
    {
      bone: "head",
      texture: hero
        ? "hood"
        : elf
          ? "elfBladeHead"
          : moth
            ? "mothHead"
            : boss
              ? "guardianHead"
              : "mask",
      width: hero ? 32 : elf ? 32 : boss ? 65 : 27,
      height: hero ? 34 : elf ? 36 : boss ? 45 : 26,
      originY: 0.58,
      depth: 2,
    },
    {
      bone: "arm",
      texture: hero ? "heroArm" : elf ? "elfArm" : "limb",
      width: hero ? 10 : elf ? 10.5 : boss ? 23 : 9,
      height: hero ? 15 : elf ? 17 : boss ? 27 : 13,
      originY: 0.1,
      depth: 3,
    },
    {
      bone: "fore",
      texture: hero ? "heroGlove" : elf ? "elfGlove" : "glove",
      width: hero ? 10 : elf ? 10.5 : boss ? 26 : 10,
      height: hero ? 15 : elf ? 16 : boss ? 25 : 13,
      originY: 0.1,
      depth: 4,
    },
  ];
  if (hero)
    skin.push(
      {
        bone: "wingBack",
        texture: "heroScarf",
        width: 42,
        height: 34,
        originY: 0.22,
        depth: -4.5,
      },
      {
        bone: "crown",
        texture: "heroCrest",
        width: 26,
        height: 22,
        originY: 0.85,
        depth: 2.6,
      },
      {
        bone: "weapon",
        texture: "sword",
        width: 16,
        height: 51,
        originY: 0.76,
        depth: 5,
      },
      {
        bone: "lamp",
        texture: "lamp",
        width: 17,
        height: 25,
        originY: 0.15,
        depth: 1,
      },
    );
  else
    skin.push({
      bone: "crown",
      texture: boss ? "crown" : elf ? "elfBladeCrown" : "sprout",
      width: boss ? 105 : elf ? 36 : 30,
      height: boss ? 54 : elf ? 26 : 23,
      originY: elf ? 0.85 : 0.9,
      depth: 3,
    });
  if (moth)
    skin.push(
      {
        bone: "wingBack",
        texture: "wing",
        width: 55,
        height: 48,
        originY: 0.9,
        depth: -5,
      },
      {
        bone: "wingFront",
        texture: "wing",
        width: 49,
        height: 44,
        originY: 0.9,
        depth: 1,
      },
    );
  if (elfFloat)
    skin.push(
      {
        bone: "wingBack",
        texture: "elfStarWing",
        width: 82,
        height: 70,
        originY: 0.58,
        depth: -5,
      },
      {
        bone: "wingFront",
        texture: "elfStarWing",
        width: 62,
        height: 52,
        originY: 0.58,
        depth: -2,
      },
    );
  if (!hero) {
    const shoulder = boss ? 35 : elf ? 10 : moth ? 9 : 14;
    const upper = boss ? 24 : elf ? 14 : moth ? 9 : 11;
    const lower = boss ? 21 : elf ? 13 : moth ? 8 : 10;
    for (const bone of bones) {
      if (bone.name === "armBack") {
        bone.rest.x = -shoulder;
        bone.rest.y = boss ? -15 : elf ? -8 : -6;
      }
      if (bone.name === "arm") {
        bone.rest.x = shoulder;
        bone.rest.y = boss ? -15 : elf ? -8 : -6;
      }
      if (bone.name === "fore" || bone.name === "foreBack") bone.rest.y = upper;
      if (bone.name === "weapon") bone.rest.y = lower;
    }
  }
  if (moth) {
    bones.push({
      name: "abdomen",
      parent: "hip",
      rest: { x: -5, y: 7, rotation: -0.15 },
    });
    skin.unshift({
      bone: "abdomen",
      texture: "shell",
      width: 23,
      height: 30,
      originY: 0.2,
      depth: -6,
    });
  }
  for (const [name, parent, depth] of [
    ["shoulderBack", "armBack", -3.1],
    ["elbowBack", "foreBack", -2.1],
    ["shoulderFront", "arm", 2.9],
    ["elbowFront", "fore", 3.9],
  ] as const) {
    bones.push({ name, parent, rest: {} });
    skin.push({
      bone: name,
      texture: "joint",
      width: boss ? 20 : elf ? 7 : hero ? 8 : 9,
      height: boss ? 20 : elf ? 7 : hero ? 8 : 9,
      depth,
    });
  }
  const rest = (name: string) =>
    bones.find((b) => b.name === name)?.rest.y ?? 0;
  return {
    support: {
      enabled: !moth && !elfFloat,
      shift: boss ? 6 : elf ? 4 : hero ? 3.5 : 4,
      response: boss ? 10 : 18,
      counterLean: boss ? 0.009 : 0.015,
      lift: boss ? 10 : elf ? 11 : hero ? 12 : 8,
    },
    bob: boss
      ? 4.6
      : elfFloat
        ? 2.0
        : elf
          ? 3.4
          : hero
            ? 4.2
            : moth
              ? 2.8
              : 3.4,
    sway: boss ? 3.8 : elf ? 1.8 : hero ? 1.9 : 3.2,
    lean: boss ? 0.34 : elf ? 0.28 : hero ? 0.3 : moth ? 0.2 : 0.42,
    knees: hero || elf ? [-1, -1] : boss ? [1, -1] : [-1, 1],
    kind,
    bones,
    skin,
    leg,
    footSpan: boss ? 29 : elf ? 9 : hero ? 7 : 12,
    stride: boss ? 105 : elf ? 78 : hero ? 74 : 46,
    stance: hero || elf ? 0.6 : 0.66,
    arms: {
      front: { upper: rest("fore"), lower: rest("weapon") },
      back: { upper: rest("foreBack"), lower: rest("lamp") },
    },
    legSkin: {
      width: boss ? 15 : elf ? 7.5 : 7,
      shin: boss ? 12 : 6,
      knee: boss ? 18 : 8,
      ankle: boss ? 14 : 7,
      footWidth: boss ? 29 : elf ? 17 : hero ? 16 : 16,
      footHeight: boss ? 17 : 10,
      ...(hero
        ? {
            legFrame: "heroLeg",
            shinFrame: "heroLeg",
            bootFrame: "heroBoot",
          }
        : elf
          ? {
              legFrame: "elfLeg",
              shinFrame: "elfLeg",
              bootFrame: "elfBoot",
            }
          : {}),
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
      core: new Set(["torso", "head", "abdomen"]),
      soft: new Set(["cape", "wingBack", "wingFront"]),
    },
    // The sword frame keeps its grip at .76 of the height, inside 3px padding.
    bladeLength: hero ? 51 * (0.76 - 3 / 159) : 37,
    extent: boss ? 256 : 128,
    flying: moth || elfFloat,
    armed: hero,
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
      trustVelocity: hero,
      runSpeed: boss ? 460 : 264,
      swaySpeed: boss ? 150 : 100,
      swayAmount: boss ? 2.9 : 1.4,
      landDip: boss ? 13 : 9,
      capeRate: boss ? 8 : 13,
      ornamentRate: boss ? 7 : 11,
      shadowWidth: boss ? 100 : 32,
      impulseGain: boss ? 1.9 : hero ? 1.7 : moth ? 1.15 : 1.8,
      combatEnvelope: TIMING.attack,
      startPush: TIMING.start,
      landSquash: TIMING.land,
      attention: boss ? [16, 7] : hero ? [24, 9] : moth ? [28, 12] : [20, 9],
    },
  };
}
