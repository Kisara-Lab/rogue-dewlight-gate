import { expect, test } from "@playwright/test";

test("初级中文水平在窄屏能读到两种选择，切回宽屏后画布铺满窗口", async ({
  page,
}) => {
  await page.goto("/?lang=plain");
  await page.locator('[data-action="new"]').click();
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  await page.evaluate(() => {
    const scene = (window as any).dewlight.scene.getScene("journey");
    scene.spawnPrincess("duel", { left: 0, right: 1050 }, true, null);
  });
  const dialog = page.locator(".princess-dialog-main");
  await expect(dialog).toContainText("四个尖耳朵马戏团");
  await expect(dialog).toContainText("一手一个魔法");
  for (const width of [320, 390, 1120]) {
    const height = width === 320 ? 360 : 664;
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        page
          .locator("#game canvas")
          .first()
          .evaluate((canvas) => [canvas.clientWidth, canvas.clientHeight]),
      )
      .toEqual([width, height]);
    await expect(dialog.getByText("大姐我错了，我这就滚")).toBeInViewport({
      ratio: 1,
    });
    await expect(dialog.getByText("咋的，你也上来挨打啊？")).toBeInViewport({
      ratio: 1,
    });
  }
  await page.keyboard.press("2");
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".boss-bar.princess")).toBeVisible();
  await expect(page.locator(".boss-bar.princess")).not.toContainText(
    "princess.el.",
  );
});

test("Caesar cipher+6 从英语移位一次，语言偏好和真实按键保持可用", async ({
  page,
}) => {
  await page.goto("/?lang=en");
  const title = page.locator(".panel h1");
  const start = page.locator('[data-action="new"]');
  const option = page.locator('[data-lang="en-x-caesar6"]');
  await expect(option).toHaveText("Caesar cipher+6");
  await expect(title).toHaveText("Dewlight Gate");
  const more = page.locator(".lang-more");
  await expect(page.locator("[data-lang]:visible")).toHaveCount(5);
  await expect(option).toBeHidden();
  await more.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-lang]:visible")).toHaveCount(14);
  await more.locator("summary").click();
  await expect(option).toBeHidden();
  await more.locator("summary").click();
  await option.click();
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await expect(title).toHaveText("Jkcromnz Mgzk");
  await expect(start).toHaveText("Hkmot Puaxtke →");
  await expect(page).toHaveTitle(/^Jkcromnz Mgzk/);
  await page.goto("/");
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await start.click();
  const ui = page.locator("#ui");
  await expect(ui).toHaveAttribute("data-mode", "play");
  await expect(ui.locator(".brand")).toContainText("Jkcromnz Mgzk");
  await expect(ui.locator(".keys")).toContainText("B / TAB");
  await page.keyboard.press("b");
  await expect(ui).toHaveAttribute("data-mode", "codex");
  await page.locator("#codex-search").fill("glossary");
  const notes = page.locator(".codex-word-notes");
  await notes.locator("summary").click();
  await expect(notes.locator("tbody tr")).toHaveCount(172);
  await expect(notes).toContainText("Jkcromnz Mgzk");
  await expect(notes).not.toContainText("Dewlight Gate");
  await ui.locator('[data-action="close-codex"]').click();
  await ui.locator('[data-action="pause"]').click();
  await expect(more.locator("summary")).toContainText("Caesar cipher+6");
  await expect(page.locator("[data-lang]:visible")).toHaveCount(5);
  await expect(option).toBeHidden();
  await ui.locator('[data-lang="en-US"]').click();
  await expect(ui.locator(".brand")).toContainText("Dewlight Gate");
  await more.locator("summary").click();
  await option.click();
  await expect(ui.locator(".brand")).toContainText("Jkcromnz Mgzk");
  await page.keyboard.press("Escape");
  await expect(ui).toHaveAttribute("data-mode", "play");
});

