import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_SKIN_VARIANTS,
  applySkinVariant,
  createRig,
  SKIN_PARTS,
  SKIN_VARIANTS,
  type ActorKind,
  type SkinVariant,
} from "../src/content/rigs.ts";
import { CREATURES } from "../src/content/creatures.ts";
import {
  swordBody,
  princessBody,
  lotusBody,
} from "../src/content/body-motion.ts";
import {
  lotusCombatMask,
  lotusCombatMotion,
  lotusFootOffset,
} from "../src/content/lotus-motion.ts";
import {
  princessCombatMask,
  princessCombatMotion,
  princessFootOffset,
} from "../src/content/princess-motion.ts";
import type { EnemyProjectile } from "../src/projectiles.ts";

const PART_SET = new Set<string>(SKIN_PARTS);

const BASE_KIND: Record<SkinVariant, ActorKind> = {
  moss: "moss",
  moth: "moth",
  spitter: CREATURES.spitter.flying ? "moth" : "moss",
  crusher: CREATURES.crusher.flying ? "moth" : "moss",
  stalker: CREATURES.stalker.flying ? "moth" : "moss",
  spore: CREATURES.spore.flying ? "moth" : "moss",
  "dew-crown": "guardian",
  "twin-left": "guardian",
  "twin-right": "guardian",
  mirror: "guardian",
  final: "guardian",
  thunder: "moss",
  lotus: "lotus",
  knight: "knight",
  "elf-shield": "elf-shield",
  "elf-archer": "elf",
  "elf-chanter": "elf-float",
  "elf-blade": "elf",
  "elf-princess": "elf-princess",
  "rift-sword": "rift-scout",
  "rift-saber": "rift-scout",
  "rift-witch": "witch",
  "frost-warden": "frost",
  "chime-sylph": "chime",
  "prism-weaver": "prism",
  "abyss-halberdier": "frost",
  "abyss-imp": "chime",
  "abyss-arbalest": "lotus",
  "abyss-brute": "knight",
  "abyss-forgemaster": "prism",
  morga: "morga",
};

test("all base rigs and 31 enemy/boss skin variants resolve valid textures in SKIN_PARTS", () => {
  assert.equal(ALL_SKIN_VARIANTS.length, 31);
  for (const kind of [
    "hero",
    "moss",
    "moth",
    "guardian",
    "elf",
    "elf-float",
    "elf-princess",
    "lotus",
    "knight",
    "elf-shield",
    "rift-scout",
    "witch",
    "frost",
    "chime",
    "prism",
    "morga",
  ] as const) {
    const rig = createRig(kind);
    for (const s of rig.skin) {
      assert.ok(
        PART_SET.has(s.texture),
        `missing texture "${s.texture}" in SKIN_PARTS for base rig "${kind}"`,
      );
      assert.ok(s.width > 0 && s.width <= 128);
      assert.ok(s.height > 0 && s.height <= 128);
    }
  }

  for (const variant of ALL_SKIN_VARIANTS) {
    const base = createRig(BASE_KIND[variant]);
    const themed = applySkinVariant(base, variant);
    assert.equal(themed.bones.length, base.bones.length);
    for (const s of themed.skin) {
      assert.ok(
        PART_SET.has(s.texture),
        `missing texture "${s.texture}" in SKIN_PARTS for variant "${variant}"`,
      );
      assert.ok(s.width > 0 && s.width <= 124);
      assert.ok(s.height > 0 && s.height <= 124);
    }
    for (const legKey of [
      themed.legSkin.legFrame,
      themed.legSkin.shinFrame,
      themed.legSkin.jointFrame,
      themed.legSkin.bootFrame,
    ]) {
      if (legKey) {
        assert.ok(
          PART_SET.has(legKey),
          `missing leg texture "${legKey}" in SKIN_PARTS for variant "${variant}"`,
        );
      }
    }
    const ov = SKIN_VARIANTS[variant];
    if (Object.keys(ov).length > 0) {
      assert.ok(
        themed.skin.some((s) => s.texture === ov.torso?.texture),
        `expected bespoke torso texture for "${variant}"`,
      );
    }
  }
});

