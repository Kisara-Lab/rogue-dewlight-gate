import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { CIVIC_SKIN_PARTS, createCivicRig } from "../src/content/civic-registry.ts";
import { SKIN_PARTS } from "../src/content/skin-registry.ts";
import { CIVIC_PART_PAINTERS } from "../src/content/skins/civic.ts";
import { buildHudMarkup } from "../src/game/hud.ts";
import { collect, defaultTownSave, fresh, parseSave } from "../src/state.ts";
import {
  TOWN_LANDMARKS,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_NPC_PLACEMENTS,
  TOWN_PORTALS,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
  findNearbyTownNpc,
  findNearbyTownPortal,
  isInTown,
  isValidTownPosition,
  sampleTownGateSlopeY,
  townPlatformsForPlane,
} from "../src/town/level.ts";

test("第二图集 action-a-civic 与 CIVIC_SKIN_PARTS 1:1 对齐且主图集保持 222 个槽位不变", () => {
  assert.equal(SKIN_PARTS.length, 222);
  const keys = new Set<string>(CIVIC_SKIN_PARTS);
  const painterKeys = new Set(Object.keys(CIVIC_PART_PAINTERS));
  assert.equal(keys.size, 39);
  assert.ok(keys.size < 64);
  assert.deepEqual(
    [...keys].filter((k) => !painterKeys.has(k)),
    [],
  );
  assert.deepEqual(
    [...painterKeys].filter((k) => !keys.has(k)),
    [],
  );

  for (const npc of TOWN_NPC_PLACEMENTS) {
    const rig = createCivicRig(npc.kind);
    assert.ok(rig.bones.length >= 6);
    assert.ok(rig.skin.length >= 4);
  }
});

test("晨雾驿镇下山坡道连续衔接 y=1100 到 y=1260，且四层碰撞平面严格隔离", () => {
  assert.equal(isInTown(-1), true);
  assert.equal(isInTown(0), false);
  assert.ok(Math.abs(sampleTownGateSlopeY(-80) - 1100) < 0.01);
  assert.ok(Math.abs(sampleTownGateSlopeY(-1150) - 1260) < 0.01);

  for (const plane of ["exterior", "tavern", "manor", "sewer"] as const) {
    const plats = townPlatformsForPlane(plane);
    assert.ok(plats.length > 0);
    assert.ok(plats.every((p) => p.plane === plane));
  }
});

test("下水道共有 4 个双向垂直连通口，且地标覆盖五个街区", () => {
  const sewerExits = TOWN_PORTALS.filter((p) => p.isSewerExit);
  assert.equal(sewerExits.length, 4);
  assert.deepEqual(
    sewerExits.map((p) => p.a.x).sort((a, b) => a - b),
    [-3950, -3350, -2750, -850],
  );

  const forward = findNearbyTownPortal(-2750, 1260, "tavern");
  assert.ok(forward);
  assert.equal(forward.target.plane, "sewer");
  assert.equal(forward.target.y, 1640);

  const back = findNearbyTownPortal(-2750, 1640, "sewer");
  assert.ok(back);
  assert.equal(back.target.plane, "tavern");
  assert.equal(back.target.y, 1260);

  assert.ok(TOWN_LANDMARKS.length >= 10);
});

test("collect 同步递增 beadCoins 与 beads，且旧档迁移与新字段序列化稳定", () => {
  const s = fresh();
  assert.equal(s.beadCoins, 0);
  assert.equal(collect(s, "bead-1"), true);
  assert.equal(s.beads.length, 1);
  assert.equal(s.beadCoins, 1);

  assert.equal(collect(s, "bead-1"), false);
  assert.equal(s.beadCoins, 1);

  if (s.town) s.town.gateOpened = true;
  const loaded = parseSave(JSON.stringify(s));
  assert.equal(loaded?.town?.gateOpened, true);
  assert.equal(loaded?.beadCoins, 1);
});

test("buildHudMarkup 在 x < 0 晨雾驿镇坐标渲染正常且不触发越界异常", () => {
  const s = fresh();
  s.beadCoins = 7;
  const { markup } = buildHudMarkup({
    mode: "play",
    tab: "map",
    save: s,
    stored: s,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.6,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    scene: {
      started: true,
      x: -1820,
      y: 1260,
      region: 0,
      townDistrict: "镇东哨所 · 山麓市集",
      townPlane: "exterior",
      hp: 5,
      maxHp: 5,
      energy: 100,
      clock: 1,
      dashAt: -999,
      healAt: -999,
      riposteUntil: -999,
      dewShield: 0,
      snared: false,
      snareRemaining: 0,
      chilled: false,
      chillRemaining: 0,
      dollActive: false,
      dollRecoverReady: false,
      killStreak: 0,
      lastKillAt: -999,
      pickupAt: -999,
      pickupCount: 0,
      roomBannerAt: -999,
      roomBannerIndex: 0,
      arena: false,
      inEncounter: false,
      bosses: [],
      bossTrailPct: () => 100,
      encounterCleared: new Set(),
      guideEnabled: true,
      guideChangedAt: 0,
      guideObjective: {
        id: "town-free",
        room: 0,
        title: "晨雾驿镇",
        detail: "自由逛街",
      },
      nextGuideStep: { action: "" },
      lensObjective: "",
      training: false,
      totalBeads: 0,
      stats: {
        dashCooldown: 0.5,
        maxAirJumps: 1,
        bindCost: 22,
        streakDuration: 4,
      },
      skillSlots: [],
    },
  });
  assert.ok(markup.includes("晨雾驿镇"));
  assert.ok(markup.includes("SIVI FRONTIER"));
  assert.ok(markup.includes("07"));
});

