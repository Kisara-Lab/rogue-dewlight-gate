import type { CodexEntry } from "../codex-data.ts";
import { localizeText } from "../i18n/localized-content.ts";
import { PINYIN_LOCALE, type Locale } from "../i18n/types.ts";
import { wordNotesSearch } from "./word-notes.ts";

export function localizeCodexEntry(
  entry: CodexEntry,
  locale: Locale,
): CodexEntry {
  const tx = (text: string) => localizeText(text, locale);
  const translated: CodexEntry = {
    ...entry,
    title: tx(entry.title),
    subtitle: tx(entry.subtitle),
    tag: tx(entry.tag),
    faction: entry.faction && tx(entry.faction),
    summary: tx(entry.summary),
    tactics: tx(entry.tactics),
    lore: tx(entry.lore),
    chronicle: entry.chronicle?.map(tx),
    quote: entry.quote && {
      text: tx(entry.quote.text),
      source: tx(entry.quote.source),
    },
    lyrics: entry.lyrics?.map((verse) => verse.map(tx)),
    stats: entry.stats.map((stat) => ({
      ...stat,
      label: tx(stat.label),
      value: tx(stat.value),
    })),
    action: entry.action && { ...entry.action, label: tx(entry.action.label) },
  };
  translated.searchText = [
    entry.searchText,
    wordNotesSearch(entry.id, locale),
    translated.title,
    translated.subtitle,
    translated.tag,
    translated.faction,
    translated.summary,
    translated.tactics,
    translated.lore,
    ...(translated.chronicle ?? []),
    translated.quote?.text,
    translated.quote?.source,
    ...(translated.lyrics?.flat() ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (locale === PINYIN_LOCALE) {
    // A name can be entered continuously, without spaces, tones or syllable separators.
    translated.searchText += " " + translated.searchText.replace(/[ '’]/g, "");
  }
  return translated;
}
