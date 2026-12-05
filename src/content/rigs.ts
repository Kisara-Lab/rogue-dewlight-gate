import type { Bone } from "@dewlight/action-a";
import { TIMING } from "./actions.ts";
import type { ActorKind, Rig, RigData } from "./skin-registry.ts";

export * from "./skin-registry.ts";
export { getClip } from "./clips.ts";

/** Rig data; the behaviour hooks are attached in actors.ts. */
export function createRig(kind: ActorKind): RigData {
  const boss = kind === "guardian",
    hero = kind === "hero",
    princess = kind === "elf-princess",
    lotus = kind === "lotus",
    knight = kind === "knight",
    elfShield = kind === "elf-shield",
    elf = kind === "elf" || kind === "elf-float" || elfShield || princess,
    elfFloat = kind === "elf-float" || princess,
    moth = kind === "moth";
  const leg = boss
    ? 33
    : princess
      ? 26
      : knight
        ? 24
        : elf
          ? 22
          : lotus
            ? 21
            : hero
              ? 19
              : moth
                ? 12
                : 15;
  const hipY = boss
    ? -49
    : princess
      ? -42
      : knight
        ? -38
        : elf
          ? -34
          : lotus
            ? -33
            : hero
              ? -30
              : moth
                ? -22
                : -21;
  const torsoY = boss
    ? -15
    : princess || knight
      ? -12
      : elf || lotus
        ? -10
        : hero
          ? -9
          : -8;
  const bones: Bone[] = [
    { name: "root", rest: {} },
    { name: "hip", parent: "root", rest: { y: hipY } },
    {
      name: "cape",
      parent: "hip",
      rest: { x: princess ? -6 : -5, y: torsoY - (princess ? 9 : 7) },
    },
    {
      name: "wingBack",
      parent: "hip",
      rest: { x: princess ? -24 : -7, y: princess ? -18 : -12 },
    },
    { name: "torso", parent: "hip", rest: { y: torsoY } },
    { name: "armBack", parent: "torso", rest: { x: -8, y: -7, rotation: 0.2 } },
    {
      name: "foreBack",
      parent: "armBack",
      rest: {
        y: hero
          ? 12
          : princess || knight
            ? 16
            : elf || lotus
              ? 14
              : boss
                ? 23
                : 10,
        rotation: -0.3,
      },
    },
    {
      name: "head",
      parent: "torso",
      rest: {
        y: boss
          ? -28
          : princess
            ? -25
            : knight
              ? -23
              : elf
                ? -21
                : lotus
                  ? -20
                  : hero
                    ? -19
                    : -12,
      },
    },
    {
      name: "crown",
      parent: "head",
      rest: {
        y: boss
          ? -24
          : princess || knight
            ? -18
            : elf
              ? -15
              : lotus || hero
                ? -14
                : -8,
      },
    },
    {
      name: "wingFront",
      parent: "hip",
      rest: { x: princess ? -16 : 5, y: princess ? -14 : -11 },
    },
    {
      name: "arm",
      parent: "torso",
      rest: {
        x: princess || knight || elf || lotus ? 10 : hero ? 9 : boss ? 34 : 12,
        y: -7,
        rotation: -0.2,
      },
    },
    {
      name: "fore",
      parent: "arm",
      rest: {
        y: hero
          ? 12
          : princess || knight
            ? 16
            : elf || lotus
              ? 14
              : boss
                ? 23
                : 10,
        rotation: -0.4,
      },
    },
    {
      name: "weapon",
      parent: "fore",
      rest: {
        y:
          princess || knight
            ? 14
            : elf || lotus
              ? 13
              : hero
                ? 11
                : boss
                  ? 20
                  : 9,
        rotation: hero ? 1 : 0,
      },
    },
    { name: "lamp", parent: "foreBack", rest: { y: 12 } },
  ];
  const skin: Rig["skin"] = [
    {
      bone: "cape",
      texture: princess
        ? "princessCape"
        : lotus
          ? "lotusCape"
          : knight
            ? "knightCape"
            : "cape",
      width: hero
        ? 34
        : princess
          ? 62
          : elfFloat || lotus || knight
            ? 48
            : elf
              ? 42
              : boss
                ? 60
                : 30,
      height: hero
        ? 40
        : princess
          ? 80
          : elfFloat
            ? 60
            : lotus
              ? 56
              : elf || knight
                ? 52
                : boss
                  ? 46
                  : 25,
      originY: princess ? 0.08 : 0,
      depth: -4,
    },
    {
      bone: "torso",
      texture: hero
        ? "tunic"
        : boss
          ? "guardianShell"
          : princess
            ? "princessShell"
            : knight
              ? "knightShell"
              : lotus
                ? "lotusShell"
                : elf
                  ? "elfBladeShell"
                  : moth
                    ? "shell"
                    : "mossShell",
      width: hero
        ? 28
        : princess || knight
          ? 44
          : lotus
            ? 34
            : elf
              ? 28
              : boss
                ? 88
                : 38,
      height: hero
        ? 31
        : princess
          ? 74
          : knight || lotus
            ? 42
            : elf
              ? 36
              : boss
                ? 73
                : 29,
      originY: princess ? 0.23 : 0.35,
      ...(princess ? { depth: 0.5 } : {}),
    },
    {
      bone: "armBack",
      texture: hero
        ? "heroArm"
        : princess
          ? "princessArm"
          : knight
            ? "knightArm"
            : lotus
              ? "lotusArm"
              : elf
                ? "elfArm"
                : "limb",
      width: hero
        ? 9
        : princess
          ? 7.5
          : knight
            ? 10
            : lotus
              ? 8
              : elf
                ? 10
                : boss
                  ? 20
                  : 8,
      height: hero
        ? 15
        : princess || knight
          ? 18
          : lotus || elf
            ? 17
            : boss
              ? 27
              : 12,
      originY: 0.1,
      depth: -3,
    },
    {
      bone: "foreBack",
      texture: hero
        ? "heroGlove"
        : princess
          ? "princessGlove"
          : knight
            ? "knightGlove"
            : lotus
              ? "lotusGlove"
              : elf
                ? "elfGlove"
                : "glove",
      width: hero
        ? 9
        : princess
          ? 7.5
          : knight
            ? 10
            : lotus
              ? 8
              : elf
                ? 10
                : boss
                  ? 22
                  : 9,
      height: hero
        ? 15
        : princess
          ? 17
          : knight
            ? 18
            : lotus || elf
              ? 16
              : boss
                ? 25
                : 12,
      originY: 0.1,
      depth: -2,
    },
    {
      bone: "head",
      texture: hero
        ? "hood"
        : princess
          ? "princessHead"
          : knight
            ? "knightHead"
            : lotus
              ? "lotusHead"
              : elf
                ? "elfBladeHead"
                : moth
                  ? "mothHead"
                  : boss
                    ? "guardianHead"
                    : "mask",
      width: hero
        ? 32
        : princess
          ? 40
          : knight
            ? 34
            : lotus || elf
              ? 32
              : boss
                ? 65
                : 27,
      height: hero
        ? 34
        : princess
          ? 48
          : knight || lotus
            ? 34
            : elf
              ? 36
              : boss
                ? 45
                : 26,
      originY: princess ? 0.5 : 0.58,
      depth: 2,
    },
    {
      bone: "arm",
      texture: hero
        ? "heroArm"
        : princess
          ? "princessArm"
          : knight
            ? "knightArm"
            : lotus
              ? "lotusArm"
              : elf
                ? "elfArm"
                : "limb",
      width: hero
        ? 10
        : princess
          ? 8
          : knight
            ? 11
            : lotus
              ? 8.5
              : elf
                ? 10.5
                : boss
                  ? 23
                  : 9,
      height: hero
        ? 15
        : princess || knight
          ? 18
          : lotus || elf
            ? 17
            : boss
              ? 27
              : 13,
      originY: 0.1,
      depth: 3,
    },
    {
      bone: "fore",
      texture: hero
        ? "heroGlove"
        : princess
          ? "princessGlove"
          : knight
            ? "knightGlove"
            : lotus
              ? "lotusGlove"
              : elf
                ? "elfGlove"
                : "glove",
      width: hero
        ? 10
        : princess
          ? 8
          : knight
            ? 11
            : lotus
              ? 8.5
              : elf
                ? 10.5
                : boss
                  ? 26
                  : 10,
      height: hero
        ? 15
        : princess
          ? 17
          : knight
            ? 18
            : lotus || elf
              ? 16
              : boss
                ? 25
                : 13,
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
      texture: boss
        ? "crown"
        : princess
          ? "princessCrown"
          : knight
            ? "knightCrown"
            : lotus
              ? "lotusCrown"
              : elf
                ? "elfBladeCrown"
                : "sprout",
      width: boss ? 105 : princess || knight ? 46 : lotus ? 44 : elf ? 36 : 30,
      height: boss ? 54 : princess || knight ? 30 : lotus ? 30 : elf ? 26 : 23,
      originY: princess || knight ? 0.9 : elf || lotus ? 0.85 : 0.9,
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
        texture: princess ? "princessWing" : "elfStarWing",
        width: princess ? 74 : 82,
        height: princess ? 66 : 70,
        originY: 0.62,
        depth: -5,
      },
      {
        bone: "wingFront",
        texture: princess ? "princessWing" : "elfStarWing",
        width: princess ? 56 : 62,
        height: princess ? 50 : 52,
        originY: 0.62,
        depth: princess ? -4.5 : -2,
      },
    );
  if (!hero) {
    const shoulder = boss
      ? 35
      : princess || knight || elf || lotus
        ? 10
        : moth
          ? 9
          : 14;
    const upper = boss
      ? 24
      : knight
        ? 19
        : princess
          ? 16
          : elf || lotus
            ? 14
            : moth
              ? 9
              : 11;
    const lower = boss
      ? 21
      : knight
        ? 17
        : princess
          ? 14
          : elf || lotus
            ? 13
            : moth
              ? 8
              : 10;
    for (const bone of bones) {
      if (bone.name === "armBack") {
        bone.rest.x = -shoulder;
        bone.rest.y = boss
          ? -15
          : princess || knight
            ? -9
            : elf || lotus
              ? -8
              : -6;
      }
      if (bone.name === "arm") {
        bone.rest.x = shoulder;
        bone.rest.y = boss
          ? -15
          : princess || knight
            ? -9
            : elf || lotus
              ? -8
              : -6;
      }
      if (bone.name === "fore" || bone.name === "foreBack") bone.rest.y = upper;
      if (
        bone.name === "weapon" ||
        ((princess || knight || elfShield || lotus) && bone.name === "lamp")
      )
        bone.rest.y = lower;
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
      width: boss ? 20 : knight || elf || lotus ? 7 : hero ? 8 : 9,
      height: boss ? 20 : knight || elf || lotus ? 7 : hero ? 8 : 9,
      depth,
    });
  }
  const rest = (name: string) =>
    bones.find((b) => b.name === name)?.rest.y ?? 0;
  return {
    support: {
      enabled: !moth && !elfFloat,
      shift: boss
        ? 6
        : knight
          ? 5.5
          : princess
            ? 5
            : lotus
              ? 4.5
              : elf
                ? 4
                : hero
                  ? 3.5
                  : 4,
      response: boss ? 10 : knight ? 14 : 18,
      counterLean: boss ? 0.009 : knight ? 0.012 : 0.015,
      lift: boss
        ? 10
        : princess || knight
          ? 12
          : lotus || elf
            ? 11
            : hero
              ? 12
              : 8,
    },
    bob: boss
      ? 4.6
      : knight
        ? 3.4
        : princess
          ? 2.6
          : elfFloat
            ? 2.0
            : lotus
              ? 2.8
              : elf
                ? 3.4
                : hero
                  ? 4.2
                  : moth
                    ? 2.8
                    : 3.4,
    sway: boss
      ? 3.8
      : knight
        ? 2.4
        : princess
          ? 2.1
          : elf || lotus
            ? 1.8
            : hero
              ? 1.9
              : 3.2,
    lean: boss
      ? 0.34
      : princess
        ? 0.32
        : knight || lotus
          ? 0.3
          : elf
            ? 0.28
            : hero
              ? 0.3
              : moth
                ? 0.2
                : 0.42,
    knees: hero || elf || lotus || knight ? [-1, -1] : boss ? [1, -1] : [-1, 1],
    kind,
    bones,
    skin,
    leg,
    footSpan: boss
      ? 29
      : knight
        ? 12
        : princess
          ? 11
          : lotus
            ? 10
            : elf
              ? 9
              : hero
                ? 7
                : 12,
    stride: boss
      ? 105
      : princess
        ? 90
        : knight
          ? 84
          : lotus
            ? 82
            : elf
              ? 78
              : hero
                ? 74
                : 46,
    stance: hero || elf || lotus || knight ? 0.58 : 0.66,
    arms: {
      front: { upper: rest("fore"), lower: rest("weapon") },
      back: { upper: rest("foreBack"), lower: rest("lamp") },
    },
    legSkin: {
      width: boss
        ? 15
        : knight
          ? 10
          : princess
            ? 5.5
            : lotus
              ? 7
              : elf
                ? 7.5
                : 7,
      shin: boss ? 12 : knight ? 8.5 : princess ? 4.5 : lotus ? 5.5 : 6,
      knee: boss ? 18 : knight ? 10 : princess ? 5.5 : lotus ? 6.5 : 8,
      ankle: boss ? 14 : knight ? 8.5 : princess ? 4.5 : lotus ? 5.5 : 7,
      footWidth: boss
        ? 29
        : knight
          ? 21
          : princess
            ? 14
            : lotus
              ? 16
              : elf
                ? 17
                : hero
                  ? 16
                  : 16,
      footHeight: boss ? 17 : knight ? 12 : princess ? 8 : lotus ? 9 : 10,
      ...(hero
        ? {
            legFrame: "heroLeg",
            shinFrame: "heroLeg",
            bootFrame: "heroBoot",
          }
        : princess
          ? {
              legFrame: "princessLeg",
              shinFrame: "princessLeg",
              bootFrame: "princessBoot",
            }
          : knight
            ? {
                legFrame: "knightLeg",
                shinFrame: "knightLeg",
                bootFrame: "knightBoot",
              }
            : lotus
              ? {
                  legFrame: "lotusLeg",
                  shinFrame: "lotusLeg",
                  bootFrame: "lotusBoot",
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
    bladeLength: hero
      ? 51 * (0.76 - 3 / 159)
      : princess
        ? 108 * 0.76
        : knight
          ? 70
          : elfFloat
            ? 49
            : elfShield
              ? 42
              : lotus
                ? 34
                : 37,
    extent: boss ? 256 : 128,
    flying: moth || elfFloat,
    armed:
      hero || princess || lotus || knight || elfShield || kind === "elf-float",
    weaponStyle: princess
      ? "spellblade"
      : lotus
        ? "bow"
        : knight
          ? "greatsword"
          : elfShield
            ? "shield"
            : kind === "elf-float"
              ? "staff"
              : "blade",
    bowSpan: lotus ? 35 : undefined,
    twoHanded: knight,
    pommelOffset: knight ? 14 : undefined,
    shieldCenter: elfShield ? { x: -3, y: 2 } : undefined,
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
      trustVelocity: hero || princess || lotus || knight || elfShield,
      runSpeed: boss ? 460 : princess ? 340 : knight || lotus ? 310 : 264,
      swaySpeed: boss ? 150 : princess || lotus || knight ? 120 : 100,
      swayAmount: boss ? 2.9 : princess ? 2.1 : knight || lotus ? 1.8 : 1.4,
      landDip: boss ? 13 : knight ? 11 : 9,
      capeRate: boss ? 8 : princess || knight ? 11 : lotus ? 10 : 13,
      ornamentRate: boss ? 7 : princess ? 9 : lotus ? 8.5 : 11,
      shadowWidth: boss ? 100 : princess ? 64 : knight ? 54 : lotus ? 44 : 32,
      impulseGain: boss
        ? 1.9
        : princess || lotus || knight
          ? 1.85
          : hero
            ? 1.7
            : moth
              ? 1.15
              : 1.8,
      combatEnvelope: TIMING.attack,
      startPush: TIMING.start,
      landSquash: TIMING.land,
      attention: boss
        ? [16, 7]
        : lotus
          ? [26, 10]
          : princess
            ? [22, 8]
            : hero || knight
              ? [24, 9]
              : moth
                ? [28, 12]
                : [20, 9],
    },
  };
}
