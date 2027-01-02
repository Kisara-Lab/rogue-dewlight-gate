import { expect, test } from "@playwright/test";

test("#123 following a related entry and changing language preserve keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-action="new"]').click();
  await page.keyboard.press("b");
  await page.locator('[data-codex-cat="skills"]').click();
  await page.locator('.codex-item[data-codex-id="skill:combo"]').click();
  const link = page.locator(".codex-rel-chip").first();
  const target = await link.getAttribute("data-codex-id");
  await link.focus();
  await page.keyboard.press("Enter");
  const selected = page.locator(".codex-item.selected");
  await expect(selected).toHaveAttribute("data-codex-id", target!);
  await expect(selected).toBeFocused();
  await page.locator('[data-action="close-codex"]').click();
  await page.keyboard.press("Escape");
  const english = page.locator('[data-lang="en-US"]');
  await english.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(english).toBeFocused();
});

test("#127 codex travel follows the same combat lock as the journey map", async ({
  page,
}) => {
  await page.goto("/?scene=outland-boss");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  await page.keyboard.press("Escape");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "pause");
  await expect(page.locator("[data-warp]")).toHaveCount(0);
  await page.locator('[data-action="codex"]').click();
  await page.locator('[data-codex-cat="world"]').click();
  await page.locator('.codex-item[data-codex-id="garden:0"]').click();
  await expect(page.locator(".codex-action-btn")).toBeDisabled();
  await expect(page.locator(".codex-warp-notice")).toContainText("战斗封锁");
  await expect(page.locator("[data-warp]")).toHaveCount(0);
  await page.goto("/");
  await page.locator('[data-action="new"]').click();
  await page.keyboard.press("b");
  await page.locator('[data-codex-cat="world"]').click();
  await page.locator('.codex-item[data-codex-id="garden:0"]').click();
  await page.locator(".codex-action-btn[data-warp]").click();
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
});

for (const perfect of [true, false]) {
  test(`#118 assassin retreat follows locale after ${perfect ? "perfect" : "ordinary"} clear`, async ({
    page,
  }) => {
    await page.goto("/?scene=town-west-assassin");
    await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
    await page.evaluate((perfect) => {
      const game = (window as any).dewlight;
      game.loop.sleep();
      const s = game.scene.getScene("journey");
      s.pendingKeys.add("PARRY");
      s.clock += 1 / 120;
      s.step(1 / 120);
      Object.assign(s.town.westAssassin, {
        phase: "active",
        slashIndex: 20,
        parryCount: perfect ? 19 : 18,
      });
      s.applyWestAssassinEvents(
        [
          {
            type: "strike",
            slashNo: 20,
            total: 20,
            dir: 1,
            damage: 1,
            isFinal: true,
          },
        ],
        s.clock,
      );
    }, perfect);
    const hud = page.locator(".town-assassin-hud.retreat");
    await expect(hud).toContainText(perfect ? "一刀未漏" : "暂且封刃");
    await page.keyboard.press("Escape");
    await page.locator('[data-lang="en-US"]').click();
    await page.locator('[data-action="resume"]').click();
    await expect(hud).toContainText(
      perfect ? "Twenty shadow-slashes" : "You weathered all twenty",
    );
    await expect(hud).not.toContainText(/[\u4e00-\u9fff]/);
  });
}
