import { expect, test, type Page } from "@playwright/test";

async function start(page: Page) {
  await page.goto("/");
  await page.locator('[data-action="new"]').click();
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
}

test("#114 first travel and walking record each region once", async ({
  page,
}) => {
  await start(page);
  const result = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const scene = game.scene.getScene("journey");
    const text = () => document.querySelector(".toast")?.textContent;
    scene.warpToRoom(2);
    const first = text();
    const seen = [...scene.regionSeen];
    scene.warpToRoom(0);
    scene.warpToRoom(2);
    const repeat = text();
    scene.x = 24140;
    scene.stepWorldInteractions(scene.clock, 1 / 120, false, false);
    const walked = [...scene.regionSeen];
    scene.warpToRoom(4);
    return { first, repeat, seen, walked };
  });
  expect(result.first).toContain("金红色预警");
  expect(result.repeat).not.toContain("金红色预警");
  expect(result.seen).toEqual([0, 1]);
  expect(result.walked).toEqual([0, 1, 2]);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const logs: string[] = JSON.parse(
          localStorage.getItem("dewlight.save.v2")!,
        ).logs;
        return [1, 2].map(
          (i) => logs.filter((l) => l.includes(`toast.region${i}`)).length,
        );
      }),
    )
    .toEqual([1, 1]);
});

test("#120 summit subtitles advance without input while the world is still", async ({
  page,
}) => {
  await start(page);
  const before = await page.evaluate(() => {
    const scene = (window as any).dewlight.scene.getScene("journey");
    Object.assign(scene, { x: 28420, y: 160, onGround: true });
    scene.stepWorldInteractions(scene.clock, 1 / 120, false, false);
    return [
      scene.clock,
      scene.x,
      scene.y,
      scene.enemies[0].x,
      scene.layout.elapsed,
    ];
  });
  await expect(page.locator(".cinema-text")).toHaveText(/.{12}/);
  expect(
    await page.evaluate(() => {
      const scene = (window as any).dewlight.scene.getScene("journey");
      return [
        scene.clock,
        scene.x,
        scene.y,
        scene.enemies[0].x,
        scene.layout.elapsed,
      ];
    }),
  ).toEqual(before);
});

test("#121 a moving recovery hint reuses one Phaser text object", async ({
  page,
}) => {
  await start(page);
  const result = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const scene = game.scene.getScene("journey");
    Object.assign(scene.doll.state, {
      active: true,
      recoverReady: true,
      recovered: false,
    });
    scene.draw(0);
    const hint = scene.texts.get("ukemi");
    const firstX = hint.x;
    for (let i = 0; i < 90; i++) {
      scene.x += 0.3;
      scene.draw(0);
    }
    const count = [...scene.texts.values()].filter(
      (txt) => txt.text === hint.text,
    ).length;
    const moved = hint.x - firstX;
    const visible = hint.visible;
    scene.doll.state.active = false;
    scene.draw(0);
    return { count, moved, visible, hidden: !hint.visible };
  });
  expect(result.count).toBe(1);
  expect(result.moved).toBeCloseTo(27);
  expect(result.visible && result.hidden).toBe(true);
  await page.keyboard.press("Escape");
  await page.locator('[data-lang="en-US"]').click();
  await page.locator('[data-action="resume"]').click();
  expect(
    await page.evaluate(() => {
      const scene = (window as any).dewlight.scene.getScene("journey");
      scene.doll.state.active = true;
      scene.draw(0);
      return scene.texts.get("ukemi").text;
    }),
  ).toBe("Space / Shift · Recover");
});

test("#125 restarting from the ending clears victory slowdown", async ({
  page,
}) => {
  await start(page);
  const slow = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const scene = game.scene.getScene("journey");
    const final = scene.bosses.find((boss: any) => boss.bossId === "final");
    final.hp = 0;
    final.phase = "defeated";
    scene.finishBoss(final, true);
    return scene.slowLeft;
  });
  expect(slow).toBeGreaterThan(0);
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "end");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator('[data-action="restart"]').click();
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  const speed = await page.evaluate(() => {
    const scene = (window as any).dewlight.scene.getScene("journey");
    const slow = scene.slowLeft;
    scene.update(performance.now(), 100);
    return { slow, clock: scene.clock };
  });
  expect(speed.slow).toBe(0);
  expect(speed.clock).toBeCloseTo(0.1);
});

