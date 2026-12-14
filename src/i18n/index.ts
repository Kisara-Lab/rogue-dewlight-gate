import { i18n } from "./engine.ts";
import { CODEX_EN_US } from "./locales/en-US/codex.ts";
import { COMBAT_EN_US } from "./locales/en-US/combat.ts";
import { CORE_EN_US } from "./locales/en-US/core.ts";
import { RUNTIME_EN_US } from "./locales/en-US/runtime.ts";
import { TOWN_EN_US } from "./locales/en-US/town.ts";
import { UI_EN_US } from "./locales/en-US/ui.ts";
import { CODEX_ZH_CN } from "./locales/zh-CN/codex.ts";
import { COMBAT_ZH_CN } from "./locales/zh-CN/combat.ts";
import { CORE_ZH_CN } from "./locales/zh-CN/core.ts";
import { RUNTIME_ZH_CN } from "./locales/zh-CN/runtime.ts";
import { TOWN_ZH_CN } from "./locales/zh-CN/town.ts";
import { UI_ZH_CN } from "./locales/zh-CN/ui.ts";

i18n.register("zh-CN", CORE_ZH_CN);
i18n.register("zh-CN", UI_ZH_CN);
i18n.register("zh-CN", COMBAT_ZH_CN);
i18n.register("zh-CN", TOWN_ZH_CN);
i18n.register("zh-CN", CODEX_ZH_CN);
i18n.register("zh-CN", RUNTIME_ZH_CN);
i18n.register("en-US", CORE_EN_US);
i18n.register("en-US", UI_EN_US);
i18n.register("en-US", COMBAT_EN_US);
i18n.register("en-US", TOWN_EN_US);
i18n.register("en-US", CODEX_EN_US);
i18n.register("en-US", RUNTIME_EN_US);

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
export {
  encodeLog,
  formatLogEntry,
  tBoonName,
  tBoonSummary,
  tBoonTag,
  tBossName,
  tCreatureName,
  tCreatureRole,
  tCreatureWeakness,
  tEliteName,
  tEliteSummary,
  tEliteWeakness,
  tPrismName,
  tRegionName,
  tRepTierLabel,
  tRoomName,
  tSkillName,
  tSynergyName,
  tSynergySummary,
  tTownDistrictName,
} from "./helpers.ts";
export { CODEX_EN_US } from "./locales/en-US/codex.ts";
export { COMBAT_EN_US } from "./locales/en-US/combat.ts";
export { CORE_EN_US } from "./locales/en-US/core.ts";
export { RUNTIME_EN_US } from "./locales/en-US/runtime.ts";
export { TOWN_EN_US } from "./locales/en-US/town.ts";
export { UI_EN_US } from "./locales/en-US/ui.ts";
export { CODEX_ZH_CN } from "./locales/zh-CN/codex.ts";
export { COMBAT_ZH_CN } from "./locales/zh-CN/combat.ts";
export { CORE_ZH_CN } from "./locales/zh-CN/core.ts";
export { RUNTIME_ZH_CN } from "./locales/zh-CN/runtime.ts";
export { TOWN_ZH_CN } from "./locales/zh-CN/town.ts";
export { UI_ZH_CN } from "./locales/zh-CN/ui.ts";
export {
  tLandmark,
  tNpcName,
  tPortalLabel,
  tRepSummary,
  tScryLabel,
  tShopItem,
  tTownBounty,
  tTownIntel,
  tTownLoot,
} from "./town-text.ts";
export {
  SUPPORTED_LOCALES,
  type GlossaryDomain,
  type GlossaryEntry,
  type Locale,
  type LocaleDictionary,
  type LocaleListener,
  type TranslationParams,
} from "./types.ts";
