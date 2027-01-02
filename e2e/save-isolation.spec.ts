import { expect, test, type Page } from "@playwright/test";

const key = "dewlight.save.v2";
const existing = JSON.stringify({
  version: 2,
  revision: 40,
  checkpoint: 0,
  stones: [0],
  beads: ["original"],
  logs: [],
  lenses: [],
  angles: {},
  elapsed: 100,
  skillTutorial: true,
});

async function read(page: Page) {
  return page.evaluate((key) => localStorage.getItem(key), key);
}

async function holdSaveLock(page: Page) {
  await page.evaluate(
    (key) =>
      new Promise<void>((ready) => {
        void navigator.locks.request(
          key,
          () =>
            new Promise<void>((release) => {
              (window as any).releaseSave = release;
              ready();
            }),
        );
      }),
    key,
  );
}

test.beforeEach(async ({ context }, info) => {
  if (info.tags.includes("@empty")) return;
  await context.addInitScript(
    ({ key, existing }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, existing);
    },
    { key, existing },
  );
});

test("#115 preview startup, autosave, pause and unload preserve the journey", async ({
  page,
}) => {
  await page.goto("/?scene=town-west-assassin");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  expect(await read(page)).toBe(existing);
  await page.evaluate(() => {
    (window as any).dewlight.scene.getScene("journey").saveClock = 4;
  });
  await page.waitForFunction(
    () => (window as any).dewlight.scene.getScene("journey").saveClock < 3,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "pause");
  await page.goto("/");
  await expect(page.locator('[data-action="continue"]')).toBeVisible();
  expect(await read(page)).toBe(existing);
});

test("#119 concurrent continues serialize and reject the second writer", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await Promise.all(
    [page, other].map(async (tab) => {
      await tab.goto("/");
      await expect(tab.locator('[data-action="continue"]')).toBeVisible();
    }),
  );
  // Hold the same origin lock until both tabs have queued their first save.
  await holdSaveLock(page);
  for (const [index, tab] of [page, other].entries()) {
    await tab.evaluate((room) => {
      const game = (window as any).dewlight;
      const scene = game.scene.getScene("journey");
      game.loop.sleep();
      // Give each writer distinct progress before start() requests its save.
      const reset = scene.resetWorld.bind(scene);
      scene.resetWorld = () => {
        reset();
        scene.recordVisitedSurfaceRoom(room);
      };
      document
        .querySelector<HTMLButtonElement>('[data-action="continue"]')!
        .click();
      scene.collectBead("after-save-request");
    }, index + 1);
  }
  await expect
    .poll(() =>
      page.evaluate(
        async (key) =>
          (await navigator.locks.query()).pending?.filter((l) => l.name === key)
            .length,
        key,
      ),
    )
    .toBeGreaterThanOrEqual(2);
  expect(await read(page)).toBe(existing);
  await page.evaluate(() => (window as any).releaseSave());
  await expect(other.locator(".save-stale-banner")).toBeVisible();
  await expect(page.locator(".save-stale-banner")).toHaveCount(0);
  const winner = await read(page);
  expect(JSON.parse(winner!)).toMatchObject({
    revision: 41,
    visitedRooms: [0, 1],
  });
  expect(JSON.parse(winner!).beads).not.toContain("after-save-request");
  await other.close({ runBeforeUnload: true });
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  expect(await read(page)).toBe(winner);
});

test("#122 explicitly reopening completed training survives reload on HTTP fallback", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "locks", { value: undefined }),
  );
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  const toggle = page.locator('[data-action="training"]');
  await expect(toggle).toHaveText("重开训练光影");
  await toggle.click();
  await expect
    .poll(async () => JSON.parse((await read(page))!).trainingReopened)
    .toBe(true);
  await page.reload();
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  await expect(toggle).toHaveText("跳过训练光影");
  expect(JSON.parse((await read(page))!).skillTutorial).toBe(true);
  await toggle.click();
  await expect
    .poll(async () => JSON.parse((await read(page))!).trainingSkipped)
    .toBe(true);
});

test("#119 different content at the same revision invalidates an active tab", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  const other = await context.newPage();
  await other.goto("/");
  const changed = await other.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key)!);
    save.beads = ["other-progress"];
    const raw = JSON.stringify(save);
    localStorage.setItem(key, raw);
    return raw;
  }, key);
  await expect(page.locator(".save-stale-banner")).toBeVisible();
  await page.locator('[data-action="title"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  expect(await read(page)).toBe(changed);
});

