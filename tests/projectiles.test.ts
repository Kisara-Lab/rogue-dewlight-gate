import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanseVenomPools,
  reflectProjectile,
  stepGroundWaves,
  stepProjectiles,
  stepVenomPools,
  type EnemyProjectile,
  type GroundWave,
  type VenomPool,
} from "../src/projectiles.ts";
import { createDrop, stepDrops } from "../src/drops.ts";

test("敌方晶针飞行、招架反弹提速与追踪敌人正常工作", () => {
  const proj: EnemyProjectile = {
    id: "p1",
    x: 1000,
    y: 1066,
    vx: -360,
    vy: 0,
    radius: 8,
    born: 1,
    life: 2.5,
    damage: 1,
    color: 0x9ef5b9,
  };
  const list = [proj];
  stepProjectiles(list, 0.25, 1.25, { left: 500, right: 1500 });
  assert.equal(list.length, 1);
  assert.ok(proj.x < 920);

  reflectProjectile(proj, 1.3, 2);
  assert.equal(proj.reflected, true);
  assert.ok(proj.vx > 500);
  assert.equal(proj.damage, 3);

  proj.homing = true;
  stepProjectiles(list, 0.2, 1.5, { left: 500, right: 2000 }, [
    { x: 1300, y: 1080, hp: 3 },
  ]);
  assert.equal(list.length, 1);
  assert.ok(proj.x > 1000);
});

test("地面冲击波扩散与腐露毒池清理正常工作", () => {
  const waves: GroundWave[] = [
    {
      id: "w1",
      x: 1000,
      y: 1100,
      vx: 340,
      radius: 26,
      height: 36,
      born: 1,
      life: 0.9,
    },
  ];
  stepGroundWaves(waves, 0.5, 1.5, { left: 500, right: 2000 });
  assert.equal(waves.length, 1);
  assert.equal(waves[0].x, 1170);
  stepGroundWaves(waves, 0.5, 2.0, { left: 500, right: 2000 });
  assert.equal(waves.length, 0);

  const pools: VenomPool[] = [
    { id: "v1", x: 1000, y: 1100, radius: 70, born: 1, until: 5, lastTick: 0 },
    { id: "v2", x: 1800, y: 1100, radius: 70, born: 1, until: 5, lastTick: 0 },
  ];
  assert.equal(cleanseVenomPools(pools, 1080, 1100, 220), 1);
  assert.equal(pools.length, 1);
  stepVenomPools(pools, 5.1);
  assert.equal(pools.length, 0);
});

test("战场掉落物落地弹跳并被近距磁吸拾取", () => {
  const drop = createDrop("dew-heart", 1000, 1050, 1100, 1, 1);
  const drops = [drop];
  let picked = stepDrops(drops, { x: 1400, y: 1100 }, 0.1, 1.1);
  assert.equal(picked.length, 0);
  assert.ok(drop.x > 1000);

  for (let i = 0; i < 20 && drops.length > 0; i++) {
    picked.push(
      ...stepDrops(drops, { x: drop.x + 8, y: 1100 }, 0.05, 1.2 + i * 0.05),
    );
  }
  assert.equal(picked.length, 1);
  assert.equal(picked[0].kind, "dew-heart");
  assert.equal(drops.length, 0);
});
