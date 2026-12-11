import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BOONS, SYNERGIES } from "../src/boons.ts";
import { CODEX_CATEGORIES } from "../src/codex-data.ts";
import { BOSSES } from "../src/content/bosses.ts";
import { CREATURES } from "../src/content/creatures.ts";
import { ELITES } from "../src/content/elites.ts";
import { SKILLS } from "../src/content/skills.ts";
import { buildHudMarkup } from "../src/game/hud.ts";
import {
  CORE_EN_US,
  CORE_ZH_CN,
  GLOSSARY,
  GLOSSARY_IDS,
  I18nEngine,
  detectBrowserLocale,
  normalizeLocale,
  resolveTemplate,
  t,
  term,
} from "../src/i18n/index.ts";
import { defaultPreferences, parsePreferences } from "../src/preferences.ts";
import { fresh } from "../src/state.ts";
import {
  TOWN_INTEL_CATALOG,
  TOWN_SHOP_ITEMS,
} from "../src/town/economy.ts";
import { TOWN_DISTRICTS } from "../src/town/level.ts";

const CJK_RE = /[\u4e00-\u9fff]/;

test("GLOSSARY is deeply frozen with unique non-empty zh-CN/en-US pairs and zero CJK in en-US", () => {
  assert.equal(Object.isFrozen(GLOSSARY), true);
  assert.equal(Object.isFrozen(GLOSSARY_IDS), true);
  assert.ok(GLOSSARY_IDS.length >= 140, `expected >= 140 glossary terms, got ${GLOSSARY_IDS.length}`);

  const seenZh = new Map<string, string>();
  const seenEn = new Map<string, string>();
  for (const id of GLOSSARY_IDS) {
    const entry = GLOSSARY[id];
    assert.equal(Object.isFrozen(entry), true, `entry ${id} must be frozen`);
    if (entry.forbiddenAliases) {
      assert.equal(
        Object.isFrozen(entry.forbiddenAliases),
        true,
        `forbiddenAliases for ${id} must be frozen`,
      );
    }
    assert.ok(entry["zh-CN"].trim().length > 0, `empty zh-CN for ${id}`);
    assert.ok(entry["en-US"].trim().length > 0, `empty en-US for ${id}`);
    assert.equal(
      CJK_RE.test(entry["en-US"]),
      false,
      `en-US for ${id} must not contain CJK: ${entry["en-US"]}`,
    );
    assert.equal(
      seenZh.has(entry["zh-CN"]),
      false,
      `duplicate zh-CN "${entry["zh-CN"]}" on ${id} and ${seenZh.get(entry["zh-CN"])}`,
    );
    assert.equal(
      seenEn.has(entry["en-US"]),
      false,
      `duplicate en-US "${entry["en-US"]}" on ${id} and ${seenEn.get(entry["en-US"])}`,
    );
    seenZh.set(entry["zh-CN"], id);
    seenEn.set(entry["en-US"], id);
  }
});

test("GLOSSARY covers every canonical boss, creature, elite, skill, boon, synergy, town item/intel/district, and codex volume", () => {
  for (const id of Object.keys(BOSSES)) {
    assert.ok(`boss-${id}` in GLOSSARY, `missing boss-${id} in GLOSSARY`);
  }
  for (const id of Object.keys(CREATURES)) {
    assert.ok(`creature-${id}` in GLOSSARY, `missing creature-${id} in GLOSSARY`);
  }
  for (const id of Object.keys(ELITES)) {
    assert.ok(`elite-${id}` in GLOSSARY, `missing elite-${id} in GLOSSARY`);
  }
  for (const id of Object.keys(SKILLS)) {
    assert.ok(`skill-${id}` in GLOSSARY, `missing skill-${id} in GLOSSARY`);
  }
  for (const id of Object.keys(BOONS)) {
    assert.ok(`boon-${id}` in GLOSSARY, `missing boon-${id} in GLOSSARY`);
  }
  for (const id of Object.keys(SYNERGIES)) {
    assert.ok(`synergy-${id}` in GLOSSARY, `missing synergy-${id} in GLOSSARY`);
  }
  for (const d of TOWN_DISTRICTS) {
    assert.ok(`district-${d.id}` in GLOSSARY, `missing district-${d.id} in GLOSSARY`);
  }
  for (const item of TOWN_SHOP_ITEMS) {
    assert.ok(`item-${item.id}` in GLOSSARY, `missing item-${item.id} in GLOSSARY`);
  }
  assert.equal(
    GLOSSARY_IDS.filter((id) => GLOSSARY[id].domain === "town-intel").length,
    TOWN_INTEL_CATALOG.length,
  );
  for (const cat of CODEX_CATEGORIES) {
    assert.ok(`codex-${cat.id}` in GLOSSARY, `missing codex-${cat.id} in GLOSSARY`);
  }
});

