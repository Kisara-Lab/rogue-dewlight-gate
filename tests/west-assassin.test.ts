import test from "node:test";
import assert from "node:assert/strict";
import { formatLogEntry, setLocale } from "../src/i18n/index.ts";
import { buildMoonDeerScript } from "../src/content/moon-deer-cutscene.ts";
import { fresh, parseSave } from "../src/state.ts";
import {
  TOWN_CLIFF_Y,
  TOWN_DISTRICTS,
  TOWN_LANDMARKS,
  TOWN_MIN_X,
  TOWN_PLATFORMS,
  TOWN_WEST_AMBUSH_TRIGGER_X,
  TOWN_WEST_CLIFF_STOP_X,
  TOWN_WEST_WAKEUP_POS,
  townBoundsForPlane,
  townDistrictAt,
} from "../src/town/level.ts";
import {
  WEST_ASSASSIN_PARRY_WINDOW,
  WEST_ASSASSIN_TEMPO,
  WEST_ASSASSIN_TOTAL_SLASHES,
  WEST_ASSASSIN_TRUE_FLASH_LEAD,
  createWestAssassinState,
  generateWestAssassinScript,
  isWestAssassinActive,
  recordWestAssassinSlashResult,
  resolveWestAssassinHeroSlain,
  stepWestAssassin,
} from "../src/town/west-assassin.ts";

test("西维古驿断道地形扩展至 -6700、断截界碑与边界止步生效", () => {
  assert.equal(TOWN_MIN_X, -6700);
  const westDist = townDistrictAt(-6200);
  assert.equal(westDist.id, "west-broken-road");
  assert.ok(TOWN_DISTRICTS.some((d) => d.id === "west-broken-road"));

  const stele = TOWN_LANDMARKS.find((l) => l.id === "west-sheared-stele");
  assert.ok(stele);
  assert.equal(stele.x, -5860);
  assert.equal(stele.plane, "exterior");

  const westPlatform = TOWN_PLATFORMS.find(
    (p) => p.plane === "exterior" && p.x === -6700,
  );
  assert.ok(westPlatform);
  assert.equal(westPlatform.y, TOWN_CLIFF_Y);
  assert.ok(westPlatform.x + westPlatform.w >= -5600);

  const bounds = townBoundsForPlane("exterior", true);
  assert.equal(bounds.minX, TOWN_WEST_CLIFF_STOP_X);
});

test("雾隙无影客二十连变速穿身斩完整跑通、全格挡获无名暗契残片且不重复发币", () => {
  assert.equal(WEST_ASSASSIN_TEMPO.length, WEST_ASSASSIN_TOTAL_SLASHES);
  assert.ok(WEST_ASSASSIN_TEMPO.some((t) => t <= 0.26), "has rapid storm slashes");
  assert.ok(WEST_ASSASSIN_TEMPO.some((t) => t >= 0.55), "has delayed feint beats");

  const save = fresh();
  save.beadCoins = 10;
  const s = createWestAssassinState();

  // Trigger ambush west of -6150
  const startEv = stepWestAssassin(
    s,
    0.016,
    1.0,
    TOWN_WEST_AMBUSH_TRIGGER_X - 20,
    TOWN_CLIFF_Y,
    "exterior",
    save,
    false,
  );
  assert.equal(startEv.length, 1);
  assert.equal(startEv[0]?.type, "ambushStart");
  assert.equal(save.town?.westAssassinEncounters, 1);
  assert.equal(isWestAssassinActive(s), true);

  // Advance through 0.62s intro + all 20 variable-tempo strikes, parrying every slash
  let now = 1.65;
  const dirs: number[] = [];
  let retreatEv = null;
  stepWestAssassin(s, 0.016, now, -6220, TOWN_CLIFF_Y, "exterior", save, false);
  assert.equal(s.phase, "active");

  while (s.slashIndex < WEST_ASSASSIN_TOTAL_SLASHES) {
    now += 0.02;
    const evs = stepWestAssassin(
      s,
      0.02,
      now,
      -6220,
      TOWN_CLIFF_Y,
      "exterior",
      save,
      false,
    );
    for (const ev of evs) {
      if (ev.type === "strike") {
        dirs.push(ev.dir);
        retreatEv = recordWestAssassinSlashResult(s, true, now, save);
      }
    }
  }

  assert.equal(dirs.length, 20);
  assert.ok(dirs.includes(1) && dirs.includes(-1), "slashes strike from both flanks");
  assert.ok(retreatEv && retreatEv.type === "retreat");
  assert.equal(retreatEv.firstClear, true);
  assert.equal(retreatEv.perfect, true);
  assert.equal(retreatEv.parries, 20);
  assert.equal(retreatEv.coinsGranted, 20);
  assert.equal(save.beadCoins, 30);
  assert.equal(save.town?.assassinContractShard, true);
  assert.equal(save.town?.westAssassinDefeated, true);
  assert.equal(save.town?.westAssassinBestParries, 20);
  assert.equal(save.bestiary["boss:west-assassin"], 1);
  assert.equal(s.phase, "retreat");

  // Re-challenge cooldown expires -> second clear grants 0 duplicate coins
  stepWestAssassin(s, 0.02, now + 2.5, -6000, TOWN_CLIFF_Y, "exterior", save, false);
  assert.equal(s.phase, "idle");
  stepWestAssassin(s, 0.02, now + 7.5, -6250, TOWN_CLIFF_Y, "exterior", save, false);
  let t2 = now + 8.2;
  stepWestAssassin(s, 0.02, t2, -6250, TOWN_CLIFF_Y, "exterior", save, false);
  let secondRetreat = null;
  while (s.slashIndex < WEST_ASSASSIN_TOTAL_SLASHES) {
    t2 += 0.02;
    const evs = stepWestAssassin(s, 0.02, t2, -6250, TOWN_CLIFF_Y, "exterior", save, false);
    for (const ev of evs) {
      if (ev.type === "strike") {
        secondRetreat = recordWestAssassinSlashResult(s, true, t2, save);
      }
    }
  }
  assert.ok(secondRetreat && secondRetreat.type === "retreat");
  assert.equal(secondRetreat.firstClear, false);
  assert.equal(secondRetreat.coinsGranted, 0);
  assert.equal(save.beadCoins, 30);
});