test("cn-pinyin 直接替换汉字，窄屏图鉴支持连续拼音查词", async ({ page }) => {
  await page.goto("/?lang=zh-CN");
  const ui = page.locator("#ui");
  const checkPinyin = async () => {
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      "zh-Latn-pinyin",
    );
    await expect(ui.locator("ruby,rt")).toHaveCount(0);
    const visibleText = await ui.evaluate((root) =>
      [
        document.title,
        root.textContent,
        ...Array.from(
          root.querySelectorAll("[title],[aria-label],[placeholder],[alt]"),
          (node) =>
            ["title", "aria-label", "placeholder", "alt"]
              .map((a) => node.getAttribute(a))
              .join(" "),
        ),
      ].join(" "),
    );
    expect(visibleText.match(/.{0,12}\p{Script=Han}.{0,12}/u)).toBeNull();
  };
  await ui.locator(".lang-more summary").click();
  await ui.locator('[data-lang="cn-pinyin"]').click();
  await expect(ui.locator(".panel h1")).toHaveText("Chénlù zhī Mén");
  await checkPinyin();
  await page.goto("/");
  await expect(ui.locator('[data-lang="cn-pinyin"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await ui.locator('[data-action="new"]').click();
  await expect(ui).toHaveAttribute("data-mode", "play");
  await checkPinyin();
  await ui.locator('[data-action="pause"]').click();
  await ui.locator('[data-lang="zh-CN"]').click();
  await expect(ui.locator(".current-quest")).toContainText(/\p{Script=Han}/u);
  await ui.locator(".lang-more summary").click();
  await ui.locator('[data-lang="cn-pinyin"]').click();
  await checkPinyin();
  await page.keyboard.press("Escape");
  await page.keyboard.press("b");
  await expect(ui).toHaveAttribute("data-mode", "codex");
  await ui.locator("#codex-search").fill("chenluzhimen");
  await ui.locator('[data-codex-id="chronicle:dewlight-gate"]').click();
  const notes = ui.locator(".codex-word-notes");
  await notes.locator("summary").click();
  await expect(notes.locator("tbody tr")).toHaveCount(172);
  await expect(notes).toContainText("Chénlù zhī Mén");
  for (const [width, height] of [
    [320, 360],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    const detail = ui.locator(".codex-detail");
    await expect(detail).toBeInViewport();
    expect(
      await detail.evaluate((el) => el.clientHeight),
    ).toBeGreaterThanOrEqual(60);
    expect(
      await detail.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(2);
    await checkPinyin();
  }
});

test("缩放镜头后，入口提示、角色和长任务仍在画面内", async ({ page }) => {
  await page.goto("/?lang=ang");
  await page.locator('[data-action="new"]').click();
  await expect(page.locator(".quest-banner")).toBeVisible();
  for (const [width, height] of [
    [568, 320],
    [320, 360],
    [1120, 760],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const scene = (window as any).dewlight.scene.getScene("journey");
          const camera = scene.cameras.main;
          const label = scene.label.getBounds();
          const guide = document
            .querySelector(".quest-banner")!
            .getBoundingClientRect();
          const skills = document
            .querySelector(".skillbar")!
            .getBoundingClientRect();
          return [
            Math.round(scene.game.canvas.clientWidth) === innerWidth,
            scene.label.visible && scene.label.text.startsWith("F"),
            label.left >= camera.scrollX,
            label.right <= camera.scrollX + camera.displayWidth,
            scene.x > camera.scrollX &&
              scene.x < camera.scrollX + camera.displayWidth,
            guide.bottom < skills.top && skills.bottom <= innerHeight,
          ];
        }),
      )
      .toEqual([true, true, true, true, true, true]);
  }
});

test("纯片假名覆盖图鉴、动态单位、选择卡和王女状态栏", async ({ page }) => {
  await page.goto("/?lang=ja");
  const ui = page.locator("#ui");
  await ui.locator(".lang-more summary").click();
  await ui.locator('[data-lang="ja-Kana"]').click();
  await expect(ui.locator("h1")).toHaveText("アサツユノモン");
  const checkScript = async () => {
    await expect(page.locator("html")).toHaveAttribute("lang", "ja-Kana");
    const visible = await ui.evaluate((root) =>
      [
        document.title,
        root.textContent,
        ...Array.from(
          root.querySelectorAll("[title],[aria-label],[placeholder],[alt]"),
          (el) =>
            ["title", "aria-label", "placeholder", "alt"]
              .map((a) => el.getAttribute(a))
              .join(" "),
        ),
      ].join(" "),
    );
    expect(
      visible.match(
        /.{0,8}(?:[\p{Script=Han}\p{Script=Hiragana}]|\{\{term:|\bBPM\b).{0,10}/u,
      ),
    ).toBeNull();
  };
  await checkScript();
  await page.goto("/");
  await expect(ui.locator('[data-lang="ja-Kana"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await ui.locator('[data-action="codex"]').click();
  await page.locator("#codex-search").fill("あさつゆのもん");
  await ui.locator('[data-codex-id="chronicle:dewlight-gate"]').click();
  const notes = ui.locator(".codex-word-notes");
  await notes.locator("summary").click();
  await expect(notes.locator("tbody tr")).toHaveCount(172);
  await expect(notes).toContainText("ソウエイショウ");
  await checkScript();
  await ui.locator('[data-action="close-codex"]').click();
  await ui.locator('[data-action="new"]').click();
  await expect(ui).toHaveAttribute("data-mode", "play");
  await checkScript();
  await page.evaluate(() => {
    (window as any).dewlight.scene
      .getScene("journey")
      .spawnPrincess("duel", { left: 0, right: 1050 }, true, null);
  });
  for (const [width, height] of [
    [390, 844],
    [568, 320],
    [320, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(ui.locator(".princess-card.apologize strong")).toBeInViewport({
      ratio: 1,
    });
    await expect(ui.locator(".princess-card.provoke strong")).toBeInViewport({
      ratio: 1,
    });
    await checkScript();
  }
  await page.keyboard.press("2");
  await expect(ui.locator(".boss-bar.princess")).toBeVisible();
  await expect(ui.locator(".princess-slot-pill")).toHaveCount(2);
  await expect(ui.locator(".skill-slot")).toHaveCount(4);
  await checkScript();
});

test("镜像中文只换汉字字形，普通模式不加载镜像字体，切换时现有画布恢复", async ({
  page,
}) => {
  const fonts: number[] = [];
  page.on("response", (r) => {
    if (r.url().endsWith("/dewlight-mirror.woff2")) fonts.push(r.status());
  });
  await page.goto("/?lang=zh");
  const ui = page.locator("#ui");
  const title = ui.locator(".panel h1");
  await expect(title).toHaveText("晨露之门");
  await page.evaluate(() => document.fonts.ready);
  expect(fonts).toEqual([]);
  await ui.locator(".lang-more summary").click();
  await ui.locator('[data-lang="zh-CN-x-mirror"]').click();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN-x-mirror");
  await expect(title).toHaveText("晨露之门");
  await expect(title).toHaveCSS("font-family", /Dewlight Mirror/);
  const measured = await title.evaluate(async (el) => {
    const loaded = await document.fonts.load(
      '80px "Dewlight Mirror"',
      "晨露之门",
    );
    const canvas = document.createElement("canvas");
    canvas.width = 180;
    canvas.height = 120;
    const ctx = canvas.getContext("2d")!;
    const render = (text: string, font: string) => {
      ctx.clearRect(0, 0, 180, 120);
      ctx.font = "80px " + font;
      ctx.fillText(text, 0, 88);
      return canvas.toDataURL();
    };
    const family = getComputedStyle(el).fontFamily;
    const fallback = family.slice(family.indexOf(",") + 1);
    return {
      loaded: loaded.length,
      hanChanged: render("镜门", family) !== render("镜门", fallback),
      keysUnchanged: render("F2", family) === render("F2", fallback),
    };
  });
  expect(measured).toEqual({
    loaded: 1,
    hanChanged: true,
    keysUnchanged: true,
  });
  expect(fonts).toEqual([200]);
  await page.goto("/");
  await expect(ui.locator('[data-lang="zh-CN-x-mirror"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await ui.locator('[data-action="new"]').click();
  await expect(ui).toHaveAttribute("data-mode", "play");
  await expect(ui.locator(".skill-slot")).toHaveCount(4);
  await expect(ui.locator('[data-action="pause"]')).toBeInViewport({
    ratio: 1,
  });
  const checkLabels = async (mirrored: boolean) => {
    await expect
      .poll(() =>
        page.evaluate((active) => {
          const scene = (window as any).dewlight.scene.getScene("journey");
          const labels = scene.children.list.filter(
            (o: any) => o.type === "Text" && /\p{Script=Han}/u.test(o.text),
          );
          return (
            labels.length > 0 &&
            labels.every(
              (o: any) =>
                o.style.fontFamily.includes("Dewlight Mirror") === active,
            )
          );
        }, mirrored),
      )
      .toBe(true);
  };
  await checkLabels(true);
  await ui.locator('[data-action="pause"]').click();
  await ui.locator('[data-lang="zh-CN"]').click();
  await checkLabels(false);
  await ui.locator(".lang-more summary").click();
  await ui.locator('[data-lang="zh-CN-x-mirror"]').click();
  await checkLabels(true);
  await page.keyboard.press("Escape");
  await page.keyboard.press("b");
  await page.locator("#codex-search").fill("晨露之门");
  await ui.locator('[data-codex-id="chronicle:dewlight-gate"]').click();
  await expect(ui.locator(".codex-chronicle")).toHaveCSS(
    "font-family",
    /Dewlight Mirror/,
  );
});
