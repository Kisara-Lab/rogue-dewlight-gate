import assert from "node:assert/strict";
import test from "node:test";
import { WORLD_WIDTH } from "../src/level.ts";
import { stepProjectiles, type EnemyProjectile } from "../src/projectiles.ts";
import { fresh } from "../src/state.ts";
import { TownController, type TownArtLike } from "../src/town/controller.ts";
import {
  isInTown,
  TOWN_CLOCK_BELFRY_Y,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
} from "../src/town/level.ts";

test("TownController 可在纯 Node 无 Phaser 环境下实例化并正确委托 setVisible", () => {
  const bare = new TownController();
  assert.equal(bare.plane, "exterior");
  assert.equal(bare.hasActiveCombat(), false);
  bare.setVisible(false);

  const calls: boolean[] = [];
  const stubArt: TownArtLike = {
    triggerScryFx() {},
    update() {},
    destroy() {},
    setVisible(visible: boolean) {
      calls.push(visible);
    },
  };
  const wired = new TownController(stubArt);
  wired.setVisible(false);
  wired.setVisible(true);
  assert.deepEqual(calls, [false, true]);
});

test("TownController 鸣钟平面校验：仅 exterior 允许敲响望风大铜钟", () => {
  const s = fresh();
  const ctrl = new TownController();

  for (const wrongPlane of ["manor", "tavern", "sewer"] as const) {
    ctrl.plane = wrongPlane;
    assert.equal(ctrl.tryStrikeBell(-4230, TOWN_CLOCK_BELFRY_Y, s), false);
    assert.equal(s.town?.bellRung, false);
  }

  ctrl.plane = "exterior";
  assert.equal(ctrl.tryStrikeBell(-4230, TOWN_CLOCK_BELFRY_Y, s), true);
  assert.equal(s.town?.bellRung, true);
});

