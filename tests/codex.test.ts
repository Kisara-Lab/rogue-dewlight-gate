import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveBgmCue } from "../src/bgm.ts";
import {
  CODEX_CATEGORIES,
  buildCodexEntries,
  codexCompletion,
  filterCodexEntries,
} from "../src/codex-data.ts";
import { renderCodexBody } from "../src/codex-ui.ts";
import { BOSS_ORDER, gateOpenForSave } from "../src/content/bosses.ts";
import { fresh } from "../src/state.ts";
import { TOWN_DISCOVERY_KEYS } from "../src/town/level.ts";

test("晨露博物志生成 7 大卷宗共 124 篇独立词条且关联索引零断链", () => {
  assert.equal(CODEX_CATEGORIES.length, 7);
  const entries = buildCodexEntries(fresh(), { started: true });
  assert.equal(entries.length, 124);

  const ids = new Set(entries.map((e) => e.id));
  assert.equal(ids.size, 124);

  const counts = Object.fromEntries(
    CODEX_CATEGORIES.map((c) => [
      c.id,
      entries.filter((e) => e.category === c.id).length,
    ]),
  );
  assert.deepEqual(counts, {
    creatures: 6,
    bosses: 30,
    boons: 18,
    skills: 10,
    world: 15,
    music: 20,
    chronicles: 25,
  });

  for (const bgmId of ["bgm:t1", "bgm:t2", "bgm:t3", "bgm:t4", "bgm:m1"]) {
    assert.ok(ids.has(bgmId), `missing ${bgmId}`);
    assert.equal(entries.find((e) => e.id === bgmId)?.action?.kind, "preview-bgm");
  }

  assert.ok(ids.has("landmark:morning-mist-town"));
  assert.ok(ids.has("landmark:sivi-star-signet"));
  assert.ok(ids.has("landmark:sivi-vanguard-duel"));
  assert.ok(ids.has("chronicle:sivi-frontier-town"));
  assert.ok(ids.has("chronicle:sivi-wanted-chaos"));

  const p1 = entries.find((e) => e.id === "bgm:p1");
  const p2 = entries.find((e) => e.id === "bgm:p2");
  assert.equal(p1?.action?.kind, "preview-bgm");
  assert.equal(p2?.action?.kind, "preview-bgm");

  const princessEntry = entries.find((e) => e.id === "boss:elf-princess");
  assert.ok(princessEntry);
  assert.equal(princessEntry.unlocked, false);

  const assassinEntry = entries.find((e) => e.id === "boss:west-assassin");
  assert.ok(assassinEntry);
  assert.equal(assassinEntry.unlocked, false);

  const assassinSave = fresh();
  assassinSave.town!.westAssassinEncounters = 1;
  assassinSave.town!.westAssassinDefeated = true;
  const assassinUnlocked = buildCodexEntries(assassinSave, { started: true }).find(
    (e) => e.id === "boss:west-assassin",
  );
  assert.equal(assassinUnlocked?.unlocked, true);
  assert.equal(assassinUnlocked?.owned, true);

  const defeatedSave = fresh();
  defeatedSave.bestiary["boss:elf-princess"] = 1;
  const defeatedEntries = buildCodexEntries(defeatedSave, { started: true });
  const unlockedPrincess = defeatedEntries.find(
    (e) => e.id === "boss:elf-princess",
  );
  assert.equal(unlockedPrincess?.unlocked, true);
  assert.equal(unlockedPrincess?.action?.kind, "rematch");
  assert.match(unlockedPrincess?.tactics ?? "", /星冠战术/);
  const princessDeep = unlockedPrincess?.chronicle?.join("\n") ?? "";
  assert.match(princessDeep, /宝具/);
  assert.match(princessDeep, /超位级魔法/);

  const sovereignEntry = defeatedEntries.find(
    (e) => e.id === "chronicle:elven-sovereign",
  );
  assert.match(sovereignEntry?.chronicle?.join("\n") ?? "", /宝具/);
  assert.match(sovereignEntry?.chronicle?.join("\n") ?? "", /超位级魔法/);

  const etiquetteEntry = defeatedEntries.find(
    (e) => e.id === "chronicle:morning-star-etiquette",
  );
  assert.match(etiquetteEntry?.chronicle?.join("\n") ?? "", /宝具/);
  assert.match(etiquetteEntry?.chronicle?.join("\n") ?? "", /超位级魔法/);
  assert.ok(
    etiquetteEntry?.stats?.some(
      (st) => st.label === "巡庭自缚" && st.pct === 35,
    ),
  );

  for (const entry of entries) {
    for (const rel of entry.relatedIds) {
      assert.ok(ids.has(rel), `broken relatedId "${rel}" in "${entry.id}"`);
    }
  }
});

