import assert from "node:assert/strict";
import test from "node:test";
import {
  advanceDialogue,
  createDialogueState,
  currentDialogueNode,
  isLineFullyRevealed,
  selectDialogueChoice,
  skipDialogue,
  stepDialogueTyping,
} from "../src/dialogue.ts";
import {
  MOON_MIRROR_ITEM,
  analyzePlayerDeeds,
  buildMoonDeerScript,
  serenaPortraitSvg,
  shouldTriggerMoonDeerCutscene,
} from "../src/content/moon-deer-cutscene.ts";
import { ELVEN_SKY_GATE } from "../src/elven-gate.ts";
import { fresh } from "../src/state.ts";

test("通用对话状态机支持逐字显示、首次补全整句、二次推进、二选一与跳过", () => {
  const script = buildMoonDeerScript(fresh());
  let state = createDialogueState(script);
  assert.equal(state.finished, false);
  assert.equal(currentDialogueNode(state)?.id, "complain-1");
  assert.equal(isLineFullyRevealed(state), false);

  // 打字机递增显示
  const step1 = stepDialogueTyping(state, 0.2, 30);
  state = step1.state;
  assert.equal(step1.newlyRevealedChars, 6);
  assert.equal(state.revealedChars, 6);
  assert.equal(isLineFullyRevealed(state), false);

  // 首次推进补全当前行而不直接切句
  state = advanceDialogue(state);
  assert.equal(isLineFullyRevealed(state), true);
  assert.equal(currentDialogueNode(state)?.id, "complain-1");

  // 再次推进切换下一句并重置计数
  state = advanceDialogue(state);
  assert.equal(currentDialogueNode(state)?.id, "complain-2");
  assert.equal(state.revealedChars, 0);

  // 推进到三连发收尾二选一节点 deed-style，并验证未选前不会直接跳过
  for (let i = 0; i < 14 && currentDialogueNode(state)?.id !== "deed-style"; i++) {
    state = advanceDialogue(state);
  }
  assert.equal(currentDialogueNode(state)?.id, "deed-style");
  state = advanceDialogue(state);
  assert.equal(isLineFullyRevealed(state), true);
  const blocked = advanceDialogue(state);
  assert.equal(currentDialogueNode(blocked)?.id, "deed-style");

  // 选取选项 2 后进入对应回复，再跳过结束
  state = selectDialogueChoice(state, "choice-point");
  assert.equal(currentDialogueNode(state)?.id, "reply-point");
  assert.deepEqual(state.chosenIds, ["choice-point"]);

  state = skipDialogue(state);
  assert.equal(state.finished, true);
  assert.equal(state.skipped, true);
});

test("月之王女塞蕾娜「月镜映照」剧本包含三连发开盒、零阿拉伯数字与全情绪头像", () => {
  const scenarios = [
    fresh(),
    (() => {
      const s = fresh();
      s.bestiary["boss:elf-princess"] = 1;
      return s;
    })(),
    (() => {
      const s = fresh();
      s.outlandSeal = true;
      return s;
    })(),
    (() => {
      const s = fresh();
      s.bestiary["boss:elf-princess"] = 1;
      s.outlandSeal = true;
      return s;
    })(),
    (() => {
      const s = fresh();
      s.outlandGateUnlocked = true;
      s.outlandVisited = true;
      s.beads = Array.from({ length: 50 }, (_, i) => `b-${i}`);
      s.bestGrades = { a: "B", b: "B" };
      return s;
    })(),
    (() => {
      const s = fresh();
      s.bestiary["elite:elf-shield"] = 1;
      s.logs.push("拉法瑞尔山前残笺：...");
      s.difficulty = "challenge";
      return s;
    })(),
  ];

  const featTexts = scenarios.map(
    (sc) => buildMoonDeerScript(sc).find((n) => n.id === "deed-feat")?.text ?? "",
  );
  assert.equal(new Set(featTexts).size, 6);
  assert.match(featTexts[0], /西维王国/);
  assert.match(featTexts[1], /艾蕾诺亚/);
  assert.match(featTexts[1], /宝具/);
  assert.match(featTexts[1], /超位级魔法/);
  assert.match(featTexts[2], /极渊/);
  assert.match(featTexts[3], /莫尔加/);
  assert.match(featTexts[3], /宝具/);
  assert.match(featTexts[3], /超位级魔法/);
  assert.match(featTexts[4], /裂隙门/);
  assert.match(featTexts[5], /高庭巡卫/);

  // 验证全部剧本无断链、含 mirror-scan / bestow-mirror / sister-warn / vanish，且完全不含阿拉伯数字
  for (const s of scenarios) {
    const sc = buildMoonDeerScript(s);
    const ids = new Set(sc.map((n) => n.id));
    for (const node of sc) {
      assert.doesNotMatch(node.text, /\d/, `node ${node.id} should stay free of digits`);
      if (node.nextId) assert.ok(ids.has(node.nextId), `missing nextId ${node.nextId}`);
      for (const ch of node.choices ?? []) {
        assert.ok(ids.has(ch.nextId), `missing choice nextId ${ch.nextId}`);
      }
    }
    assert.ok(sc.some((n) => n.id === "mirror-scan" && n.cue === "mirror-scan"));
    assert.ok(sc.some((n) => n.id === "deed-feat"));
    assert.ok(sc.some((n) => n.id === "deed-habit"));
    assert.ok(sc.some((n) => n.id === "deed-style" && (n.choices?.length ?? 0) === 2));
    assert.ok(sc.some((n) => n.cue === "bestow-mirror"));
    assert.ok(sc.some((n) => n.cue === "sister-warn"));
    assert.ok(sc.some((n) => n.cue === "vanish"));
  }

  assert.equal(MOON_MIRROR_ITEM.name, "月之镜");
  for (const mood of ["annoyed", "smug", "mocking", "tsundere", "panicked", "neutral"] as const) {
    const svg = serenaPortraitSvg(mood);
    assert.match(svg, /^<svg\b/);
    assert.match(svg, /<\/svg>$/);
  }
});