test("docs/GLOSSARY.md stays 100% synchronized with src/i18n/glossary.ts", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const md = fs.readFileSync(path.join(root, "docs/GLOSSARY.md"), "utf8");
  for (const id of GLOSSARY_IDS) {
    const entry = GLOSSARY[id];
    assert.ok(
      md.includes(`| \`${id}\` | ${entry["zh-CN"]} | ${entry["en-US"]} |`),
      `docs/GLOSSARY.md missing or out-of-sync row for ${id}`,
    );
  }
});

test("Locale dictionaries have 100% key parity, valid {{term:id}} refs, no CJK leaks in en-US, and zero forbidden aliases", () => {
  const zhKeys = Object.keys(CORE_ZH_CN).sort();
  const enKeys = Object.keys(CORE_EN_US).sort();
  assert.deepEqual(enKeys, zhKeys);

  const forbidden = GLOSSARY_IDS.flatMap((id) =>
    (GLOSSARY[id].forbiddenAliases ?? []).map((alias) => ({
      id,
      alias,
      re: new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
    })),
  );

  for (const key of enKeys) {
    const resolvedZh = resolveTemplate(CORE_ZH_CN[key as keyof typeof CORE_ZH_CN], "zh-CN");
    const resolvedEn = resolveTemplate(CORE_EN_US[key as keyof typeof CORE_EN_US], "en-US");
    assert.ok(resolvedZh.length > 0, `empty zh-CN resolved text for ${key}`);
    assert.ok(resolvedEn.length > 0, `empty en-US resolved text for ${key}`);
    if (key !== "lang.zh-CN") {
      assert.equal(
        CJK_RE.test(resolvedEn),
        false,
        `unexpected CJK in en-US key "${key}": ${resolvedEn}`,
      );
    }
    for (const rule of forbidden) {
      assert.equal(
        rule.re.test(resolvedEn),
        false,
        `en-US key "${key}" used forbidden alias "${rule.alias}" for term "${rule.id}": ${resolvedEn}`,
      );
    }
  }
});

test("I18nEngine supports {{term:id}}, {param}, subscriptions, normalizeLocale, and detectBrowserLocale", () => {
  const engine = new I18nEngine();
  engine.register("zh-CN", CORE_ZH_CN);
  engine.register("en-US", CORE_EN_US);

  const events: string[] = [];
  const off = engine.onLocaleChange((loc) => events.push(loc));
  assert.equal(engine.getLocale(), "zh-CN");
  assert.equal(engine.t("meta.brand"), "晨露之门");
  assert.equal(engine.setLocale("en-US"), true);
  assert.equal(engine.setLocale("en-US"), false);
  assert.equal(engine.t("meta.brand"), "Dewlight Gate");
  assert.equal(engine.t("title.codex"), "Dewlight Compendium (B)");
  assert.equal(
    engine.t("settings.currentTrack", { title: "Morning Mist" }),
    "Now Playing: Morning Mist",
  );
  assert.deepEqual(events, ["en-US"]);
  off();

  assert.throws(() => resolveTemplate("{{term:does-not-exist}}", "en-US"));

  assert.equal(normalizeLocale("en"), "en-US");
  assert.equal(normalizeLocale("en-GB"), "en-US");
  assert.equal(normalizeLocale("zh"), "zh-CN");
  assert.equal(normalizeLocale("zh-Hans"), "zh-CN");
  assert.equal(normalizeLocale("fr-FR"), null);
  assert.equal(detectBrowserLocale("en-US"), "en-US");
  assert.equal(detectBrowserLocale("ja-JP"), "zh-CN");
  assert.equal(term("dewlight-gate", "en-US"), "Dewlight Gate");
  assert.equal(t("meta.brand", undefined, "en-US"), "Dewlight Gate");
});

test("parsePreferences persists valid locale and buildHudMarkup renders bilingual title & settings switcher", () => {
  assert.deepEqual(parsePreferences(null), defaultPreferences());
  assert.equal(parsePreferences(JSON.stringify({ locale: "en" })).locale, "en-US");
  assert.equal(parsePreferences(JSON.stringify({ locale: "zh-CN" })).locale, "zh-CN");
  assert.equal(parsePreferences(JSON.stringify({ locale: "invalid" })).locale, undefined);

  const hudEn = buildHudMarkup({
    mode: "title",
    tab: "旅程",
    save: fresh(),
    stored: null,
    storageOK: true,
    saveCorrupted: false,
    selectedDifficulty: "normal",
    preferences: defaultPreferences(),
    muted: false,
    volume: 0.35,
    bgmVolume: 0.55,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    locale: "en-US",
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
  });
  assert.ok(hudEn.markup.includes("<h1>Dewlight Gate</h1>"));
  assert.ok(hudEn.markup.includes("Begin Journey →"));
  assert.ok(hudEn.markup.includes("Dewlight Compendium (B)"));
  assert.ok(hudEn.markup.includes('data-lang="en-US"'));
  assert.ok(hudEn.markup.includes('id="locale"'));
});