test("百科检索、仅看已解锁筛选与全书完成度计算准确", () => {
  const s = fresh();
  s.bestiary = { moss: 3, spitter: 1, "elite:venom": 2 };
  s.clearedBosses = ["dew-crown"];
  s.boons = ["wind-feather", "aerial-grace", "mirror-riposte"];
  s.lenses = ["lens-0-0", "lens-0-1"];
  s.stones = [0];

  const entries = buildCodexEntries(s, {
    started: true,
    previewTrack: "b1",
    maxAirJumps: 2,
  });

  const parryHits = filterCodexEntries(entries, { query: "招架" });
  assert.ok(parryHits.some((e) => e.id === "skill:parry"));
  assert.ok(parryHits.some((e) => e.id === "creature:spitter"));

  const heavyHits = filterCodexEntries(entries, { query: "霸体" });
  assert.ok(heavyHits.some((e) => e.id === "creature:crusher"));

  const skyHits = filterCodexEntries(entries, { query: "三段跳" });
  assert.ok(skyHits.some((e) => e.id === "synergy:sky-dancer"));

  const bgmHits = filterCodexEntries(entries, { query: "Wild Orchard" });
  assert.ok(bgmHits.some((e) => e.id === "bgm:theme"));

  const witchHits = filterCodexEntries(entries, { query: "莎慕" });
  assert.ok(witchHits.some((e) => e.id === "elite:rift-witch"));
  assert.ok(witchHits.some((e) => e.id === "chronicle:witch-codex"));
  const explosionHits = filterCodexEntries(entries, { query: "爆裂" });
  assert.ok(explosionHits.some((e) => e.id === "elite:rift-witch"));
  const aegisHits = filterCodexEntries(entries, { query: "固有防卫" });
  assert.ok(aegisHits.some((e) => e.id === "chronicle:witch-codex"));

  const frostHits = filterCodexEntries(entries, { query: "霜眠" });
  assert.ok(frostHits.some((e) => e.id === "elite:frost-warden"));
  assert.ok(frostHits.some((e) => e.id === "chronicle:frost-automatons"));
  const pillarHits = filterCodexEntries(entries, { query: "冰柱" });
  assert.ok(pillarHits.some((e) => e.id === "elite:frost-warden"));

  const chimeHits = filterCodexEntries(entries, { query: "鸣风" });
  assert.ok(chimeHits.some((e) => e.id === "elite:chime-sylph"));
  assert.ok(chimeHits.some((e) => e.id === "chronicle:windchime-canopy"));
  const chimeSvg = renderCodexBody(
    entries,
    {
      category: "bosses",
      selectedId: "elite:chime-sylph",
      query: "鸣风",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    (id) => id,
  );
  assert.ok(chimeSvg.detailHtml.includes("<svg"));

  const prismHits = filterCodexEntries(entries, { query: "折镜" });
  assert.ok(prismHits.some((e) => e.id === "elite:prism-weaver"));
  assert.ok(prismHits.some((e) => e.id === "chronicle:prism-optics"));
  const prismRendered = renderCodexBody(
    entries,
    {
      category: "bosses",
      selectedId: "elite:prism-weaver",
      query: "折镜",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    (id) => id,
  );
  assert.ok(prismRendered.detailHtml.includes("<svg"));

  const skyGateHits = filterCodexEntries(entries, { query: "垂星界关" });
  assert.ok(skyGateHits.some((e) => e.id === "landmark:elven-sky-gate"));
  assert.ok(skyGateHits.some((e) => e.id === "chronicle:elven-sky-gate"));
  const skyGateRendered = renderCodexBody(
    entries,
    {
      category: "world",
      selectedId: "landmark:elven-sky-gate",
      query: "垂星界关",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    (id) => id,
  );
  assert.ok(skyGateRendered.detailHtml.includes("<svg"));

  for (const [q, expectedId] of [
    ["西维王国", "chronicle:origin-continent-sivi"],
    ["拉法瑞尔山", "chronicle:origin-continent-sivi"],
    ["龙之国", "chronicle:dragon-realm-flame"],
    ["魔法火龙", "chronicle:dragon-realm-flame"],
    ["王国勇者", "chronicle:sivi-heroes-dispatch"],
    ["塞蕾娜", "chronicle:moon-princess-serena"],
    ["月之镜", "chronicle:moon-princess-serena"],
  ] as const) {
    const hits = filterCodexEntries(entries, { query: q });
    assert.ok(hits.some((e) => e.id === expectedId), `query "${q}" should match ${expectedId}`);
    const rendered = renderCodexBody(
      entries,
      {
        category: "chronicles",
        selectedId: expectedId,
        query: q,
        unlockedOnly: false,
        previewTrack: null,
        started: true,
      },
      (id) => id,
    );
    assert.ok(rendered.detailHtml.includes("<svg"));
  }

  const b1 = entries.find((e) => e.id === "bgm:b1");
  assert.equal(b1?.action?.kind, "stop-bgm");
  const dewBoss = entries.find((e) => e.id === "boss:dew-crown");
  assert.equal(dewBoss?.action?.kind, "rematch");

  const unlockedCreatures = filterCodexEntries(entries, {
    category: "creatures",
    unlockedOnly: true,
  });
  assert.equal(unlockedCreatures.length, 2);

  const comp = codexCompletion(s);
  assert.equal(comp.unlocked, 11);
  assert.equal(comp.total, 78);
  assert.equal(comp.pct, Math.round((11 / 78) * 100));
});

test("百科原声试听正确覆写 BGM 裁决并支持清零恢复", () => {
  const previewCue = resolveBgmCue({
    mode: "pause",
    started: true,
    region: 0,
    inEncounter: false,
    previewTrack: "b3",
  });
  assert.deepEqual(previewCue, {
    track: "b3",
    intensity: "normal",
    ducked: false,
  });

  const finalCue = resolveBgmCue({
    mode: "pause",
    started: false,
    region: 0,
    inEncounter: false,
    previewTrack: "b4",
  });
  assert.deepEqual(finalCue, {
    track: "b4",
    intensity: "enraged",
    ducked: false,
  });

  const restored = resolveBgmCue({
    mode: "play",
    started: true,
    region: 1,
    inEncounter: false,
    previewTrack: null,
  });
  assert.deepEqual(restored, {
    track: "s2",
    intensity: "normal",
    ducked: false,
  });
});

test("主题曲 Wild Orchard 在百科中收录并渲染完整歌词分段且不含结构标记", () => {
  const entries = buildCodexEntries(fresh(), { started: false });
  const theme = entries.find((e) => e.id === "bgm:theme");
  assert.ok(theme?.lyrics);
  assert.equal(theme.lyrics.length, 7);
  assert.equal(theme.lyrics[0][0], "Rust along the iron garden gate");
  assert.equal(theme.lyrics[6][3], "I am whole enough to leave");

  const byTag = filterCodexEntries(entries, { query: "歌词" });
  assert.ok(byTag.some((e) => e.id === "bgm:theme"));
  const byPhrase = filterCodexEntries(entries, { query: "iron garden gate" });
  assert.ok(byPhrase.some((e) => e.id === "bgm:theme"));

  const rendered = renderCodexBody(
    entries,
    {
      category: "music",
      selectedId: "bgm:theme",
      query: "",
      unlockedOnly: false,
      previewTrack: null,
      started: false,
    },
    (s) => s,
  );
  assert.match(rendered.detailHtml, /codex-lyrics/);
  assert.match(rendered.detailHtml, /codex-lyrics-flow/);
  assert.doesNotMatch(rendered.detailHtml, /codex-lyrics-grid/);
  assert.match(rendered.detailHtml, /原声歌词 · LYRICS/);
  assert.match(rendered.detailHtml, /Rust along the iron garden gate/);
  assert.match(rendered.detailHtml, /I am whole enough to leave/);
  assert.doesNotMatch(rendered.detailHtml, /\b(Chorus|Verse|Bridge|Outro)\b/);
});

test("全书 87 篇词条具备独立世界观考据、阵营归属与典籍引语且卷七渲染正确", () => {
  const entries = buildCodexEntries(fresh(), { started: true });

  for (const entry of entries) {
    assert.ok(entry.faction?.trim(), `missing faction on "${entry.id}"`);
    assert.ok(
      entry.chronicle && entry.chronicle.length > 0,
      `missing chronicle on "${entry.id}"`,
    );
    assert.ok(
      entry.quote?.text && entry.quote?.source,
      `missing quote on "${entry.id}"`,
    );
  }

  const boonLores = new Set(
    entries.filter((e) => e.kind === "boon").map((e) => e.lore),
  );
  assert.equal(boonLores.size, 12, "all 12 boons should have unique lore");

  const synergyLores = new Set(
    entries.filter((e) => e.kind === "synergy").map((e) => e.lore),
  );
  assert.equal(synergyLores.size, 6, "all 6 synergies should have unique lore");

  const elvenHits = filterCodexEntries(entries, { query: "精灵国" });
  assert.ok(elvenHits.some((e) => e.id === "chronicle:elven-sovereign"));
  assert.ok(elvenHits.some((e) => e.id === "boss:elf-princess"));
  assert.ok(elvenHits.some((e) => e.id === "elite:elf-shield"));

  const overtierHits = filterCodexEntries(entries, { query: "超位级魔法" });
  assert.ok(overtierHits.some((e) => e.id === "chronicle:elven-sovereign"));
  assert.ok(overtierHits.some((e) => e.id === "chronicle:morning-star-etiquette"));
  assert.ok(overtierHits.some((e) => e.id === "boss:elf-princess"));

  const treasureHits = filterCodexEntries(entries, { query: "宝具" });
  assert.ok(treasureHits.some((e) => e.id === "chronicle:elven-sovereign"));
  assert.ok(treasureHits.some((e) => e.id === "chronicle:morning-star-etiquette"));
  assert.ok(treasureHits.some((e) => e.id === "boss:elf-princess"));

  const assassinHits = filterCodexEntries(entries, { query: "雾隙无影客" });
  assert.ok(assassinHits.some((e) => e.id === "boss:west-assassin"));
  const shardHits = filterCodexEntries(entries, { query: "暗契" });
  assert.ok(shardHits.some((e) => e.id === "boss:west-assassin"));

  const gardenerHits = filterCodexEntries(entries, { query: "旧园丁" });
  assert.ok(gardenerHits.some((e) => e.id === "chronicle:old-gardener"));

  const riftHits = filterCodexEntries(entries, { query: "裂隙" });
  assert.ok(riftHits.some((e) => e.id === "chronicle:rift-hunters"));
  assert.ok(riftHits.some((e) => e.id === "chronicle:demon-scouts"));
  assert.ok(riftHits.some((e) => e.id === "elite:knight"));
  assert.ok(riftHits.some((e) => e.id === "elite:rift-sword"));
  assert.ok(riftHits.some((e) => e.id === "elite:rift-saber"));

  const demonHits = filterCodexEntries(entries, { query: "魔王" });
  assert.ok(demonHits.some((e) => e.id === "chronicle:demon-scouts"));
  assert.ok(demonHits.some((e) => e.id === "elite:rift-sword"));
  assert.ok(demonHits.some((e) => e.id === "elite:rift-saber"));
  assert.ok(demonHits.some((e) => e.id === "boss:morga"));
  assert.ok(demonHits.some((e) => e.id === "chronicle:abyssal-vanguard"));
  const morgaHits = filterCodexEntries(entries, { query: "莫尔加" });
  assert.ok(morgaHits.some((e) => e.id === "boss:morga"));
  assert.ok(morgaHits.some((e) => e.id === "outland:b2"));

  const renderedChronicle = renderCodexBody(
    entries,
    {
      category: "chronicles",
      selectedId: "chronicle:dawn-chronology",
      query: "",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    (s) => s,
  );
  assert.match(renderedChronicle.detailHtml, /codex-faction-pill/);
  assert.match(renderedChronicle.detailHtml, /codex-chronicle/);
  assert.match(renderedChronicle.detailHtml, /codex-quote-cite/);
  assert.match(renderedChronicle.detailHtml, /卷宗提要 · SYNOPSIS/);
  assert.match(renderedChronicle.detailHtml, /实地线索 · FIELD LEADS/);
  assert.match(renderedChronicle.detailHtml, /第一纪 · 筑园与折光/);
});

test("博物志花园传送门槛与路线图 gateOpenForSave 完全一致，不可用棱镜跳过守关者", () => {
  const allBosses = BOSS_ORDER;
  for (let mask = 0; mask < 1 << allBosses.length; mask++) {
    const cleared = allBosses.filter((_, bIdx) => (mask & (1 << bIdx)) !== 0);
    for (const lenses of [[], ["lens-0-0", "lens-1-0", "lens-2-0"]]) {
      const s = fresh();
      s.clearedBosses = cleared;
      s.lenses = lenses;
      const entries = buildCodexEntries(s, { started: true });
      for (let i = 0; i < 6; i++) {
        const g = entries.find((e) => e.id === `garden:${i}`);
        assert.ok(g);
        const expected = i === 0 || gateOpenForSave(s, i - 1);
        assert.equal(
          g.action?.kind === "warp",
          expected,
          `mismatch for garden:${i} cleared=[${cleared.join(",")}] lenses=[${lenses.join(",")}]`,
        );
      }
    }
  }
});

test("M2 回归：chronicle:abyssal-vanguard 使用专属熔炉 SVG 且 morning-mist-town 仅统计 6 个街区探明键", () => {
  const s = fresh();
  s.town!.gateOpened = true;
  // 混入暗格/杂项键，不应虚增 X/6 进度
  s.town!.discoveredSpots = [
    "gate-road",
    "sewer",
    "tavern-inn-stash",
    "sewer-stash",
  ];

  const entries = buildCodexEntries(s, { started: true });
  const vanguard = entries.find((e) => e.id === "chronicle:abyssal-vanguard");
  assert.equal(vanguard?.artKey, "abyssal-forge");

  const renderedForge = renderCodexBody(
    entries,
    {
      category: "chronicles",
      selectedId: "chronicle:abyssal-vanguard",
      query: "",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    (id) => id,
  );
  // 专属熔炉 SVG（铁砧/晶核），绝非默认时钟表盘
  assert.ok(renderedForge.detailHtml.includes("#220e34"));
  assert.ok(renderedForge.detailHtml.includes("#f092ff"));
  assert.ok(!renderedForge.detailHtml.includes("M110 36V74L134 90"));

  const townEntry = entries.find((e) => e.id === "landmark:morning-mist-town");
  assert.ok(townEntry);
  assert.equal(
    townEntry.stats.find((st) => st.label === "踏遍进度")?.value,
    `已探明 2/${TOWN_DISCOVERY_KEYS.length}`,
  );

  // 集齐 6 处探索键与完结标记后显示全探明
  s.town!.discoveredSpots = [...TOWN_DISCOVERY_KEYS, "town-explorer-done"];
  const doneEntries = buildCodexEntries(s, { started: true });
  const doneTown = doneEntries.find((e) => e.id === "landmark:morning-mist-town");
  assert.equal(
    doneTown?.stats.find((st) => st.label === "踏遍进度")?.value,
    "✦ 六处街区与暗渠全探明",
  );
});
