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
import { fresh } from "../src/state.ts";

test("晨露博物志生成 6 大卷宗共 72 篇独立词条且关联索引零断链", () => {
  assert.equal(CODEX_CATEGORIES.length, 6);
  const entries = buildCodexEntries(fresh(), { started: true });
  assert.equal(entries.length, 72);

  const ids = new Set(entries.map((e) => e.id));
  assert.equal(ids.size, 72);

  const counts = Object.fromEntries(
    CODEX_CATEGORIES.map((c) => [
      c.id,
      entries.filter((e) => e.category === c.id).length,
    ]),
  );
  assert.deepEqual(counts, {
    creatures: 6,
    bosses: 17,
    boons: 18,
    skills: 10,
    world: 9,
    music: 12,
  });

  const p1 = entries.find((e) => e.id === "bgm:p1");
  const p2 = entries.find((e) => e.id === "bgm:p2");
  assert.equal(p1?.action?.kind, "preview-bgm");
  assert.equal(p2?.action?.kind, "preview-bgm");

  const princessEntry = entries.find((e) => e.id === "boss:elf-princess");
  assert.ok(princessEntry);
  assert.equal(princessEntry.unlocked, false);

  const defeatedSave = fresh();
  defeatedSave.bestiary["boss:elf-princess"] = 1;
  const defeatedEntries = buildCodexEntries(defeatedSave, { started: true });
  const unlockedPrincess = defeatedEntries.find(
    (e) => e.id === "boss:elf-princess",
  );
  assert.equal(unlockedPrincess?.unlocked, true);
  assert.equal(unlockedPrincess?.action?.kind, "rematch");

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
  assert.equal(comp.total, 67);
  assert.equal(comp.pct, Math.round((11 / 67) * 100));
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
