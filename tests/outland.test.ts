import assert from "node:assert/strict";
import test from "node:test";
import { slashAbyssPrisms, spawnAbyssPrism } from "../src/game/abyss-prisms.ts";
import { outlandWindupDuration, tryStartOutlandWindup } from "../src/ai/outland-vanguard.ts";
import { roomVisualTheme } from "../src/canopy-theme.ts";
import {
  createMorgaBoss,
  detonateMorgaCrystal,
  hitMorgaBoss,
  parryMorgaBoss,
  stepMorgaBoss,
} from "../src/morga-boss.ts";
import {
  isInOutland,
  OUTLAND_B1_Y,
  OUTLAND_B2_Y,
  OUTLAND_BOSS_ARENA,
  OUTLAND_ELEVATOR,
  OUTLAND_ORIGIN_X,
  OUTLAND_SHAFT,
  outlandDividerSlabs,
  outlandEncounters,
  outlandPlatforms,
  outlandWildSpawns,
  outlandZoneAt,
  RIFT_GATE_SURFACE,
} from "../src/outland-level.ts";
import { outlandVisualTheme } from "../src/outland-theme.ts";
import { fresh, parseSave } from "../src/state.ts";

test("极渊外域双层立体结构、垂直深井与碎镜长桥裂隙门坐标隔离且有效", () => {
  assert.equal(RIFT_GATE_SURFACE.room, 2);
  assert.equal(RIFT_GATE_SURFACE.unlockEncounterId, "room-2-ambush-2");
  assert.equal(isInOutland(35000), false);
  assert.equal(isInOutland(OUTLAND_ORIGIN_X + 200), true);

  // Shaft bridges B1 (1100) cleanly to B2 (2300) without closing the right drop well
  const b1Main = outlandPlatforms.find(
    (p) => p.room === 6 && p.y === OUTLAND_B1_Y && p.x === OUTLAND_ORIGIN_X,
  );
  assert.ok(b1Main);
  assert.equal(b1Main.x + b1Main.w, OUTLAND_SHAFT.left);

  const shaftSteps = outlandPlatforms.filter(
    (p) => p.room === 6 && p.x >= OUTLAND_SHAFT.left && p.y > OUTLAND_B1_Y,
  );
  assert.equal(shaftSteps.length, 4);

  const b2Main = outlandPlatforms.find(
    (p) => p.room === 7 && p.y === OUTLAND_B2_Y && p.w >= 5000,
  );
  assert.ok(b2Main);

  assert.equal(outlandDividerSlabs[0].left, OUTLAND_ELEVATOR.right);
  assert.equal(outlandDividerSlabs[0].right, OUTLAND_SHAFT.left);
  assert.equal(outlandZoneAt(41000, OUTLAND_B1_Y), "b1");
  assert.equal(outlandZoneAt(44850, 1700), "shaft");
  assert.equal(outlandZoneAt(41000, OUTLAND_B2_Y), "b2");

  // Six surface themes untouched; Outland uses themes 6 & 7
  assert.equal(roomVisualTheme(6), 6);
  assert.equal(roomVisualTheme(7), 7);
  assert.equal(outlandVisualTheme(41000, OUTLAND_B1_Y), 6);
  assert.equal(outlandVisualTheme(41000, OUTLAND_B2_Y), 7);
});