test("#126 the B2 lift completes once, including the floor collision step", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "dewlight.save.v2",
      JSON.stringify({
        version: 2,
        checkpoint: 0,
        stones: [0],
        beads: [],
        lenses: [],
        logs: [],
        angles: {},
        elapsed: 10,
        outlandSeal: true,
        outlandGateUnlocked: true,
      }),
    ),
  );
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  const trip = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const s = game.scene.getScene("journey");
    Object.assign(s, {
      x: 40270,
      y: 2300,
      vx: 0,
      vy: 0,
      onGround: true,
      enemies: [],
    });
    const step = () => {
      s.clock += 1 / 120;
      s.step(1 / 120);
    };
    for (let i = 0; i < 320 && s.y > 1100; i++) step();
    const arrival = {
      y: s.y,
      safe: s.safe.y,
      cooldown: s.elevatorCooldownUntil - s.clock,
      text: document.querySelector(".toast")?.textContent,
    };
    const firstCooldown = s.elevatorCooldownUntil;
    for (let i = 0; i < 340; i++) step();
    return { ...arrival, repeated: firstCooldown !== s.elevatorCooldownUntil };
  });
  expect(trip.y).toBe(1100);
  expect(trip.safe).toBe(1100);
  expect(trip.cooldown).toBeCloseTo(2.5);
  expect(trip.text).toContain("上升裂隙电梯");
  expect(trip.repeated).toBe(false);
});

test("#124 T strips one layer and Root Quake deals exactly its displayed damage", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "dewlight.save.v2",
      JSON.stringify({
        version: 2,
        checkpoint: 0,
        stones: [0],
        beads: [],
        lenses: [],
        logs: [],
        angles: {},
        elapsed: 10,
        boons: ["heavy-cleave", "vine-siphon"],
      }),
    ),
  );
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  const result = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const s = game.scene.getScene("journey");
    s.rematchBoss("mirror");
    const mirror = s.bosses.find((b: any) => b.bossId === "mirror");
    Object.assign(mirror, { phase: "stalk", shield: 2 });
    Object.assign(s, { x: mirror.x - 160, y: mirror.y, facing: 1 });
    const before = mirror.hp;
    s.pendingKeys.add("T");
    s.clock += 1 / 120;
    s.step(1 / 120);
    return {
      shield: mirror.shield,
      damage: before - mirror.hp,
      lastDamage: mirror.lastDamage,
      energy: s.energy,
      floats: s.floats.map((f: any) => f.text.text),
    };
  });
  expect(result).toMatchObject({
    shield: 1,
    damage: 1,
    lastDamage: 1,
    energy: 85,
  });
  expect(result.floats).toContain("根脉震颤 -1");
});

test("#114 returning from a town save does not repeat the starting region guide", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "dewlight.save.v2",
      JSON.stringify({
        version: 2,
        checkpoint: 0,
        stones: [0],
        beads: [],
        lenses: [],
        logs: [],
        angles: {},
        elapsed: 10,
        town: { gateOpened: true, plane: "exterior" },
        position: { x: -2300, y: 1260 },
        visitedRooms: [0, 2],
      }),
    ),
  );
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  const result = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const s = game.scene.getScene("journey");
    const before = { x: s.x, seen: [...s.regionSeen] };
    s.warpToRoom(0);
    return { before, hint: document.querySelector(".toast")?.textContent };
  });
  expect(result.before.x).toBeLessThan(0);
  expect(result.before.seen).toEqual([0, 1]);
  expect(result.hint).not.toContain("踏着微光");
  const saved = await page.evaluate(async () => {
    await navigator.locks.request("dewlight.save.v2", () => {});
    return JSON.parse(localStorage.getItem("dewlight.save.v2")!);
  });
  expect(saved.position.x).toBeGreaterThan(0);
  expect(saved.logs.join(" ")).not.toContain("toast.region0");
});

test("#114 resuming in the outland does not pre-visit the third surface region", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "dewlight.save.v2",
      JSON.stringify({
        version: 2,
        checkpoint: 0,
        stones: [0],
        beads: [],
        lenses: [],
        logs: [],
        angles: {},
        elapsed: 10,
        outlandGateUnlocked: true,
        position: { x: 40240, y: 1100 },
        visitedRooms: [0, 1, 2],
      }),
    ),
  );
  await page.goto("/");
  await page.locator('[data-action="continue"]').click();
  const result = await page.evaluate(() => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const s = game.scene.getScene("journey");
    const before = { x: s.x, seen: [...s.regionSeen] };
    s.warpToRoom(4);
    return {
      before,
      seen: [...s.regionSeen],
      hint: document.querySelector(".toast")?.textContent,
    };
  });
  expect(result.before.x).toBeGreaterThan(40000);
  expect(result.before.seen).not.toContain(2);
  expect(result.seen).toContain(2);
  expect(result.hint).toContain("固定带叶片的平台");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("dewlight.save.v2")!).logs.filter(
            (s: string) => s.includes("toast.region2"),
          ).length,
      ),
    )
    .toBe(1);
});
