import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BOONS, SYNERGIES } from "../src/boons.ts";
import {
  CODEX_CATEGORIES,
  buildCodexEntries,
  filterCodexEntries,
} from "../src/codex-data.ts";
import { renderCodexShell } from "../src/codex-ui.ts";
import { renderWordNotes } from "../src/codex/word-notes.ts";
import { BOSSES } from "../src/content/bosses.ts";
import { CREATURES } from "../src/content/creatures.ts";
import { ELITES } from "../src/content/elites.ts";
import { SKILLS } from "../src/content/skills.ts";
import {
  analyzePlayerDeeds,
  buildMoonDeerScript,
} from "../src/content/moon-deer-cutscene.ts";
import { elvenGateInspectionText } from "../src/elven-gate.ts";
import { buildHudMarkup } from "../src/game/hud.ts";
import { WORD_NOTES_MESSAGES } from "../src/i18n/locales/lzh/word-notes.ts";
import { LOANWORDS } from "../src/i18n/locales/jindai/loanwords.ts";
import {
  CODEX_EN_US,
  CODEX_ZH_CN,
  COMBAT_EN_US,
  COMBAT_ZH_CN,
  CORE_EN_US,
  CORE_ZH_CN,
  GLOSSARY,
  GLOSSARY_IDS,
  I18nEngine,
  JINDAI_LOCALE,
  PLAIN_LOCALE,
  languageTag,
  SIVI_LOCALE,
  KATAKANA_LOCALE,
  SUPPORTED_LOCALES,
  i18n,
  RUNTIME_EN_US,
  RUNTIME_ZH_CN,
  TOWN_EN_US,
  TOWN_ZH_CN,
  UI_EN_US,
  UI_ZH_CN,
  detectBrowserLocale,
  encodeLog,
  formatLogEntry,
  lookupTerm,
  normalizeLocale,
  resolveTemplate,
  setLocale,
  t,
  tBossName,
  tRoomName,
  tShopItem,
  tTownBounty,
  tTownIntel,
  tTownLoot,
  term,
} from "../src/i18n/index.ts";
import { CONTENT as KANA_CONTENT } from "../src/i18n/locales/ja-Kana/content.ts";
import { CONTENT as JA_CONTENT } from "../src/i18n/locales/ja-JP/content.ts";
import { CONTENT as KO_CONTENT } from "../src/i18n/locales/ko-KR/content.ts";
import { localizeText } from "../src/i18n/localized-content.ts";
import { CONTENT as ANG_CONTENT } from "../src/i18n/locales/ang/content.ts";
import { CONTENT as SIVI_CONTENT } from "../src/i18n/locales/sivi/content.ts";
import { CONTENT as FR_CONTENT } from "../src/i18n/locales/fr-FR/content.ts";
import { defaultPreferences, parsePreferences } from "../src/preferences.ts";
import { PRINCESS_ELEMENTS } from "../src/princess.ts";
import { defaultTownSave, fresh } from "../src/state.ts";
import { TownController } from "../src/town/controller.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
  pickTownRumor,
} from "../src/town/dialogue.ts";
import {
  TOWN_BOUNTIES,
  TOWN_INTEL_CATALOG,
  TOWN_LOOT_CATALOG,
  TOWN_SHOP_ITEMS,
} from "../src/town/economy.ts";
import {
  TOWN_DISTRICTS,
  TOWN_NPC_PLACEMENTS,
  TOWN_SCRY_SPOTS,
} from "../src/town/level.ts";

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
    assert.ok(
      md.includes(`| \`${id}\` | ${SUPPORTED_LOCALES.map((locale) => lookupTerm(id, locale)).join(" | ")} |`),
      `docs/GLOSSARY.md missing or out-of-sync row for ${id}`,
    );
  }
  for (const key of WORD_NOTES_MESSAGES) {
    assert.ok(i18n.raw(key, "zh-CN"), key);
    assert.ok(md.includes(`| \`${key}\` | ${t(key, undefined, "zh-CN")} | ${t(key, undefined, "lzh")} |`), key);
  }
  for (const [word, { spelling, meaning, kind }] of Object.entries(LOANWORDS)) {
    assert.ok(md.includes(`| ${word} | ${spelling} | ${meaning} | ${kind} |`), word);
  }
});

