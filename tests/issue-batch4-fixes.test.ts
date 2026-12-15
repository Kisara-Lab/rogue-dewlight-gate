import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BgmPlayer } from "../src/bgm.ts";
import { BOONS, BOON_IDS } from "../src/boons.ts";
import { buildCodexEntries } from "../src/codex-data.ts";
import { renderCodexBody } from "../src/codex-ui.ts";
import { readRuntimeSources } from "./_runtime-sources.ts";
import {
  analyzePlayerDeeds,
  MOON_DEER_LOG_ENTRY,
  shouldTriggerMoonDeerCutscene,
} from "../src/content/moon-deer-cutscene.ts";
import { ELVEN_SKY_GATE } from "../src/elven-gate.ts";
import {
  buildHudMarkup,
  escapeHtml,
  journeyMapHtml,
  type HudRenderInput,
} from "../src/game/hud.ts";
import {
  encodeLog,
  formatLogEntry,
  setLocale,
  t,
} from "../src/i18n/index.ts";
import { createMorgaBoss, stepMorgaBoss } from "../src/morga-boss.ts";
import {
  canWriteSaveRevision,
  fresh,
  names,
  parseSave,
  stories,
} from "../src/state.ts";
import { TownController } from "../src/town/controller.ts";
import {
  buildTownNpcDialogue,
  pickTownRumorEntry,
} from "../src/town/dialogue.ts";
import { grantTownIntel, purchaseTownItem } from "../src/town/economy.ts";
import {
  TOWN_CLOCK_BELFRY_Y,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_SECOND_Y,
  TOWN_STREET_Y,
} from "../src/town/level.ts";
import {
  createTownStealthState,
  stepClocktowerScry,
  stepTownStealth,
  tryDashBreakWindow,
} from "../src/town/stealth.ts";
import {
  applyHeroStrikeToTown,
  createTownWantedState,
  registerStreetAggression,
  resolveTownDefeat,
  setWantedLevel,
  startLookoutDuel,
  stepTownCombat,
} from "../src/town/wanted.ts";

const rootDir = path.resolve(import.meta.dirname, "..");

function baseHudInput(overrides: Partial<HudRenderInput> = {}): HudRenderInput {
  const s = fresh();
  return {
    mode: "play",
    tab: "旅程",
    save: s,
    stored: null,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    locale: "zh-CN",
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    ...overrides,
  };
}

