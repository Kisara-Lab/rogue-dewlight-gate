import { test, expect } from "@playwright/test";

// Fixture state isolates ending UI; the separate route tests prove reachability.
test("结尾统计、继续漫步、确认取消与重开", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开启旅程" }).click();
  const lenses = await page.evaluate(() =>
    (window as any).dewlight.scene
      .getScene("journey")
      .layout.prisms.map((p: any) => p.id),
  );
  await page.addInitScript(
    (lenses) =>
      localStorage.setItem(
        "dewlight.save.v2",
        JSON.stringify({
          version: 2,
          checkpoint: 2,
          stones: [0, 1, 2],
          clearedBosses: ["dew-crown", "twin", "mirror"],
          beads: ["fixture-a", "fixture-b"],
          lenses,
          angles: {},
          logs: ["结尾界面验证"],
          elapsed: 735000,
        }),
      ),
    lenses,
  );
  await page.reload();
  await page.getByRole("button", { name: "继续旅程" }).click();
  // The last guardian now triggers the ending. Waystones only save and heal.
  await page.evaluate(() => {
    const scene = (window as any).dewlight.scene.getScene("journey");
    const final = scene.bosses.find((b: any) => b.bossId === "final");
    final.hp = 0;
    final.phase = "defeated";
    scene.finishBoss(final, true);
  });
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "end");
  const before = await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    return {
      clock: s.clock,
      elapsed: s.layout.elapsed,
      effects: s.effects.lastTime,
    };
  });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as any).dewlight.scene.getScene("journey").effects.lastTime,
      ),
    )
    .toBeGreaterThan(before.effects);
  const after = await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    return {
      clock: s.clock,
      elapsed: s.layout.elapsed,
      effects: s.effects.lastTime,
    };
  });
  expect(after.clock).toBe(before.clock);
  expect(after.elapsed).toBe(before.elapsed);
  expect(after.effects).toBeGreaterThan(before.effects);

  await expect(
    page.getByRole("heading", { name: "清晨，为你醒来" }),
  ).toBeVisible();
  await expect(page.locator(".cards")).toContainText("4 / 4");
  await expect(page.locator(".cards")).toContainText("12:");
  await page.screenshot({ path: "test-results/ending-ui.png" });
  await page.getByRole("button", { name: "继续漫步" }).click();
  await expect(page.locator(".overlay")).toHaveCount(0);
  await page.keyboard.press("Tab");
  page.once("dialog", (d) => d.dismiss());
  await page.getByRole("button", { name: "重新开始", exact: true }).click();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("dewlight.save.v2")!).stones,
    ),
  ).toEqual([0, 1, 2]);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "重新开始", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("dewlight.save.v2")!).stones,
      ),
    )
    .toEqual([]);
});