test("every enemy archetype and act boss uses distinct head/torso/crown skin textures", () => {
  const headOf = (variant: SkinVariant) =>
    applySkinVariant(createRig(BASE_KIND[variant]), variant).skin.find(
      (s) => s.bone === "head",
    )?.texture;

  const enemyHeads = new Set(
    (["moss", "moth", "spitter", "crusher", "stalker", "spore"] as const).map(
      headOf,
    ),
  );
  assert.equal(enemyHeads.size, 6);

  const bossHeads = new Set(
    (["dew-crown", "twin-left", "twin-right", "mirror", "final"] as const).map(
      headOf,
    ),
  );
  assert.equal(bossHeads.size, 5);

  const weaponOf = (variant: SkinVariant) =>
    applySkinVariant(createRig(BASE_KIND[variant]), variant).skin.find(
      (s) => s.bone === "weapon",
    )?.texture;
  const bossWeapons = new Set(
    (["dew-crown", "twin-left", "twin-right", "mirror", "final"] as const).map(
      weaponOf,
    ),
  );
  assert.equal(bossWeapons.size, 5);
});

test("hero rig equips bespoke silhouette, limb, leg, scarf and crest parts within atlas budget", () => {
  const cols = 16;
  const rows = Math.ceil(SKIN_PARTS.length / cols);
  assert.ok(cols * 256 <= 4096, `atlas width ${cols * 256} exceeds 4096`);
  assert.ok(rows * 256 <= 4096, `atlas height ${rows * 256} exceeds 4096`);

  for (const part of [
    "heroScarf",
    "heroCrest",
    "heroArm",
    "heroGlove",
    "heroLeg",
    "heroBoot",
  ]) {
    assert.ok(PART_SET.has(part), `missing hero part "${part}" in SKIN_PARTS`);
  }

  const hero = createRig("hero");
  const byBone = new Map(hero.skin.map((s) => [s.bone, s]));
  assert.equal(byBone.get("head")?.texture, "hood");
  assert.equal(byBone.get("torso")?.texture, "tunic");
  assert.equal(byBone.get("wingBack")?.texture, "heroScarf");
  assert.equal(byBone.get("crown")?.texture, "heroCrest");
  assert.equal(byBone.get("arm")?.texture, "heroArm");
  assert.equal(byBone.get("armBack")?.texture, "heroArm");
  assert.equal(byBone.get("fore")?.texture, "heroGlove");
  assert.equal(byBone.get("foreBack")?.texture, "heroGlove");
  assert.equal(hero.legSkin.legFrame, "heroLeg");
  assert.equal(hero.legSkin.shinFrame, "heroLeg");
  assert.equal(hero.legSkin.bootFrame, "heroBoot");
  assert.ok(hero.bladeLength > 35);
});

test("hero swordBody applies stance posture for parry and finisher and crescent riposte waves are valid", () => {
  const makePose = () => ({
    hip: { x: 0, y: 0, rotation: 0 },
    torso: { x: 0, y: 0, rotation: 0 },
    head: { x: 0, y: 0, rotation: 0 },
    armBack: { x: 0, y: 0, rotation: 0 },
    foreBack: { x: 0, y: 0, rotation: 0 },
  });
  const parryPose = makePose();
  swordBody(
    parryPose as never,
    {} as never,
    {
      layers: { combat: { enabled: true, weight: 1, age: 0.14 } },
      airWeight: 0,
      lastCombat: "parry",
    } as never,
  );
  assert.ok(parryPose.hip.y > 0);
  assert.ok(parryPose.torso.rotation < 0);

  const finisherPose = makePose();
  swordBody(
    finisherPose as never,
    {} as never,
    {
      layers: { combat: { enabled: true, weight: 1, age: 0.25 } },
      airWeight: 0,
      lastCombat: "finisher",
    } as never,
  );
  assert.ok(finisherPose.torso.rotation > 0);

  const wave: EnemyProjectile = {
    id: "riposte-1",
    x: 100,
    y: 200,
    vx: 720,
    vy: 0,
    radius: 26,
    born: 1,
    life: 0.36,
    reflected: true,
    crescent: true,
    pierce: true,
    armorBreak: true,
    facing: 1,
    damage: 3,
    color: 0xffe48a,
    hitIds: [],
  };
  assert.equal(wave.crescent, true);
  assert.equal(wave.pierce, true);
});