test("#82 EN vs ZH Codex 1:1 parity, accurate skill docs, and cross-locale logs/rumors", () => {
  const saves = [
    fresh(),
    (() => {
      const s = fresh();
      s.clearedBosses = ["dew-crown", "twin"];
      s.lenses = ["lens-0-0", "lens-1-0"];
      s.boons = ["wind-feather", "mirror-riposte"];
      s.bestiary["boss:elf-princess"] = 1;
      s.bestiary["elite:elf-shield"] = 2;
      s.outlandGateUnlocked = true;
      s.town!.gateOpened = true;
      s.town!.reputation = 12;
      return s;
    })(),
    (() => {
      const s = fresh();
      s.clearedBosses = ["dew-crown", "twin", "mirror", "final"];
      s.stones = [0, 1, 2];
      s.boons = [...BOON_IDS];
      s.bestiary["boss:morga"] = 1;
      s.bestiary["boss:west-assassin"] = 1;
      s.outlandGateUnlocked = true;
      s.outlandSeal = true;
      s.moonDeerMet = true;
      s.moonMirror = true;
      return s;
    })(),
  ];

  try {
    for (const s of saves) {
      const zh = buildCodexEntries(s, { started: true, locale: "zh-CN" });
      const en = buildCodexEntries(s, { started: true, locale: "en-US" });
      assert.equal(en.length, zh.length);
      const enMap = new Map(en.map((e) => [e.id, e]));
      for (const z of zh) {
        const e = enMap.get(z.id);
        assert.ok(e, `missing EN entry ${z.id}`);
        assert.equal(e.kind, z.kind, `${z.id} kind mismatch`);
        assert.equal(e.artKey, z.artKey, `${z.id} artKey mismatch`);
        assert.equal(e.unlocked, z.unlocked, `${z.id} unlocked mismatch`);
        assert.equal(e.action?.kind, z.action?.kind, `${z.id} action kind`);
        assert.equal(
          e.action?.target,
          z.action?.target,
          `${z.id} action target`,
        );
      }
    }

    const enFresh = buildCodexEntries(fresh(), {
      started: true,
      locale: "en-US",
    });
    const combo = enFresh.find((e) => e.id === "skill:combo");
    const air = enFresh.find((e) => e.id === "skill:air");
    const bloom = enFresh.find((e) => e.id === "skill:bloom");
    assert.ok(combo && !/\bJ\b/.test(combo.subtitle));
    assert.ok(air && !/\bJ\b/.test(air.subtitle));
    assert.ok(bloom && !/clearing surrounding projectiles/i.test(bloom.summary));

    const logs = [
      encodeLog("log.stone", { index: 0 }),
      encodeLog("wind.guideToast"),
      encodeLog("log.moonDeer"),
      encodeLog("log.princessDefeated"),
      encodeLog("log.tavernInnStash"),
      encodeLog("log.notePrism", { room: 0, bodyKey: "note.prism0" }),
      `${names[1]}：${stories[1]}`,
      MOON_DEER_LOG_ENTRY,
    ];
    for (const raw of logs) {
      const enText = formatLogEntry(raw, "en-US");
      assert.ok(
        !/[\u4e00-\u9fff]/.test(enText),
        `unexpected CJK in EN log "${enText}" from "${raw}"`,
      );
    }

    // Rumor dedup across languages (#82-9)
    const rumorSave = fresh();
    const firstZh = pickTownRumorEntry(rumorSave, "zh-CN");
    rumorSave.logs.push(firstZh.logEntry);
    const secondEn = pickTownRumorEntry(rumorSave, "en-US");
    assert.notEqual(secondEn.id, firstZh.id);
  } finally {
    setLocale("zh-CN");
  }
});

test("#83 save revision guard, dynamic vanguard aggression, single archive gain, map & end difficulty", () => {
  const older = { ...fresh(), revision: 2 };
  const newerDisk = JSON.stringify({ ...fresh(), revision: 5 });
  assert.equal(canWriteSaveRevision(older, newerDisk), false);
  assert.equal(canWriteSaveRevision({ ...fresh(), revision: 5 }, newerDisk), true);

  // Dynamic NPC aggression (#83-5): Roland moved to Windwatch Cliff after 1st boss
  const s = fresh();
  s.clearedBosses.push("dew-crown");
  const w = createTownWantedState();
  const aggEv = registerStreetAggression(w, -5300, 1244, "exterior", 5, s);
  assert.equal(w.level, 1);
  assert.ok(aggEv.some((ev) => ev.type === "wantedEscalated"));

  // Single-intel manor archive copy (#83-6)
  const archSave = fresh();
  archSave.town!.bellRepairPass = true;
  grantTownIntel(archSave, "vanguard-route-memo");
  archSave.town!.soldIntel.push("vanguard-route-memo");
  const ctrl = new TownController();
  ctrl.reset("manor", true, archSave);
  const res = ctrl.tryInteract(-4170, TOWN_SECOND_Y, archSave);
  assert.equal(res?.type, "landmark");
  assert.equal(res.message, t("town.interact.archiveGainLedgerOnly"));

  // Journey map hides warp buttons when canWarp=false (#83-8)
  const mapLocked = journeyMapHtml(fresh(), 0, false, "en-US");
  assert.equal(mapLocked.includes("data-warp="), false);

  // Ending screen difficulty reflects selectedDifficulty (#83-10)
  const endSave = fresh();
  endSave.difficulty = "normal";
  const { markup } = buildHudMarkup(
    baseHudInput({
      mode: "end",
      save: endSave,
      selectedDifficulty: "challenge",
      scene: {
        started: true,
        x: 35000,
        y: 1100,
        hp: 5,
        maxHp: 5,
        energy: 100,
        clock: 10,
        dashAt: -999,
        skillsReady: true,
        skillSlots: [],
        arena: null,
        inEncounter: false,
        stats: { dashCooldown: 0.7, bindCost: 30, streakDuration: 5 },
        guideObjective: { id: "g", x: 0, y: 0, room: 0, order: 0, title: "t", detail: "d" },
        nextGuideStep: { action: "a" },
        killStreak: 0,
        lastKillAt: -999,
        dewShield: 0,
        snared: false,
        snareRemaining: 0,
        chilled: false,
        chillRemaining: 0,
        roomBannerIndex: 0,
        roomBannerAt: -999,
        guideEnabled: true,
        totalBeads: 100,
        training: false,
      } as unknown as HudRenderInput["scene"],
    }),
  );
  assert.match(markup, /<option value="challenge" selected>/);
});

