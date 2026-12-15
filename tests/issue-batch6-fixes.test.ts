import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fresh, parseSave } from "../src/state.ts";
import { BOON_IDS } from "../src/boons.ts";
import { buildCodexEntries, filterCodexEntries } from "../src/codex-data.ts";
import { codexSpecimenSvg } from "../src/codex-art.ts";
import { elvenGateInspectionText } from "../src/elven-gate.ts";
import { encodeLog, formatLogEntry, setLocale } from "../src/i18n/index.ts";
import { buildHudMarkup, continueLocationName } from "../src/game/hud.ts";
import {
  OUTLAND_B1_Y,
  OUTLAND_B2_Y,
  OUTLAND_SHAFT,
  outlandFloorAt,
} from "../src/outland-level.ts";
import { bindElvenPrincess, createElvenPrincess } from "../src/princess.ts";
import { TownController } from "../src/town/controller.ts";
import { isTownDyeActive, purchaseTownItem } from "../src/town/economy.ts";
import { syncEtiquetteOnLocation } from "../src/town/etiquette.ts";
import { isNearTownGate, TOWN_CLIFF_Y, TOWN_STREET_Y } from "../src/town/level.ts";
import { createTownStealthState, stepClocktowerScry } from "../src/town/stealth.ts";
import {
  applyHeroStrikeToTown,
  bindTownCombatant,
  createTownWantedState,
  setWantedLevel,
  startLookoutDuel,
  stepTownCombat,
  townUnitLabel,
} from "../src/town/wanted.ts";
import {
  createWestAssassinState,
  resolveWestAssassinHeroSlain,
} from "../src/town/west-assassin.ts";
import { readRuntimeSources } from "./_runtime-sources.ts";

const root = path.resolve(import.meta.dirname, "..");
const mainSrc = readRuntimeSources(root);

function withLocale<T>(loc: "zh-CN" | "en-US", fn: () => T): T {
  const prev = setLocale(loc);
  try {
    return fn();
  } finally {
    setLocale(prev);
  }
}

