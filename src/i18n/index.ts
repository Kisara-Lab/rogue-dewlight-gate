import { cipherDisplayText } from "./locales/caesar/cipher.ts";
import { i18n } from "./engine.ts";
import { MESSAGES as MESSAGES_PLAIN } from "./locales/plain/messages.ts";
import { MESSAGES as MESSAGES_ANG } from "./locales/ang/messages.ts";
import { MESSAGES as MESSAGES_SIVI } from "./locales/sivi/messages.ts";
import {
  CAESAR_LOCALE,
  JINDAI_LOCALE,
  KATAKANA_LOCALE,
  MIRROR_LOCALE,
  PINYIN_LOCALE,
  PLAIN_LOCALE,
  SIVI_LOCALE,
  SUPPORTED_LOCALES,
  LOCALE_LABELS,
} from "./types.ts";
import { periodMessages } from "./locales/jindai/messages.ts";
import { literaryMessages } from "./locales/lzh/messages.ts";
import { MESSAGES as MESSAGES_KANA } from "./locales/ja-Kana/messages.ts";
import { MESSAGES as MESSAGES_JA } from "./locales/ja-JP/messages.ts";
import { MESSAGES as MESSAGES_KO } from "./locales/ko-KR/messages.ts";
import { MESSAGES as MESSAGES_FR } from "./locales/fr-FR/messages.ts";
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
const englishMessages = {
  ...CORE_EN_US,
  ...UI_EN_US,
  ...COMBAT_EN_US,
  ...TOWN_EN_US,
  ...CODEX_EN_US,
  ...RUNTIME_EN_US,
};
i18n.register("en-US", englishMessages);
i18n.register(
  CAESAR_LOCALE,
  Object.fromEntries(
    Object.entries(englishMessages).map(([key, value]) => [
      key,
      key.startsWith("lang.") && Object.hasOwn(LOCALE_LABELS, key.slice(5))
        ? value
        : cipherDisplayText(value),
    ]),
  ),
);
i18n.register("ja-JP", MESSAGES_JA);
i18n.register(KATAKANA_LOCALE, MESSAGES_KANA);
i18n.register("ko-KR", MESSAGES_KO);
i18n.register("fr-FR", MESSAGES_FR);
const chineseMessages = {
  ...CORE_ZH_CN,
  ...UI_ZH_CN,
  ...COMBAT_ZH_CN,
  ...TOWN_ZH_CN,
  ...CODEX_ZH_CN,
  ...RUNTIME_ZH_CN,
};
i18n.register(MIRROR_LOCALE, {
  ...chineseMessages,
  "lang.switchedToast": "已切换为镜像中文。",
});
i18n.register("lzh", literaryMessages(chineseMessages));
i18n.register(JINDAI_LOCALE, periodMessages(chineseMessages));

i18n.register("ang", MESSAGES_ANG);
i18n.register(SIVI_LOCALE, MESSAGES_SIVI);
i18n.register(PLAIN_LOCALE, MESSAGES_PLAIN);
// Use the original script. Readings are computed only when this locale is used.
i18n.register(PINYIN_LOCALE, {
  ...chineseMessages,
  "meta.documentTitle": "{{term:dewlight-gate}}",
  "meta.brandSub": "Màoxiǎn / Chénlù / Mén",
  "title.eyebrow": "Yī chǎng xiǎo màoxiǎn · 01",
  "pause.eyebrow": "Xiē yī xiē",
  "end.eyebrow": "Qīngchén jìde",
  "codex.ui.eyebrow": "{{term:codex-title}}",
  "codex.ui.searchPlaceholder": "Sōusuǒ…",
  "boon.eyebrow": "Chénlù Zhùfú · Xuǎnzé yī fèn gòuzhù",
  "princess.eyebrow": "Jīnglíng Wángnǚ · Yǐncáng shǒulǐng jiànglín",
  "cinema.mirrorEyebrow": "Guānjiàn yíwù · Xīngqióng xìnwù rùshǒu",
  "townModal.eyebrow": "Chénwù Yìzhèn · {{term:sivi}} biānzhèn",
  "lang.switchedToast": "Yǐ qiēhuàn wéi Hànyǔ Pīnyīn.",
  "lang.zh-CN": "Jiǎntǐ Zhōngwén",
  "lang.ja-JP": "Nihongo",
  "lang.lzh": "Wényánwén",
  "lang.zh-CN-x-jindai": "Jìndài Báihuàwén",
});
const moreLanguages = {
  "zh-CN": "其他语言",
  "en-US": "Other languages",
  "ja-JP": "その他の言語",
  "ko-KR": "기타 언어",
  "fr-FR": "Autres langues",
  lzh: "他語",
  [JINDAI_LOCALE]: "其餘語文",
  ang: "Oþre spræca",
  [SIVI_LOCALE]: "Avar Lera",
  [PLAIN_LOCALE]: "别的语言",
  [PINYIN_LOCALE]: "Qítā yǔyán",
  [CAESAR_LOCALE]: cipherDisplayText("Other languages"),
  [KATAKANA_LOCALE]: "ソノタノ ゲンゴ",
  [MIRROR_LOCALE]: "其他语言",
};
for (const locale of SUPPORTED_LOCALES) {
  i18n.register(locale, {
    "lang.more": moreLanguages[locale],
    "lang.ja-Kana":
      locale === "ang" || locale === SIVI_LOCALE
        ? "Katakana"
        : LOCALE_LABELS[KATAKANA_LOCALE],
    "lang.zh-CN-x-mirror":
      locale === PINYIN_LOCALE
        ? "Jìngxiàng Zhōngwén"
        : locale === "ang"
          ? "Sceaweres Sina spræc"
          : locale === SIVI_LOCALE
            ? "Mir Sina Lera"
            : LOCALE_LABELS[MIRROR_LOCALE],
    "lang.en-x-caesar6": LOCALE_LABELS[CAESAR_LOCALE],
    "lang.cn-pinyin": LOCALE_LABELS[PINYIN_LOCALE],
    "lang.zh-CN-x-plain":
      locale === PINYIN_LOCALE
        ? "Chūjí Zhōngwén Shuǐpíng"
        : locale === "ang"
          ? "Eaþe Sina spræc"
          : locale === SIVI_LOCALE
            ? "Len Sina Lera"
            : LOCALE_LABELS[PLAIN_LOCALE],
    "lang.ang": LOCALE_LABELS.ang,
    "lang.art-x-sivi": LOCALE_LABELS[SIVI_LOCALE],
  });
}

i18n.register(KATAKANA_LOCALE, {
  "lang.ang": "コエイゴ",
  "lang.art-x-sivi": "シーヴィゴ",
  "lang.cn-pinyin": "ピンイン",
  "lang.zh-CN-x-plain": "ショキュウチュウゴクゴ",
  "lang.zh-CN-x-mirror": "カガミモジ",
});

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
  CAESAR_LOCALE,
  JINDAI_LOCALE,
  KATAKANA_LOCALE,
  MIRROR_LOCALE,
  PINYIN_LOCALE,
  PLAIN_LOCALE,
  languageTag,
  SIVI_LOCALE,
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  usesChineseSource,
  type GlossaryDomain,
  type GlossaryEntry,
  type Locale,
  type LocaleDictionary,
  type LocaleListener,
  type TranslationParams,
} from "./types.ts";
