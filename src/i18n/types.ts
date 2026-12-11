export const SUPPORTED_LOCALES = ["zh-CN", "en-US"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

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
  readonly forbiddenAliases?: readonly string[];
  readonly notes?: string;
}

export type TranslationParams = Record<string, string | number>;

export type LocaleDictionary = Record<string, string>;

export type LocaleListener = (locale: Locale) => void;