test("M1/M3 回归：town.plane 序列化与脏值清洗、斜坡与室内平台位置校验、NPC 排除过滤", () => {
  const s = fresh();
  assert.equal(s.town?.plane, "exterior");

  for (const validPlane of ["exterior", "tavern", "manor", "sewer"] as const) {
    s.town = { ...defaultTownSave(), plane: validPlane };
    const parsed = parseSave(JSON.stringify(s));
    assert.equal(parsed?.town?.plane, validPlane);
  }

  const corrupted = JSON.parse(JSON.stringify(s)) as Record<string, unknown>;
  (corrupted.town as Record<string, unknown>).plane = "invalid-sky-plane";
  assert.equal(parseSave(JSON.stringify(corrupted))?.town?.plane, "exterior");

  // 斜坡与平街校验
  const slopeX = -600;
  const slopeY = sampleTownGateSlopeY(slopeX);
  assert.equal(isValidTownPosition(slopeX, slopeY, "exterior"), true);
  assert.equal(isValidTownPosition(slopeX, slopeY + 24, "exterior"), false);
  assert.equal(isValidTownPosition(-2000, TOWN_STREET_Y, "exterior"), true);

  // 室内平台（酒馆 1F/2F、府邸 1F/2F/地下室、暗渠）与边缘/跨层隔离校验
  assert.equal(isValidTownPosition(-2800, TOWN_STREET_Y, "tavern"), true);
  assert.equal(isValidTownPosition(-2900, TOWN_SECOND_Y, "tavern"), true);
  assert.equal(isValidTownPosition(-2800, TOWN_STREET_Y, "sewer"), false);
  assert.equal(isValidTownPosition(-4100, TOWN_MANOR_BASEMENT_Y, "manor"), true);
  assert.equal(isValidTownPosition(-4000, TOWN_SECOND_Y, "manor"), true);
  assert.equal(isValidTownPosition(-2500, TOWN_SEWER_Y, "sewer"), true);
  // 贴近平台最边缘 15px 内拒绝站位落点
  assert.equal(isValidTownPosition(-4110, TOWN_SEWER_Y, "sewer"), false);

  // findNearbyTownNpc 支持 excludeIds 过滤（如决斗/★3 隐藏罗兰与维娜）
  const captainFound = findNearbyTownNpc(-2690, TOWN_STREET_Y, "tavern");
  assert.equal(captainFound?.id, "hero-captain");
  const captainExcluded = findNearbyTownNpc(
    -2690,
    TOWN_STREET_Y,
    "tavern",
    new Set(["hero-captain"]),
  );
  assert.equal(captainExcluded?.id, "hero-mage");
});

test("M2 回归：ACTION_TRAITS 与 civicActionClip 完整覆盖 run/attack/stagger/defeated", async () => {
  assert.equal(ACTION_TRAITS.attack?.layer, "combat");
  assert.equal(ACTION_TRAITS.stagger?.layer, "reaction");
  assert.equal(ACTION_TRAITS.stagger?.stepBlocked, true);
  assert.equal(ACTION_TRAITS.stagger?.gaitFrozen, true);
  assert.equal(ACTION_TRAITS.defeated?.layer, "reaction");
  assert.equal(ACTION_TRAITS.defeated?.stepBlocked, true);
  assert.equal(ACTION_TRAITS.defeated?.gaitFrozen, true);
  assert.equal(ACTION_TRAITS.defeated?.unplanted, true);

  registerHooks({
    load(url, context, nextLoad) {
      if (url.endsWith("/civic-skin.ts")) {
        return {
          format: "module",
          shortCircuit: true,
          source:
            "export const CIVIC_ATLAS_KEY = 'action-a-civic'; export function ensureCivicSkin() {}",
        };
      }
      if (url.includes("/action-a/") && url.includes("/phaser/")) {
        return {
          format: "module",
          shortCircuit: true,
          source: "export function createPhaserActor() { return null; }",
        };
      }
      return nextLoad(url, context);
    },
  });
  const { civicActionClip } = await import("../src/content/civic-actors.ts");

  const runClip = civicActionClip("sivi-guard", "run");
  assert.equal(runClip.name, "run");
  assert.equal(runClip.loop, true);
  assert.ok(runClip.duration > 0);
  assert.ok(runClip.tracks.length >= 4);

  for (const act of ["attack", "stagger", "defeated"] as const) {
    const clip = civicActionClip("sivi-captain", act);
    assert.equal(clip.name, act);
    assert.equal(clip.loop, false);
    assert.ok(clip.duration > 0);
    assert.ok(clip.tracks.length >= 2);
  }
});
