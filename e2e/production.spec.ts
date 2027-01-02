import { expect, test } from "@playwright/test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

// A dev server never evaluates the production chunk graph. In particular,
// the plain Chinese catalog reads glossary entries as soon as it loads.
test("the production bundle reaches the title and resumes a real save", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const { build, preview } = await import("vite");
  const outDir = await mkdtemp(join(tmpdir(), "dewlight-build-"));
  try {
    await build({ build: { outDir, emptyOutDir: false }, logLevel: "error" });
    const server = await preview({
      build: { outDir },
      preview: { host: "127.0.0.1", port: 0 },
      logLevel: "error",
    });
    try {
      const address = server.httpServer.address();
      if (!address || typeof address === "string")
        throw new Error("No HTTP port");
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        `http://127.0.0.1:${address.port}/?scene=town-west-assassin`,
      );
      await expect(page.locator("#ui")).toHaveAttribute("data-mode", "title");
      expect(await page.evaluate(() => "dewlight" in window)).toBe(false);
      await page.locator('[data-action="new"]').click();
      const revision = () =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("dewlight.save.v2") ?? "{}")
              .revision,
        );
      await expect.poll(revision).toBeGreaterThan(0);
      const first = await revision();
      await page.reload();
      await page.locator('[data-action="continue"]').click();
      await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
      await expect.poll(revision).toBeGreaterThan(first);
      await expect(page.locator(".save-stale-banner")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await server.close();
    }
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});