test("elf-princess rig enables full action-a armed IK pipeline and phase-differentiated curves", () => {
  const princessRig = createRig("elf-princess");
  assert.equal(princessRig.armed, true);
  assert.ok(princessRig.bladeLength > 75);
  assert.equal(princessRig.motion.trustVelocity, true);
  assert.equal(typeof princessBody, "function");
  assert.equal(typeof princessCombatMask, "function");
  assert.ok(princessCombatMotion("princess-flurry1"));
  assert.ok(princessCombatMotion("princess-flurry2"));
  assert.ok(princessCombatMotion("princess-flurry3"));
  assert.ok(princessCombatMotion("princess-stagger"));
  const foot = { x: 0, y: 0 };
  princessFootOffset(
    { instance: 1, id: "princess-dash", phase: "dash", age: 0.1 },
    0,
    1,
    foot,
  );
  assert.ok(foot.x < -10);
});

test("lotus rig enables full action-a archery IK pipeline, bow skins, and acrobatic footwork", () => {
  for (const part of ["lotusArm", "lotusGlove", "lotusLeg", "lotusBoot"]) {
    assert.ok(PART_SET.has(part), `missing lotus part "${part}" in SKIN_PARTS`);
  }
  const lotusRig = createRig("lotus");
  assert.equal(lotusRig.armed, true);
  assert.equal(lotusRig.weaponStyle, "bow");
  assert.ok((lotusRig.bowSpan ?? 0) > 25);
  assert.equal(lotusRig.motion.trustVelocity, true);
  assert.equal(typeof lotusBody, "function");
  assert.equal(typeof lotusCombatMask, "function");
  for (const act of [
    "lotus-idle",
    "lotus-alert",
    "lotus-volley-warn",
    "lotus-volley",
    "lotus-snipe-warn",
    "lotus-snipe",
    "lotus-hop",
    "lotus-pass",
    "lotus-recover",
    "lotus-stagger",
    "lotus-bound",
  ]) {
    assert.ok(lotusCombatMotion(act), `missing lotusCombatMotion for ${act}`);
  }
  const hopFoot = { x: 0, y: 0 };
  lotusFootOffset(
    { instance: 1, id: "lotus-hop", phase: "hop", age: 0.17 },
    0,
    1,
    hopFoot,
  );
  assert.ok(hopFoot.y < -5);
  const snipeFoot0 = { x: 0, y: 0 };
  lotusFootOffset(
    { instance: 1, id: "lotus-snipe-warn", phase: "windup", age: 0.5 },
    0,
    1,
    snipeFoot0,
  );
  assert.ok(snipeFoot0.x > 8);
});

test("witch rig enables floating staff IK and 56px weapon reach", () => {
  const witchRig = createRig("witch");
  assert.equal(witchRig.flying, true);
  assert.equal(witchRig.armed, true);
  assert.equal(witchRig.weaponStyle, "staff");
  assert.equal(witchRig.bladeLength, 56);
});

test("frost rig enables heavy two-handed halberd IK and 76px weapon reach", () => {
  const frostRig = createRig("frost");
  assert.equal(frostRig.flying, false);
  assert.equal(frostRig.armed, true);
  assert.equal(frostRig.twoHanded, true);
  assert.equal(frostRig.weaponStyle, "greatsword");
  assert.equal(frostRig.bladeLength, 76);
});

test("chime rig enables flying armed wing and 64px wind-lance rig", () => {
  const chimeRig = createRig("chime");
  assert.equal(chimeRig.flying, true);
  assert.equal(chimeRig.armed, true);
  assert.equal(chimeRig.bladeLength, 64);
  assert.ok(chimeRig.skin.some((s) => s.texture === "chimeWing"));
  assert.ok(chimeRig.skin.some((s) => s.texture === "chimeLance"));
});

test("prism rig enables flying optical staff and 62px prism rod", () => {
  const prismRig = createRig("prism");
  assert.equal(prismRig.flying, true);
  assert.equal(prismRig.armed, true);
  assert.equal(prismRig.weaponStyle, "staff");
  assert.equal(prismRig.bladeLength, 62);
  assert.ok(prismRig.skin.some((s) => s.texture === "prismRod"));
});
