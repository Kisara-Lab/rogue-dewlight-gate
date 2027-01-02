import { expect, test, type Page } from "@playwright/test";

// Let the challenge AI choose and release an actual combination.
async function cast(page: Page, distance: number) {
  await page.goto("/?scene=elf-princess&difficulty=challenge");
  await expect(page.locator("#ui")).toHaveAttribute("data-mode", "play");
  return page.evaluate((distance) => {
    const game = (window as any).dewlight;
    game.loop.sleep();
    const s = game.scene.getScene("journey");
    const p = s.princess;
    Object.assign(s, {
      clock: 10,
      vx: 0,
      vy: 0,
      onGround: true,
      invulnUntil: -1,
      facing: -1,
    });
    Object.assign(p, {
      phase: "stalk",
      x: s.x + distance,
      slots: [null, null],
      pendingChant: undefined,
      chantCooldownAt: 0,
      blinkCooldownAt: 20,
    });
    const original = Math.random;
    try {
      // Only force the AI's first roll. Phaser needs unique IDs for text.
      Math.random = () => {
        Math.random = original;
        return 0.3;
      };
      s.stepPrincess(s.clock, 1 / 120);
      s.clock = p.until + 0.01;
      s.stepPrincess(s.clock, 1 / 120);
    } finally {
      Math.random = original;
    }
    return p.slots.map((slot: any) => slot.spell);
  }, distance);
}

for (const dash of [false, true]) {
  test(`#116 star pull into frost nova, ${dash ? "dash away" : "standing still"}`, async ({
    page,
  }) => {
    expect(await cast(page, 260)).toEqual(["star-pull", "frost-nova"]);
    const result = await page.evaluate((dash) => {
      const s = (window as any).dewlight.scene.getScene("journey");
      const frost = s.elfHazards.find((h: any) => h.kind === "frost-pulse");
      const before = s.hp;
      for (let i = 0; i < 35; i++) {
        if (dash && i === 9) s.pendingKeys.add("SHIFT");
        s.clock += 1 / 120;
        s.step(1 / 120);
      }
      return {
        damage: before - s.hp,
        inside: Math.abs(s.x - frost.x) < frost.radius,
        chilled: s.chilledUntil > s.clock,
        triggered: frost.hit,
      };
    }, dash);
    expect(result.triggered).toBe(true);
    expect(result.inside).toBe(!dash);
    expect(result.chilled).toBe(!dash);
    expect(result.damage).toBe(dash ? 0 : 1);
  });
}

test("#116 winning during a bolt warning cancels only the princess's attacks", async ({
  page,
}) => {
  expect(await cast(page, 140)).toEqual(["star-prison", "storm-bolt"]);
  const result = await page.evaluate(() => {
    const s = (window as any).dewlight.scene.getScene("journey");
    const p = s.princess;
    const queued = s.thunderBolts.length;
    s.thunderBolts.push({
      ...s.thunderBolts[0],
      id: "other",
      sourceId: "other",
      x: s.x + 500,
      end: s.clock + 3,
    });
    s.handlePrincessEvents(
      p,
      [
        { kind: "arrow-rain", x: s.x, y: s.y, damage: 1 },
        { kind: "star-orb", x: s.x, y: s.y - 30, vx: 0, vy: 0, damage: 1 },
      ],
      s.clock,
    );
    p.hp = 1;
    s.hp = 2;
    // A reflected shot lands while another projectile is still queued.
    s.projectiles.push({
      ...s.projectiles[0],
      id: "counter",
      reflected: true,
      x: p.x,
      y: p.y - p.lift - 48,
    });
    s.stepCombatSystems(s.clock, 1 / 120);
    const healed = s.hp;
    for (let i = 0; i < 160; i++) {
      s.clock += 1 / 120;
      s.stepCombatSystems(s.clock, 1 / 120);
    }
    return {
      queued,
      healed,
      max: s.maxHp,
      hp: s.hp,
      phase: p.phase,
      bolts: s.thunderBolts.map((b: any) => b.id),
      trapped: s.snaredUntil > s.clock,
      hazards: s.elfHazards.length,
      projectiles: s.projectiles.length,
    };
  });
  expect(result.queued).toBe(2);
  expect(result.phase).toBe("defeated");
  expect(result.healed).toBe(result.max);
  expect(result.hp).toBe(result.max);
  expect(result.bolts).toEqual(["other"]);
  expect(result.trapped).toBe(false);
  expect(result.hazards + result.projectiles).toBe(0);
});