test("TownController 双向门禁与藤蔓扯栅：street-manhole 与 manor-grate 两侧均受锁且切磋禁止离场", () => {
  const s = fresh();
  const ctrl = new TownController();

  // 1. street-manhole 未开启时，exterior 与 sewer 两侧都拦住并给出提示
  ctrl.plane = "exterior";
  const extPrompt = ctrl.getInteractPrompt(-3350, TOWN_STREET_Y, s);
  assert.ok(extPrompt?.includes("铸铁井盖"));
  const extTry = ctrl.tryInteract(-3350, TOWN_STREET_Y, s);
  assert.equal(extTry?.type, "landmark");
  assert.equal(ctrl.plane, "exterior");

  ctrl.plane = "sewer";
  const sewManholePrompt = ctrl.getInteractPrompt(-3350, TOWN_SEWER_Y, s);
  assert.ok(sewManholePrompt?.includes("锁死"));
  const sewManholeTry = ctrl.tryInteract(-3350, TOWN_SEWER_Y, s);
  assert.equal(sewManholeTry?.type, "landmark");
  assert.equal(ctrl.plane, "sewer");

  // 地面重劈砸开后双向通行
  ctrl.plane = "exterior";
  assert.equal(ctrl.trySmashManhole(-3350, TOWN_STREET_Y, s), true);
  assert.equal(s.town?.manholeOpened, true);
  const downPortal = ctrl.tryInteract(-3350, TOWN_STREET_Y, s);
  assert.equal(downPortal?.type, "portal");
  assert.equal(ctrl.plane, "sewer");

  // 2. manor-grate 未开启时，sewer 与 manor 两侧都拦住；tryYankSewerGrate 双侧生效
  const sewGratePrompt = ctrl.getInteractPrompt(-3950, TOWN_SEWER_Y, s);
  assert.ok(sewGratePrompt?.includes("锈铁栅"));
  const sewGrateTry = ctrl.tryInteract(-3950, TOWN_SEWER_Y, s);
  assert.equal(sewGrateTry?.type, "landmark");

  ctrl.plane = "manor";
  const manorGratePrompt = ctrl.getInteractPrompt(-3950, TOWN_MANOR_BASEMENT_Y, s);
  assert.ok(manorGratePrompt?.includes("锈铁栅"));
  const manorGrateTry = ctrl.tryInteract(-3950, TOWN_MANOR_BASEMENT_Y, s);
  assert.equal(manorGrateTry?.type, "landmark");

  // 试从错误平面扯栅失败
  ctrl.plane = "exterior";
  assert.equal(ctrl.tryYankSewerGrate(-3950, TOWN_SEWER_Y, s), false);
  // 从 manor 侧用藤蔓扯开
  ctrl.plane = "manor";
  assert.equal(ctrl.tryYankSewerGrate(-3950, TOWN_MANOR_BASEMENT_Y, s), true);
  assert.equal(s.town?.sewerGrateOpened, true);
  // 已开启不可重复扯开
  assert.equal(ctrl.tryYankSewerGrate(-3950, TOWN_MANOR_BASEMENT_Y, s), false);

  // 另开新档测试从 sewer 侧扯开 + 铁梃自动撬开
  const s2 = fresh();
  ctrl.reset("sewer", true, s2);
  assert.equal(ctrl.tryYankSewerGrate(-3950, TOWN_SEWER_Y, s2), true);
  assert.equal(s2.town?.sewerGrateOpened, true);

  const sCrowbar = fresh();
  sCrowbar.town!.purchasedItems.push("iron-grate-crowbar");
  ctrl.reset("sewer", true, sCrowbar);
  const autoOpen = ctrl.tryInteract(-3950, TOWN_SEWER_Y, sCrowbar);
  assert.equal(autoOpen?.type, "portal");
  assert.equal(sCrowbar.town?.sewerGrateOpened, true);
  assert.equal(ctrl.plane, "manor");

  // 3. 望风崖切磋期间禁止经由传送口离开
  ctrl.startDuel(s);
  assert.equal(ctrl.duelActive, true);
  assert.equal(ctrl.hasActiveCombat(), true);
  const blockedPortal = ctrl.tryInteract(-4030, TOWN_STREET_Y, s);
  assert.equal(blockedPortal?.type, "landmark");
  assert.equal(ctrl.plane, "exterior");
});

test("TownController 切磋与 ★3 通缉 NPC 过滤：切磋屏蔽罗兰保留维娜，★3 屏蔽罗兰与维娜", () => {
  const s = fresh();
  const ctrl = new TownController();

  // 正常酒馆内罗兰与维娜均可交互
  ctrl.plane = "tavern";
  assert.ok(ctrl.getInteractPrompt(-2690, TOWN_STREET_Y, s)?.includes("罗兰"));
  assert.ok(ctrl.getInteractPrompt(-2615, TOWN_STREET_Y, s)?.includes("维娜"));

  // 切磋激活时排除 hero-captain，但保留 hero-mage
  ctrl.startDuel(s);
  ctrl.plane = "tavern";
  const duelNearCaptain = ctrl.getInteractPrompt(-2690, TOWN_STREET_Y, s);
  assert.ok(!duelNearCaptain?.includes("罗兰"));
  assert.ok(ctrl.getInteractPrompt(-2615, TOWN_STREET_Y, s)?.includes("维娜"));

  // ★3 通缉时同时排除 hero-captain 与 hero-mage，保留酒馆老板布伦与游侠托比
  ctrl.setWantedPreview(3, -1800, s);
  ctrl.plane = "tavern";
  assert.ok(!ctrl.getInteractPrompt(-2690, TOWN_STREET_Y, s)?.includes("罗兰"));
  assert.ok(!ctrl.getInteractPrompt(-2615, TOWN_STREET_Y, s)?.includes("维娜"));
  assert.ok(ctrl.getInteractPrompt(-2555, TOWN_STREET_Y, s)?.includes("托比"));
  const brenTry = ctrl.tryInteract(-2995, TOWN_STREET_Y, s);
  assert.equal(brenTry?.type, "npc");
});

