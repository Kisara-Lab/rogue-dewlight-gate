import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { SkillRuntime } from "@kisara-lab/action-skill";
import {
  SKILLS,
  SKILL_IDS,
  displaySkillCost,
  MOVES,
} from "../src/content/skills.ts";
import { buildHudMarkup, type HudRenderInput } from "../src/game/hud.ts";
import { setLocale, t, tBoonName, tSkillName } from "../src/i18n/index.ts";
import { BOONS } from "../src/boons.ts";
import { readRuntimeSources } from "./_runtime-sources.ts";
import {
  canWriteSaveRevision,
  fresh,
  type Save,
} from "../src/state.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const mainSrc = readRuntimeSources(ROOT);
const styleCss = fs.readFileSync(path.join(ROOT, "src", "style.css"), "utf8");

function makeHudInput(overrides: Partial<HudRenderInput> = {}): HudRenderInput {
  const save: Save = fresh();
  return {
    mode: "title",
    tab: "旅程",
    save,
    stored: save,
    storageOK: true,
    saveStale: false,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.7,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    locale: "zh-CN",
    bgmCue: { track: "title", mood: "normal", gain: 0.6 },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 1000,
    ...overrides,
  };
}

test("#89-1: title-screen training toggle must not overwrite legacy disk save", () => {
  // Training toggle only persists when scene.started is true; on title screen it buffers titleTrainingSkipped.
  assert.match(
    mainSrc,
    /case "training":[\s\S]{0,180}if\s*\(scene\.started\)\s*\{\s*save\.trainingSkipped = !scene\.training;\s*persist\(\);[\s\S]{0,80}\}\s*else\s*\{\s*(?:app\.)?titleTrainingSkipped = !scene\.training;/,
  );
  // persist() refuses non-forced writes when scene is not started and a save exists on disk.
  assert.match(
    mainSrc,
    /if\s*\(!opts\?\.force\)\s*\{\s*if\s*\(!scene\?\.started && diskRaw !== null\)\s*\{\s*return;\s*\}/,
  );
  // Legacy saves without revision must remain protected on unstarted title screens.
  const legacyDisk = JSON.stringify({
    clearedBosses: ["dew-crown"],
    elapsedMs: 120000,
  });
  assert.equal(canWriteSaveRevision(fresh(), legacyDisk), true);
  assert.match(mainSrc, /if \((?:app\.)?titleTrainingSkipped !== null\)/);
});

test("#89-2: princess arrival branch persists pending boon seed before persist()", () => {
  assert.match(
    mainSrc,
    /const princessSeed = !wasAlreadyCleared\s*\?\s*computeBoonSeed\(allEncounters\.indexOf\(a\) \* 19 \+ 7\)\s*:\s*null;\s*if\s*\(\s*princessSeed !== null &&\s*!(?:app\.)?save\.pendingBoonSeeds\?\.includes\(princessSeed\)\s*\)\s*\{\s*(?:app\.)?save\.pendingBoonSeeds = \[\.\.\.\((?:app\.)?save\.pendingBoonSeeds \?\? \[\]\), princessSeed\];\s*\}\s*persist\(\);/,
  );
  // Downstream apologize / lethal respawn paths must deduplicate pendingBoonSeeds.
  assert.match(
    mainSrc,
    /if\s*\(seed !== null && !(?:app\.)?save\.pendingBoonSeeds\?\.includes\(seed\)\)/,
  );
  assert.match(
    mainSrc,
    /lostPrincessBoonSeed !== null &&\s*!(?:app\.)?save\.pendingBoonSeeds\?\.includes\(lostPrincessBoonSeed\)/,
  );
});

test("#89-3: saveStale conflict surfaces visible banner, notice, and toast warning", () => {
  assert.match(mainSrc, /function markSaveStale\(\)/);
  assert.match(mainSrc, /toast\(t\("toast\.saveStale"\)\)/);

  const prevLocale = setLocale("zh-CN");
  try {
    const hudZh = buildHudMarkup(
      makeHudInput({
        mode: "pause",
        saveStale: true,
        scene: {
          started: true,
          x: 200,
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
          chilled: false,
          chillRemaining: 0,
          dollActive: false,
          dollRecoverReady: false,
          killStreak: 0,
          lastKillAt: -999,
          pickupAt: -999,
          pickupCount: 0,
          roomBannerAt: -999,
          roomBannerIndex: 0,
          arena: false,
          inEncounter: false,
          bosses: [],
          bossTrailPct: () => 0,
          encounterCleared: new Set(),
          guideEnabled: false,
          guideChangedAt: 0,
          guideObjective: { id: "g", room: 0, title: "", detail: "" },
          nextGuideStep: { action: "" },
          lensObjective: "",
          training: false,
          totalBeads: 10,
          stats: {
            dashCooldown: 0.7,
            maxAirJumps: 1,
            bindCost: 25,
            streakDuration: 6,
          },
          skillSlots: [],
        },
      }),
    );
    assert.ok(hudZh.markup.includes("save-stale-banner"));
    assert.ok(hudZh.markup.includes("save-stale-notice"));

    setLocale("en-US");
    const hudEn = buildHudMarkup(
      makeHudInput({
        mode: "play",
        locale: "en-US",
        saveStale: true,
        scene: {
          started: true,
          x: 200,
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
          chilled: false,
          chillRemaining: 0,
          dollActive: false,
          dollRecoverReady: false,
          killStreak: 0,
          lastKillAt: -999,
          pickupAt: -999,
          pickupCount: 0,
          roomBannerAt: -999,
          roomBannerIndex: 0,
          arena: false,
          inEncounter: false,
          bosses: [],
          bossTrailPct: () => 0,
          encounterCleared: new Set(),
          guideEnabled: false,
          guideChangedAt: 0,
          guideObjective: { id: "g", room: 0, title: "", detail: "" },
          nextGuideStep: { action: "" },
          lensObjective: "",
          training: false,
          totalBeads: 10,
          stats: {
            dashCooldown: 0.7,
            maxAirJumps: 1,
            bindCost: 25,
            streakDuration: 6,
          },
          skillSlots: [],
        },
      }),
    );
    assert.ok(hudEn.markup.includes("Another tab updated your save"));
  } finally {
    setLocale(prevLocale);
  }
});

test("#89-4: frost-pulse chills on valid non-lethal hp loss, never after lethal respawn", () => {
  assert.match(
    mainSrc,
    /const prevHp = this\.hp;\s*const prevHurtAt = this\.hurtAt;[\s\S]{0,360}h\.kind === "frost-pulse" &&\s*this\.hp < prevHp &&\s*this\.hurtAt === now &&\s*this\.hurtAt !== prevHurtAt/,
  );
  // Must no longer gate frost-pulse slow on !this.doll.state.active post-damage.
  const frostSection = mainSrc.slice(
    mainSrc.indexOf('const prevHp = this.hp;'),
    mainSrc.indexOf('const prevHp = this.hp;') + 550,
  );
  assert.equal(frostSection.includes("!this.doll.state.active"), false);
});

test("#89-5: returning to title clears encounter/arena lock and keeps title difficulty selectable", () => {
  assert.match(
    mainSrc,
    /case "title":[\s\S]{0,650}scene\.started = false;[\s\S]{0,420}scene\.resetTitleVisuals\(\);/,
  );
  assert.match(
    mainSrc,
    /resetTitleVisuals\((?:this: JourneySceneContext)?\)\s*\{\s*this\.lockedEncounter = undefined;\s*this\.encounterMetrics = undefined;\s*this\.activeRematch = undefined;\s*this\.princess = null;/,
  );
  const hud = buildHudMarkup(
    makeHudInput({
      mode: "title",
      scene: {
        started: false,
        x: 300,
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
        chilled: false,
        chillRemaining: 0,
        dollActive: false,
        dollRecoverReady: false,
        killStreak: 0,
        lastKillAt: -999,
        pickupAt: -999,
        pickupCount: 0,
        roomBannerAt: -999,
        roomBannerIndex: 0,
        arena: true,
        inEncounter: true,
        bosses: [],
        bossTrailPct: () => 0,
        encounterCleared: new Set(),
        guideEnabled: false,
        guideChangedAt: 0,
        guideObjective: { id: "g", room: 0, title: "", detail: "" },
        nextGuideStep: { action: "" },
        lensObjective: "",
        training: false,
        totalBeads: 10,
        stats: {
          dashCooldown: 0.7,
          maxAirJumps: 1,
          bindCost: 25,
          streakDuration: 6,
        },
        skillSlots: [],
      },
    }),
  );
  assert.match(hud.markup, /<select id="difficulty"[^>]*>/);
  assert.equal(/<select id="difficulty"[^>]*disabled/.test(hud.markup), false);
});

test("#89-6: Phaser keyboard listener ignores Ctrl/Meta/Alt chords such as Ctrl+F", () => {
  assert.match(
    mainSrc,
    /event\.repeat \|\|\s*event\.ctrlKey \|\|\s*event\.metaKey \|\|\s*event\.altKey \|\|\s*(?:app\.)?mode !== "play"/,
  );
});

test("#89-7: Q and E skill slots display snared status when Void-Chained", () => {
  assert.match(
    mainSrc,
    /snaredSkill\s*=\s*scene\.snared && \(id === "branch" \|\| id === "rise"\)[,;]\s*(?:const\s+)?reason\s*=\s*snaredSkill\s*\?\s*t\("skill\.block\.snared"\)/,
  );
  const prev = setLocale("en-US");
  try {
    assert.equal(t("skill.block.snared"), "Void-Chained");
    setLocale("zh-CN");
    assert.equal(t("skill.block.snared"), "魔链禁锢");
  } finally {
    setLocale(prev);
  }
});

test("#89-8: toast stays rendered when townPanel is open and layers above town-modal-overlay", () => {
  const hud = buildHudMarkup(
    makeHudInput({
      mode: "play",
      toastText: "Purchased Mist Ale",
      toastVisible: true,
      townPanel: {
        kind: "shop",
        title: "Hearth & Ale",
        subtitle: "Tavern",
        shopId: "tavern",
        coins: 20,
        reputation: 0,
        items: [],
      },
    }),
  );
  assert.ok(hud.markup.includes("town-modal-overlay"));
  assert.ok(hud.markup.includes('<div class="toast" role="status">Purchased Mist Ale</div>'));

  const modalZ = Number(
    styleCss.match(/\.town-modal-overlay\s*\{[^}]*z-index:\s*(\d+)/)?.[1] ?? 0,
  );
  const toastZ = Number(
    styleCss.match(/\.toast\s*\{\s*bottom:\s*138px;\s*z-index:\s*(\d+)/)?.[1] ??
      0,
  );
  assert.ok(modalZ > 0 && toastZ > modalZ, `Expected toast z-index (${toastZ}) > modal (${modalZ})`);
});

test("#89-9: displaySkillCost never displays below the actual runtime energy threshold", () => {
  assert.equal(displaySkillCost(35, 0.75), 27);
  assert.equal(displaySkillCost(25, 0.75), 19);
  assert.equal(displaySkillCost(20, 0.75), 15);

  const runtime = new SkillRuntime(MOVES);
  const scales = [1, 0.75, 0.9, 0.5, 0.75 * 0.9];
  for (const id of SKILL_IDS) {
    const base = SKILLS[id].cost;
    for (const scale of scales) {
      const shown = displaySkillCost(base, scale);
      const blockAtShown = runtime.reason(id, {
        energy: shown / scale,
        grounded: false,
        facing: 1,
      });
      assert.equal(
        blockAtShown,
        null,
        `${id} at shown cost ${shown} (scale=${scale}) should be castable`,
      );
      if (shown - 1 < base * scale - 1e-6) {
        const blockBelow = runtime.reason(id, {
          energy: (shown - 1) / scale,
          grounded: false,
          facing: 1,
        });
        assert.equal(
          blockBelow,
          "energy",
          `${id} below shown integer cost (${shown - 1} at scale=${scale}) should fail energy check`,
        );
      }
    }
  }
});

test("#89-10: boon float text and skill failure toast use localized names", () => {
  assert.equal(mainSrc.includes("`✧ ${def.name}`"), false);
  assert.equal(mainSrc.includes("`${SKILLS[id].name} ·"), false);
  assert.ok(mainSrc.includes("`✧ ${tBoonName(def.id, def.name)}`"));
  assert.ok(mainSrc.includes("`${tSkillName(id, SKILLS[id].name)} ·"));

  const prev = setLocale("en-US");
  try {
    assert.equal(
      tBoonName("wind-feather", BOONS["wind-feather"].name),
      "Windfeather Grace",
    );
    assert.equal(tSkillName("bloom", SKILLS.bloom.name), "Dewbloom Whirl");
  } finally {
    setLocale(prev);
  }
});