test("analyzePlayerDeeds 全面覆盖 12 项战绩、6 项收集习惯与 7 项战斗风格", () => {
  // 1. 战绩分支全覆盖
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      clearedBosses: ["final"],
    }).featId,
    "final-cleared",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      bestiary: { "elite:rift-witch": 1 },
    }).featId,
    "rift-witch",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      bestiary: { "elite:rift-saber": 1 },
    }).featId,
    "rift-duo",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      clearedBosses: ["mirror"],
    }).featId,
    "mirror-boss",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      bestiary: { "elite:frost-warden": 1 },
    }).featId,
    "ancient-automatons",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      bestiary: { "elite:lotus": 1 },
    }).featId,
    "rift-hunters",
  );

  // 2. 探索习惯分支全覆盖
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      lenses: Array.from({ length: 12 }, (_, i) => `lens-0-${i}`),
    }).habitId,
    "prism-perfectionist",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      trials: ["seal-0", "seal-1"],
    }).habitId,
    "wind-poet",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      logs: ["拉法瑞尔山前残笺：..."],
    }).habitId,
    "rafaerel-note",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      stones: [0, 1],
    }).habitId,
    "stone-keeper",
  );
  assert.equal(analyzePlayerDeeds(fresh()).habitId, "prism-skipper");

  // 3. 战斗风格分支全覆盖
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      boons: ["wind-feather", "aerial-grace", "mirror-riposte", "flash-step"],
    }).styleId,
    "boon-lantern-tree",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      bestGrades: { e1: "S", e2: "S" },
    }).styleId,
    "sharp-duelist",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      bestGrades: { e1: "B", e2: "B" },
    }).styleId,
    "scrappy-survivor",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      elapsed: 24 * 60_000,
    }).styleId,
    "leisure-stroller",
  );
  assert.equal(
    analyzePlayerDeeds({
      ...fresh(),
      clearedBosses: ["dew-crown", "twin"],
      elapsed: 5 * 60_000,
    }).styleId,
    "hasty-runner",
  );
  assert.equal(analyzePlayerDeeds(fresh()).styleId, "bare-handed");
});

test("月之鹿一次性触发严格限定在星盘昇空仪顶层落地且受 moonDeerMet 控制", () => {
  const s = fresh();
  assert.equal(
    shouldTriggerMoonDeerCutscene(s, ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY, true),
    true,
  );
  assert.equal(
    shouldTriggerMoonDeerCutscene(s, ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY, false),
    false,
  );
  assert.equal(
    shouldTriggerMoonDeerCutscene(s, ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.groundY, true),
    false,
  );
  assert.equal(
    shouldTriggerMoonDeerCutscene(s, ELVEN_SKY_GATE.x + 500, ELVEN_SKY_GATE.platformY, true),
    false,
  );

  s.moonDeerMet = true;
  assert.equal(
    shouldTriggerMoonDeerCutscene(s, ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY, true),
    false,
  );
});