test("#119 an external write at the title cannot authorize an earlier queued save", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  const other = await context.newPage();
  await other.goto("/");
  await holdSaveLock(page);
  await page.locator('[data-action="title"]').click();
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "title");
  await page.evaluate((key) => {
    window.addEventListener("storage", (ev) => {
      if (ev.key === key) (window as any).externalSave = ev.newValue;
    });
  }, key);
  const changed = await other.evaluate((key) => {
    const save = JSON.parse(localStorage.getItem(key)!);
    const changed = JSON.stringify({ ...save, beads: ["from-another-tab"] });
    localStorage.setItem(key, changed);
    return changed;
  }, key);
  await page.waitForFunction(
    (raw) => (window as any).externalSave === raw,
    changed,
  );
  await page.evaluate(() => (window as any).releaseSave());
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  expect(await read(page)).toBe(changed);
  await page.locator('[data-action="continue"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  expect(JSON.parse((await read(page))!).beads).toContain("from-another-tab");
});

async function failNextWrite(page: Page) {
  await page.evaluate((key) => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k === key) {
        Storage.prototype.setItem = original;
        (window as any).quotaTest = true;
        throw new DOMException("Full", "QuotaExceededError");
      }
      return original.call(this, k, value);
    };
  }, key);
}

test("#106 a failed fallback write keeps its revision and retries cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator('[data-action="continue"]')).toBeVisible();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "locks", { value: undefined }),
  );
  await failNextWrite(page);
  await page.locator('[data-action="continue"]').click();
  await page.waitForFunction(() => (window as any).quotaTest);
  expect(await read(page)).toBe(existing);
  await page.locator('[data-action="pause"]').click();
  await expect
    .poll(async () => JSON.parse((await read(page))!).revision)
    .toBe(41);
  expect(errors).toEqual([]);
});

test("#119 a failed title write can be retried from the in-memory progress", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  const before = await read(page);
  await page.evaluate(() =>
    (window as any).dewlight.scene.getScene("journey").collectBead("retry-me"),
  );
  await failNextWrite(page);
  await page.locator('[data-action="title"]').click();
  await expect(
    page.locator(".notice").filter({ hasText: "无法保存进度" }),
  ).toBeVisible();
  expect(await read(page)).toBe(before);
  await page.locator('[data-action="continue"]').click();
  await expect
    .poll(async () => JSON.parse((await read(page))!).beads)
    .toContain("retry-me");
});

for (const fromTitle of [false, true]) {
  test(`#119 closing from ${fromTitle ? "title" : "pause"} recovers the final progress queued behind a lock`, async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await page.locator('[data-action="continue"]').click();
    await page.locator('[data-action="pause"]').click();
    const blocker = await context.newPage();
    await blocker.goto("/");
    await holdSaveLock(blocker);
    const primary = await read(blocker);
    await page.evaluate(() => {
      (window as any).dewlight.scene
        .getScene("journey")
        .collectBead("last-pickup");
    });
    if (fromTitle) await page.locator('[data-action="title"]').click();
    await Promise.all([
      page.waitForEvent("close"),
      page.close({ runBeforeUnload: true }),
    ]);
    expect(await read(blocker)).toBe(primary);
    await blocker.evaluate(() => (window as any).releaseSave());
    if (fromTitle) await blocker.bringToFront();
    else await blocker.reload();
    await blocker.locator('[data-action="continue"]').click();
    await blocker.evaluate(
      (key) => navigator.locks.request(key, () => {}),
      key,
    );
    expect(JSON.parse((await read(blocker))!).beads).toContain("last-pickup");
    await expect(blocker.locator(".save-stale-banner")).toHaveCount(0);
  });
}

for (const fromTitle of [false, true]) {
  test(`#119 a sole reader can close before publishing a ${fromTitle ? "title" : "legacy"} save`, async ({
    page,
    context,
  }) => {
    const blocker = await context.newPage();
    await blocker.goto("/");
    if (fromTitle) {
      await blocker.locator('[data-action="continue"]').click();
      await blocker.locator('[data-action="pause"]').click();
      await blocker.locator('[data-action="title"]').click();
    }
    await holdSaveLock(blocker);
    const primary = await read(blocker);
    await page.goto("/");
    await page.locator('[data-action="continue"]').click();
    await page.evaluate(() =>
      (window as any).dewlight.scene
        .getScene("journey")
        .collectBead("sole-reader"),
    );
    await Promise.all([
      page.waitForEvent("close"),
      page.close({ runBeforeUnload: true }),
    ]);
    expect(await read(blocker)).toBe(primary);
    await blocker.evaluate(() => (window as any).releaseSave());
    await blocker.reload();
    await blocker.locator('[data-action="continue"]').click();
    await expect
      .poll(async () => JSON.parse((await read(blocker))!).beads)
      .toContain("sole-reader");
  });
}

