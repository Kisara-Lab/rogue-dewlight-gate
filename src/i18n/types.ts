export const CAESAR_LOCALE = "en-x-caesar6";
export const JINDAI_LOCALE = "zh-CN-x-jindai";
export const KATAKANA_LOCALE = "ja-Kana";
export const MIRROR_LOCALE = "zh-CN-x-mirror";
export const PINYIN_LOCALE = "cn-pinyin";
export const PLAIN_LOCALE = "zh-CN-x-plain";
export const SIVI_LOCALE = "art-x-sivi";
export const SUPPORTED_LOCALES = [
  "zh-CN",
  "en-US",
  "ja-JP",
  "ko-KR",
  "fr-FR",
  "lzh",
  JINDAI_LOCALE,
  "ang",
  SIVI_LOCALE,
  PLAIN_LOCALE,
  PINYIN_LOCALE,
  CAESAR_LOCALE,
  KATAKANA_LOCALE,
  MIRROR_LOCALE,
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_LABELS: Readonly<Record<Locale, string>> = {
  "zh-CN": "简体中文",
  "en-US": "English",
  "ja-JP": "日本語",
  "ko-KR": "한국어",
  "fr-FR": "Français",
  lzh: "文言文",
  ang: "Ealdenglisc",
  [SIVI_LOCALE]: "Sivi Lera",
  [JINDAI_LOCALE]: "近代白话文",
  [PLAIN_LOCALE]: "初级中文水平",
  [PINYIN_LOCALE]: "cn-pinyin",
  [CAESAR_LOCALE]: "Caesar cipher+6",
  [KATAKANA_LOCALE]: "カタカナ",
  [MIRROR_LOCALE]: "镜像中文",
};

/** The public mode name differs from the BCP 47 tag for romanized Chinese. */
export function languageTag(locale: Locale): string {
  return locale === PINYIN_LOCALE ? "zh-Latn-pinyin" : locale;
}

export function usesChineseSource(
  locale: Locale,
): locale is
  | "zh-CN"
  | "lzh"
  | typeof JINDAI_LOCALE
  | typeof MIRROR_LOCALE
  | typeof PLAIN_LOCALE
  | typeof PINYIN_LOCALE {
  return (
    locale === "zh-CN" ||
    locale === "lzh" ||
    locale === JINDAI_LOCALE ||
    locale === MIRROR_LOCALE ||
    locale === PLAIN_LOCALE ||
    locale === PINYIN_LOCALE
  );
}

export function normalizeLocale(raw: unknown): Locale | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase().replaceAll("_", "-");
  if (!s) return null;
  if (
    [
      "ja-kana",
      "ja-katakana",
      "katakana",
      "jp-kana",
      "jp-katakana",
      "kana",
    ].includes(s)
  )
    return KATAKANA_LOCALE;
  if (
    [
      "mirror",
      "zh-mirror",
      "cn-mirror",
      "mirror-cn",
      MIRROR_LOCALE.toLowerCase(),
    ].includes(s)
  )
    return MIRROR_LOCALE;
  if (
    [
      CAESAR_LOCALE,
      "caesar",
      "caesar6",
      "caesar-6",
      "caesar+6",
      "caesar 6",
      "caesar cipher+6",
      "caesar cipher 6",
    ].includes(s)
  )
    return CAESAR_LOCALE;
  if ([PINYIN_LOCALE, "pinyin", "zh-pinyin", "zh-latn-pinyin"].includes(s))
    return PINYIN_LOCALE;
  if (
    [
      "plain",
      "zh-plain",
      "zh-basic",
      "zh-simple",
      PLAIN_LOCALE.toLowerCase(),
    ].includes(s)
  )
    return PLAIN_LOCALE;
  if (["jindai", "zh-jindai", JINDAI_LOCALE.toLowerCase()].includes(s))
    return JINDAI_LOCALE;
  if (["zh-classical", "zh-lzh"].includes(s)) return "lzh";
  if (["sivi", "x-sivi", SIVI_LOCALE].includes(s)) return SIVI_LOCALE;
  if (["old-english", "en-old", "en-x-old"].includes(s)) return "ang";
  const language = s.split("-", 1)[0];
  return (
    SUPPORTED_LOCALES.find(
      (locale) =>
        locale !== SIVI_LOCALE &&
        locale !== PINYIN_LOCALE &&
        locale.split("-")[0] === language,
    ) ?? null
  );
}

export function detectBrowserLocale(navigatorLang?: string | null): Locale {
  const candidate =
    navigatorLang ??
    (typeof navigator !== "undefined" ? navigator.language : null);
  return normalizeLocale(candidate) ?? "zh-CN";
}

export type GlossaryDomain =
  | "world"
  | "character"
  | "boss"
  | "creature"
  | "elite"
  | "mechanic"
  | "skill"
  | "boon"
  | "synergy"
  | "relic"
  | "town-item"
  | "town-intel"
  | "reputation"
  | "codex";

export interface GlossaryEntry {
  readonly domain: GlossaryDomain;
  readonly "zh-CN": string;
  readonly "en-US": string;
  readonly "ja-JP": string;
  readonly [KATAKANA_LOCALE]: string;
  readonly "ko-KR": string;
  readonly "fr-FR": string;
  readonly ang: string;
  readonly [SIVI_LOCALE]: string;
  readonly [PLAIN_LOCALE]: string;
  readonly [PINYIN_LOCALE]: string;
  readonly [CAESAR_LOCALE]: string;
  readonly forbiddenAliases?: readonly string[];
  readonly notes?: string;
}

export type TranslationParams = Record<string, string | number>;

export type LocaleDictionary = Record<string, string>;

export type LocaleListener = (locale: Locale) => void;
