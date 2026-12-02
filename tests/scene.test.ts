import { test } from "node:test";
import assert from "node:assert/strict";
import { JourneyCamera } from "../src/camera.ts";
import {
  platforms,
  encounters,
  encounterBounds,
  groundPits,
  springPads,
  GROUND_Y,
  WORLD_WIDTH,
} from "../src/level.ts";
import { BOSSES, BOSS_ORDER } from "../src/content/bosses.ts";
import { windZones } from "../src/wind.ts";

test("all wind zones rest on continuous ground and avoid pits, encounters, bosses, springs, and portals", () => {
  assert.equal(windZones.length, 12);
  for (const z of windZones) {
    const zLeft = z.x;
    const zRight = z.x + z.w;
    assert.ok(
      platforms.some(
        (p) =>
          Math.abs(p.y - GROUND_Y) < 1 && p.x <= zLeft && p.x + p.w >= zRight,
      ),
      `wind zone ${z.id} [${zLeft}, ${zRight}] lacks continuous ground support`,
    );
    for (const pit of groundPits) {
      assert.ok(
        zRight <= pit.left || zLeft >= pit.right,
        `wind zone ${z.id} overlaps pit [${pit.left}, ${pit.right}]`,
      );
    }
    for (const enc of encounters) {
      const b = encounterBounds(enc);
      assert.ok(
        zRight <= b.left || zLeft >= b.right,
        `wind zone ${z.id} overlaps encounter ${enc.id} [${b.left}, ${b.right}]`,
      );
    }
    for (const id of BOSS_ORDER) {
      const boss = BOSSES[id];
      assert.ok(
        zRight <= boss.left || zLeft >= boss.right,
        `wind zone ${z.id} overlaps boss ${id} arena [${boss.left}, ${boss.right}]`,
      );
    }
    for (const pad of springPads) {
      assert.ok(
        pad.x < zLeft || pad.x > zRight,
        `wind zone ${z.id} overlaps spring pad ${pad.id} at x=${pad.x}`,
      );
    }
    assert.ok(
      zRight <= 3480 || zLeft >= 3720,
      `wind zone ${z.id} overlaps Act 1 portal [3480, 3720]`,
    );
  }
});

test("JourneyCamera frames sealed encounters, fast-fall look-ahead, lookDown peek, and steady sword slashes", () => {
  const cam = new JourneyCamera();
  const baseInput = {
    x: 2000,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    clock: 1,
    onGround: true,
    dashAt: -10,
    attackAt: -10,
  };
  const restFrame = cam.update(
    baseInput,
    1280,
    720,
    1,
    WORLD_WIDTH,
    GROUND_Y,
    false,
  );
  const restZoom = restFrame.zoom;
  const slashFrame = cam.update(
    { ...baseInput, clock: 1.05, attackAt: 1.02 },
    1280,
    720,
    1,
    WORLD_WIDTH,
    GROUND_Y,
    false,
  );
  assert.ok(
    Math.abs(slashFrame.zoom - restZoom) < 1e-4,
    "normal sword swings must not zoom-pump",
  );

  const encCam = new JourneyCamera();
  const enc = { left: 1482, right: 2318, floor: GROUND_Y };
  const encFrame = encCam.update(
    {
      ...baseInput,
      x: 2300,
      clock: 2,
      encounter: enc,
    },
    900,
    720,
    1,
    WORLD_WIDTH,
    GROUND_Y,
    false,
  );
  const viewW = 900 / encFrame.zoom;
  assert.ok(
    encFrame.x <= enc.left && encFrame.x + viewW >= enc.right,
    `encounter framing [${encFrame.x}, ${encFrame.x + viewW}] must keep sealed walls [${enc.left}, ${enc.right}] visible`,
  );

  const peekCam = new JourneyCamera();
  const standing = peekCam.update(
    { ...baseInput, x: 2000, y: 300, clock: 1 },
    1280,
    720,
    1,
    WORLD_WIDTH,
    GROUND_Y,
    false,
  );
  const standingY = standing.y;
  let peekedY = standingY;
  for (let i = 1; i <= 15; i++) {
    peekedY = peekCam.update(
      { ...baseInput, x: 2000, y: 300, clock: 1 + i * 0.05, lookDown: true },
      1280,
      720,
      1,
      WORLD_WIDTH,
      GROUND_Y,
      false,
    ).y;
  }
  assert.ok(peekedY > standingY + 45, "lookDown should pan camera downward");

  const fallCam = new JourneyCamera();
  const slowFall = fallCam.update(
    { ...baseInput, x: 2000, y: 400, vy: 200, onGround: false, clock: 1 },
    1280,
    720,
    1,
    WORLD_WIDTH,
    GROUND_Y,
    false,
  );
  const slowY = slowFall.y;
  const fastFall = fallCam.update(
    { ...baseInput, x: 2000, y: 400, vy: 700, onGround: false, clock: 1.05 },
    1280,
    720,
    1,
    WORLD_WIDTH,
    GROUND_Y,
    false,
  );
  assert.ok(
    fastFall.y > slowY,
    "fast downward fall should pull the camera lower ahead of falling feet",
  );
});

test("groundPits records the 3 ground gaps per room for rooms 2..5", () => {
  assert.equal(groundPits.length, 12);
  for (let room = 0; room <= 1; room++) {
    assert.equal(
      groundPits.filter((p) => p.room === room).length,
      0,
      `intro rooms should have no ground pits (room ${room})`,
    );
  }
  for (let room = 2; room <= 5; room++) {
    const roomPits = groundPits.filter((p) => p.room === room);
    assert.equal(roomPits.length, 3);
    for (const pit of roomPits) {
      assert.equal(pit.right - pit.left, 100);
    }
  }
});