test("TownController ★1 赔款卫兵高度差与距离校验、payFine 坐标近距校验", () => {
  const s = fresh();
  s.beadCoins = 20;
  const ctrl = new TownController();

  ctrl.setWantedPreview(1, -1500, s);
  assert.equal(ctrl.hasActiveCombat(), true);
  const guard = ctrl.wanted.units[0]!;

  // 远距离调用 payFine 必须被拒绝
  const farRes = ctrl.payFine(s, guard.x + 500, guard.y);
  assert.equal(farRes.ok, false);
  assert.equal(ctrl.wantedLevel, 1);

  // 同 X 但高差 |dy| >= 110（例如站在屋顶上）既不显示赔款提示也无法直接赔款
  assert.ok(!ctrl.getInteractPrompt(guard.x, guard.y - 140, s)?.includes("交涉赔款"));
  const highRes = ctrl.payFine(s, guard.x, guard.y - 140);
  assert.equal(highRes.ok, false);

  // 卫兵 hp === 0 时不触发赔款提示
  const savedHp = guard.hp;
  guard.hp = 0;
  assert.ok(!ctrl.getInteractPrompt(guard.x, guard.y, s)?.includes("交涉赔款"));
  guard.hp = savedHp;

  // 同平面近距活卫兵允许 F 交互赔款消星
  assert.ok(ctrl.getInteractPrompt(guard.x, guard.y, s)?.includes("交涉赔款"));
  const fineTry = ctrl.tryInteract(guard.x, guard.y, s);
  assert.equal(fineTry?.type, "wanted-fine");
  if (fineTry?.type === "wanted-fine") {
    assert.equal(fineTry.ok, true);
    assert.equal(fineTry.paid, 4);
  }
  assert.equal(ctrl.wantedLevel, 0);
  assert.equal(ctrl.hasActiveCombat(), false);
});