test("宫崎式快慢刀：动态变招池、延迟红线与虚晃假闪时序及看破空挥 -3 / 绝命 -99", () => {
  assert.equal(WEST_ASSASSIN_PARRY_WINDOW, 0.14);
  assert.ok(WEST_ASSASSIN_TRUE_FLASH_LEAD < WEST_ASSASSIN_PARRY_WINDOW);

  const s0 = generateWestAssassinScript(() => 0.05);
  const s1 = generateWestAssassinScript(() => 0.95);
  assert.equal(s0.length, 20);
  assert.equal(s1.length, 20);
  assert.notDeepEqual(s0, s1);
  for (const script of [s0, s1]) {
    assert.ok(script.some((x) => x.kind === "snap" && x.interval <= 0.2));
    assert.ok(script.some((x) => x.kind === "delay" && (x.holdLead ?? 0) >= 0.5));
    assert.ok(script.some((x) => x.kind === "feint" && (x.feintLead ?? 0) >= 0.28));
    const finalSpec = script[19]!;
    assert.equal(finalSpec.kind, "delay");
    assert.equal(finalSpec.lethal, true);
    assert.ok((finalSpec.holdLead ?? 0) >= 0.75);
  }

  // Run fixed rng=0 script and simulate whiffing during every delay/feint hold
  const save = fresh();
  const s = createWestAssassinState();
  stepWestAssassin(
    s,
    0.016,
    1.0,
    TOWN_WEST_AMBUSH_TRIGGER_X - 20,
    TOWN_CLIFF_Y,
    "exterior",
    save,
    false,
    false,
    () => 0,
  );
  let now = 1.65;
  stepWestAssassin(s, 0.016, now, -6220, TOWN_CLIFF_Y, "exterior", save, false, false, () => 0);

  let delayHoldSeen = false;
  let feintSwapped = false;
  let pendingFakeDir: 1 | -1 | null = null;
  const strikes: { slashNo: number; kind: string; damage: number; baitedWhiff: boolean; lethal: boolean }[] = [];

  while (s.slashIndex < WEST_ASSASSIN_TOTAL_SLASHES) {
    now += 0.02;
    // Whiff early while inside delay hold or right after feint fake flash (before 0.12s true flash)
    const inTrap = s.holdRatio > 0.1 || s.feintEmittedFor === s.slashIndex;
    const evs = stepWestAssassin(
      s,
      0.02,
      now,
      -6220,
      TOWN_CLIFF_Y,
      "exterior",
      save,
      false,
      inTrap,
      () => 0,
    );
    for (const ev of evs) {
      if (ev.type === "delayHold") {
        delayHoldSeen = true;
      } else if (ev.type === "feintFlash") {
        pendingFakeDir = ev.fakeDir;
      } else if (ev.type === "telegraph" && pendingFakeDir !== null) {
        assert.equal(ev.dir, -pendingFakeDir, "feint must swap sides before true flash");
        feintSwapped = true;
        pendingFakeDir = null;
      } else if (ev.type === "strike") {
        strikes.push({
          slashNo: ev.slashNo,
          kind: ev.kind,
          damage: ev.damage,
          baitedWhiff: ev.baitedWhiff,
          lethal: ev.lethal,
        });
        recordWestAssassinSlashResult(s, false, now, save);
      }
    }
  }

  assert.equal(delayHoldSeen, true);
  assert.equal(feintSwapped, true);
  assert.equal(strikes.length, 20);
  const firstSnap = strikes.find((x) => x.kind === "snap")!;
  assert.equal(firstSnap.damage, 2);
  const baitedDelay = strikes.find((x) => x.kind === "delay" && !x.lethal)!;
  assert.equal(baitedDelay.baitedWhiff, true);
  assert.equal(baitedDelay.damage, 3);
  const baitedFeint = strikes.find((x) => x.kind === "feint")!;
  assert.equal(baitedFeint.baitedWhiff, true);
  assert.equal(baitedFeint.damage, 3);
  const lastStrike = strikes[19]!;
  assert.equal(lastStrike.lethal, true);
  assert.equal(lastStrike.damage, 99);
});

