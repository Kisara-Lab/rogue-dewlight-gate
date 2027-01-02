import { toPinyin } from "./locales/cn-pinyin/pinyin.ts";
import { GLOSSARY, lookupTerm, type GlossaryId } from "./glossary.ts";
import {
  PINYIN_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
  type LocaleDictionary,
  type LocaleListener,
  type TranslationParams,
} from "./types.ts";

const TERM_TOKEN_RE = /\{\{term:([a-z0-9-]+)\}\}/g;
const PARAM_TOKEN_RE = /\{([a-zA-Z0-9_]+)\}/g;

export { detectBrowserLocale, normalizeLocale } from "./types.ts";

export function resolveTemplate(
  template: string,
  locale: Locale,
  params?: TranslationParams,
): string {
  const text = locale === PINYIN_LOCALE ? toPinyin(template) : template;
  const withTerms = text.replace(TERM_TOKEN_RE, (_match, rawId: string) => {
    const entry = GLOSSARY[rawId as GlossaryId];
    if (!entry) {
      throw new Error(`[i18n] Unknown glossary term "{{term:${rawId}}}"`);
    }
    return lookupTerm(rawId as GlossaryId, locale);
  });
  if (!params) return withTerms;
  return withTerms.replace(PARAM_TOKEN_RE, (match, key: string) => {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      const value = String(params[key]);
      return locale === PINYIN_LOCALE ? toPinyin(value) : value;
    }
    return match;
  });
}

export class I18nEngine {
  private locale: Locale = "zh-CN";
  private readonly listeners = new Set<LocaleListener>();
  private readonly dicts = Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [locale, Object.create(null)]),
  ) as Record<Locale, LocaleDictionary>;

  getLocale(): Locale {
    return this.locale;
  }

  setLocale(next: Locale): boolean {
    if (!SUPPORTED_LOCALES.includes(next)) return false;
    if (this.locale === next) return false;
    this.locale = next;
    for (const fn of this.listeners) fn(next);
    return true;
  }

  onLocaleChange(listener: LocaleListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  register(locale: Locale, entries: Readonly<LocaleDictionary>): void {
    Object.assign(this.dicts[locale], entries);
  }

  hasKey(key: string, locale: Locale = this.locale): boolean {
    return Object.prototype.hasOwnProperty.call(this.dicts[locale], key);
  }

  keys(locale: Locale = this.locale): string[] {
    return Object.keys(this.dicts[locale]);
  }

  raw(key: string, locale: Locale = this.locale): string | undefined {
    const text = this.dicts[locale][key];
    return text && locale === PINYIN_LOCALE ? toPinyin(text) : text;
  }

  term(id: GlossaryId, locale: Locale = this.locale): string {
    return lookupTerm(id, locale);
  }

  t(
    key: string,
    params?: TranslationParams,
    locale: Locale = this.locale,
  ): string {
    const template = this.dicts[locale][key] ?? this.dicts["zh-CN"][key] ?? key;
    return resolveTemplate(template, locale, params);
  }
}

export const i18n = new I18nEngine();

export const getLocale = (): Locale => i18n.getLocale();
export const setLocale = (next: Locale): boolean => i18n.setLocale(next);
export const onLocaleChange = (listener: LocaleListener): (() => void) =>
  i18n.onLocaleChange(listener);
export const term = (id: GlossaryId, locale?: Locale): string =>
  i18n.term(id, locale);
export const t = (
  key: string,
  params?: TranslationParams,
  locale?: Locale,
): string => i18n.t(key, params, locale);
