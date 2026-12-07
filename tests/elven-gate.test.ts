import assert from "node:assert/strict";
import test from "node:test";
import { JourneyCamera } from "../src/camera.ts";
import { canopyPlatformKind } from "../src/canopy-theme.ts";
import { BOSSES } from "../src/content/bosses.ts";
import {
  ELVEN_REALM_RESERVED_Y,
  ELVEN_SKY_GATE,
  ELVEN_STAR_DRAFT,
  elvenGateInspectionText,
  elvenGatePlatforms,
  isInElvenGateSummitZone,
  isNearElvenAstrolabeConsole,
  isNearElvenGroundWaystone,
  sampleElvenStarDraft,
} from "../src/elven-gate.ts";
import {
  GROUND_Y,
  encounters,
  groundPits,
  platforms,
  rooms,
  springPads,
  wildSpawns,
} from "../src/level.ts";
import { fresh } from "../src/state.ts";
import { windZones } from "../src/wind.ts";

test("垂星界关位于第 5 关风铃树冠空旷地段，零侵入既有平台/坑洞/Boss/风区", () => {
  const room4 = rooms[4];
  assert.equal(ELVEN_SKY_GATE.room, 4);
  assert.ok(ELVEN_SKY_GATE.x > room4.x + 3000 && ELVEN_SKY_GATE.x < room4.gate - 1000);
  assert.equal(ELVEN_SKY_GATE.sealed, true);
  assert.ok(ELVEN_REALM_RESERVED_Y.minY < ELVEN_REALM_RESERVED_Y.maxY);
  assert.ok(ELVEN_REALM_RESERVED_Y.maxY <= -120);

  // 原有 platforms 数组未被改动，且新增平台全在 Room 4 并带 elven-terrace 视觉风格
  assert.equal(elvenGatePlatforms.length, 3);
  for (const p of elvenGatePlatforms) {
    assert.equal(p.room, 4);
    assert.ok(p.x >= room4.x && p.x + p.w <= room4.gate);
    assert.equal(platforms.includes(p), false);
    assert.equal(canopyPlatformKind(p), "elven-terrace");
  }

  // 双导轨塔与地面底座严格避开 Room 4 坑洞与镜盾 Boss / 遭遇战 / 风滑区
  const leftPylonX = ELVEN_SKY_GATE.x - ELVEN_SKY_GATE.pylonHalfSpan;
  const rightPylonX = ELVEN_SKY_GATE.x + ELVEN_SKY_GATE.pylonHalfSpan;
  for (const pit of groundPits.filter((pt) => pt.room === 4)) {
    assert.ok(
      rightPylonX + 40 < pit.left || leftPylonX - 40 > pit.right,
      `pylons must stay clear of pit ${pit.left}..${pit.right}`,
    );
  }
  assert.ok(leftPylonX > BOSSES.mirror.x + 800);
  for (const enc of encounters.filter((e) => e.room === 4)) {
    assert.ok(Math.abs(enc.x - ELVEN_SKY_GATE.x) > 700);
  }
  for (const wz of windZones.filter((w) => w.room === 4)) {
    const overlap =
      Math.max(wz.x, ELVEN_STAR_DRAFT.x) <
      Math.min(wz.x + wz.w, ELVEN_STAR_DRAFT.x + ELVEN_STAR_DRAFT.w);
    assert.equal(overlap, false);
  }
  for (const ws of wildSpawns.filter((w) => w.room === 4 && w.y === GROUND_Y)) {
    assert.ok(Math.abs(ws.x - ELVEN_SKY_GATE.x) > 350);
  }
  // 地面锚座 (cx ± 175) 严格避开 spring-4-2 (28620)
  for (const sp of springPads.filter((s) => s.room === 4)) {
    assert.ok(
      sp.x > ELVEN_SKY_GATE.x + 175 + 15 || sp.x < ELVEN_SKY_GATE.x - 175 - 15,
      `dais must stay clear of spring ${sp.id} at ${sp.x}`,
    );
  }
});