test("#84 Morga sweep parry timing, crystal cooldown, facing-checked props, and BGM backoff", () => {
  for (const difficulty of ["normal", "challenge"] as const) {
    const morga = createMorgaBoss({ difficulty, clock: 0 });
    morga.phase = "sweep-warn";
    morga.phaseAt = 10;
    const warnDur = difficulty === "challenge" ? 0.612 : 0.72;
    morga.until = 10 + warnDur;
    // Early telegraph should NOT flash parry glint
    stepMorgaBoss(morga, { x: morga.x - 100, y: morga.y }, 0.016, 10.2);
    assert.equal(morga.parryOpen, false);
    // Final 0.14s before chain-sweep opens parry glint
    stepMorgaBoss(
      morga,
      { x: morga.x - 100, y: morga.y },
      0.016,
      morga.until - 0.1,
    );
    assert.equal(morga.parryOpen, true);

    // Crystal cooldown excludes pillars from selection (#84-5)
    morga.phase = "stalk";
    morga.phaseAt = 20;
    morga.until = 20;
    morga.lastMove = "hammer";
    morga.crystalCooldownAt = 27;
    morga.attacks = 2; // previously 2 % 2 === 0 -> fell back to "sweep"/"pillars"
    stepMorgaBoss(morga, { x: morga.x - 240, y: morga.y }, 0.016, 20.1);
    assert.notEqual(morga.lastMove, "pillars");
  }

  // Bell & manhole facing checks (#84-6)
  const ctrl = new TownController();
  const s = fresh();
  ctrl.reset("exterior", true, s);
  assert.equal(ctrl.tryStrikeBell(-4300, TOWN_CLOCK_BELFRY_Y, s, -1, false), false);
  assert.equal(ctrl.tryStrikeBell(-4300, TOWN_CLOCK_BELFRY_Y, s, 1, false), true);
  assert.equal(ctrl.trySmashManhole(-3420, TOWN_STREET_Y, s, -1, false), false);
  assert.equal(ctrl.trySmashManhole(-3420, TOWN_STREET_Y, s, 1, false), true);

  // BGM sync()+tick() respects backoff (#84-8)
  const origAudio = (globalThis as { Audio?: unknown }).Audio;
  let calls = 0;
  class MockAudio {
    preload = "none";
    loop = false;
    volume = 0;
    paused = true;
    currentTime = 0;
    play() {
      calls++;
      return Promise.reject(new Error("blocked"));
    }
    pause() {
      this.paused = true;
    }
  }
  (globalThis as { Audio: unknown }).Audio = MockAudio as unknown as typeof Audio;
  try {
    const bgm = new BgmPlayer();
    bgm.unlock();
    bgm.sync({ track: "s1", intensity: "normal", ducked: false });
    const afterFirst = calls;
    for (let i = 0; i < 60; i++) {
      bgm.sync({ track: "s1", intensity: "normal", ducked: false });
      bgm.tick(0.016);
    }
    assert.equal(calls, afterFirst);
  } finally {
    (globalThis as { Audio?: unknown }).Audio = origAudio;
  }
});

