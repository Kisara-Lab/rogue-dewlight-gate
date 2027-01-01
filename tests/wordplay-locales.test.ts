import assert from "node:assert/strict";
import test from "node:test";
import { buildCodexEntries, filterCodexEntries } from "../src/codex-data.ts";
import { renderWordNotes } from "../src/codex/word-notes.ts";
import { buildMoonDeerScript } from "../src/content/moon-deer-cutscene.ts";
import { elvenGateInspectionText } from "../src/elven-gate.ts";
import {
  CAESAR_LOCALE,
  GLOSSARY_IDS,
  KATAKANA_LOCALE,
  MIRROR_LOCALE,
  LOCALE_LABELS,
  PINYIN_LOCALE,
  formatLogEntry,
  i18n,
  languageTag,
  normalizeLocale,
  resolveTemplate,
  setLocale,
  t,
  term,
} from "../src/i18n/index.ts";
import {
  caesar6,
  cipherDisplayText,
} from "../src/i18n/locales/caesar/cipher.ts";
import { CONTENT as KANA_CONTENT } from "../src/i18n/locales/ja-Kana/content.ts";
import { CONTENT as JAPANESE_CONTENT } from "../src/i18n/locales/ja-JP/content.ts";
import { toPinyin } from "../src/i18n/locales/cn-pinyin/pinyin.ts";
import { parsePreferences } from "../src/preferences.ts";
import { fresh, defaultTownSave } from "../src/state.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
} from "../src/town/dialogue.ts";
import { TOWN_NPC_PLACEMENTS, TOWN_SCRY_SPOTS } from "../src/town/level.ts";

const han = /\p{Script=Han}/u;
const wordNotesId = "chronicle:dewlight-gate";

