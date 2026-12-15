import { gateOpenForSave, type BossId } from "../content/bosses.ts";
import type { CreatureKind } from "../content/creatures.ts";
import type { EliteKind } from "../content/elites.ts";
import type { Save } from "../state.ts";
import { hasSiviStarSignet } from "../town/reputation.ts";

/** Canonical unlock and counter rules shared between ZH and EN Codex builders. */
export function codexCreatureRule(save: Save, kind: CreatureKind) {
  const count = save.bestiary[kind] ?? 0;
  return { count, unlocked: count > 0 };
}

export function codexEliteRule(save: Save, kind: EliteKind) {
  const count = save.bestiary[`elite:${kind}`] ?? 0;
  return { count, unlocked: count > 0 };
}

export function codexBossRule(save: Save, id: BossId, started: boolean) {
  const cleared = save.clearedBosses.includes(id);
  const count = save.bestiary[`boss:${id}`] ?? (cleared ? 1 : 0);
  const unlocked = cleared || count > 0;
  return {
    cleared,
    count,
    unlocked,
    canRematch: started && cleared,
  };
}

export function codexPrincessRule(save: Save, started: boolean) {
  const count = save.bestiary["boss:elf-princess"] ?? 0;
  const unlocked = count > 0;
  return {
    count,
    unlocked,
    canRematch: started && unlocked,
  };
}

export function codexMorgaRule(save: Save) {
  const cleared = save.outlandSeal === true;
  const count = save.bestiary["boss:morga"] ?? (cleared ? 1 : 0);
  return {
    cleared,
    count,
    unlocked: cleared || count > 0,
  };
}

export function codexWestAssassinRule(save: Save) {
  const defeated =
    save.town?.westAssassinDefeated === true ||
    (save.bestiary["boss:west-assassin"] ?? 0) > 0;
  const encountered =
    (save.town?.westAssassinEncounters ?? 0) > 0 || defeated;
  const count = save.bestiary["boss:west-assassin"] ?? (defeated ? 1 : 0);
  const bestParries = save.town?.westAssassinBestParries ?? 0;
  return {
    encountered,
    defeated,
    bestParries,
    count,
    unlocked: encountered,
  };
}

export function codexGardenRule(save: Save, roomIdx: number, started: boolean) {
  const canWarp = started && (roomIdx === 0 || gateOpenForSave(save, roomIdx - 1));
  return {
    unlocked: true,
    canWarp,
    warpTarget: String(roomIdx),
  };
}

export function codexOutlandRule(save: Save) {
  const entered = save.outlandGateUnlocked === true;
  const sealed = save.outlandSeal === true;
  return {
    unlocked: entered || sealed,
    entered,
    sealed,
  };
}

export function codexSkyGateOwned(save: Save) {
  const hasPrincess = (save.bestiary["boss:elf-princess"] ?? 0) > 0;
  const hasSeal = save.outlandSeal === true;
  return {
    hasPrincess,
    hasSeal,
    owned: hasPrincess && hasSeal,
    anyMark: hasPrincess || hasSeal,
  };
}

export function codexTownLandmarkUnlocked(save: Save): boolean {
  return (
    !!save.town?.gateOpened ||
    (save.town?.discoveredSpots?.length ?? 0) > 0 ||
    (save.town?.gateSlams ?? 0) > 0
  );
}

export function codexSignetLandmarkRule(save: Save) {
  const owned = hasSiviStarSignet(save);
  const unlocked =
    owned ||
    (save.town?.reputation ?? 0) >= 10 ||
    (save.town?.intelItems.length ?? 0) + (save.town?.soldIntel.length ?? 0) > 0;
  return { owned, unlocked };
}

export function codexDuelLandmarkRule(save: Save) {
  const owned = save.town?.rolandDuelWon === true;
  const unlocked =
    owned ||
    save.town?.captainRepelled === true ||
    (save.town?.wantedPeak ?? 0) > 0 ||
    (save.town?.intelStance !== undefined && save.town.intelStance !== "none");
  return { owned, unlocked };
}

export function normalizeCodexArtKey(artKey: string): string {
  return artKey.replace(/^(boss|elite|boon|chronicle|skill):/, "");
}
