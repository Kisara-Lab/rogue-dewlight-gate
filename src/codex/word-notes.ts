import { caesar6 } from "../i18n/locales/caesar/cipher.ts";
import {
  CAESAR_LOCALE,
  GLOSSARY,
  GLOSSARY_IDS,
  KATAKANA_LOCALE,
  PINYIN_LOCALE,
  PLAIN_LOCALE,
  SIVI_LOCALE,
  JINDAI_LOCALE,
  t,
  term,
  type Locale,
} from "../i18n/index.ts";
import { LOANWORDS } from "../i18n/locales/jindai/loanwords.ts";
import {
  WORD_NOTES_ENTRY_ID,
  WORD_NOTES_MESSAGES,
  WORD_NOTES_SEARCH,
  WORD_NOTES_TERMS,
  WORD_NOTES_TITLE,
} from "../i18n/locales/lzh/word-notes.ts";

const KANA_DOMAINS = {
  world: "セカイ",
  character: "ジンブツ",
  boss: "ボス",
  creature: "マモノ",
  elite: "セイエイ",
  mechanic: "シクミ",
  skill: "センギ",
  boon: "シュクフク",
  synergy: "キョウメイ",
  relic: "イブツ",
  "town-item": "ドウグ",
  "town-intel": "ミッポウ",
  reputation: "メイセイ",
  codex: "ハクブツシ",
};
const PINYIN_DOMAINS = {
  world: "Shìjiè",
  character: "Rénwù",
  boss: "Shǒulǐng",
  creature: "Shēngwù",
  elite: "Jīngyīng",
  mechanic: "Wánfǎ",
  skill: "Jìnéng",
  boon: "Zhùfú",
  synergy: "Jībàn",
  relic: "Yíwù",
  "town-item": "Wùpǐn",
  "town-intel": "Qíngbào",
  reputation: "Shēngwàng",
  codex: "Bówùzhì",
};

const PERIOD_TITLE = "洋名对照";

const LEXICONS = {
  ang: "Wordboc",
  [CAESAR_LOCALE]: caesar6("Glossary"),
  [KATAKANA_LOCALE]: "ヨウゴシュウ",
  [PINYIN_LOCALE]: "Shùyǔ Duìzhào",
  [PLAIN_LOCALE]: "这些东西原来叫什么",
  [SIVI_LOCALE]: "Lera Nem",
} as const;

export function wordNotesSearch(entryId: string, locale: Locale): string {
  if (entryId !== WORD_NOTES_ENTRY_ID) return "";
  if (
    locale === "ang" ||
    locale === SIVI_LOCALE ||
    locale === PLAIN_LOCALE ||
    locale === KATAKANA_LOCALE ||
    locale === PINYIN_LOCALE ||
    locale === CAESAR_LOCALE
  ) {
    return [
      LEXICONS[locale],
      "glossary",
      "术语对照",
      ...GLOSSARY_IDS.flatMap((id) => [
        term(id, "en-US"),
        term(id, locale),
        term(id, locale === KATAKANA_LOCALE ? "ja-JP" : "zh-CN"),
      ]),
    ].join(" ");
  }
  if (locale === "lzh") return WORD_NOTES_SEARCH;
  if (locale !== JINDAI_LOCALE) return "";
  return [
    PERIOD_TITLE,
    "术语对照",
    "音译",
    ...Object.entries(LOANWORDS).flatMap(([word, { spelling, meaning }]) => [
      word,
      spelling,
      meaning,
    ]),
  ].join(" ");
}

export function renderWordNotes(
  entryId: string,
  locale: Locale,
  escapeHtml: (s: string) => string,
): string {
  if (entryId !== WORD_NOTES_ENTRY_ID) return "";
  let title: string;
  let columns: readonly string[];
  let rows: readonly (readonly string[])[];
  if (locale === CAESAR_LOCALE) {
    title = LEXICONS[locale];
    columns = [caesar6("Category"), caesar6("Name")];
    rows = GLOSSARY_IDS.map((id) => [
      caesar6(GLOSSARY[id].domain.replace("-", " ")),
      term(id, locale),
    ]);
  } else if (locale === KATAKANA_LOCALE) {
    title = LEXICONS[locale];
    columns = ["ブンルイ", "ナマエ"];
    rows = GLOSSARY_IDS.map((id) => [
      KANA_DOMAINS[GLOSSARY[id].domain],
      term(id, locale),
    ]);
  } else if (locale === PINYIN_LOCALE) {
    title = LEXICONS[locale];
    columns = ["Fēnlèi", "Míngchēng"];
    rows = GLOSSARY_IDS.map((id) => [
      PINYIN_DOMAINS[GLOSSARY[id].domain],
      term(id, locale),
    ]);
  } else if (
    locale === "ang" ||
    locale === SIVI_LOCALE ||
    locale === PLAIN_LOCALE
  ) {
    title = LEXICONS[locale];
    const original = locale === PLAIN_LOCALE ? "zh-CN" : "en-US";
    columns =
      locale === PLAIN_LOCALE
        ? ["原来叫", "这儿叫"]
        : ["English", locale === "ang" ? "Ealdenglisc" : "Sivi Lera"];
    rows = GLOSSARY_IDS.map((id) => [term(id, original), term(id, locale)]);
  } else if (locale === "lzh") {
    title = WORD_NOTES_TITLE;
    columns = ["简体原称", "本卷所称"];
    rows = [
      ...WORD_NOTES_MESSAGES.map((key) => [
        t(key, undefined, "zh-CN"),
        t(key, undefined, locale),
      ]),
      ...WORD_NOTES_TERMS.map((id) => [term(id, "zh-CN"), term(id, locale)]),
    ];
  } else if (locale === JINDAI_LOCALE) {
    title = PERIOD_TITLE;
    columns = ["原词与中文释义", "本报用语"];
    rows = Object.entries(LOANWORDS).map(
      ([word, { spelling, meaning, kind }]) => [
        `${word} · ${meaning}`,
        `${spelling}（${kind}）`,
      ],
    );
  } else {
    return "";
  }
  const head = columns
    .map((label) => `<th scope="col">${escapeHtml(label)}</th>`)
    .join("");
  const body = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
    )
    .join("");
  return `<details class="codex-block codex-word-notes"><summary>${escapeHtml(title)}</summary>
    <table class="codex-word-table" aria-label="${escapeHtml(title)}">
      <thead><tr>${head}</tr></thead>
      <tbody>${body}</tbody>
    </table></details>`;
}
