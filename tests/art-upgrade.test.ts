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
};

test("all base rigs and 11 enemy/boss skin variants resolve valid textures in SKIN_PARTS", () => {
  assert.equal(ALL_SKIN_VARIANTS.length, 11);
  for (const kind of ["hero", "moss", "moth", "guardian"] as const) {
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
