import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { buildCodexEntries } from "../src/codex-data.ts";
import { codexSpecimenSvg } from "../src/codex-art.ts";
import {
  codexMorgaRule,
  codexSkyGateOwned,
  codexWestAssassinRule,
  normalizeCodexArtKey,
} from "../src/codex/rules.ts";
import {
  computeBoonSeedFrom,
  resolveSynergyFuseCandidate,
} from "../src/game/boon-flow.ts";
import { getLocale, setLocale } from "../src/i18n/index.ts";
import { fresh, parseSave } from "../src/state.ts";

const root = path.resolve(import.meta.dirname, "..");

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectTsFiles(full));
    else if (entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

test("modular architecture: src/main.ts is strictly under 2,000 lines and leaf modules never import main.ts", () => {
  const mainLines = fs
    .readFileSync(path.join(root, "src/main.ts"), "utf8")
    .split(/\r?\n/).length;
  assert.ok(
    mainLines < 2000,
    `Expected src/main.ts to stay below 2,000 lines, got ${mainLines}`,
  );

  const extractedFiles = [
    ...collectTsFiles(path.join(root, "src/game")),
    ...collectTsFiles(path.join(root, "src/codex")),
  ];
  assert.ok(extractedFiles.length >= 15);
  for (const file of extractedFiles) {
    const src = fs.readFileSync(file, "utf8");
    const rel = path.relative(root, file);
    assert.equal(
      /from\s+["'][^"']*main(?:\.ts)?["']/.test(src),
      false,
      `${rel} must not import src/main.ts`,
    );
  }
});

test("codex rules & EN/ZH parity across fresh, mid-run, and legacy saves", () => {
  const midSave = fresh();
  midSave.clearedBosses = ["dew-crown", "twin"];
  midSave.beads = ["b1", "b2", "b3"];
  midSave.lenses = ["lens-0-0", "lens-1-0"];
  midSave.bestiary = {
    moss: 4,
    "elite:lotus": 2,
    "boss:dew-crown": 2,
    "boss:elf-princess": 1,
    "boss:west-assassin": 1,
  };
  midSave.outlandGateUnlocked = true;
  midSave.outlandSeal = true;
  midSave.town!.westAssassinDefeated = true;
  midSave.town!.westAssassinBestParries = 20;
  midSave.town!.rolandDuelWon = true;
  midSave.town!.gateOpened = true;
  midSave.town!.reputation = 16;

  const legacyWestSave = parseSave(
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
      bestiary: { "boss:west-assassin": 1 },
      town: { westAssassinBestParries: 20 },
    }),
  )!;

  assert.equal(codexMorgaRule(legacyWestSave).count, 1);
  assert.equal(codexWestAssassinRule(legacyWestSave).count, 1);
  assert.equal(codexWestAssassinRule(legacyWestSave).bestParries, 20);
  assert.equal(codexSkyGateOwned(midSave).owned, true);
  assert.equal(normalizeCodexArtKey("chronicle:prologue"), "prologue");
  assert.equal(normalizeCodexArtKey("boss:morga"), "morga");

  const prevLocale = getLocale();
  try {
    for (const [label, srcSave] of [
      ["fresh", fresh()],
      ["midSave", midSave],
      ["legacyWestSave", legacyWestSave],
    ] as const) {
      setLocale("zh-CN");
      const zh = buildCodexEntries(srcSave, {
        started: true,
        previewTrack: null,
        maxAirJumps: 2,
      });
      setLocale("en-US");
      const en = buildCodexEntries(srcSave, {
        started: true,
        previewTrack: null,
        maxAirJumps: 2,
      });
      assert.equal(en.length, zh.length, `${label}: entry count mismatch`);
      assert.deepEqual(
        en.map((e) => e.id),
        zh.map((e) => e.id),
        `${label}: entry IDs mismatch`,
      );
      for (let i = 0; i < zh.length; i++) {
        assert.equal(en[i].unlocked, zh[i].unlocked, `${label}:${zh[i].id} unlocked`);
        assert.equal(Boolean(en[i].owned), Boolean(zh[i].owned), `${label}:${zh[i].id} owned`);
        assert.equal(en[i].action?.kind, zh[i].action?.kind, `${label}:${zh[i].id} action.kind`);
        assert.equal(en[i].action?.target, zh[i].action?.target, `${label}:${zh[i].id} action.target`);
        assert.equal(en[i].count, zh[i].count, `${label}:${zh[i].id} count`);
        assert.equal(
          normalizeCodexArtKey(en[i].artKey),
          normalizeCodexArtKey(zh[i].artKey),
          `${label}:${zh[i].id} artKey`,
        );
        const svg = codexSpecimenSvg({ ...en[i], unlocked: true });
        assert.ok(svg.length > 20, `${label}:${en[i].id} specimen SVG empty`);
      }
    }
  } finally {
    setLocale(prevLocale);
  }
});

