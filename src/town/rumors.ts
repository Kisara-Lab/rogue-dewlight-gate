import { encodeLog, getLocale, t } from "../i18n/index.ts";
import type { Locale } from "../i18n/types.ts";
import type { Save } from "../state.ts";

export interface TownRumorEntry {
  id: string;
  logEntry: string;
  text: string;
}

export function pickTownRumorEntry(
  save: Save,
  loc: Locale = getLocale(),
): TownRumorEntry {
  const town = save.town;
  const ids: string[] = [];
  if ((town?.wantedPeak ?? 0) >= 3) ids.push("wanted3");
  if (town?.bellRung) ids.push("bell");
  if (town?.manholeOpened || town?.sewerGrateOpened) ids.push("sewer");
  if (save.outlandSeal) ids.push("outland");
  if (save.moonMirror) ids.push("mirror");
  ids.push("vanguard", "kitchen");

  const isUnread = (id: string) => {
    const key = `town.rumor.${id}`;
    const encoded = encodeLog(key);
    const zh = t(key, undefined, "zh-CN");
    const en = t(key, undefined, "en-US");
    return (
      !save.logs.includes(encoded) &&
      !save.logs.includes(zh) &&
      !save.logs.includes(en)
    );
  };

  const chosenId = ids.find(isUnread) ?? ids[0];
  const key = `town.rumor.${chosenId}`;
  return {
    id: chosenId,
    logEntry: encodeLog(key),
    text: t(key, undefined, loc),
  };
}

export function pickTownRumor(save: Save): string {
  return pickTownRumorEntry(save, getLocale()).text;
}