test("TownController 府邸密档与地下密库双解锁路径、酒馆客栈铜钥限制、hasActiveCombat 与 x>=0 落锁", () => {
  const s = fresh();
  const ctrl = new TownController();

  // 1. 府邸二楼密档与地下密库：书记官警觉且无任何 4 条解锁途径时提示受阻且不给密报
  ctrl.plane = "manor";
  ctrl.stealth.clerkState = "alert";
  assert.ok(
    ctrl.getInteractPrompt(-4170, TOWN_SECOND_Y, s)?.includes("需打盹/鸣钟/缚官潜入"),
  );
  assert.ok(
    ctrl
      .getInteractPrompt(-4260, TOWN_MANOR_BASEMENT_Y, s)
      ?.includes("需万能匙/通行牌/醉酒暗号/强闯"),
  );
  ctrl.tryInteract(-4170, TOWN_SECOND_Y, s);
  ctrl.tryInteract(-4260, TOWN_MANOR_BASEMENT_Y, s);
  assert.equal(s.town?.intelItems.length, 0);

  // 声望 >= 10 时无需万能匙亦可直接解锁提示并取走两份密报
  s.town!.reputation = 10;
  assert.ok(
    !ctrl.getInteractPrompt(-4170, TOWN_SECOND_Y, s)?.includes("需打盹/鸣钟/缚官潜入"),
  );
  assert.ok(
    !ctrl
      .getInteractPrompt(-4260, TOWN_MANOR_BASEMENT_Y, s)
      ?.includes("需万能匙/通行牌/醉酒暗号/强闯"),
  );
  ctrl.tryInteract(-4170, TOWN_SECOND_Y, s);
  ctrl.tryInteract(-4260, TOWN_MANOR_BASEMENT_Y, s);
  assert.ok(s.town?.intelItems.includes("manor-tariff-ledger"));
  assert.ok(s.town?.intelItems.includes("sivi-dragon-edict"));

  // 2. 酒馆二楼书案：无 inn-key 时首访仅给 2 珠币与暗号，不回满；二次无钥提示购钥；持 inn-key 才 healHero
  const sInn = fresh();
  ctrl.reset("tavern", true, sInn);
  const firstDesk = ctrl.tryInteract(-3020, TOWN_SECOND_Y, sInn);
  assert.equal(firstDesk?.type, "landmark");
  if (firstDesk?.type === "landmark") {
    assert.notEqual(firstDesk.healHero, true);
    assert.equal(firstDesk.sfx, "bead");
  }
  assert.equal(sInn.beadCoins, 2);
  assert.ok(sInn.town?.discoveredSpots.includes("tavern-inn-stash"));

  const secondDeskNoKey = ctrl.tryInteract(-3020, TOWN_SECOND_Y, sInn);
  assert.equal(secondDeskNoKey?.type, "landmark");
  if (secondDeskNoKey?.type === "landmark") {
    assert.notEqual(secondDeskNoKey.healHero, true);
    assert.equal(secondDeskNoKey.sfx, undefined);
    assert.ok(secondDeskNoKey.message.includes("二楼客栈备用铜钥"));
  }
  assert.equal(sInn.beadCoins, 2);

  sInn.town!.purchasedItems.push("inn-key");
  const withKey = ctrl.tryInteract(-3020, TOWN_SECOND_Y, sInn);
  assert.equal(withKey?.type, "landmark");
  if (withKey?.type === "landmark") {
    assert.equal(withKey.healHero, true);
    assert.equal(withKey.sfx, "heal");
  }

  // 3. hasActiveCombat + heroX >= 0 铁门落锁收尾
  ctrl.reset("exterior", true, sInn);
  ctrl.setWantedPreview(2, -400, sInn);
  assert.equal(ctrl.hasActiveCombat(), true);
  const slamEvents = ctrl.stepCombat(0.016, 10.0, 5, 1100, sInn);
  assert.ok(slamEvents.some((e) => e.type === "gateSlam"));
  assert.equal(ctrl.wantedLevel, 0);
  assert.equal(ctrl.hasActiveCombat(), false);
  assert.equal(sInn.town?.gateSlams, 1);
});

test("TownController 剑气遥击大铜钟回归：城镇边界下 stepProjectiles 保留 riposte-* 并触发 tryStrikeBell", () => {
  const s = fresh();
  const town = new TownController();
  town.plane = "exterior";

  const makeRiposteWave = (): EnemyProjectile => ({
    id: "riposte-bell-test",
    x: -4320,
    y: TOWN_CLOCK_BELFRY_Y,
    vx: 600,
    vy: 0,
    radius: 20,
    born: 0,
    life: 0.6,
    reflected: true,
    pierce: true,
    crescent: true,
    damage: 2,
    color: 0xfff0b2,
  });

  // 回归对照：若错误使用主线 left=20 边界，负坐标城镇内的剑气首帧即会被越界裁剪
  const culledList: EnemyProjectile[] = [makeRiposteWave()];
  stepProjectiles(culledList, 0.05, 0.05, { left: 20, right: WORLD_WIDTH - 20 });
  assert.equal(culledList.length, 0);

  // 修复后：使用 town.getBounds(true).minX 作为左边界，剑气保持存活并抵达 -4230 远程鸣钟
  const townBounds = {
    left: town.getBounds(true).minX,
    right: WORLD_WIDTH - 20,
  };
  const liveList: EnemyProjectile[] = [makeRiposteWave()];
  stepProjectiles(liveList, 0.05, 0.05, townBounds);
  assert.equal(liveList.length, 1);
  assert.equal(liveList[0]!.x, -4290);

  stepProjectiles(liveList, 0.1, 0.15, townBounds);
  assert.equal(liveList.length, 1);
  const p = liveList[0]!;
  assert.equal(p.x, -4230);
  assert.equal(isInTown(p.x), true);
  assert.equal(town.tryStrikeBell(p.x, p.y, s), true);
  assert.equal(s.town?.bellRung, true);
});