test("星屑上升气流与星阶平台可从地面及既有高层树冠顺畅登顶", () => {
  // 既有 Room 4 高层树冠枝台 j=8 (28070..28510, y=300) 与 j=9 (28550..28950, y=262.5)
  const canopy8 = platforms.find(
    (p) => p.room === 4 && p.x === 28070 && p.y === 300,
  );
  const canopy9 = platforms.find(
    (p) => p.room === 4 && p.x === 28550 && p.y === 262.5,
  );
  assert.ok(canopy8 && canopy9);

  const [leftStep, rightStep, summit] = elvenGatePlatforms;
  assert.ok(canopy8.y - leftStep.y <= 75);
  assert.ok(canopy9.y - rightStep.y <= 75);
  assert.ok(leftStep.y - summit.y <= 75);
  assert.ok(rightStep.y - summit.y <= 75);
  assert.ok(rightStep.x <= summit.x + summit.w + 90);
  assert.ok(leftStep.x + leftStep.w + 90 >= summit.x);

  // 星屑上升气流贯穿地面 y=1100 到顶层 y=160 下沿
  assert.equal(sampleElvenStarDraft(ELVEN_SKY_GATE.x, GROUND_Y).active, true);
  assert.equal(sampleElvenStarDraft(ELVEN_SKY_GATE.x, 600).active, true);
  assert.equal(sampleElvenStarDraft(ELVEN_SKY_GATE.x, 160).active, true);
  assert.ok(sampleElvenStarDraft(ELVEN_SKY_GATE.x, 600).lift > 1500);
  assert.equal(sampleElvenStarDraft(ELVEN_SKY_GATE.x - 500, 600).active, false);
});

test("垂星界关四态动态铭文、区域判定与负 Y 抬头相机行为正确", () => {
  assert.equal(
    isNearElvenGroundWaystone(ELVEN_SKY_GATE.waystoneX, ELVEN_SKY_GATE.groundY),
    true,
  );
  assert.equal(
    isNearElvenAstrolabeConsole(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY),
    true,
  );
  assert.equal(
    isInElvenGateSummitZone(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY),
    true,
  );
  assert.equal(
    isInElvenGateSummitZone(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.groundY),
    false,
  );

  const baseSave = fresh();
  const baseText = elvenGateInspectionText(baseSave);
  const princessSave = fresh();
  princessSave.bestiary["boss:elf-princess"] = 1;
  const princessText = elvenGateInspectionText(princessSave);
  const outlandSave = fresh();
  outlandSave.outlandSeal = true;
  const outlandText = elvenGateInspectionText(outlandSave);
  const bothSave = fresh();
  bothSave.bestiary["boss:elf-princess"] = 1;
  bothSave.outlandSeal = true;
  const bothText = elvenGateInspectionText(bothSave);

  assert.equal(baseText.royalResonance, false);
  assert.equal(princessText.royalResonance, true);
  assert.equal(outlandText.royalResonance, true);
  assert.equal(bothText.royalResonance, true);
  assert.equal(
    new Set([baseText.body, princessText.body, outlandText.body, bothText.body])
      .size,
    4,
  );

  const mirrorSave = fresh();
  mirrorSave.moonMirror = true;
  const mirrorText = elvenGateInspectionText(mirrorSave);
  assert.equal(mirrorText.royalResonance, true);
  assert.match(mirrorText.body, /月之镜/);
  assert.match(mirrorText.body, /无法启用|暂/);

  // JourneyCamera: 未传 minY 时维持原有 y >= -120 夹紧；传入 minY=-460 & lookUp=115 时可抬升同框
  const defaultCam = new JourneyCamera();
  const normalFrame = defaultCam.update(
    {
      x: ELVEN_SKY_GATE.x,
      y: ELVEN_SKY_GATE.platformY,
      vx: 0,
      vy: 0,
      clock: 0,
      onGround: true,
      groundY: ELVEN_SKY_GATE.platformY,
      dashAt: -999,
      attackAt: -999,
    },
    1280,
    720,
    1,
    36000,
    GROUND_Y,
    false,
  );
  assert.equal(normalFrame.y, -120);

  const elvenCam = new JourneyCamera();
  const skyFrame = elvenCam.update(
    {
      x: ELVEN_SKY_GATE.x,
      y: ELVEN_SKY_GATE.platformY,
      vx: 0,
      vy: 0,
      clock: 0,
      onGround: true,
      groundY: ELVEN_SKY_GATE.platformY,
      dashAt: -999,
      attackAt: -999,
      lookUp: 78,
      minY: -440,
    },
    1280,
    720,
    1,
    36000,
    GROUND_Y,
    false,
  );
  assert.ok(skyFrame.y < -350 && skyFrame.y >= -440);
  // 验证 gateTopY 到 platformY 全数落在 1280x720 视口内且底部预留技能栏净空
  assert.ok(skyFrame.y <= ELVEN_SKY_GATE.gateTopY);
  assert.ok(skyFrame.y + 720 - 125 >= ELVEN_SKY_GATE.platformY);
});