test("极渊外域全部敌群均为全新魔王先遣军且窃光黑棱镜可斩爆反噬", () => {
  const allSpawns = [
    ...outlandWildSpawns,
    ...outlandEncounters.flatMap((e) => [...e.wave, ...e.wave2]),
  ];
  assert.ok(allSpawns.length >= 12);
  for (const s of allSpawns) {
    assert.ok(
      s.elite?.startsWith("abyss-"),
      `Expected outland demon vanguard elite, got ${s.elite}`,
    );
  }

  const prisms = [] as ReturnType<typeof spawnAbyssPrism>[];
  const created = spawnAbyssPrism(prisms, {
    x: 42540,
    y: OUTLAND_B1_Y,
    clock: 1,
    source: "forgemaster",
  });
  assert.equal(prisms.length, 1);
  assert.equal(created.hp, 1);
  const blasts = slashAbyssPrisms(prisms, {
    left: 42490,
    right: 42610,
    top: OUTLAND_B1_Y - 120,
    bottom: OUTLAND_B1_Y,
  });
  assert.equal(blasts.length, 1);
  assert.equal(blasts[0].damage, 4);
  assert.equal(prisms.length, 0);

  const imp: any = {
    x: 44840,
    y: 1480,
    floor: 1480,
    elite: "abyss-imp",
    phase: "engage",
    phaseAt: 0,
    warn: 0,
    dir: 1,
    attackDir: 1,
  };
  assert.equal(outlandWindupDuration(imp), 0.64);
  const started = tryStartOutlandWindup(
    imp,
    5,
    44600,
    45080,
    180,
    1,
    { x: 44980, y: 1520, vx: 0 },
    (phase) => {
      imp.phase = phase;
    },
  );
  assert.equal(started, true);
  assert.equal(imp.phase, "windup");
});

test("烬渊铸主莫尔加支持两阶段唤醒、招架断链硬直、炉晶反噬及存档向后兼容", () => {
  const morga = createMorgaBoss({ difficulty: "normal", clock: 0 });
  assert.equal(morga.hp, 90);
  assert.equal(morga.phase, "sleep");

  stepMorgaBoss(
    morga,
    { x: OUTLAND_BOSS_ARENA.triggerX - 40, y: OUTLAND_B2_Y },
    0.016,
    1,
  );
  assert.equal(morga.phase, "intro");

  // Trigger chain-sweep parry window -> chain-broken stagger
  morga.phase = "sweep-warn";
  morga.phaseAt = 2;
  morga.until = 2.72;
  stepMorgaBoss(morga, { x: morga.x + 120, y: OUTLAND_B2_Y }, 0.016, 2.35);
  assert.equal(morga.parryOpen, false);
  stepMorgaBoss(morga, { x: morga.x + 120, y: OUTLAND_B2_Y }, 0.016, 2.62);
  assert.equal(morga.parryOpen, true);
  assert.equal(parryMorgaBoss(morga, 2.63), true);
  assert.equal(morga.phase, "chain-broken");

  // Phase 2 awaken below 50% HP and Abyssal Crystal backfire
  hitMorgaBoss(morga, 50, 3);
  stepMorgaBoss(
    morga,
    { x: morga.x + 120, y: OUTLAND_B2_Y },
    0.016,
    5.5,
  );
  const p2Events = stepMorgaBoss(
    morga,
    { x: morga.x + 120, y: OUTLAND_B2_Y },
    0.016,
    5.52,
  );
  assert.equal(morga.phase2, true);
  assert.ok(p2Events.some((ev) => ev.kind === "phase2"));

  const beforeCrystalHp = morga.hp;
  assert.equal(detonateMorgaCrystal(morga, 6, 10), true);
  assert.equal(morga.hp, beforeCrystalHp - 10);
  assert.equal(morga.phase, "chain-broken");

  // Old save backward compatibility + outlandSeal persistence
  const legacySave = fresh();
  delete legacySave.outlandGateUnlocked;
  delete legacySave.outlandSeal;
  const parsedLegacy = parseSave(JSON.stringify(legacySave));
  assert.ok(parsedLegacy);
  assert.equal(parsedLegacy.outlandGateUnlocked, false);
  assert.equal(parsedLegacy.outlandSeal, false);

  const clearedSave = { ...fresh(), outlandGateUnlocked: true, outlandSeal: true };
  const parsedCleared = parseSave(JSON.stringify(clearedSave));
  assert.equal(parsedCleared?.outlandGateUnlocked, true);
  assert.equal(parsedCleared?.outlandSeal, true);
});
