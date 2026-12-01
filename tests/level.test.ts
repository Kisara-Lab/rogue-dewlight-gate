import { test } from "node:test";
import assert from "node:assert/strict";
import {
  platforms,
  beadId,
  prisms,
  rooms,
  stones,
  enemySpawns,
  wildSpawns,
  encounters,
  WORLD_WIDTH,
  ROOM_WIDTH,
} from "../src/level.ts";
import { BOSSES, BOSS_ORDER } from "../src/content/bosses.ts";
test("later gardens keep legacy bead identities after shortening the first chapter", () => {
  const i = platforms.findIndex((p) => p.room === 1);
  assert.equal(beadId(platforms[i], i, 0), "bead-46-0");
  assert.equal(beadId(platforms[0], 0, 0), "bead-0-0");
  assert.equal(
    new Set(platforms.map((p, i) => beadId(p, i, 0))).size,
    platforms.length,
  );
});
test("四幕守关者各有独立竞技场", () => {
  assert.deepEqual(
    BOSS_ORDER.map((id) => BOSSES[id].room),
    [0, 2, 4, 5],
  );
  for (const id of BOSS_ORDER) {
    const b = BOSSES[id];
    assert.ok(b.left > 1500 && b.right < WORLD_WIDTH);
    assert.ok(b.x > b.left && b.x < b.right);
    assert.ok(b.normalHp > 0 && b.challengeHp > b.normalHp);
  }
});

test("六花园与三碑具备落脚点，开场安全且每关都有战斗密度", () => {
  assert.equal(rooms.length, 6);
  assert.equal(prisms.length, 24);
  assert.equal(stones.length, 3);
  const waves = encounters.flatMap((e) => [...e.wave, ...e.wave2]);
  const active = [...enemySpawns, ...wildSpawns];
  const creatures = [...active, ...waves];
  for (const object of [...prisms, ...stones, ...creatures])
    assert.ok(
      platforms.some(
        (p) =>
          object.x >= p.x &&
          object.x <= p.x + p.w &&
          Math.abs(object.y - p.y) < 1,
      ),
      `missing support at ${JSON.stringify(object)}`,
    );
  // The training ground and the first duel keep their breathing room.
  assert.ok(creatures.every((e) => e.x >= 1500));
  assert.ok(creatures.every((e) => e.x < 2380 || e.x > 3160));
  // The first garden opens with a fight before the guardian, not after it.
  assert.ok(
    encounters.some((e) => e.room === 0 && e.x < 2380),
    "the first fight waits until after the guardian",
  );
  // Authored bead-bearing ids keep their places for old saves.
  assert.ok(enemySpawns.every((e) => e.x >= 12000));
  for (let room = 0; room < rooms.length; room++) {
    const inRoom = (e: { x: number }) =>
      Math.floor(e.x / ROOM_WIDTH) === room;
    // Waves are dormant until entered, so count walking enemies separately.
    assert.ok(
      active.filter(inRoom).length >=
        (room === 0 ? 4 : room === 1 ? 8 : 12),
      `room ${room} is empty before an encounter`,
    );
    assert.ok(
      creatures.filter(inRoom).length >= (room === 0 ? 10 : room === 1 ? 20 : 24),
      `room ${room} has no fight`,
    );
  }
  assert.equal(new Set(encounters.map((e) => e.id)).size, encounters.length);
  assert.ok(
    encounters.every((e) => e.wave.length >= 2 && e.wave2.length >= 2),
  );
  assert.ok(platforms.every((p) => p.x >= 0 && p.x + p.w <= WORLD_WIDTH));
});
test("棱镜 ID 唯一，四种光路机关与支撑平台齐全", () => {
  assert.equal(new Set(prisms.map((p) => p.id)).size, 24);
  assert.equal(new Set(prisms.map((p) => p.mechanic)).size, 4);
  for (let room = 0; room < 6; room++) {
    const pair = prisms.filter((p) => p.room === room);
    assert.equal(pair.length, 4);
    if (room === 0) {
      assert.ok(pair.every((p, i) => i === 0 || p.x > pair[i - 1].x));
      assert.ok(pair.every((p) => p.x < 2300 && p.y >= 940));
      assert.ok(platforms.filter((p) => p.room === 0).length <= 4);
      continue;
    }
    assert.ok(pair[0].x > pair[1].x);
    assert.equal(pair[0].y, pair[1].y);
    assert.ok(pair[2].y > pair[1].y);
    assert.ok(pair[3].y > pair[2].y);
  }
  for (const p of prisms.filter((p) => p.mechanic === "hold"))
    assert.ok(platforms.some((v) => v.receiver === p.id && v.moving));
  for (const p of prisms.filter((p) => p.mechanic === "guard"))
    assert.ok(enemySpawns.some((e) => e.guard === p.id));
});

test("机关两侧保留安全站立空间", () => {
  for (const prism of prisms)
    assert.ok(
      platforms.some(
        (p) =>
          Math.abs(p.y - prism.y) < 1 &&
          prism.x - p.x >= 60 &&
          p.x + p.w - prism.x >= 60,
      ),
      `narrow ritual landing: ${prism.id}`,
    );
});