test("被无名刺客斩杀在望风崖惊醒、零扣币不涨通缉，且存档序列化兼容", () => {
  const save = fresh();
  save.beadCoins = 14;
  save.town!.wantedPeak = 1;
  const s = createWestAssassinState();
  stepWestAssassin(s, 0.016, 1.0, -6200, TOWN_CLIFF_Y, "exterior", save, false);
  const res = resolveWestAssassinHeroSlain(s, 2.0, save);
  assert.equal(res.x, TOWN_WEST_WAKEUP_POS.x);
  assert.equal(res.y, TOWN_WEST_WAKEUP_POS.y);
  assert.equal(save.beadCoins, 14);
  assert.equal(save.town?.wantedPeak, 1);
  assert.equal(s.phase, "idle");
  assert.ok(
    save.logs.some((l) => formatLogEntry(l, "zh-CN").includes("雾隙无影客")),
  );
  const enEntry = save.logs.find((l) =>
    formatLogEntry(l, "zh-CN").includes("雾隙无影客"),
  );
  assert.ok(enEntry && formatLogEntry(enEntry, "en-US").includes("Mistveil Shadow"));

  save.town!.westAssassinDefeated = true;
  save.town!.westAssassinBestParries = 18;
  save.town!.assassinContractShard = true;
  const reparsed = parseSave(JSON.stringify(save));
  assert.equal(reparsed?.town?.westAssassinEncounters, 1);
  assert.equal(reparsed?.town?.westAssassinDefeated, true);
  assert.equal(reparsed?.town?.westAssassinBestParries, 18);
  assert.equal(reparsed?.town?.assassinContractShard, true);
});

test("塞蕾娜《月镜映照》对西侧雾隙无影客触发「（大概……？）」meta吐槽且无阿拉伯数字", () => {
  const slainSave = fresh();
  slainSave.town!.westAssassinEncounters = 1;
  const slainScript = buildMoonDeerScript(slainSave);
  const slainHabit = slainScript.find((n) => n.id === "deed-habit");
  assert.ok(slainHabit);
  assert.match(slainHabit.text, /（大概……？）/);
  assert.match(slainHabit.text, /二十连斩/);
  for (const node of slainScript) {
    assert.doesNotMatch(node.text, /\d/);
  }

  const winSave = fresh();
  winSave.town!.westAssassinEncounters = 2;
  winSave.town!.westAssassinDefeated = true;
  const winScript = buildMoonDeerScript(winSave);
  const winHabit = winScript.find((n) => n.id === "deed-habit");
  assert.ok(winHabit);
  assert.match(winHabit.text, /（大概……？）/);
  assert.match(winHabit.text, /二十连穿身斩/);
  for (const node of winScript) {
    assert.doesNotMatch(node.text, /\d/);
  }
});
