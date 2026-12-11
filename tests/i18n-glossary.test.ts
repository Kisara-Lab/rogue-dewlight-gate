import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BOONS, SYNERGIES } from "../src/boons.ts";
import {
  CODEX_CATEGORIES,
  buildCodexEntries,
} from "../src/codex-data.ts";
import { renderCodexShell } from "../src/codex-ui.ts";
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
  RUNTIME_EN_US,
  RUNTIME_ZH_CN,
  TOWN_EN_US,
  TOWN_ZH_CN,
  UI_EN_US,
  UI_ZH_CN,
  detectBrowserLocale,
  encodeLog,
  formatLogEntry,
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
import { defaultPreferences, parsePreferences } from "../src/preferences.ts";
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
    const entry = GLOSSARY[id];
    assert.ok(
      md.includes(`| \`${id}\` | ${entry["zh-CN"]} | ${entry["en-US"]} |`),
      `docs/GLOSSARY.md missing or out-of-sync row for ${id}`,
    );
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
