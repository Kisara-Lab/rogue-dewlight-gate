import type { Bone } from "@kisara-lab/action-a";
import { TIMING } from "./actions.ts";
import type { ActorKind, Rig, RigData } from "./skin-registry.ts";

export * from "./skin-registry.ts";
export { getClip } from "./clips.ts";

/** Rig data; the behaviour hooks are attached in actors.ts. */
export function createRig(kind: ActorKind): RigData {
  const boss = kind === "guardian",
    morga = kind === "morga",
    titan = boss || morga,
    hero = kind === "hero",
    princess = kind === "elf-princess",
    lotus = kind === "lotus",
    knight = kind === "knight",
    frost = kind === "frost",
    heavy = knight || frost,
    elfShield = kind === "elf-shield",
    rift = kind === "rift-scout",
    witch = kind === "witch",
    chime = kind === "chime",
    prism = kind === "prism",
    elf =
      kind === "elf" ||
      kind === "elf-float" ||
      elfShield ||
      princess ||
      rift ||
      witch ||
      chime ||
      prism,
    elfFloat = kind === "elf-float" || princess || witch || chime || prism,
    moth = kind === "moth";
  const leg = morga
    ? 42
    : boss
      ? 33
      : princess
        ? 26
        : heavy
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
  const hipY = morga
    ? -64
    : boss
      ? -49
      : princess
        ? -42
        : heavy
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
  const torsoY = titan
    ? -18
    : princess || heavy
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
          : princess || heavy
            ? 16
            : elf || lotus
              ? 14
              : morga
                ? 26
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
        y: morga
          ? -30
          : boss
            ? -28
            : princess
              ? -25
              : heavy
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
        y: morga
          ? -26
          : boss
            ? -24
            : princess || heavy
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
        x: morga
          ? 24
          : princess || heavy || elf || lotus
            ? 10
            : hero
              ? 9
              : boss
                ? 34
                : 12,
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
          : princess || heavy
            ? 16
            : elf || lotus
              ? 14
              : morga
                ? 26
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
          princess || heavy
            ? 14
            : elf || lotus
              ? 13
              : hero
                ? 11
                : morga
                  ? 22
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
      texture: morga
        ? "morgaCape"
        : princess
          ? "princessCape"
          : lotus
            ? "lotusCape"
            : frost
              ? "frostCape"
              : knight
                ? "knightCape"
                : witch
                  ? "witchCape"
                  : chime
                    ? "chimeCape"
                    : prism
                      ? "prismCape"
                      : rift
                        ? "riftSwordCape"
                        : "cape",
      width: hero
        ? 34
        : princess
          ? 62
          : elfFloat || lotus || heavy
            ? 48
            : elf
              ? 42
              : morga
                ? 84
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
              : elf || heavy
                ? 52
                : morga
                  ? 96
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
        : morga
          ? "morgaShell"
          : boss
            ? "guardianShell"
            : princess
              ? "princessShell"
              : frost
                ? "frostShell"
                : knight
                  ? "knightShell"
                  : lotus
                    ? "lotusShell"
                    : witch
                      ? "witchShell"
                      : chime
                        ? "chimeShell"
                        : prism
                          ? "prismShell"
                          : rift
                            ? "riftSwordShell"
                            : elf
                              ? "elfBladeShell"
                              : moth
                                ? "shell"
                                : "mossShell",
      width: hero
        ? 28
        : princess || heavy
          ? 44
          : lotus || rift
            ? 34
            : elf
              ? 28
              : morga
                ? 92
                : boss
                  ? 88
                  : 38,
      height: hero
        ? 31
        : princess
          ? 74
          : heavy || lotus || rift
            ? 42
            : elf
              ? 36
              : morga
                ? 86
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
        : morga
          ? "morgaArm"
          : princess
            ? "princessArm"
            : frost
              ? "frostArm"
              : knight
                ? "knightArm"
                : lotus
                  ? "lotusArm"
                  : witch
                    ? "witchArm"
                    : chime
                      ? "chimeArm"
                      : prism
                        ? "prismArm"
                        : rift
                          ? "riftArm"
                          : elf
                            ? "elfArm"
                            : "limb",
      width: hero
        ? 9
        : princess
          ? 7.5
          : heavy
            ? 10
            : lotus
              ? 8
              : elf
                ? 10
                : morga
                  ? 20
                  : boss
                    ? 20
                    : 8,
      height: hero
        ? 15
        : princess || heavy
          ? 18
          : lotus || elf
            ? 17
            : morga
              ? 32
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
        : morga
          ? "morgaGlove"
          : princess
            ? "princessGlove"
            : frost
              ? "frostGlove"
              : knight
                ? "knightGlove"
                : lotus
                  ? "lotusGlove"
                  : witch
                    ? "witchGlove"
                    : chime
                      ? "chimeGlove"
                      : prism
                        ? "prismGlove"
                        : rift
                          ? "riftGlove"
                          : elf
                            ? "elfGlove"
                            : "glove",
      width: hero
        ? 9
        : princess
          ? 7.5
          : heavy
            ? 10
            : lotus
              ? 8
              : elf
                ? 10
                : morga
                  ? 20
                  : boss
                    ? 22
                    : 9,
      height: hero
        ? 15
        : princess
          ? 17
          : heavy
            ? 18
            : lotus || elf
              ? 16
              : morga
                ? 30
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
        : morga
          ? "morgaHead"
          : princess
            ? "princessHead"
            : frost
              ? "frostHead"
              : knight
                ? "knightHead"
                : lotus
                  ? "lotusHead"
                  : witch
                    ? "witchHead"
                    : chime
                      ? "chimeHead"
                      : prism
                        ? "prismHead"
                        : rift
                          ? "riftSwordHead"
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
          : heavy
            ? 34
            : lotus || elf
              ? 32
              : morga
                ? 52
                : boss
                  ? 65
                  : 27,
      height: hero
        ? 34
        : princess
          ? 48
          : heavy || lotus
            ? 34
            : elf
              ? 36
              : morga
                ? 48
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
        : morga
          ? "morgaArm"
          : princess
            ? "princessArm"
            : frost
              ? "frostArm"
              : knight
                ? "knightArm"
                : lotus
                  ? "lotusArm"
                  : witch
                    ? "witchArm"
                    : chime
                      ? "chimeArm"
                      : prism
                        ? "prismArm"
                        : rift
                          ? "riftArm"
                          : elf
                            ? "elfArm"
                            : "limb",
      width: hero
        ? 10
        : princess
          ? 8
          : heavy
            ? 11
            : lotus
              ? 8.5
              : elf
                ? 10.5
                : morga
                  ? 22
                  : boss
                    ? 23
                    : 9,
      height: hero
        ? 15
        : princess || heavy
          ? 18
          : lotus || elf
            ? 17
            : morga
              ? 32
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
        : morga
          ? "morgaGlove"
          : princess
            ? "princessGlove"
            : frost
              ? "frostGlove"
              : knight
                ? "knightGlove"
                : lotus
                  ? "lotusGlove"
                  : witch
                    ? "witchGlove"
                    : chime
                      ? "chimeGlove"
                      : prism
                        ? "prismGlove"
                        : rift
                          ? "riftGlove"
                          : elf
                            ? "elfGlove"
                            : "glove",
      width: hero
        ? 10
        : princess
          ? 8
          : heavy
            ? 11
            : lotus
              ? 8.5
              : elf
                ? 10.5
                : morga
                  ? 22
                  : boss
                    ? 26
                    : 10,
      height: hero
        ? 15
        : princess
          ? 17
          : heavy
            ? 18
            : lotus || elf
              ? 16
              : morga
                ? 30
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
  else if (morga)
    skin.push({
      bone: "weapon",
      texture: "morgaHammer",
      width: 54,
      height: 118,
      originY: 0.78,
      depth: 6,
    });
  else if (witch)
    skin.push({
      bone: "weapon",
      texture: "witchStaff",
      width: 24,
      height: 82,
      originY: 0.72,
      depth: 5.5,
    });
  else if (frost)
    skin.push({
      bone: "weapon",
      texture: "frostHalberd",
      width: 30,
      height: 104,
      originY: 0.78,
      depth: 5.5,
    });
  else if (chime)
    skin.push({
      bone: "weapon",
      texture: "chimeLance",
      width: 26,
      height: 92,
      originY: 0.74,
      depth: 5.5,
    });
  else if (prism)
    skin.push({
      bone: "weapon",
      texture: "prismRod",
      width: 24,
      height: 88,
      originY: 0.72,
      depth: 5.5,
    });
  else if (rift)
    skin.push({
      bone: "weapon",
      texture: "riftSwordBlade",
      width: 16,
      height: 63,
      originY: 0.76,
      depth: 5,
    });
  if (!hero)
    skin.push({
      bone: "crown",
      texture: morga
        ? "morgaCrown"
        : boss
          ? "crown"
          : princess
            ? "princessCrown"
            : frost
              ? "frostCrown"
              : knight
                ? "knightCrown"
                : lotus
                  ? "lotusCrown"
                  : witch
                    ? "witchCrown"
                    : chime
                      ? "chimeCrown"
                      : prism
                        ? "prismCrown"
                        : rift
                          ? "riftSwordCrown"
                          : elf
                            ? "elfBladeCrown"
                            : "sprout",
      width: morga
        ? 108
        : boss
          ? 105
          : princess || heavy
            ? 46
            : lotus
              ? 44
              : elf
                ? 36
                : 30,
      height: morga
        ? 58
        : boss
          ? 54
          : princess || heavy
            ? 30
            : lotus
              ? 30
              : elf
                ? 26
                : 23,
      originY: princess || heavy ? 0.9 : elf || lotus ? 0.85 : 0.9,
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
  if (chime)
    skin.push(
      {
        bone: "wingBack",
        texture: "chimeWing",
        width: 80,
        height: 68,
        originY: 0.62,
        depth: -5,
      },
      {
        bone: "wingFront",
        texture: "chimeWing",
        width: 60,
        height: 52,
        originY: 0.62,
        depth: -2,
      },
    );
  else if (elfFloat && !witch && !prism)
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
    const shoulder = morga
      ? 24
      : boss
        ? 35
        : princess || heavy || elf || lotus
          ? 10
          : moth
            ? 9
            : 14;
    const upper = morga
      ? 26
      : boss
        ? 24
        : heavy
          ? 19
          : princess
            ? 16
            : elf || lotus
              ? 14
              : moth
                ? 9
                : 11;
    const lower = morga
      ? 22
      : boss
        ? 21
        : heavy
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
        bone.rest.y = titan
          ? -15
          : princess || heavy
            ? -9
            : elf || lotus
              ? -8
              : -6;
      }
      if (bone.name === "arm") {
        bone.rest.x = shoulder;
        bone.rest.y = titan
          ? -15
          : princess || heavy
            ? -9
            : elf || lotus
              ? -8
              : -6;
      }
      if (bone.name === "fore" || bone.name === "foreBack") bone.rest.y = upper;
      if (
        bone.name === "weapon" ||
        ((princess || heavy || elfShield || lotus || morga) && bone.name === "lamp")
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
      texture: morga ? "morgaArm" : "joint",
      width: morga ? 14 : boss ? 20 : knight || elf || lotus ? 7 : hero ? 8 : 9,
      height: morga ? 14 : boss ? 20 : heavy || elf || lotus ? 7 : hero ? 8 : 9,
      depth,
    });
  }
  const rest = (name: string) =>
    bones.find((b) => b.name === name)?.rest.y ?? 0;
  return {
    support: {
      enabled: !moth && !elfFloat,
      shift: titan
        ? 6
        : heavy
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
      response: titan ? 10 : heavy ? 14 : 18,
      counterLean: titan ? 0.009 : heavy ? 0.012 : 0.015,
      lift: titan
        ? 10
        : princess || heavy
          ? 12
          : lotus || elf
            ? 11
            : hero
              ? 12
              : 8,
    },
    bob: titan
      ? 4.6
      : heavy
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
    sway: titan
      ? 3.8
      : heavy
        ? 2.4
        : princess
          ? 2.1
          : elf || lotus
            ? 1.8
            : hero
              ? 1.9
              : 3.2,
    lean: titan
      ? 0.34
      : princess
        ? 0.32
        : heavy || lotus
          ? 0.3
          : elf
            ? 0.28
            : hero
              ? 0.3
              : moth
                ? 0.2
                : 0.42,
    knees:
      hero || elf || lotus || heavy || morga ? [-1, -1] : boss ? [1, -1] : [-1, 1],
    kind,
    bones,
    skin,
    leg,
    footSpan: morga
      ? 24
      : boss
        ? 29
        : heavy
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
    stride: morga
      ? 112
      : boss
        ? 105
        : princess
          ? 90
          : heavy
            ? 84
            : lotus
              ? 82
              : elf
                ? 78
                : hero
                  ? 74
                  : 46,
    stance: hero || elf || lotus || heavy || morga ? 0.58 : 0.66,
    arms: {
      front: { upper: rest("fore"), lower: rest("weapon") },
      back: { upper: rest("foreBack"), lower: rest("lamp") },
    },
    legSkin: {
      width: morga
        ? 17
        : boss
          ? 15
          : heavy
            ? 10
            : princess
              ? 5.5
              : lotus
                ? 7
                : elf
                  ? 7.5
                  : 7,
      shin: morga
        ? 14
        : boss
          ? 12
          : heavy
            ? 8.5
            : princess
              ? 4.5
              : lotus
                ? 5.5
                : 6,
      knee: morga
        ? 14
        : boss
          ? 18
          : heavy
            ? 10
            : princess
              ? 5.5
              : lotus
                ? 6.5
                : 8,
      ankle: morga
        ? 12
        : boss
          ? 14
          : heavy
            ? 8.5
            : princess
              ? 4.5
              : lotus
                ? 5.5
                : 7,
      footWidth: morga
        ? 34
        : boss
          ? 29
          : heavy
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
      footHeight: morga ? 19 : boss ? 17 : heavy ? 12 : princess ? 8 : lotus ? 9 : 10,
      ...(morga
        ? {
            legFrame: "morgaLeg",
            shinFrame: "morgaLeg",
            jointFrame: "morgaLeg",
            bootFrame: "morgaBoot",
          }
        : hero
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
          : frost
            ? {
                legFrame: "frostLeg",
                shinFrame: "frostLeg",
                bootFrame: "frostBoot",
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
                      legFrame: prism
                        ? "prismLeg"
                        : chime
                          ? "chimeLeg"
                          : rift || witch
                            ? "riftLeg"
                            : "elfLeg",
                      shinFrame: prism
                        ? "prismLeg"
                        : chime
                          ? "chimeLeg"
                          : rift || witch
                            ? "riftLeg"
                            : "elfLeg",
                      bootFrame: prism
                        ? "prismBoot"
                        : chime
                          ? "chimeBoot"
                          : rift || witch
                            ? "riftBoot"
                            : "elfBoot",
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
      : morga
        ? 88
        : princess
          ? 108 * 0.76
          : frost
            ? 76
            : knight
              ? 70
              : elfFloat
                ? witch
                  ? 56
                  : chime
                    ? 64
                    : prism
                      ? 62
                      : 49
                : elfShield
                  ? 42
                  : lotus
                    ? 34
                    : rift
                      ? 48
                      : 37,
    extent: titan ? 256 : 128,
    flying: moth || elfFloat,
    armed:
      hero ||
      morga ||
      princess ||
      lotus ||
      heavy ||
      elfShield ||
      rift ||
      witch ||
      chime ||
      prism ||
      kind === "elf-float",
    weaponStyle: princess
      ? "spellblade"
      : lotus
        ? "bow"
        : heavy || morga
          ? "greatsword"
          : elfShield
            ? "shield"
            : kind === "elf-float" || witch || prism
              ? "staff"
              : "blade",
    bowSpan: lotus ? 35 : undefined,
    twoHanded: heavy || morga,
    pommelOffset: morga ? 22 : frost ? 16 : knight ? 14 : undefined,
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
      trustVelocity:
        hero ||
        morga ||
        princess ||
        lotus ||
        heavy ||
        elfShield ||
        rift ||
        witch ||
        chime ||
        prism,
      runSpeed: titan ? 460 : princess ? 340 : heavy || lotus ? 310 : 264,
      swaySpeed: titan ? 150 : princess || lotus || heavy ? 120 : 100,
      swayAmount: titan ? 2.9 : princess ? 2.1 : heavy || lotus ? 1.8 : 1.4,
      landDip: titan ? 13 : heavy ? 11 : 9,
      capeRate: titan ? 8 : princess || heavy ? 11 : lotus ? 10 : 13,
      ornamentRate: titan ? 7 : princess ? 9 : lotus ? 8.5 : 11,
      shadowWidth: morga ? 116 : boss ? 100 : princess ? 64 : heavy ? 54 : lotus ? 44 : 32,
      impulseGain: titan
        ? 1.9
        : princess || lotus || heavy
          ? 1.85
          : hero
            ? 1.7
            : moth
              ? 1.15
              : 1.8,
      combatEnvelope: TIMING.attack,
      startPush: TIMING.start,
      landSquash: TIMING.land,
      attention: titan
        ? [16, 7]
        : lotus
          ? [26, 10]
          : princess
            ? [22, 8]
            : hero || heavy
              ? [24, 9]
              : moth
                ? [28, 12]
                : [20, 9],
    },
  };
}
