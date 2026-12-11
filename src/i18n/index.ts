import { i18n } from "./engine.ts";
import { CORE_EN_US } from "./locales/en-US/core.ts";
import { CORE_ZH_CN } from "./locales/zh-CN/core.ts";

i18n.register("zh-CN", CORE_ZH_CN);
i18n.register("en-US", CORE_EN_US);

export {
  I18nEngine,
  detectBrowserLocale,
  getLocale,
  i18n,
  normalizeLocale,
  onLocaleChange,
  resolveTemplate,
  setLocale,
  t,
  term,
} from "./engine.ts";
export {
  GLOSSARY,
  GLOSSARY_IDS,
  lookupTerm,
  type GlossaryId,
} from "./glossary.ts";
export { CORE_EN_US } from "./locales/en-US/core.ts";
export { CORE_ZH_CN } from "./locales/zh-CN/core.ts";
export {
  SUPPORTED_LOCALES,
  type GlossaryDomain,
  type GlossaryEntry,
  type Locale,
  type LocaleDictionary,
  type LocaleListener,
  type TranslationParams,
} from "./types.ts";
