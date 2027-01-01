import { cipherDisplayText } from "./locales/caesar/cipher.ts";
import { literaryText } from "./locales/lzh/prose.ts";
import { plainText } from "./locales/plain/prose.ts";
import { periodText } from "./locales/jindai/prose.ts";
import { resolveTemplate } from "./engine.ts";
import { CONTENT as KANA_CONTENT } from "./locales/ja-Kana/content.ts";
import { CONTENT as JA_CONTENT } from "./locales/ja-JP/content.ts";
import { CONTENT as KO_CONTENT } from "./locales/ko-KR/content.ts";
import { CONTENT as FR_CONTENT } from "./locales/fr-FR/content.ts";
import { CONTENT as ANG_CONTENT } from "./locales/ang/content.ts";
import { CONTENT as SIVI_CONTENT } from "./locales/sivi/content.ts";
import {
  CAESAR_LOCALE,
  JINDAI_LOCALE,
  KATAKANA_LOCALE,
  PINYIN_LOCALE,
  PLAIN_LOCALE,
  SIVI_LOCALE,
  type Locale,
  type LocaleDictionary,
  type TranslationParams,
} from "./types.ts";

const PINYIN_SIGNS = {
  GATE: "MÉN",
  GARDEN: "Huāyuán",
  "FIRST GARDEN": "Dì yī yuán",
  "SECOND GARDEN": "Dì èr yuán",
  "GLASS TERRACE": "Bōli Jiēdì",
  CONSERVATORY: "Wēnshì",
  "BELL CANOPY": "Fēnglíng Shùguān",
  "FINAL BLOOM": "Zhōngmò zhī Huā",
  "ABYSSAL OUTPOST": "Yuāntiě Qiánshào",
  "ABYSSAL FOUNDRY": "Jíyuān Zhùxīn Diàn",
  UNRECORDED: "Wèi jìlù",
  "UNRECORDED SOVEREIGN": "Wèi jìlù de Wángnǚ",
};

const catalogs: Partial<Record<Locale, Readonly<LocaleDictionary>>> = {
  "ja-JP": JA_CONTENT,
  [KATAKANA_LOCALE]: KANA_CONTENT,
  "ko-KR": KO_CONTENT,
  "fr-FR": FR_CONTENT,
  ang: ANG_CONTENT,
  [SIVI_LOCALE]: SIVI_CONTENT,
  [PINYIN_LOCALE]: PINYIN_SIGNS,
};

/** Adapt display text while retaining the source dialogue and gameplay branches. */
export function localizeText(
  source: string,
  locale: Locale,
  params?: TranslationParams,
): string {
  if (locale === CAESAR_LOCALE)
    return resolveTemplate(cipherDisplayText(source), locale, params);
  if (locale === "lzh")
    return resolveTemplate(literaryText(source), locale, params);
  if (locale === JINDAI_LOCALE)
    return resolveTemplate(periodText(source), locale, params);
  if (locale === PLAIN_LOCALE)
    return resolveTemplate(plainText(source), locale, params);
  const catalog = catalogs[locale];
  const translated =
    catalog && Object.hasOwn(catalog, source) ? catalog[source] : source;
  return resolveTemplate(translated, locale, params);
}