function makeHudInput(overrides: Record<string, unknown> = {}): Parameters<typeof buildHudMarkup>[0] {
  return {
    mode: "pause",
    tab: "旅程",
    save: fresh(),
    stored: fresh(),
    storageOK: true,
    saveCorrupted: false,
    saveStale: false,
    selectedDifficulty: "normal",
    muted: false,
    volume: 0.7,
    bgmVolume: 0.7,
    reduced: false,
    gpuTier: "dream",
    gpuBusy: false,
    toastText: "",
    toastUntil: 0,
    nowReal: 1000,
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    gradeBanner: null,
    codex: {
      category: "all",
      selectedId: "",
      query: "",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    codexEntries: [],
    currentTrackTitle: "Title",
    gateOpen: () => true,
    requiredBoss: () => undefined,
    elapsed: 12,
    hp: 5,
    maxHp: 5,
    energy: 100,
    scene: {
      started: true,
      x: 100,
      region: 0,
      hp: 5,
      maxHp: 5,
      energy: 100,
      clock: 10,
      dashAt: -999,
      healAt: -999,
      riposteUntil: -999,
      dewShield: 0,
      snared: false,
      snareRemaining: 0,
      stunned: false,
      stunRemaining: 0,
      chilled: false,
      frozen: false,
      freezeRemaining: 0,
      freezeStruggleCount: 0,
      arena: false,
      inEncounter: false,
      activeArenaBoss: undefined,
      princess: null,
      morga: null,
      princessTrailPct: 100,
      bossTrailPct: () => 100,
      townWantedHud: null,
      townDuelHud: null,
      townAssassinHud: null,
      townSuspicion: null,
      townScry: null,
      townEquipmentHud: null,
      townPlane: "exterior",
      killStreak: 0,
      streakActive: false,
      lastRoom: 0,
      roomBannerIndex: 0,
      roomBannerAt: -999,
      encounterStatus: "",
      encounterCleared: 0,
      guideEnabled: true,
      guideChangedAt: -999,
      guideObjective: {
        id: "town-free",
        x: -200,
        y: TOWN_STREET_Y,
        room: 0,
        order: 0,
        title: "Town Free Roam",
        detail: "Explore",
      },
      nextGuideStep: "",
      lensObjective: null,
      training: false,
      totalBeads: 20,
      stats: { dashCooldown: 0.7, bindCost: 25, maxAirJumps: 1 },
      skillSlots: [],
    },
    ...overrides,
  } as Parameters<typeof buildHudMarkup>[0];
}

test("#92-1 & #92-2 & #92-4 & #92-5 & #92-6 & #92-8 & #92-补充: batch 6 regression checks", () => {
  // #92-1 returnToCheckpoint restores save.clearedEncounters
  assert.match(
    mainSrc,
    /export function returnToCheckpoint\(this: JourneySceneContext\)\s*\{[\s\S]{0,600}(?:app\.)?save\.clearedEncounters\?\.includes\(a\.id\)\)\s*\{\s*this\.encountered\.add\(a\.id\);\s*this\.encounterCleared\.add\(a\.id\);\s*continue;/,
  );
  // #92-2 activeBoonSeed tracked and removed from pendingBoonSeeds
  assert.match(mainSrc, /(?:app\.)?activeBoonSeed = resolvedSeed;/);
  assert.match(mainSrc, /save\.pendingBoonSeeds\.indexOf\((?:app\.)?activeBoonSeed\)/);
  // #92-3 plainDigit on both moonDeerDialog and townDialog
  assert.match(mainSrc, /if\s*\(\s*plainDigit\s*&&\s*activeNode\?\.choices\?\.length[\s\S]{0,120}(?:app\.)?moonDeerDialog/);
  assert.match(mainSrc, /if\s*\(\s*plainDigit\s*&&\s*activeNode\?\.choices\?\.length[\s\S]{0,120}(?:app\.)?townDialog\.state/);
  // #92-4 .save-stale-banner included in incremental patch list
  assert.match(mainSrc, /"\.grade-banner",\s*"\.save-stale-banner",/);

  // #92-5 boss:west-assassin bestiary count is 1 rather than best parries 20
  const s = fresh();
  s.town!.westAssassinDefeated = true;
  s.town!.westAssassinBestParries = 20;
  s.bestiary["boss:west-assassin"] = 1;
  withLocale("zh-CN", () => {
    const entries = buildCodexEntries(s, { started: true, previewTrack: null, maxAirJumps: 1 });
    const entry = entries.find((e) => e.id === "boss:west-assassin");
    assert.equal(entry?.count, 1);
  });

  // #92-6 resolveWestAssassinHeroSlain keeps slainFlashUntil positive for 0.55s after reset
  const w = createWestAssassinState();
  const res = resolveWestAssassinHeroSlain(w, 10, fresh());
  assert.ok(res && w.slainFlashUntil > 10.4);

  // #92-8 continueLocationName distinguishes sewer and manor planes
  const sewerSave = fresh();
  sewerSave.position = { x: -3350, y: 1640 };
  sewerSave.town!.plane = "sewer";
  withLocale("zh-CN", () => {
    assert.match(continueLocationName(sewerSave), /暗渠/);
  });

  // #92-补充 EN chronicles produce distinct SVGs matching ZH art keys
  const zhChronicles = withLocale("zh-CN", () =>
    buildCodexEntries(fresh(), {
      started: false,
      previewTrack: null,
      maxAirJumps: 1,
    }).filter((e) => e.category === "chronicles"),
  );
  withLocale("en-US", () => {
    const enEntries = buildCodexEntries(fresh(), {
      started: false,
      previewTrack: null,
      maxAirJumps: 1,
    });
    const enChronicles = enEntries.filter((e) => e.category === "chronicles");
    assert.equal(enChronicles.length, zhChronicles.length);
    const svgs = new Set(enChronicles.map((e) => codexSpecimenSvg({ ...e, unlocked: true })));
    assert.equal(svgs.size, zhChronicles.length);
  });
});

test("#91-1..10 & #99-1..3: combat, bestiary, logs, scry spot params", () => {
  // #91-6 bindElvenPrincess does not shorten a longer parry recover window
  const pr = createElvenPrincess({
    id: "princess",
    encounterId: "room-5-ambush-1",
    x: 1500,
    y: 1100,
    arena: { left: 1000, right: 2000 },
    clock: 10,
  });
  pr.phase = "recover";
  pr.until = 12.2;
  bindElvenPrincess(pr, 10.1, 1.8);
  assert.ok(pr.until >= 12.19);

  // #91-7 & #94-11 & #97-4 & #99-附录 cross-locale logs
  const prismLog = encodeLog("log.notePrism", {
    room: 0,
    prismId: "lens-0-1",
    prismOrder: 1,
    bodyKey: "note.prism0",
  });
  const prismLog0 = encodeLog("log.notePrism", {
    room: 0,
    prismId: "lens-0-0",
    prismOrder: 0,
    bodyKey: "note.prism0",
  });
  assert.notEqual(prismLog, prismLog0);
  assert.match(formatLogEntry(prismLog, "en-US"), /Fern Dew/);
  assert.match(formatLogEntry(prismLog, "zh-CN"), /蕨叶露珠/);

  const morgaLog = encodeLog("log.morgaDefeated");
  assert.match(formatLogEntry(morgaLog, "en-US"), /Morga/);
  const windLog = encodeLog("log.windTrial", { room: 0 });
  assert.match(formatLogEntry(windLog, "en-US"), /Wind Invitation/);
  const info = elvenGateInspectionText(fresh());
  assert.ok(info.logKey.startsWith("elvenGate.summitLog."));
  assert.match(formatLogEntry(encodeLog(info.logKey), "en-US"), /Sky-Gate/);

  // #99-1 legacy boss cleared count defaults to 1 in EN codex
  const legacySave = parseSave(
    JSON.stringify({
      version: 2,
      checkpoint: 1,
      beads: [],
      stones: [0],
      logs: [],
      elapsed: 5,
      lenses: [],
      angles: {},
      trials: [],
      position: null,
      checkpointAt: null,
      boons: [],
      outlandSeal: true,
    }),
  )!;
  withLocale("en-US", () => {
    const enEntries = buildCodexEntries(legacySave, {
      started: false,
      previewTrack: null,
      maxAirJumps: 1,
    });
    assert.equal(enEntries.find((e) => e.id === "boss:dew-crown")?.count, 1);
    assert.equal(enEntries.find((e) => e.id === "boss:morga")?.count, 1);
  });

  // #99-2 explode records elite bestiary
  assert.match(mainSrc, /else if \(ev\.kind === "explode"\)\s*\{[\s\S]*if \(ev\.enemy\.elite\) recordBestiary\((?:app\.)?save, `elite:\$\{ev\.enemy\.elite\}`\);/);

  // #99-3 scry missing mirror identifies carriage spot vs clocktower
  const st = createTownStealthState();
  const ev = stepClocktowerScry(st, 0.016, 10, -5015, TOWN_CLIFF_Y, "exterior", true, fresh());
  assert.equal(ev?.type, "missingMirrorHint");
  assert.equal(ev && ev.type === "missingMirrorHint" ? ev.spot.id : "", "carriage-scry");
  assert.match(mainSrc, /missingMirrorHint[\s\S]*tScryLabel\(ev\.spot\.id, ev\.spot\.label\)/);
});

test("#93 & #94 & #95 & #96 & #97 & #98: town, outland, codex, HUD & combat", () => {
  // #94-1 outlandFloorAt keeps B1 solid immediately left of shaft
  assert.equal(outlandFloorAt(OUTLAND_SHAFT.left - 25, OUTLAND_B1_Y), OUTLAND_B1_Y);
  assert.equal(outlandFloorAt(OUTLAND_SHAFT.left + 10, OUTLAND_B1_Y), OUTLAND_B2_Y);

  // #94-3 east-assist aggression suppression near eastern slope
  const ctrl = new TownController();
  const s = fresh();
  s.clearedBosses = ["dew-crown", "mirror"];
  ctrl.reset("exterior", true, s);
  ctrl.stepAllSystems(0.016, 1.0, -700, TOWN_STREET_Y, false, -999, false, false, s);
  const aggEvents = ctrl.registerAttackSwing(-650, TOWN_STREET_Y, s);
  assert.equal(aggEvents.length, 0);
  assert.equal(ctrl.wantedLevel, 0);

  // #94-4 cellar active only blocks auto-sheath on sewer plane
  const eq = {
    swordDrawn: true,
    lastLeftClickAt: -999,
    leftHeldSec: 0,
    drawnAt: 0,
    sheathNoticeShown: false,
    drawNoticeAt: -999,
  };
  const locExt = syncEtiquetteOnLocation(eq, true, "exterior", 0, false, true);
  assert.equal(locExt.autoSheathed, false);

  // #94-5 isNearTownGate strict < 145
  assert.equal(isNearTownGate(160, 1100, s), false);
  assert.equal(isNearTownGate(120, 1100, s), true);

  // #94-8 morning-mist-town stays unlocked when gate re-locked
  const reLocked = fresh();
  reLocked.town!.gateOpened = false;
  reLocked.town!.discoveredSpots = ["town-gate"];
  withLocale("zh-CN", () => {
    assert.equal(
      buildCodexEntries(reLocked, { started: false, previewTrack: null, maxAirJumps: 1 }).find(
        (e) => e.id === "landmark:morning-mist-town",
      )?.unlocked,
      true,
    );
  });

  // #94-10 filterCodexEntries matches every full title in ZH & EN
  for (const loc of ["zh-CN", "en-US"] as const) {
    withLocale(loc, () => {
      const all = buildCodexEntries(fresh(), { started: false, previewTrack: null, maxAirJumps: 1 });
      for (const e of all) {
        const hits = filterCodexEntries(all, {
          category: e.category,
          query: e.title,
          unlockedOnly: false,
        });
        assert.ok(hits.some((h) => h.id === e.id), `Missing ${e.id} in ${loc} search "${e.title}"`);
      }
    });
  }

  // #94-9 & #95-7 & #98-5 & #98-6 HUD cards, town banner suppression, guide place, wanted 2 hint
  const sHud = fresh();
  sHud.bestGrades = { "room-2-ambush-1": "A", "room-2-ambush-2": "A" };
  withLocale("zh-CN", () => {
    const { markup } = buildHudMarkup(
      makeHudInput({
        mode: "play",
        save: sHud,
        scene: {
          ...makeHudInput().scene!,
          x: -200,
          townWantedHud: { level: 2, fineCost: 8, sewerEscapePct: 0, shopClosed: true },
          lastRoom: 0,
          roomBannerIndex: 0,
          roomBannerAt: 9500,
        },
        nowReal: 9600,
      }),
    );
    assert.equal(markup.includes('class="room-banner"'), false);
    assert.ok(markup.includes("晨雾驿镇"));
    assert.equal(markup.includes("击退罗兰"), false);
  });

  // #95-2 boon-fuse blocked when <=3 unowned boons remain & #98-3 duplicate dye blocked
  const fuseSave = fresh();
  fuseSave.beadCoins = 30;
  fuseSave.boons = [...BOON_IDS.slice(0, BOON_IDS.length - 3)];
  assert.equal(purchaseTownItem(fuseSave, "boon-fuse").ok, false);
  assert.equal(isTownDyeActive(fuseSave, "dye-default"), true);
  assert.equal(purchaseTownItem(fuseSave, "dye-default").ok, false);
  assert.equal(purchaseTownItem(fuseSave, "dye-crimson").ok, true);
  assert.equal(isTownDyeActive(fuseSave, "dye-crimson"), true);
  assert.equal(purchaseTownItem(fuseSave, "dye-crimson").ok, false);

  // #96-2 & #96-3 & #96-5 & #97-5 Wanted bind, boundHits, projectile kill defeatedAt, townUnitLabel
  const wanted = createTownWantedState();
  startLookoutDuel(wanted, 1.0, fresh());
  const roland = wanted.units.find((u) => u.isDuel)!;
  withLocale("en-US", () => {
    assert.match(townUnitLabel(roland), /Roland/);
  });
  const bindRes = bindTownCombatant(wanted, roland.x - 40, roland.y, 1, "exterior", 2.0, 1, fresh());
  assert.equal(bindRes?.extraDealt, 1);
  const strikeRes = applyHeroStrikeToTown(
    wanted,
    { left: roland.x - 30, right: roland.x + 30, top: roland.y - 60, bottom: roland.y + 10 },
    1,
    1,
    "exterior",
    2.1,
    fresh(),
  );
  assert.ok(strikeRes.boundHits >= 1);

  setWantedLevel(wanted, 2, -200, 3.0, fresh());
  const guard = wanted.units.find((u) => !u.isDuel)!;
  guard.hp = 1;
  wanted.projectiles.push({
    id: "ref-1",
    x: guard.x,
    y: guard.y - 26,
    vx: 120,
    vy: 0,
    radius: 10,
    born: 3,
    life: 2,
    reflected: true,
    damage: 2,
    fromLabel: "arrow",
  });
  stepTownCombat(wanted, 0.016, 3.05, guard.x - 200, guard.y, "exterior", fresh());
  assert.equal(guard.phase, "defeated");
  assert.ok(guard.defeatedAt > 0);

  // #98-1 tryStrikeBell 0.35s debounce
  const bellCtrl = new TownController();
  bellCtrl.reset("exterior", true, fresh());
  bellCtrl.stepAllSystems(0.016, 5.0, -4230, 560, false, -999, false, false, fresh());
  assert.equal(bellCtrl.tryStrikeBell(-4230, 560, fresh()), true);
  assert.equal(bellCtrl.tryStrikeBell(-4230, 560, fresh()), false);
});
