import { test, expect } from "@playwright/test";
test("first guardian has a safe opening, freezes in menus, can be defeated and saved", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开启旅程" }).click();
  await page.waitForTimeout(100);
  expect(
    await page.evaluate(
      () => (window as any).dewlight.scene.getScene("journey").guardian.phase,
    ),
  ).toBe("sleep");
  await page.evaluate(() => {
    const g = (window as any).dewlight,
      s = g.scene.getScene("journey");
    g.loop.sleep();
    for (const p of s.layout.prisms.filter((p: any) => p.room === 0))
      s.activatePrism(p);
    s.x = 2500;
    s.y = 1100;
    s.vx = 0;
    s.vy = 0;
    s.onGround = true;
    s.clock += 1 / 120;
    s.step(1 / 120);
    s.draw();
  });
  expect(
    await page.evaluate(
      () => (window as any).dewlight.scene.getScene("journey").guardian.phase,
    ),
  ).toBe("intro");
  await page.keyboard.press("Tab");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "pause");
  const before = await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    return JSON.stringify(s.guardian);
  });
  await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    for (let n = 0; n < 120; n++) s.update(0, 16.67);
  });
  expect(
    await page.evaluate(() =>
      JSON.stringify(
        (window as any).dewlight.scene.getScene("journey").guardian,
      ),
    ),
  ).toBe(before);
  await page.keyboard.press("Escape");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  const result = await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    // Approach, bind when available and parry just before the telegraph ends.
    for (let n = 0; n < 120 * 120 && s.guardian.hp > 0; n++) {
      const b = s.guardian;
      const dx = b.x - s.x;
      s.keys.A.isDown = dx < -48;
      s.keys.D.isDown = dx > 48;
      s.facing = dx > 0 ? 1 : -1;
      const warning = b.phase.endsWith("warn");
      if ((warning || b.phase === "leap") && b.until - s.clock <= 0.07)
        s.pendingKeys.add("PARRY");
      else if (n % 31 === 0) s.pendingKeys.add("ATTACK");
      if (
        n % 60 === 0 &&
        warning &&
        Math.abs(dx) < 215 &&
        b.bindReadyAt < s.clock
      )
        s.pendingKeys.add("T");
      s.clock += 1 / 120;
      s.step(1 / 120);
    }
    s.keys.A.isDown = false;
    s.keys.D.isDown = false;
    return { hp: s.guardian.hp, phase: s.guardian.phase };
  });
  expect(result).toEqual({ hp: 0, phase: "defeated" });
  await expect(page.locator("[data-boon]")).toHaveCount(3);
  await page.locator("[data-boon]").first().click();
  await expect(page.locator("[data-boon]")).toHaveCount(0);
  await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    s.x = 3320;
    s.y = 1100;
    s.vx = 0;
    s.vy = 0;
    s.keys.F._justDown = true;
    s.clock += 1 / 120;
    s.step(1 / 120);
  });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem("dewlight.save.v2")!);
        return {
          cleared: saved.clearedBosses,
          boons: saved.boons.length,
          stones: saved.stones,
          bossBeads: saved.beads.filter((id: string) => id === "boss-dew-crown")
            .length,
        };
      }),
    )
    .toEqual({
      cleared: ["dew-crown"],
      boons: 1,
      stones: expect.arrayContaining([0]),
      bossBeads: 1,
    });
  await page.reload();
  await page.getByRole("button", { name: "继续旅程" }).click();
  expect(
    await page.evaluate(
      () => (window as any).dewlight.scene.getScene("journey").guardian.phase,
    ),
  ).toBe("defeated");
  await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    s.x = 3580;
    s.y = 1100;
    s.vx = 0;
    s.keys.F._justDown = true;
    s.clock += 1 / 120;
    s.step(1 / 120);
  });
  expect(
    await page.evaluate(
      () => (window as any).dewlight.scene.getScene("journey").x,
    ),
  ).toBeGreaterThan(12000);
  await page.keyboard.press("f");
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).dewlight.scene.getScene("journey").x),
    )
    .toBe(3760);
});
