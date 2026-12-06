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
  encounterBounds,
  springPads,
  combatProps,
  GROUND_Y,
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
    const inRoom = (e: { x: number }) => Math.floor(e.x / ROOM_WIDTH) === room;
    // Waves are dormant until entered, so count walking enemies separately.
    assert.ok(
      active.filter(inRoom).length >= (room === 0 ? 4 : room === 1 ? 8 : 12),
      `room ${room} is empty before an encounter`,
    );
    assert.ok(
      creatures.filter(inRoom).length >=
        (room === 0 ? 10 : room === 1 ? 20 : 24),
      `room ${room} has no fight`,
    );
  }
  assert.equal(new Set(encounters.map((e) => e.id)).size, encounters.length);
  assert.ok(encounters.every((e) => e.wave.length >= 2 && e.wave2.length >= 2));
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

test("遭遇战所有波次均刷新在藤蔓封路内，且不与守关者竞技场重叠", () => {
  for (const a of encounters) {
    const bounds = encounterBounds(a);
    for (const enemy of [...a.wave, ...a.wave2]) {
      assert.ok(
        enemy.x >= bounds.left + 24 && enemy.x <= bounds.right - 24,
        `encounter ${a.id} spawns enemy out of seal [${bounds.left}, ${bounds.right}] at x=${enemy.x}`,
      );
    }
    assert.ok(
      platforms.some(
        (p) =>
          Math.abs(p.y - GROUND_Y) < 1 &&
          p.x <= bounds.left &&
          p.x + p.w >= bounds.right,
      ),
      `encounter ${a.id} lacks continuous ground across [${bounds.left}, ${bounds.right}]`,
    );
    for (const id of BOSS_ORDER) {
      const b = BOSSES[id];
      assert.ok(
        bounds.right <= b.left || bounds.left >= b.right,
        `encounter ${a.id} overlaps boss ${id} arena`,
      );
    }
  }
});

test("18 处弹跳露苞均落在安全地面且避开训练区、遭遇战与守关者竞技场", () => {
  assert.equal(springPads.length, 18);
  assert.equal(new Set(springPads.map((s) => s.id)).size, 18);
  for (const pad of springPads) {
    assert.ok(pad.x >= 1100, `spring ${pad.id} inside training area`);
    assert.ok(
      platforms.some(
        (p) =>
          Math.abs(p.y - pad.y) < 1 &&
          pad.x >= p.x + 30 &&
          pad.x <= p.x + p.w - 30,
      ),
      `spring ${pad.id} missing solid ground at x=${pad.x}`,
    );
    for (const a of encounters) {
      const bounds = encounterBounds(a);
      assert.ok(
        pad.x < bounds.left || pad.x > bounds.right,
        `spring ${pad.id} inside encounter ${a.id}`,
      );
    }
    for (const id of BOSS_ORDER) {
      const b = BOSSES[id];
      assert.ok(
        pad.x < b.left || pad.x > b.right,
        `spring ${pad.id} inside boss ${id} arena`,
      );
    }
  }
});

test("全地图涵盖 6 种敌影与 18 种精英（含精灵国军团 4 兵种、魔剑骑士、暗渊双斥候、裂隙魔女莎慕、霜眠晶卫、鸣风铃羽与折镜织光使），且 22 枚爆裂露晶全部位于遭遇战安全地面", () => {
  const allCreatures = [
    ...enemySpawns,
    ...wildSpawns,
    ...encounters.flatMap((e) => [...e.wave, ...e.wave2]),
  ];
  assert.equal(new Set(allCreatures.map((c) => c.type)).size, 6);
  assert.equal(
    new Set(allCreatures.map((c) => c.elite).filter(Boolean)).size,
    18,
  );
  assert.ok(
    allCreatures.some((e) => e.elite === "chime-sylph"),
    "expected chime-sylph elite spawns in level",
  );
  assert.ok(
    allCreatures.some((e) => e.elite === "prism-weaver"),
    "expected prism-weaver elite spawns in level",
  );
  for (const elf of [
    "elf-shield",
    "elf-archer",
    "elf-chanter",
    "elf-blade",
  ] as const) {
    assert.ok(
      allCreatures.some((e) => e.elite === elf),
      `expected ${elf} elite spawns in level`,
    );
  }
  assert.ok(
    encounters.some(
      (a) =>
        a.wave2.some((e) => e.elite === "elf-shield") &&
        a.wave2.some((e) => e.elite === "elf-archer") &&
        a.wave2.some((e) => e.elite === "elf-chanter") &&
        a.wave2.some((e) => e.elite === "elf-blade"),
    ),
    "expected a full 4-unit Elven Legion formation wave in encounters",
  );
  const ambush2 = encounters.find((a) => a.id === "room-2-ambush-2");
  assert.ok(ambush2, "expected room-2-ambush-2 encounter");
  assert.equal(ambush2.wave2.length, 2);
  assert.ok(
    ambush2.wave2.some((e) => e.elite === "rift-sword") &&
      ambush2.wave2.some((e) => e.elite === "rift-saber"),
    "expected room-2-ambush-2 wave2 to spawn paired rift-sword and rift-saber",
  );
  assert.ok(
    wildSpawns.some((e) => e.room === 3 && e.elite === "rift-witch"),
    "expected room 3 wild spawns to include rift-witch",
  );
  const ambush42 = encounters.find((a) => a.id === "room-4-ambush-2");
  assert.ok(ambush42, "expected room-4-ambush-2 encounter");
  assert.ok(
    ambush42.wave2.some((e) => e.elite === "rift-witch"),
    "expected room-4-ambush-2 wave2 to spawn rift-witch",
  );
  const ambush12 = encounters.find((a) => a.id === "room-1-ambush-2");
  assert.ok(ambush12, "expected room-1-ambush-2 encounter");
  assert.ok(
    ambush12.wave2.some((e) => e.elite === "frost-warden"),
    "expected room-1-ambush-2 wave2 to spawn frost-warden",
  );
  assert.ok(
    wildSpawns.some((e) => e.room === 3 && e.elite === "frost-warden"),
    "expected room 3 wild spawns to include frost-warden",
  );
  assert.ok(
    allCreatures.some((e) => e.elite === "knight"),
    "expected Runeblade Knight elite spawns in level",
  );
  assert.ok(
    allCreatures.some((e) => e.elite === "lotus"),
    "expected Crimson Lotus Archer elite spawns in level",
  );
  assert.ok(
    encounters.some(
      (a) => a.wave2.filter((e) => e.elite === "thunder").length >= 2,
    ),
    "expected a paired thunder assassin duo in an encounter wave",
  );
  assert.ok(
    wildSpawns.filter((e) => e.room === 5 && e.elite === "thunder").length >= 2,
    "expected a roaming paired thunder assassin duo in room 5",
  );
  assert.equal(combatProps.length, encounters.length * 2);
  for (const prop of combatProps) {
    const enc = encounters.find((a) => a.id === prop.arenaId);
    assert.ok(enc, `missing encounter for prop ${prop.id}`);
    const bounds = encounterBounds(enc);
    assert.ok(
      prop.x >= bounds.left + 40 && prop.x <= bounds.right - 40,
      `prop ${prop.id} out of seal bounds`,
    );
    assert.ok(
      platforms.some(
        (p) =>
          Math.abs(p.y - prop.y) < 1 &&
          prop.x >= p.x + 24 &&
          prop.x <= p.x + p.w - 24,
      ),
      `prop ${prop.id} missing solid ground`,
    );
  }
});