test("#85 visitedRooms map tracking and Sky Dancer / Vine Siphon / Root Quake / Corpse Pogo invariants", () => {
  const s = fresh();
  s.clearedBosses = ["dew-crown"];
  s.visitedRooms = [0];
  const html = journeyMapHtml(s, 100, true, "en-US");
  const nodes = [...html.matchAll(/<button[^>]*class="map-node ([^"]*)"/g)].map(
    (m) => m[1],
  );
  assert.equal(nodes[0]?.includes("visited"), true);
  assert.equal(nodes[1]?.includes("visited"), false);

  const mainTs = readRuntimeSources(rootDir);
  assert.ok(mainTs.includes("if (hitCombatTarget && stats.synergySkyDancer && !this.onGround)"));
  assert.ok(mainTs.includes("const wasPrincessBound = pr.phase === \"bound\""));
  assert.ok(mainTs.includes("const wasMorgaBound = m.phase === \"bound\""));
  assert.ok(mainTs.includes("stats.synergyRootQuake &&"));
  assert.match(mainTs, /\(!(?:app\.)?reduced \|\| pogo\)/);
  assert.ok(mainTs.includes("rematchEncounter(this: JourneySceneContext, arenaId: string)"));
});

test("#86 duel wanted guard, guardBrokenUntil, reflected shockwave win, archer perch, scry reset, stealth & codex empty", () => {
  // 1. Wanted blocks duel in dialogue & startLookoutDuel
  const s = fresh();
  const dlg = buildTownNpcDialogue("hero-captain", s, 1);
  assert.equal(
    dlg.nodes.some((n) => n.choices?.some((c) => c.id === "action:start-duel")),
    false,
  );
  const wDuel = createTownWantedState();
  setWantedLevel(wDuel, 1, -2000, 1.0, s);
  assert.equal(startLookoutDuel(wDuel, 2.0, s), null);
  assert.equal(wDuel.level, 1);

  // 2. Guard broken pose receives frontal slash damage
  const wGuard = createTownWantedState();
  setWantedLevel(wGuard, 1, -2000, 1.0, s);
  const guard = wGuard.units.find((u) => u.role === "sivi-guard")!;
  guard.phase = "chase";
  guard.guardBrokenUntil = 5.0;
  guard.facing = -1;
  const hpBefore = guard.hp;
  const strikeRes = applyHeroStrikeToTown(
    wGuard,
    { left: guard.x - 50, right: guard.x + 50, top: guard.y - 80, bottom: guard.y + 10 },
    2,
    1,
    "exterior",
    4.5,
    s,
    false,
  );
  assert.equal(strikeRes.damageHits, 1);
  assert.ok(guard.hp < hpBefore);

  // 3. Reflected Roland shockwave at 3 HP settles duel win
  const wRef = createTownWantedState();
  startLookoutDuel(wRef, 1.0, s);
  const roland = wRef.units[0];
  roland.hp = 3;
  roland.plane = "exterior";
  wRef.projectiles.push({
    id: "ref-wave",
    kind: "shockwave",
    x: roland.x,
    y: roland.y - 34,
    vx: 200,
    vy: 0,
    born: 2.0,
    life: 1.5,
    reflected: true,
    damage: 1,
  });
  const refEvents = stepTownCombat(wRef, 0.016, 2.01, -4860, TOWN_STREET_Y, "exterior", s, false);
  assert.equal(wRef.duelActive, false);
  assert.ok(refEvents.some((ev) => ev.type === "duelWon"));

  // 4. Rooftop archer stays within perch bounds after knockback
  const wArch = createTownWantedState();
  setWantedLevel(wArch, 2, -2600, 1.0, s);
  const archer = wArch.units.find((u) => u.role === "sivi-archer")!;
  assert.ok(archer.perchMinX !== undefined && archer.perchMaxX !== undefined);
  archer.vx = 2500;
  for (let i = 0; i < 30; i++) {
    stepTownCombat(wArch, 0.05, 1.1 + i * 0.05, archer.x, archer.y, "exterior", s, false);
  }
  assert.ok(archer.x >= archer.perchMinX! && archer.x <= archer.perchMaxX!);

  // 5 & 6. Clocktower scry switch resets progress; notorious manor alarm pauses when clerk lured
  const stealth = createTownStealthState();
  s.moonMirror = true;
  stepClocktowerScry(stealth, 0.5, 1.0, -4160, 800, "exterior", true, s);
  assert.ok(stealth.scryProgress > 0 && stealth.scrySpotId === "manor-eave-scry");
  stepClocktowerScry(stealth, 0.016, 1.1, -4150, 560, "exterior", true, s);
  assert.equal(stealth.scrySpotId, "clocktower-overlook");
  assert.ok(stealth.scryProgress < 0.1);

  s.town!.reputation = -15;
  stealth.bellLuredUntil = 20;
  stealth.suspicion = 0;
  stepTownStealth(stealth, 1.0, 5.0, -3900, TOWN_SECOND_Y, "manor", s, 0);
  assert.equal(stealth.suspicion, 0);

  // 7. Tavern window break does not mark manorWindowBroken
  const winSave = fresh();
  tryDashBreakWindow(stealth, -2590, TOWN_SECOND_Y, "exterior", 10, winSave);
  assert.equal(winSave.town?.tavernWindowBroken, true);
  assert.equal(winSave.town?.manorWindowBroken, false);
  const reparsed = parseSave(JSON.stringify(winSave))!;
  assert.equal(reparsed.town?.tavernWindowBroken, true);
  assert.equal(reparsed.town?.manorWindowBroken, false);

  // 8. Town defeat reason distinguishes rescue / no-coins
  const wZero = createTownWantedState();
  assert.equal(resolveTownDefeat(wZero, s).reason, "rescue");
  const wBroke = createTownWantedState();
  const sBroke = fresh();
  sBroke.beadCoins = 0;
  sBroke.town!.reputation = 0;
  setWantedLevel(wBroke, 1, -2000, 1.0, sBroke);
  assert.equal(resolveTownDefeat(wBroke, sBroke).reason, "no-coins");

  // 9. Codex search 0 matches renders empty detail panel
  const entries = buildCodexEntries(fresh(), { started: false, locale: "zh-CN" });
  const emptyBody = renderCodexBody(
    entries,
    {
      category: "creatures",
      selectedId: "creature:moss",
      query: "zzz_nonexistent_query_xyz",
      unlockedOnly: false,
      previewTrack: null,
      started: false,
    },
    escapeHtml,
  );
  assert.equal(emptyBody.activeId, "");
  assert.ok(emptyBody.detailHtml.includes("codex-detail-empty"));
});