test("#119 an uncommitted reader closing first cannot take the writer's exit slot", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  const primary = await read(page);
  const blocker = await context.newPage();
  await blocker.goto("/");
  await holdSaveLock(blocker);
  const reader = await context.newPage();
  await reader.goto("/");
  await reader.locator('[data-action="continue"]').click();
  for (const [tab, bead] of [
    [reader, "reader"],
    [page, "writer"],
  ] as const) {
    await tab.evaluate(
      (id) =>
        (window as any).dewlight.scene.getScene("journey").collectBead(id),
      bead,
    );
    await Promise.all([
      tab.waitForEvent("close"),
      tab.close({ runBeforeUnload: true }),
    ]);
  }
  expect(await read(blocker)).toBe(primary);
  await blocker.evaluate(() => (window as any).releaseSave());
  await blocker.reload();
  await blocker.locator('[data-action="continue"]').click();
  await expect
    .poll(async () => JSON.parse((await read(blocker))!).beads)
    .toContain("writer");
  expect(JSON.parse((await read(blocker))!).beads).not.toContain("reader");
});

test("#119 continue waits for the final save queued at the title", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  await holdSaveLock(page);
  await page.evaluate(() =>
    (window as any).dewlight.scene
      .getScene("journey")
      .collectBead("on-the-way-home"),
  );
  await page.locator('[data-action="title"]').click();
  await page.locator('[data-action="continue"]').click();
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "title");
  await page.evaluate(() => (window as any).releaseSave());
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  await page.locator('[data-action="pause"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  expect(JSON.parse((await read(page))!).beads).toContain("on-the-way-home");
});

test(
  "#119 a first run can close before the initial lock is granted",
  { tag: "@empty" },
  async ({ page, context }) => {
    const blocker = await context.newPage();
    await blocker.goto("/");
    await page.goto("/");
    await expect(page.locator('[data-action="continue"]')).toHaveCount(0);
    await expect(blocker.locator('[data-action="new"]')).toBeVisible();
    await holdSaveLock(blocker);
    await page.locator('[data-action="new"]').click();
    await page.evaluate(() =>
      (window as any).dewlight.scene
        .getScene("journey")
        .collectBead("first-pickup"),
    );
    await Promise.all([
      page.waitForEvent("close"),
      page.close({ runBeforeUnload: true }),
    ]);
    expect(await read(blocker)).toBeNull();
    await blocker.evaluate(() => (window as any).releaseSave());
    await expect(blocker.locator('[data-action="continue"]')).toBeVisible();
    await blocker.locator('[data-action="continue"]').click();
    await expect
      .poll(async () => JSON.parse((await read(blocker)) ?? "{}").beads)
      .toContain("first-pickup");
  },
);

test("#115 returning to the title discards the preview and restores normal saves", async ({
  page,
}) => {
  await page.goto("/?scene=town-west-assassin");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  await page.keyboard.press("Escape");
  await page.locator('[data-action="title"]').click();
  expect(await read(page)).toBe(existing);
  await page.locator('[data-action="continue"]').click();
  await page.locator('[data-action="pause"]').click();
  await page.evaluate((key) => navigator.locks.request(key, () => {}), key);
  const saved = JSON.parse((await read(page))!);
  expect(saved.beads).toContain("original");
  expect(saved.revision).toBeGreaterThan(40);
  expect(saved.position.x).toBeGreaterThan(0);
});

test("#119 unavailable coordination requires an explicit temporary session", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "locks", { value: undefined });
    Object.defineProperty(window, "indexedDB", { value: undefined });
  });
  await page.goto("/");
  const button = page.locator('[data-action="continue"]');
  const warnings: string[] = [];
  page.once("dialog", async (d) => {
    warnings.push(d.message());
    await d.dismiss();
  });
  await button.click();
  expect(warnings[0]).toContain("无法保存进度");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "title");
  page.once("dialog", (d) => d.accept());
  await button.click();
  await page.locator('[data-action="pause"]').click();
  expect(await read(page)).toBe(existing);
});