test("headless boon-flow helpers compute deterministic seed and synergy fuse partner", () => {
  const s = fresh();
  s.clearedBosses = ["dew-crown", "twin-iris"];
  s.beads = ["a", "b", "c", "d", "e"];
  assert.equal(computeBoonSeedFrom(s, 3, 7), 2 * 31 + 5 + 3 * 17 + 7);

  // When owning "mirror-riposte" without "bullet-reflect", synergy partner "bullet-reflect" fuses into choices.
  const partner = resolveSynergyFuseCandidate(
    ["mirror-riposte"],
    [{ id: "wind-feather" }, { id: "dew-vitality" }, { id: "heavy-cleave" }],
  );
  assert.equal(partner, "bullet-reflect");

  // Already present in offered choices -> skipped cleanly.
  const skipped = resolveSynergyFuseCandidate(
    ["mirror-riposte"],
    [{ id: "bullet-reflect" }, { id: "dew-vitality" }],
  );
  assert.notEqual(skipped, "bullet-reflect");
});

test("regression #104/#105/#107: codex scroll reset, same-frame modal halt, and menu focus return", async (t) => {
  const codexUiSrc = fs.readFileSync(path.join(root, "src/codex-ui.ts"), "utf8");
  assert.match(
    codexUiSrc,
    /<main class="codex-detail" data-codex-active-id="\$\{escapeHtml\(body\.activeId\)\}">/,
  );

  // #105 fixed-step loop and activeFrameDt stop immediately when town/moon-deer modals open
  const mainSrc = fs.readFileSync(path.join(root, "src/main.ts"), "utf8");
  assert.match(
    mainSrc,
    /while\s*\([\s\S]{0,240}!app\.townDialog\s*&&\s*!app\.townPanel\s*&&\s*!app\.moonDeerDialog/,
  );
  assert.match(
    mainSrc,
    /if\s*\(app\.townDialog\s*\|\|\s*app\.townPanel\s*\|\|\s*app\.moonDeerDialog\)\s*\{\s*this\.accumulator\s*=\s*0;/,
  );

  // #104 & #107 behavioral checks against codex-controller
  const { app } = await import("../src/game/app-state.ts");
  const { closeCodex, openCodex, refreshCodexBody } = await import(
    "../src/game/codex-controller.ts"
  );
  const prevApp = { ...app };
  const prevDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
  t.after(() => {
    Object.assign(app, prevApp);
    if (prevDoc) Object.defineProperty(globalThis, "document", prevDoc);
    else Reflect.deleteProperty(globalThis, "document");
  });

  const detail = {
    dataset: { codexActiveId: "boss:dew-crown" } as Record<string, string>,
    scrollTop: 320,
    innerHTML: "",
    contains: () => false,
    querySelector: () => null,
  };
  const nav = {
    innerHTML: "",
    contains: () => false,
    querySelector: () => null,
  };
  const shell = {
    querySelector: (sel: string) =>
      sel === ".codex-detail"
        ? detail
        : sel === ".codex-nav-list"
          ? nav
          : null,
    querySelectorAll: () => [],
  };
  let focusedSelector = "";
  const entryBtn = {
    dataset: { action: "codex" },
    closest: (sel: string) => (sel === "[data-action]" ? entryBtn : null),
    focus: () => {
      focusedSelector = 'button[data-action="codex"]';
    },
  };
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { activeElement: entryBtn },
  });
  app.ui = {
    querySelector: (sel: string) =>
      sel === ".codex-shell"
        ? shell
        : sel === 'button[data-action="codex"]'
          ? entryBtn
          : null,
  } as unknown as HTMLDivElement;
  app.scene = { started: false, clearInput() {} } as typeof app.scene;
  app.onRender = () => {};
  app.mode = "title";

  openCodex("bosses", "boss:dew-crown");
  // Same rendered entry -> preserve scrollTop
  refreshCodexBody();
  assert.equal(detail.scrollTop, 320);

  // Caller mutates app.codexSelectedId BEFORE refreshCodexBody -> still resets to 0
  app.codexSelectedId = "boss:twin";
  refreshCodexBody();
  assert.equal(detail.dataset.codexActiveId, "boss:twin");
  assert.equal(detail.scrollTop, 0);

  // Closing codex from title restores focus to the codex entry button
  closeCodex();
  assert.equal(app.mode, "title");
  assert.equal(focusedSelector, 'button[data-action="codex"]');
});