test("pinyin and Caesar modes persist and retain the original message tokens", () => {
  assert.equal(LOCALE_LABELS[CAESAR_LOCALE], "Caesar cipher+6");
  assert.equal(LOCALE_LABELS[PINYIN_LOCALE], "cn-pinyin");
  assert.equal(normalizeLocale("caesar"), CAESAR_LOCALE);
  assert.equal(normalizeLocale("Caesar cipher+6"), CAESAR_LOCALE);
  assert.equal(normalizeLocale("cn-pinyin"), PINYIN_LOCALE);
  assert.equal(normalizeLocale("zh-Latn-pinyin"), PINYIN_LOCALE);
  assert.equal(languageTag(PINYIN_LOCALE), "zh-Latn-pinyin");
  const tokens = (s: string) =>
    s
      .match(/\{\{term:[a-z0-9-]+\}\}|\{\w+\}|<\/?[a-z]+(?:\s[^>]*)?>/gi)
      ?.sort() ?? [];
  for (const locale of [PINYIN_LOCALE, CAESAR_LOCALE]) {
    assert.equal(parsePreferences(JSON.stringify({ locale })).locale, locale);
    const original = locale === PINYIN_LOCALE ? "zh-CN" : "en-US";
    assert.deepEqual(i18n.keys(locale).sort(), i18n.keys(original).sort());
    for (const key of i18n.keys(original)) {
      const source = i18n.raw(key, original)!;
      const text = i18n.raw(key, locale)!;
      assert.deepEqual(tokens(text), tokens(source), key);
      const value = t(key, undefined, locale);
      assert.ok(value.trim(), key);
      assert.doesNotMatch(value, /\{\{term:/, key);
      if (locale === PINYIN_LOCALE) assert.doesNotMatch(value, han, key);
      else if (!Object.hasOwn(LOCALE_LABELS, key.slice(5))) {
        assert.equal(
          value,
          cipherDisplayText(t(key, undefined, original)),
          key,
        );
      }
    }
    const notes = renderWordNotes(wordNotesId, locale, (s) => s);
    assert.equal(notes.match(/<tr><td>/g)?.length, GLOSSARY_IDS.length);
    assert.doesNotMatch(notes, han);
    for (const id of GLOSSARY_IDS) {
      const expected =
        locale === PINYIN_LOCALE
          ? toPinyin(term(id, original))
          : caesar6(term(id, original));
      assert.equal(term(id, locale), expected, id);
      assert.ok(notes.includes(`<td>${expected}</td>`), id);
    }
  }
});

test("pinyin replaces Han text in names, template values, old logs and the full game script", () => {
  const locale = PINYIN_LOCALE;
  assert.equal(toPinyin("小公主塞蕾娜"), "Xiǎo gōngzhǔ Sàilěinà");
  assert.equal(
    toPinyin("重斩与重置，长桥和队长。"),
    "Zhòngzhǎn yǔ chóngzhì, chángqiáo hé duìzhǎng.",
  );
  assert.equal(toPinyin("弹反飞弹"), "Tánfǎn fēidàn");
  assert.equal(toPinyin("长按 Shift"), "Cháng'àn Shift");
  assert.equal(
    resolveTemplate("{{term:dewlight-gate}} · {name} · {count}", locale, {
      name: "艾蕾诺亚",
      count: 37,
    }),
    "Chénlù zhī Mén · Àilěinuòyà · 37",
  );
  assert.equal(
    formatLogEntry("旧记录：月之镜", locale).endsWith("Yuè zhī Jìng"),
    true,
  );
  const prev = i18n.getLocale();
  const save = fresh();
  save.town = defaultTownSave();
  try {
    setLocale(locale);
    const entries = buildCodexEntries(save, { locale });
    assert.equal(entries.length, 124);
    const visible = JSON.stringify(entries, (k, v) =>
      k === "searchText" ? undefined : v,
    );
    assert.doesNotMatch(visible, han);
    for (const query of [
      "chenlu zhi men",
      "chenluzhimen",
      "saileina",
      "艾蕾诺亚",
    ]) {
      assert.ok(
        filterCodexEntries(entries, { query }).some(
          (e) => e.id === wordNotesId,
        ),
        query,
      );
    }
    for (const mirror of [false, true]) {
      save.moonMirror = mirror;
      save.moonDeerMet = mirror;
      save.town.reputation = mirror ? 26 : -15;
      const scenes = [
        ...TOWN_NPC_PLACEMENTS.map(({ id }) => buildTownNpcDialogue(id, save)),
        ...TOWN_SCRY_SPOTS.map(({ id }) =>
          buildMoonMirrorScryDialogue(id, save),
        ),
        ...buildMoonDeerScript(save),
        elvenGateInspectionText(save),
      ];
      assert.doesNotMatch(JSON.stringify(scenes), han);
    }
  } finally {
    setLocale(prev);
  }
});

test("Caesar +6 wraps around Z and rotates nested English dialogue and Codex content once", () => {
  assert.equal(caesar6("Abc XYZ abc xyz! 123"), "Ghi DEF ghi def! 123");
  assert.equal(t("meta.brand", undefined, CAESAR_LOCALE), "Jkcromnz Mgzk");
  assert.equal(
    t("title.newJourney", undefined, CAESAR_LOCALE),
    "Hkmot Puaxtke →",
  );
  assert.equal(
    cipherDisplayText(
      "A / D · Shift · A gate <br>{count} {{term:dewlight-gate}}",
    ),
    "A / D · Shift · G mgzk <br>{count} {{term:dewlight-gate}}",
  );
  const save = fresh();
  save.town = defaultTownSave();
  save.town.reputation = 12;
  save.beadCoins = 91;
  save.moonMirror = true;
  save.outlandSeal = true;
  const previous = i18n.getLocale();
  try {
    const read = (locale: "en-US" | typeof CAESAR_LOCALE) => {
      setLocale(locale);
      const entries = buildCodexEntries(save, { locale, started: true });
      const dialogues = [
        ...TOWN_NPC_PLACEMENTS.map(
          ({ id }) => buildTownNpcDialogue(id, save).nodes,
        ),
        ...TOWN_SCRY_SPOTS.map(
          ({ id }) => buildMoonMirrorScryDialogue(id, save).nodes,
        ),
        buildMoonDeerScript(save),
      ].flat();
      return {
        paths: [
          ...entries.map((e) => [
            e.id,
            e.relatedIds,
            e.action?.target,
            e.unlocked,
          ]),
          ...dialogues.map((n) => [
            n.id,
            n.nextId,
            n.choices?.map((c) => [c.id, c.nextId]),
          ]),
        ],
        text: [
          ...entries.flatMap((e) => [
            e.title,
            e.subtitle,
            e.tag,
            e.summary,
            e.tactics,
            e.lore,
            e.faction,
            e.action?.label,
            e.quote?.text,
            e.quote?.source,
            ...(e.chronicle ?? []),
            ...(e.lyrics?.flat() ?? []),
            ...e.stats.flatMap((s) => [s.label, s.value]),
          ]),
          ...dialogues.flatMap((n) => [
            n.speaker,
            n.title,
            n.text,
            ...(n.choices ?? []).flatMap((c) => [c.label, c.hint]),
          ]),
          elvenGateInspectionText(save).body,
        ],
      };
    };
    for (const unlocked of [false, true]) {
      if (unlocked)
        for (const e of buildCodexEntries(save, { locale: "en-US" })) {
          save.bestiary[e.id.replace(/^creature:/, "")] = 1;
        }
      const source = read("en-US");
      const result = read(CAESAR_LOCALE);
      assert.deepEqual(result.paths, source.paths);
      assert.equal(result.text.length, source.text.length);
      source.text.forEach((text, i) =>
        assert.equal(result.text[i], text && cipherDisplayText(text), text),
      );
    }
  } finally {
    setLocale(previous);
  }
});

test("Katakana and mirror Chinese are independent options, leaving ordinary browser locales alone", () => {
  for (const [locale, aliases] of [
    [KATAKANA_LOCALE, ["kana", "katakana", "JA_kana", "ja-Kana"]],
    [MIRROR_LOCALE, ["mirror", "zh-mirror", "cn-mirror", "zh-CN-x-mirror"]],
  ] as const) {
    for (const alias of aliases) assert.equal(normalizeLocale(alias), locale);
    assert.equal(parsePreferences(JSON.stringify({ locale })).locale, locale);
    assert.equal(languageTag(locale), locale);
  }
  assert.equal(normalizeLocale("ja"), "ja-JP");
  assert.equal(normalizeLocale("zh-Hans"), "zh-CN");
  assert.equal(LOCALE_LABELS[KATAKANA_LOCALE], "カタカナ");
  assert.equal(LOCALE_LABELS[MIRROR_LOCALE], "镜像中文");
});

test("Katakana covers the Japanese catalog, readings, dynamic stats and all branches", () => {
  const locale = KATAKANA_LOCALE;
  const check = (value: string, name: string) => {
    const text = value.replace(
      /\{\w+\}|<br>|Shift|SPACE|Space|Tab|Esc|Enter|[QERTASDFBCVHY]/gu,
      "",
    );
    assert.doesNotMatch(
      text,
      /[\p{Letter}&&[^\p{Script_Extensions=Katakana}]]/v,
      name,
    );
    assert.doesNotMatch(
      text,
      /\{\{term:|\p{Script=Han}|\p{Script=Hiragana}/u,
      name,
    );
  };
  assert.deepEqual(
    Object.keys(KANA_CONTENT).sort(),
    Object.keys(JAPANESE_CONTENT).sort(),
  );
  for (const [source, value] of Object.entries(KANA_CONTENT)) {
    check(resolveTemplate(value, locale), source);
  }
  for (const key of i18n.keys(locale)) {
    const text = t(key, undefined, locale);
    if (key === "lang.en-x-caesar6") assert.equal(text, "Caesar cipher+6");
    else check(text, key);
  }
  const notes = renderWordNotes(wordNotesId, locale, (s) => s);
  assert.equal(notes.match(/<tr><td>/g)?.length, GLOSSARY_IDS.length);
  check(notes.replace(/<[^>]*>/g, ""), "glossary");
  for (const id of GLOSSARY_IDS) {
    const value = term(id, locale);
    check(value, id);
    assert.ok(notes.includes(`<td>${value}</td>`), id);
  }
  assert.equal(term("dewlight-gate", locale), "アサツユノモン");
  assert.equal(term("dual-cast", locale), "ソウエイショウ");
  assert.equal(term("person-serena", locale), "セレナ");
  const previous = i18n.getLocale();
  try {
    setLocale(locale);
    const save = fresh();
    save.town = defaultTownSave();
    for (const unlocked of [false, true]) {
      save.town.reputation = unlocked ? 28 : -15;
      save.moonMirror = save.moonDeerMet = save.outlandSeal = unlocked;
      const entries = buildCodexEntries(save, { locale, started: true });
      assert.equal(entries.length, 124);
      for (const e of entries) {
        save.bestiary[e.id.replace(/^creature:/, "")] = 1;
        for (const field of [
          e.title,
          e.subtitle,
          e.tag,
          e.summary,
          e.lore,
          e.tactics,
          e.faction,
          e.quote?.text,
          e.quote?.source,
          e.action?.label,
          ...(e.chronicle ?? []),
          ...(e.lyrics?.flat() ?? []),
          ...e.stats.flatMap((s) => [s.label, s.value]),
        ])
          if (field) check(field, e.id);
      }
      for (const query of [
        "あさつゆのもん",
        "アサツユノモン",
        "ｱｻﾂﾕﾉﾓﾝ",
        "朝露の門",
      ]) {
        assert.ok(
          filterCodexEntries(entries, { query }).some(
            (e) => e.id === wordNotesId,
          ),
          query,
        );
      }
      for (const node of [
        ...TOWN_NPC_PLACEMENTS.flatMap(
          ({ id }) => buildTownNpcDialogue(id, save).nodes,
        ),
        ...TOWN_SCRY_SPOTS.flatMap(
          ({ id }) => buildMoonMirrorScryDialogue(id, save).nodes,
        ),
        ...buildMoonDeerScript(save),
      ]) {
        for (const value of [
          node.speaker,
          node.title,
          node.text,
          ...(node.choices ?? []).flatMap((c) => [c.label, c.hint]),
        ]) {
          if (value) check(value, node.id);
        }
      }
      check(elvenGateInspectionText(save).body, "sky gate");
    }
  } finally {
    setLocale(previous);
  }
});

test("Mirror Chinese keeps text order, saves, search, statistics and dialogue choices intact", () => {
  const locale = MIRROR_LOCALE;
  assert.deepEqual(i18n.keys(locale).sort(), i18n.keys("zh-CN").sort());
  for (const key of i18n.keys(locale)) {
    if (key !== "lang.switchedToast")
      assert.equal(t(key, undefined, locale), t(key, undefined, "zh-CN"), key);
  }
  for (const id of GLOSSARY_IDS)
    assert.equal(term(id, locale), term(id, "zh-CN"), id);
  const previous = i18n.getLocale();
  const save = fresh();
  save.town = defaultTownSave();
  save.moonMirror = true;
  const read = (language: typeof MIRROR_LOCALE | "zh-CN") => {
    setLocale(language);
    return {
      entries: buildCodexEntries(save, { locale: language, started: true }),
      gate: elvenGateInspectionText(save),
      deer: buildMoonDeerScript(save),
      town: TOWN_NPC_PLACEMENTS.map(({ id }) => buildTownNpcDialogue(id, save)),
      scry: TOWN_SCRY_SPOTS.map(({ id }) =>
        buildMoonMirrorScryDialogue(id, save),
      ),
    };
  };
  try {
    assert.deepEqual(read(locale), read("zh-CN"));
  } finally {
    setLocale(previous);
  }
});