test("Locale dictionaries have 100% key parity, valid {{term:id}} refs, no CJK leaks in en-US, and zero forbidden aliases", () => {
  const pairs: Array<[string, Record<string, string>, Record<string, string>]> = [
    ["core", CORE_ZH_CN, CORE_EN_US],
    ["ui", UI_ZH_CN, UI_EN_US],
    ["combat", COMBAT_ZH_CN, COMBAT_EN_US],
    ["town", TOWN_ZH_CN, TOWN_EN_US],
    ["codex", CODEX_ZH_CN, CODEX_EN_US],
    ["runtime", RUNTIME_ZH_CN, RUNTIME_EN_US],
  ];

  const forbidden = GLOSSARY_IDS.flatMap((id) =>
    (GLOSSARY[id].forbiddenAliases ?? []).map((alias) => ({
      id,
      alias,
      re: new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
    })),
  );

  for (const [domain, zhDict, enDict] of pairs) {
    const zhKeys = Object.keys(zhDict).sort();
    const enKeys = Object.keys(enDict).sort();
    assert.deepEqual(enKeys, zhKeys, `${domain} dictionary key mismatch`);

    for (const key of enKeys) {
      const resolvedZh = resolveTemplate(zhDict[key], "zh-CN");
      const resolvedEn = resolveTemplate(enDict[key], "en-US");
      assert.ok(resolvedZh.length > 0, `empty zh-CN resolved text for ${key}`);
      assert.ok(resolvedEn.length > 0, `empty en-US resolved text for ${key}`);
      if (!key.startsWith("lang.") || !SUPPORTED_LOCALES.some((locale) => key === `lang.${locale}`)) {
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
  assert.equal(normalizeLocale("fr-CA"), "fr-FR");
  assert.equal(normalizeLocale("KO_kr"), "ko-KR");
  assert.equal(normalizeLocale("es-ES"), null);
  assert.equal(detectBrowserLocale("en-US"), "en-US");
  assert.equal(detectBrowserLocale("ja-JP"), "ja-JP");
  assert.equal(detectBrowserLocale("es-ES"), "zh-CN");
  assert.equal(term("dewlight-gate", "en-US"), "Dewlight Gate");
  assert.equal(t("meta.brand", undefined, "en-US"), "Dewlight Gate");
});

test("parsePreferences persists valid locale and buildHudMarkup groups title languages under a collapsed disclosure", () => {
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
  const [primary, extra] = hudEn.markup.split('<details class="lang-more">');
  assert.ok(extra?.includes("Other languages"));
  const exposed = ["zh-CN", "en-US", "ja-JP", "ko-KR", "fr-FR"];
  for (const locale of SUPPORTED_LOCALES) {
    const button = `data-lang="${locale}" lang="${languageTag(locale)}"`;
    assert.ok((exposed.includes(locale) ? primary : extra).includes(button));
  }
});

test("P2 structured logs, legacy log fallback, and zero stray CJK in en-US Title/Pause/End/Boon HUD", () => {
  const encoded = encodeLog("log.boon", {
    boonId: "dew-vitality",
    name: "凝露回春",
    summary: "",
  });
  assert.equal(
    formatLogEntry(encoded, "en-US"),
    "Dewlight Blessing · Dewdrop Vitality: +1 Max Heart immediately and gentler healing recovery.",
  );
  assert.equal(
    formatLogEntry("你穿过 GATE，来到晨露尚未散去的庭院。", "en-US"),
    "You stepped through the GATE into a courtyard where the morning dew still lingers.",
  );
  assert.equal(tBossName("dew-crown", "en-US"), "Dew-Crown Guardian");
  assert.equal(tRoomName(0, "en-US"), "Dewdrop Porch");

  const stripAllowedZhLabel = (html: string) =>
    html
      .replaceAll(">简体中文<", "><")
      .replaceAll(">日本語<", "><")
      .replaceAll(">文言文<", "><")
      .replaceAll(">近代白话文<", "><")
      .replaceAll(">初级中文水平<", "><")
      .replaceAll(">镜像中文<", "><")
      .replaceAll('data-tab="旅程"', "")
      .replaceAll('data-tab="图鉴"', "")
      .replaceAll('data-tab="日志"', "")
      .replaceAll('data-tab="背包"', "")
      .replaceAll('data-tab="操作"', "");

  const save = fresh();
  save.boons = ["dew-vitality", "wind-feather"];
  save.clearedBosses = ["dew-crown"];
  save.bestiary = { moss: 2, "elite:thorn": 1, "boss:dew-crown": 1 };
  const baseScene = {
    started: true,
    x: 420,
    y: 1100,
    region: 0,
    hp: 4,
    maxHp: 5,
    energy: 80,
    clock: 12,
    dashAt: -999,
    healAt: -999,
    riposteUntil: -999,
    dewShield: 1,
    snared: false,
    snareRemaining: 0,
    chilled: false,
    chillRemaining: 0,
    dollActive: false,
    dollRecoverReady: false,
    killStreak: 0,
    lastKillAt: -999,
    pickupAt: -999,
    pickupCount: 0,
    roomBannerIndex: 0,
    roomBannerAt: -999,
    inEncounter: false,
    encounterCleared: new Set<string>(),
    bosses: [],
    bossTrailPct: () => 0,
    guideEnabled: true,
    guideChangedAt: 0,
    guideObjective: {
      id: "dew-crown",
      x: 2400,
      y: 1100,
      room: 0,
      order: 0,
      title: "Dew-Crown Guardian · Act Guardian",
      detail: "Cross the courtyard and defeat the Guardian.",
    },
    nextGuideStep: { x: 800, y: 1100, action: "Follow the platform toward the light arrow" },
    lensObjective: "Dew-Crown Guardian · Act Guardian",
    training: false,
    totalBeads: 100,
    stats: { dashCooldown: 0.7, bindCost: 30, maxAirJumps: 1, streakDuration: 6 },
    skillSlots: [
      { id: "branch" as const, key: "Q", name: "折光穿枝", actualCost: 20, reason: "", again: false, cooldownPct: 0 },
    ],
  };

  for (const tabName of ["旅程", "图鉴", "日志", "背包", "操作"]) {
    const out = buildHudMarkup({
      mode: "pause",
      tab: tabName,
      save,
      stored: save,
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
      bgmCue: { track: "theme", intensity: "normal", ducked: true },
      boonChoices: null,
      toastText: "",
      toastVisible: false,
      gradeBanner: null,
      nowReal: 0,
      scene: baseScene,
    });
    const cleaned = stripAllowedZhLabel(out.markup);
    assert.equal(
      CJK_RE.test(cleaned),
      false,
      `stray CJK found in en-US pause tab "${tabName}": ${cleaned.match(/[\u4e00-\u9fff]+/g)?.slice(0, 5)}`,
    );
  }

  const endOut = buildHudMarkup({
    mode: "end",
    tab: "旅程",
    save,
    stored: save,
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
    bgmCue: { track: "e00", intensity: "normal", ducked: false },
    boonChoices: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    scene: baseScene,
  });
  assert.equal(
    CJK_RE.test(stripAllowedZhLabel(endOut.markup)),
    false,
  );
});

test("P3 Morning Mist Town dialogues, scry, Serena cutscene, Sky-Gate, and Town/Cinema HUD have zero CJK and zero forbidden aliases in en-US", () => {
  const forbidden = GLOSSARY_IDS.flatMap((id) =>
    (GLOSSARY[id].forbiddenAliases ?? []).map((alias) => ({
      id,
      alias,
      re: new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
    })),
  );
  const assertCleanEn = (label: string, text: string) => {
    assert.equal(
      CJK_RE.test(text),
      false,
      `stray CJK in ${label}: ${text.match(/[\u4e00-\u9fff]+/g)?.slice(0, 5)}`,
    );
    for (const rule of forbidden) {
      assert.equal(
        rule.re.test(text),
        false,
        `forbidden alias "${rule.alias}" (${rule.id}) in ${label}: ${text}`,
      );
    }
  };

  setLocale("en-US");
  try {
    const save = fresh();
    save.moonMirror = true;
    save.outlandSeal = true;
    save.bestiary = { "boss:elf-princess": 1 };
    save.town = {
      ...defaultTownSave(),
      gateOpened: true,
      bellRung: true,
      westAssassinDefeated: true,
      stolenLoot: ["royal-silverware"],
      intelItems: ["manor-tariff-ledger", "vanguard-route-memo"],
    };

    // 1. All 13 town NPC dialogues
    for (const npc of TOWN_NPC_PLACEMENTS) {
      const bundle = buildTownNpcDialogue(npc.id, save, 0);
      assertCleanEn(`npc:${npc.id}:speaker`, bundle.speaker);
      assertCleanEn(`npc:${npc.id}:title`, bundle.title);
      for (const node of bundle.nodes) {
        assertCleanEn(`npc:${npc.id}:${node.id}:text`, node.text);
        for (const ch of node.choices ?? []) {
          assertCleanEn(`npc:${npc.id}:${node.id}:choice`, `${ch.label} ${ch.hint ?? ""}`);
        }
      }
    }

    // 2. All 4 Moon Mirror scry spots & town rumors
    for (const spot of TOWN_SCRY_SPOTS) {
      const scry = buildMoonMirrorScryDialogue(spot.id, save, true);
      assertCleanEn(`scry:${spot.id}:title`, scry.title);
      assertCleanEn(`scry:${spot.id}:speaker`, scry.speaker);
      for (const node of scry.nodes) {
        assertCleanEn(`scry:${spot.id}:${node.id}`, `${node.title} ${node.text}`);
      }
    }
    assertCleanEn("rumor", pickTownRumor(save));

    // 3. Moon-Deer Serena cutscene & West Assassin meta roast
    const deeds = analyzePlayerDeeds(save);
    assert.ok(deeds.habitText.includes("(probably...?)"));
    assert.equal(/\d/.test(deeds.habitText), false, "Serena roast must stay diegetic (no Arabic digits)");
    const script = buildMoonDeerScript(save);
    for (const node of script) {
      assertCleanEn(`serena:${node.id}`, `${node.speaker} ${node.title} ${node.text}`);
      for (const ch of node.choices ?? []) {
        assertCleanEn(`serena:${node.id}:choice`, `${ch.label} ${ch.hint ?? ""}`);
      }
    }

    // 4. Elven Sky-Gate inspection
    const gateInfo = elvenGateInspectionText(save);
    assertCleanEn("elvenGate", `${gateInfo.title} ${gateInfo.body} ${gateInfo.log}`);

    // 5. Town items, bounties, intel, loot, and TownController prompts
    for (const item of TOWN_SHOP_ITEMS) {
      const loc = tShopItem(item);
      assertCleanEn(`shop:${item.id}`, `${loc.name} ${loc.desc} ${loc.effectSummary}`);
    }
    for (const b of TOWN_BOUNTIES) {
      const loc = tTownBounty(b);
      assertCleanEn(`bounty:${b.id}`, `${loc.title} ${loc.issuer} ${loc.desc} ${loc.objectiveHint}`);
    }
    for (const i of TOWN_INTEL_CATALOG) {
      const loc = tTownIntel(i);
      assertCleanEn(`intel:${i.id}`, `${loc.title} ${loc.summary}`);
    }
    for (const l of TOWN_LOOT_CATALOG) {
      const loc = tTownLoot(l);
      assertCleanEn(`loot:${l.id}`, `${loc.title} ${loc.desc}`);
    }

    const ctrl = new TownController(null);
    const gateSave = fresh();
    const pGate = ctrl.getInteractPrompt(80, 1100, gateSave);
    assert.ok(pGate);
    assertCleanEn("prompt:gate", pGate);
    const pUlf = ctrl.getInteractPrompt(-1610, 1280, save);
    assert.ok(pUlf);
    assertCleanEn("prompt:ulf", pUlf);

    // 6. Cinema & Town Modal HUD markup in en-US
    const cinemaHud = buildHudMarkup({
      mode: "play",
      tab: "旅程",
      save,
      stored: save,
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
      bgmCue: { track: "theme", intensity: "normal", ducked: true },
      boonChoices: null,
      toastText: "",
      toastVisible: false,
      gradeBanner: null,
      nowReal: 0,
      cinematicDialog: {
        speaker: "Moon-Stag Serena",
        title: "Lunar-Stag Projection",
        mood: "tsundere",
        text: "Catch—and don't smudge it!",
        fullyRevealed: true,
        showMirrorBanner: true,
      },
    });
    assertCleanEn("hud:cinema", cinemaHud.markup);

    const shopHud = buildHudMarkup({
      mode: "play",
      tab: "旅程",
      save,
      stored: save,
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
      townPanel: {
        kind: "shop",
        shopId: "blacksmith",
        title: t("townPanel.shop.blacksmith.title"),
        subtitle: t("townPanel.shop.blacksmith.sub"),
        coins: 20,
        reputation: 12,
        reputationTierLabel: "Honored Guest",
        reputationTone: "trusted",
        items: [
          {
            ...TOWN_SHOP_ITEMS[0],
            ...tShopItem(TOWN_SHOP_ITEMS[0]),
            owned: false,
            affordable: true,
            effectivePrice: 3,
            priceNote: t("town.price.trustedDiscount"),
          },
        ],
      },
    });
    assertCleanEn("hud:townShop", shopHud.markup);
  } finally {
    setLocale("zh-CN");
  }
});

test("P4 Codex all 7 volumes (124 entries), 25 Chronicles, OST lyrics, and renderCodexShell have 100% ID parity, zero CJK, and zero forbidden aliases in en-US", () => {
  const forbidden = GLOSSARY_IDS.flatMap((id) =>
    (GLOSSARY[id].forbiddenAliases ?? []).map((alias) => ({
      id,
      alias,
      re: new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
    })),
  );
  const assertCleanEn = (label: string, text: string) => {
    assert.equal(
      CJK_RE.test(text),
      false,
      `stray CJK in ${label}: ${text.match(/[\u4e00-\u9fff]+/g)?.slice(0, 5)}`,
    );
    for (const rule of forbidden) {
      assert.equal(
        rule.re.test(text),
        false,
        `forbidden alias "${rule.alias}" (${rule.id}) in ${label}: ${text}`,
      );
    }
  };

  const save = fresh();
  save.moonMirror = true;
  save.outlandSeal = true;
  save.clearedBosses = ["dew-crown", "twin"];
  save.boons = ["dew-vitality", "wind-feather"];
  save.bestiary = { moss: 2, "elite:thorn": 1, "boss:elf-princess": 1, "boss:morga": 1 };

  setLocale("zh-CN");
  const zhEntries = buildCodexEntries(save, { started: true });

  setLocale("en-US");
  try {
    const enEntries = buildCodexEntries(save, { started: true });
    assert.equal(enEntries.length, zhEntries.length, "en-US Codex entry count must match zh-CN");
    assert.deepEqual(
      enEntries.map((e) => e.id),
      zhEntries.map((e) => e.id),
      "en-US Codex entry IDs must match zh-CN 1:1",
    );

    for (const e of enEntries) {
      assertCleanEn(`${e.id}:title`, e.title);
      assertCleanEn(`${e.id}:subtitle`, e.subtitle);
      assertCleanEn(`${e.id}:tag`, e.tag);
      if (e.faction) assertCleanEn(`${e.id}:faction`, e.faction);
      assertCleanEn(`${e.id}:summary`, e.summary);
      assertCleanEn(`${e.id}:tactics`, e.tactics);
      assertCleanEn(`${e.id}:lore`, e.lore);
      for (const p of e.chronicle ?? []) assertCleanEn(`${e.id}:chronicle`, p);
      if (e.quote) {
        assertCleanEn(`${e.id}:quote`, `${e.quote.text} ${e.quote.source}`);
      }
      for (const st of e.stats) {
        assertCleanEn(`${e.id}:stat`, `${st.label} ${st.value}`);
      }
      if (e.action) assertCleanEn(`${e.id}:action`, e.action.label);
    }

    // Verify original English lyrics preserved on theme track
    const themeEntry = enEntries.find((e) => e.id === "bgm:theme");
    assert.ok(themeEntry?.lyrics?.length && themeEntry.lyrics.length >= 6);
    assert.ok(themeEntry.lyrics[0][0].includes("Rust along the iron garden gate"));

    // Verify renderCodexShell renders all 7 volumes cleanly with zero CJK
    const esc = (s: string) => s;
    for (const cat of CODEX_CATEGORIES) {
      const first = enEntries.find((e) => e.category === cat.id);
      const html = renderCodexShell(
        save,
        enEntries,
        {
          category: cat.id,
          selectedId: first?.id ?? "",
          query: "",
          unlockedOnly: false,
          previewTrack: null,
          started: true,
        },
        esc,
      );
      assertCleanEn(`codexShell:${cat.id}`, html);
    }
  } finally {
    setLocale("zh-CN");
  }
});

test("Locales based on the English script preserve every message key, parameter, and markup tag", () => {
  const keys = i18n.keys("en-US").sort();
  const parameters = (value: string) =>
    Array.from(value.matchAll(/(?<!\{)\{(\w+)\}(?!\})/g), ([, name]) => name).sort();
  const markup = (value: string) => value.match(/<\/?[a-z]+(?:\s[^>]*)?>/gi)?.sort() ?? [];
  for (const locale of ["ja-JP", KATAKANA_LOCALE, "ko-KR", "fr-FR", "ang", SIVI_LOCALE] as const) {
    assert.deepEqual(i18n.keys(locale).sort(), keys, locale);
    assert.equal(parsePreferences(JSON.stringify({ locale })).locale, locale);
    for (const id of GLOSSARY_IDS) {
      assert.ok(GLOSSARY[id][locale].trim(), `${locale}: ${id}`);
    }
    for (const key of keys) {
      const base = i18n.raw(key, "en-US")!;
      const translation = i18n.raw(key, locale)!;
      assert.deepEqual(parameters(translation), parameters(base), `${locale}: ${key}`);
      assert.deepEqual(markup(translation), markup(base), `${locale}: ${key}`);
      assert.ok(resolveTemplate(translation, locale).trim(), `${locale}: ${key}`);
    }
  }
});

test("the new locales translate branching scenes and searchable Codex entries while preserving their targets", () => {
  const previous = i18n.getLocale();
  const save = fresh();
  save.moonMirror = true;
  save.town = defaultTownSave();
  save.town.reputation = 12;
  try {
    setLocale("en-US");
    const baseline = buildCodexEntries(save, { started: true });
    const npc = buildTownNpcDialogue("blacksmith-ulf", save);
    const moon = buildMoonDeerScript(save);
    const scry = buildMoonMirrorScryDialogue("tavern-eavesdrop", save);
    const gate = elvenGateInspectionText(save);
    for (const locale of ["ja-JP", KATAKANA_LOCALE, "ko-KR", "fr-FR", "ang", SIVI_LOCALE] as const) {
      const entries = buildCodexEntries(save, { started: true, locale });
      assert.deepEqual(entries.map((entry) => entry.id), baseline.map((entry) => entry.id));
      assert.deepEqual(entries.map((entry) => entry.relatedIds), baseline.map((entry) => entry.relatedIds));
      const guardian = entries.find((entry) => entry.id === "boss:dew-crown")!;
      assert.equal(guardian.title, term("boss-dew-crown", locale));
      assert.ok(filterCodexEntries(entries, { query: guardian.title }).includes(guardian));
      if (locale === "fr-FR") {
        assert.ok(filterCodexEntries(entries, { query: "gardien de la couronne de rosee" }).includes(guardian));
      }
      assert.notEqual(guardian.summary, baseline.find((entry) => entry.id === guardian.id)!.summary);

      setLocale(locale);
      const translatedNpc = buildTownNpcDialogue("blacksmith-ulf", save);
      assert.notEqual(translatedNpc.nodes[0].text, npc.nodes[0].text);
      assert.deepEqual(
        translatedNpc.nodes.map((node) => [node.id, node.nextId, node.choices?.map(({ id, nextId }) => [id, nextId])]),
        npc.nodes.map((node) => [node.id, node.nextId, node.choices?.map(({ id, nextId }) => [id, nextId])]),
      );
      const translatedMoon = buildMoonDeerScript(save);
      assert.deepEqual(translatedMoon.map(({ id, nextId }) => [id, nextId]), moon.map(({ id, nextId }) => [id, nextId]));
      assert.ok(translatedMoon[0].speaker.includes(term("person-serena", locale)));
      for (const id of ["complain-1", "deed-feat", "deed-habit", "deed-style"]) {
        const translated = translatedMoon.find((node) => node.id === id);
        assert.ok(translated, id);
        assert.notEqual(translated.text, moon.find((node) => node.id === id)?.text);
      }
      assert.notEqual(
        entries.find((entry) => entry.id === "bgm:theme")?.subtitle,
        baseline.find((entry) => entry.id === "bgm:theme")?.subtitle,
      );
      assert.notEqual(buildMoonMirrorScryDialogue("tavern-eavesdrop", save).nodes[0].text, scry.nodes[0].text);
      const translatedGate = elvenGateInspectionText(save);
      assert.equal(translatedGate.logKey, gate.logKey);
      assert.notEqual(translatedGate.body, gate.body);
    }
  } finally {
    setLocale(previous);
  }
});


test("reviewed dialogue and Codex catalogs keep all template parameters and valid glossary references", () => {
  const slots = (text: string) => Array.from(
    text.matchAll(/(?<!\{)\{(p\d+)\}(?!\})/g),
    ([, name]) => name,
  ).sort();
  for (const [locale, catalog] of [
    ["ja-JP", JA_CONTENT],
    [KATAKANA_LOCALE, KANA_CONTENT],
    ["ko-KR", KO_CONTENT],
    ["fr-FR", FR_CONTENT],
    ["ang", ANG_CONTENT],
    [SIVI_LOCALE, SIVI_CONTENT],
  ] as const) {
    for (const [source, translation] of Object.entries(catalog)) {
      assert.deepEqual(slots(translation), slots(source), `${locale}: ${source}`);
      assert.ok(resolveTemplate(translation, locale).trim(), `${locale}: ${source}`);
    }
    const save = fresh();
    const entries = buildCodexEntries(save, { locale });
    const court = entries.find((entry) => entry.id === "chronicle:elven-sovereign")!;
    assert.ok(court.chronicle?.some((line) => line.includes(term("royal-regalia", locale))));
    assert.ok(court.chronicle?.some((line) => line.includes(term("super-tier-magic", locale))));
    const fireDragon = entries.find((entry) => entry.id === "chronicle:dragon-realm-flame")!;
    assert.ok(fireDragon.chronicle?.some((line) => /死因|シイン|갑자기 죽었다|mort soudainement|swealt se draca færlice|dran tur ta nelaun/.test(line)));
    assert.ok(fireDragon.summary.includes(term("star-dragon-gate", locale)));
  }

  assert.doesNotMatch(t("toast.bindMirrorLast", undefined, "ja-JP"), /last mirror shield/);
  assert.doesNotMatch(t("town.toast.scryDone", undefined, "ko-KR"), /Manor|Vena|Grayrat/);
  assert.doesNotMatch(t("float.reflect", undefined, "fr-FR"), /réfléchiss/i);
});

test("Old English and Sivi use complete catalogs and their own alphabets", () => {
  for (const alias of ["ang", "ANG", "old-english", "en-x-old"]) {
    assert.equal(normalizeLocale(alias), "ang");
  }
  for (const alias of ["sivi", "X_SIVI", "ART-X-SIVI"]) {
    assert.equal(normalizeLocale(alias), SIVI_LOCALE);
  }
  assert.equal(normalizeLocale("art-x-other"), null);
  for (const [locale, catalog, alphabet] of [
    ["ang", ANG_CONTENT, /[a-zA-ZæÆþÞðÐ]/g],
    [SIVI_LOCALE, SIVI_CONTENT, /[a-zA-Z]/g],
  ] as const) {
    const checkText = (text: string) => {
      const display = resolveTemplate(text, locale);
      assert.doesNotMatch(display.replace(alphabet, ""), /[\p{L}\p{M}\p{Cf}]/u, display);
    };
    for (const id of GLOSSARY_IDS) checkText(term(id, locale));
    for (const key of i18n.keys(locale)) checkText(i18n.raw(key, locale)!);
    for (const source of Object.keys(FR_CONTENT)) {
      assert.ok(Object.hasOwn(catalog, source), `${locale} missing ${source}`);
    }
    for (const text of Object.values(catalog)) checkText(text);
    for (const label of ["GATE", "FIRST GARDEN", "ABYSSAL FOUNDRY", "UNRECORDED SOVEREIGN"]) {
      assert.notEqual(localizeText(label, locale), label);
    }
    const save = fresh();
    const entries = buildCodexEntries(save, { locale });
    for (const entry of entries) {
      assert.doesNotMatch(entry.title, /Waystone/);
      for (const { label, value } of entry.stats) {
        assert.doesNotMatch(label, /^(Phase 2|Barrage|Arc|Zones|Tempo|Faction)$/);
        assert.doesNotMatch(value, /\bHP\b/);
      }
    }
  }
});

test("the in-game reference lists every glossary row and supports names in both columns", () => {
  for (const locale of ["ang", SIVI_LOCALE, PLAIN_LOCALE] as const) {
    const source = locale === PLAIN_LOCALE ? "zh-CN" : "en-US";
    const entries = buildCodexEntries(fresh(), { locale });
    const id = "chronicle:dewlight-gate";
    const notes = renderWordNotes(id, locale, (s) => s);
    assert.equal(notes.match(/<tr><td>/g)?.length, GLOSSARY_IDS.length);
    for (const key of GLOSSARY_IDS) {
      assert.ok(notes.includes(`<td>${term(key, source)}</td><td>${term(key, locale)}</td>`), key);
    }
    for (const query of ["glossary", "术语对照", term("moon-stag", source), term("moon-stag", locale)]) {
      assert.ok(filterCodexEntries(entries, { query }).some((e) => e.id === id), query);
    }
    assert.equal(renderWordNotes("boss:dew-crown", locale, (s) => s), "");
  }
});

test("the Literary Chinese parody preserves message templates, terms, and game data", () => {
  assert.equal(normalizeLocale("LZH"), "lzh");
  assert.equal(normalizeLocale("zh-classical"), "lzh");
  assert.equal(parsePreferences('{"locale":"lzh"}').locale, "lzh");
  assert.equal(t("title.eyebrow", undefined, "lzh"), "野史卷一 · 露门奇谭");
  assert.equal(t("title.continueJourney", undefined, "lzh"), "续读前回 →");
  assert.equal(t("townModal.buy", { price: 12 }, "lzh"), "购之 · 12 珠币");

  const sourceKeys = i18n.keys("zh-CN").sort();
  assert.deepEqual(i18n.keys("lzh").sort(), sourceKeys);
  const parameterSlots = (text: string) =>
    Array.from(text.matchAll(/(?<!\{)\{(\w+)\}(?!\})/g), ([, name]) => name).sort();
  for (const key of sourceKeys) {
    const source = i18n.raw(key, "zh-CN")!;
    const adaptation = i18n.raw(key, "lzh")!;
    assert.deepEqual(parameterSlots(adaptation), parameterSlots(source), key);
    assert.ok(resolveTemplate(adaptation, "lzh"), key);
  }
  for (const id of GLOSSARY_IDS) assert.equal(term(id, "lzh"), term(id, "zh-CN"));

  const save = fresh();
  const original = buildCodexEntries(save, { locale: "zh-CN" });
  const adaptation = buildCodexEntries(save, { locale: "lzh" });
  const entryLinks = (entries: typeof original) =>
    entries.map(({ id, unlocked, relatedIds, action }) => [id, unlocked, relatedIds, action?.target]);
  assert.deepEqual(entryLinks(adaptation), entryLinks(original));
  assert.ok(filterCodexEntries(adaptation, { query: "铁门记" }).some((entry) => entry.id === "chronicle:dewlight-gate"));
  assert.deepEqual(filterCodexEntries(adaptation, { query: "术语对照" }).map((entry) => entry.id), ["chronicle:dewlight-gate"]);
  const opener = adaptation.find((entry) => entry.id === "chronicle:dewlight-gate")!;
  assert.match(opener.chronicle![0], /^话说拉法瑞尔山前/);
  assert.match(opener.tactics, /24 盏/);
  for (const { subtitle, tag } of adaptation) {
    assert.doesNotMatch(`${subtitle} ${tag}`, /\b(?:MYSTERY|BOON|BOSS|OUTLAND|GARDEN|COMBAT|CELESTIAL|FRONTIER)\b/i);
  }
  const frost = adaptation.find((entry) => entry.id === "elite:frost-warden")!;
  assert.match(frost.chronicle![1], /4\.5 秒霜缓.*2\.4 秒/);
  assert.doesNotMatch(frost.chronicle![1], /frozen|chilled/);
  const theme = adaptation.find((entry) => entry.id === "bgm:theme")!;
  assert.equal(theme.lyrics![0][0], "铁扉经年生锈色");
  assert.match(theme.subtitle, /歌辞译文/);

  const previous = i18n.getLocale();
  try {
    setLocale("zh-CN");
    const moon = buildMoonDeerScript(save);
    const smith = buildTownNpcDialogue("blacksmith-ulf", save);
    const spot = buildMoonMirrorScryDialogue("tavern-eavesdrop", save);
    setLocale("lzh");
    const nodes = buildMoonDeerScript(save);
    assert.match(nodes[0].text, /今乃有人践此破台.*\n艾蕾诺亚/s);
    assert.match(nodes.find((node) => node.id === "mirror-warning")!.text, /开不得星盘/);
    assert.deepEqual(nodes.map((node) => node.id), moon.map((node) => node.id));
    assert.deepEqual(nodes.map((node) => node.nextId), moon.map((node) => node.nextId));
    const literarySmith = buildTownNpcDialogue("blacksmith-ulf", save);
    assert.match(literarySmith.nodes[0].text, /此灯剑甚妙/);
    assert.deepEqual(
      literarySmith.nodes[0].choices?.map((choice) => choice.id),
      smith.nodes[0].choices?.map((choice) => choice.id),
    );
    assert.equal(buildMoonMirrorScryDialogue("tavern-eavesdrop", save).intelId, spot.intelId);
    assert.match(buildMoonMirrorScryDialogue("tavern-eavesdrop", save).nodes[0].text, /本宫亦听得分明/);
  } finally {
    setLocale(previous);
  }
});

test("the Jindai parody localizes the original Chinese branches and keeps loanword notes separate", () => {
  const locale = JINDAI_LOCALE;
  for (const alias of ["zh-CN-x-jindai", "jindai", "zh-jindai", "ZH_CN_X_JINDAI"]) {
    assert.equal(normalizeLocale(alias), locale);
  }
  assert.equal(parsePreferences(JSON.stringify({ locale })).locale, locale);
  assert.equal(t("title.eyebrow", undefined, locale), "晨露新报 · 游历特刊");
  assert.match(t("title.newJourney", undefined, locale), /斯达脱.*开启旅程/);
  const keySet = i18n.keys("zh-CN").sort();
  assert.deepEqual(i18n.keys(locale).sort(), keySet);
  const slots = (text: string) => Array.from(text.matchAll(/(?<!\{)\{(\w+)\}(?!\})/g), ([, name]) => name).sort();
  for (const key of keySet) {
    const text = i18n.raw(key, locale)!;
    assert.deepEqual(slots(text), slots(i18n.raw(key, "zh-CN")!), key);
    assert.ok(resolveTemplate(text, locale).trim(), key);
  }
  for (const id of GLOSSARY_IDS) assert.equal(term(id, locale), term(id, "zh-CN"));

  const save = fresh();
  const base = buildCodexEntries(save, { locale: "zh-CN" });
  const entries = buildCodexEntries(save, { locale });
  const gameFields = (list: typeof entries) => list.map(({ id, unlocked, relatedIds, action }) => [id, unlocked, relatedIds, action?.target]);
  assert.deepEqual(gameFields(entries), gameFields(base));
  const results = filterCodexEntries(entries, { query: "洋名对照" });
  assert.deepEqual(results.map((entry) => entry.id), ["chronicle:dewlight-gate"]);
  assert.match(results[0].title, /铁门调查记/);
  const notes = renderWordNotes(results[0].id, locale, (text) => text);
  assert.match(notes, /Inspiration.*烟士披里纯（旧译）/);
  assert.match(notes, /Camera.*开麦拉（有据音译）/);
  assert.match(notes, /Parry.*派里（本作戏拟）/);
  assert.match(notes, /Extra.*爱克斯特拉（本作戏拟）/);
  for (const query of ["洋名对照", "Inspiration", "开麦拉", "时髦"]) {
    assert.ok(filterCodexEntries(entries, { query }).some((entry) => entry.id === results[0].id), query);
  }
  assert.doesNotMatch(renderWordNotes(results[0].id, "lzh", (text) => text), /洋名对照/);
  const theme = entries.find((entry) => entry.id === "bgm:theme")!;
  assert.match(theme.lyrics![0][0], /铁门.*锈/);
  const parry = entries.find((entry) => entry.id === "skill:parry")!;
  assert.match(parry.summary, /派里.*15 光能/);

  const previous = i18n.getLocale();
  try {
    setLocale("zh-CN");
    const source = buildMoonDeerScript(save);
    const officer = buildTownNpcDialogue("hero-captain", save);
    setLocale(locale);
    const script = buildMoonDeerScript(save);
    assert.match(script[0].text, /修星盘的.*\n艾蕾诺亚/s);
    assert.match(script.find((node) => node.id === "mirror-scan")!.text, /德律风/);
    assert.deepEqual(script.map((node) => [node.id, node.nextId]), source.map((node) => [node.id, node.nextId]));
    const report = buildTownNpcDialogue("hero-captain", save);
    assert.match(report.nodes[0].text, /另有一道密令给我等三人/);
    const choices = (nodes: typeof source) => nodes.flatMap((node) => node.choices?.map((choice) => choice.id) ?? []);
    assert.deepEqual(choices(report.nodes), choices(officer.nodes));
  } finally {
    setLocale(previous);
  }
});

test("the duel HUD has a label for each element in both spell slots in every locale", () => {
  for (const locale of SUPPORTED_LOCALES) {
    for (const element of Object.keys(PRINCESS_ELEMENTS)) {
      const key = `princess.el.${element}`;
      assert.ok(i18n.hasKey(key, locale), `${locale} ${key}`);
      assert.notEqual(t(key, undefined, locale), key);
    }
  }
});

test("plain Chinese keeps the royal choices and all Codex links while changing the storytelling", () => {
  const locale = PLAIN_LOCALE;
  for (const alias of ["plain", "zh-plain", "ZH_CN_X_PLAIN"]) {
    assert.equal(normalizeLocale(alias), locale);
  }
  assert.equal(parsePreferences(JSON.stringify({ locale })).locale, locale);
  assert.deepEqual(i18n.keys(locale).sort(), i18n.keys("zh-CN").sort());
  const tokens = (s: string) => s.match(/(?<!\{)\{\w+\}(?!\})|<\/?[a-z]+(?:\s[^>]*)?>/gi)?.sort() ?? [];
  for (const key of i18n.keys(locale)) {
    assert.deepEqual(tokens(i18n.raw(key, locale)!), tokens(i18n.raw(key, "zh-CN")!), key);
    assert.ok(t(key, undefined, locale).trim(), key);
  }
  assert.equal(term("dual-cast", locale), "一手一个魔法");
  assert.equal(term("elf-patrol", locale), "四个尖耳朵马戏团");
  assert.equal(localizeText("随身 83 珠币", locale), "兜里有 83 个钱");
  assert.match(t("princess.choicePrompt", undefined, locale), /四个尖耳朵马戏团/);
  assert.match(t("princess.choice1Title", undefined, locale), /大姐我错了/);
  assert.match(t("princess.choice2Title", undefined, locale), /挨打/);
  assert.match(t("princess.choice2Desc", undefined, locale), /一手一个魔法/);
  const save = fresh();
  const entries = buildCodexEntries(save, { locale });
  const links = (list: typeof entries) =>
    list.map(({ id, unlocked, relatedIds, action }) => [id, unlocked, relatedIds, action?.target]);
  assert.deepEqual(links(entries), links(buildCodexEntries(save, { locale: "zh-CN" })));
  const visible = JSON.stringify(entries, (k, v) => k === "searchText" ? undefined : v);
  assert.doesNotMatch(visible, /双重?咏唱|高庭|星穹|王女|精灵|棱镜|巡庭|魔剑士|剑舞|护盾/);
  assert.match(visible, /四个尖耳朵马戏团/);
  assert.match(visible, /一手一个魔法/);
  const previous = i18n.getLocale();
  try {
    setLocale("zh-CN");
    const source = buildMoonDeerScript(save);
    setLocale(locale);
    const script = buildMoonDeerScript(save);
    const paths = (nodes: typeof script) => nodes.map(({ id, nextId, choices }) =>
      [id, nextId, choices?.map((choice) => [choice.id, choice.nextId])]);
    assert.deepEqual(paths(script), paths(source));
    assert.match(script[0].speaker, /小公主塞蕾娜/);
    assert.deepEqual(script.find((n) => n.id === "deed-style")!.choices!.map((c) => c.hint),
      ["嘴不说，眼睛骂她", "那门！我！要上去！"]);
    assert.match(script.find((n) => n.id === "reply-glare")!.text, /眼珠子给漏捆了我/);
    assert.match(script.find((n) => n.id === "reply-point")!.text, /还真有点儿没有/);
    assert.match(script.find((n) => n.id === "sister-panic")!.text, /我姐/);
    assert.match(buildMoonMirrorScryDialogue("tavern-eavesdrop", save).nodes[0].text, /亲眼听见/);
    save.moonDeerMet = true;
    assert.match(buildMoonMirrorScryDialogue("tavern-eavesdrop", save).nodes[0].text, /听墙根儿/);
  } finally {
    setLocale(previous);
  }
});
