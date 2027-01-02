import { pinyin } from "pinyin-pro";
import { GLOSSARY_IDS, lookupTerm } from "../../glossary.ts";
import { PINYIN_LOCALE } from "../../types.ts";
import { READINGS } from "./readings.ts";

const needsConversion = /[\p{Script=Han}，、。：；！？「」『』【】（）《》]/u;
const vowels = /^[aeoāáǎàēéěèōóǒò]/;
const initial = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Dynamic counters and old save logs must not grow the cache indefinitely.
const cache = new Map<string, string>();
const words = new Map<string, string>();
let fixed: RegExp | undefined;
let segmenter: Intl.Segmenter | undefined;

function prepareReadings() {
  for (const [zh, reading] of Object.entries(READINGS)) words.set(zh, reading);
  for (const id of GLOSSARY_IDS) {
    const zh = lookupTerm(id, "zh-CN");
    const reading = lookupTerm(id, PINYIN_LOCALE);
    const parts = reading.replace(/[«»]/g, "").split(" · ");
    zh.replace(/[《》]/g, "")
      .split(" · ")
      .forEach((name, i) => {
        if (/^\p{Script=Han}+$/u.test(name)) words.set(name, parts[i]);
      });
  }
  // Match full names before their components, e.g. 西维王国 before 西维.
  const byLength = [...words.keys()].sort((a, b) => b.length - a.length);
  fixed = new RegExp(byLength.join("|"), "gu");
  if (typeof Intl.Segmenter === "function") {
    segmenter = new Intl.Segmenter("zh-CN", { granularity: "word" });
  }
}

/** Resolve polyphones in context before applying word boundaries. */
function spell(text: string): string {
  const syllables = pinyin(text, { type: "array", toneSandhi: false });
  if (!segmenter || syllables.length !== text.length)
    return syllables.join(" ");
  const parts = [];
  for (const { index, segment } of segmenter.segment(text)) {
    const sounds = syllables.slice(index, index + segment.length);
    parts.push(
      sounds.map((s, i) => (i && vowels.test(s) ? "'" + s : s)).join(""),
    );
  }
  return parts.join(" ");
}

function spellRun(run: string, offset: number, source: string): string {
  const parts = [];
  let last = 0;
  for (const match of run.matchAll(fixed!)) {
    if (match.index! > last) parts.push(spell(run.slice(last, match.index)));
    parts.push(words.get(match[0]));
    last = match.index! + match[0].length;
  }
  if (last < run.length) parts.push(spell(run.slice(last)));
  const before = source.charAt(offset - 1);
  const after = source.charAt(offset + run.length);
  const left = /[\p{Script=Latin}\p{N}}]/u.test(before) ? " " : "";
  const right = /[\p{Script=Latin}\p{N}{]/u.test(after) ? " " : "";
  const sentenceStart = /(?:^|[。！？\n])[^\p{L}\p{N}}]*$/u.test(
    source.slice(0, offset),
  );
  const text = parts.join(" ");
  return left + (sentenceStart ? initial(text) : text) + right;
}

const brackets: Record<string, string> = {
  "「": "“",
  "」": "”",
  "『": "‘",
  "』": "’",
  "【": "[",
  "】": "]",
  "（": "(",
  "）": ")",
  "《": "«",
  "》": "»",
};
const punctuation: Record<string, string> = {
  "，": ",",
  "、": ",",
  "。": ".",
  "：": ":",
  "；": ";",
  "！": "!",
  "？": "?",
};

/** Replace Chinese text in place. Tokens, markup, shortcuts and digits stay intact. */
export function toPinyin(source: string): string {
  if (!needsConversion.test(source)) return source;
  const known = cache.get(source);
  if (known !== undefined) return known;
  if (!fixed) prepareReadings();
  const result = source
    .replace(/\p{Script=Han}+/gu, spellRun)
    .replace(
      /[，、。：；！？]/g,
      (mark, i, text) =>
        punctuation[mark] +
        (/[\p{L}\p{N}{「『《【]/u.test(text.charAt(i + 1)) ? " " : ""),
    )
    .replace(/([」』》】）…])(?=\p{Script=Latin})/gu, "$1 ")
    .replace(/([\p{Script=Latin}\d}])(?=[「『《【（])/gu, "$1 ")
    .replace(/[「」『』【】（）《》]/g, (mark) => brackets[mark]);
  if (cache.size >= 4096) cache.delete(cache.keys().next().value!);
  cache.set(source, result);
  return result;
}
