import {
  activeSynergies,
  BOONS,
  pickBoonChoices,
  SYNERGIES,
  type BoonDef,
  type BoonId,
} from "../boons.ts";
import { encodeLog, t, tBoonName, tBoonSummary, tSynergyName, tSynergySummary } from "../i18n/index.ts";
import type { Save } from "../state.ts";
import { app, persist, render, syncBgm, toast } from "./app-state.ts";

/** Pure seed calculation for deterministic boon offerings. */
export function computeBoonSeedFrom(
  save: Pick<Save, "clearedBosses" | "beads">,
  boonOfferCount: number,
  seedOffset = 0,
): number {
  return (
    save.clearedBosses.length * 31 +
    save.beads.length +
    boonOfferCount * 17 +
    seedOffset
  );
}

export function computeBoonSeed(seedOffset = 0): number {
  return computeBoonSeedFrom(app.save, app.boonOfferCount, seedOffset);
}

/** Pure helper finding an eligible missing synergy partner boon to inject on a town fuse roll. */
export function resolveSynergyFuseCandidate(
  ownedBoons: readonly BoonId[],
  choices: readonly Pick<BoonDef, "id">[],
): BoonId | undefined {
  if (!choices.length) return undefined;
  const owned = new Set(ownedBoons);
  return Object.values(SYNERGIES)
    .flatMap((syn) => {
      const [a, b] = syn.requires;
      if (owned.has(a) && !owned.has(b)) return [b];
      if (owned.has(b) && !owned.has(a)) return [a];
      return [];
    })
    .find((id) => !choices.some((c) => c.id === id));
}

export function offerBoon(
  seedOffset = 0,
  opts?: { exactSeed?: number },
) {
  app.pendingBoonFuse = false;
  const resolvedSeed =
    opts?.exactSeed !== undefined
      ? opts.exactSeed
      : computeBoonSeed(seedOffset);
  app.activeBoonSeed = resolvedSeed;
  const choices = pickBoonChoices(app.save.boons, resolvedSeed, 3);
  if (app.save.town?.boonFuse && choices.length > 0) {
    const synergyCandidate = resolveSynergyFuseCandidate(app.save.boons, choices);
    if (synergyCandidate) {
      app.pendingBoonFuse = true;
      choices[0] = BOONS[synergyCandidate];
      toast(t("toast.boonFuse"));
    }
  }
  if (!choices.length) {
    if (app.save.town?.boonFuse) {
      app.save.town.boonFuse = false;
    }
    app.pendingBoonFuse = false;
    if (app.save.pendingBoonSeeds?.length) {
      const idx =
        app.activeBoonSeed !== null
          ? app.save.pendingBoonSeeds.indexOf(app.activeBoonSeed)
          : -1;
      if (idx >= 0) app.save.pendingBoonSeeds.splice(idx, 1);
      else app.save.pendingBoonSeeds.shift();
    }
    app.activeBoonSeed = null;
    persist();
    if (app.scene) {
      app.scene.hp = app.scene.maxHp;
      app.scene.energy = 100;
      app.scene.spawnFloatText(t("float.allBoons"), app.scene.x, app.scene.y - 82, "#ffeaa7");
    }
    app.sfx.play("boon");
    toast(t("toast.allBoonsFull"));
    return;
  }
  app.boonOfferCount++;
  app.boonChoices = choices;
  app.scene?.clearInput();
  app.sfx.play("boon");
  syncBgm(0);
  render();
}

export function chooseBoon(id: BoonId) {
  if (!app.boonChoices?.some((c) => c.id === id)) return;
  const save = app.save;
  const prevSynergies = new Set(activeSynergies(save.boons).map((s) => s.id));
  if (!save.boons.includes(id)) save.boons.push(id);
  if (app.pendingBoonFuse && save.town) {
    save.town.boonFuse = false;
  }
  app.pendingBoonFuse = false;
  if (save.pendingBoonSeeds?.length) {
    const idx =
      app.activeBoonSeed !== null
        ? save.pendingBoonSeeds.indexOf(app.activeBoonSeed)
        : -1;
    if (idx >= 0) save.pendingBoonSeeds.splice(idx, 1);
    else save.pendingBoonSeeds.shift();
  }
  app.activeBoonSeed = null;
  app.boonChoices = null;
  app.scene?.clearInput();
  if (id === "dew-vitality" && app.scene) {
    app.scene.hp = Math.min(app.scene.maxHp, app.scene.hp + 1);
  }
  const def = BOONS[id];
  const unlocked = activeSynergies(save.boons).filter(
    (s) => !prevSynergies.has(s.id),
  );
  if (app.scene) {
    app.scene.spawnFloatText(
      `✧ ${tBoonName(def.id, def.name)}`,
      app.scene.x,
      app.scene.y - 82,
      def.accent,
    );
    if (unlocked.length) {
      app.scene.spawnFloatText(
        t("float.synergyUnlock", {
          name: tSynergyName(unlocked[0].id, unlocked[0].name),
        }),
        app.scene.x,
        app.scene.y - 112,
        unlocked[0].accent,
      );
    }
  }
  if (unlocked.length) {
    app.sfx.play("synergy");
    const namesText = unlocked
      .map((s) => `「${tSynergyName(s.id, s.name)}」`)
      .join(" ");
    const synSummary = tSynergySummary(unlocked[0].id, unlocked[0].summary);
    const entry = encodeLog("log.synergy", {
      synId: unlocked[0].id,
      names: unlocked[0].name,
      summary: unlocked[0].summary,
    });
    if (!save.logs.includes(entry)) save.logs.push(entry);
    toast(t("toast.synergyAwakened", { names: namesText, summary: synSummary }));
  } else {
    app.sfx.play("boon");
    toast(
      t("toast.boonPicked", {
        name: tBoonName(def.id, def.name),
        summary: tBoonSummary(def.id, def.summary),
      }),
    );
  }
  const logEntry = encodeLog("log.boon", {
    boonId: def.id,
    name: def.name,
    summary: def.summary,
  });
  if (!save.logs.includes(logEntry)) save.logs.push(logEntry);
  if (app.gradeBanner && app.gradeBanner.until > performance.now()) {
    app.gradeBanner.until = Math.max(app.gradeBanner.until, performance.now() + 2600);
  } else {
    app.gradeBanner = null;
  }
  persist();
  syncBgm(0);
  if (save.pendingBoonSeeds?.length) {
    offerBoon(0, { exactSeed: save.pendingBoonSeeds[0] });
    return;
  }
  render();
}