test("#87 moon mirror cutscene lock, outlandVisited gating, boon fuse full cap, boon modal 1/2/3 & save persistence", () => {
  const sMirror = fresh();
  sMirror.moonMirror = true;
  assert.equal(
    shouldTriggerMoonDeerCutscene(
      sMirror,
      ELVEN_SKY_GATE.x,
      ELVEN_SKY_GATE.platformY,
      true,
    ),
    false,
  );

  // Never entering outland shouldn't trigger "outland-fled"
  const sGateOnly = fresh();
  sGateOnly.outlandGateUnlocked = true;
  assert.notEqual(analyzePlayerDeeds(sGateOnly).featId, "outland-fled");
  sGateOnly.outlandVisited = true;
  assert.equal(analyzePlayerDeeds(sGateOnly).featId, "outland-fled");

  // Boon fuse blocked when all 12 boons owned
  const sFullBoons = fresh();
  sFullBoons.boons = [...BOON_IDS];
  sFullBoons.beadCoins = 99;
  assert.equal(purchaseTownItem(sFullBoons, "boon-fuse").ok, false);
  assert.equal(sFullBoons.beadCoins, 99);

  // Boon modal heading/subtitle adapts for 1 or 2 choices (#87-9)
  const oneChoice = buildHudMarkup(
    baseHudInput({ boonChoices: [BOONS[BOON_IDS[0]]] }),
  );
  assert.ok(oneChoice.panel.includes("最终祝福"));
  const twoChoices = buildHudMarkup(
    baseHudInput({ boonChoices: [BOONS[BOON_IDS[0]], BOONS[BOON_IDS[1]]] }),
  );
  assert.ok(twoChoices.panel.includes("二选一"));

  // parseSave preserves new fields
  const sNew = fresh();
  sNew.trainingSkipped = true;
  sNew.outlandVisited = true;
  sNew.visitedRooms = [0, 2, 4];
  sNew.revision = 42;
  const loaded = parseSave(JSON.stringify(sNew))!;
  assert.equal(loaded.trainingSkipped, true);
  assert.equal(loaded.outlandVisited, true);
  assert.deepEqual(loaded.visitedRooms, [0, 2, 4]);
  assert.equal(loaded.revision, 42);
});
