import { test } from "node:test";
import assert from "node:assert/strict";
import {
  coordinateCreatures,
  creatureTuning,
  hurtCreature,
  staggerCreature,
  stepCreature,
  type CreatureEvent,
  type Enemy,
} from "../src/creature.ts";
import { CREATURES } from "../src/content/creatures.ts";
import { computeEliteMaxHp } from "../src/content/elites.ts";
import { isArmorBreakingMove } from "../src/content/skills.ts";

const spawn = (id: string): Enemy => ({
  x: 1000,
  y: 1100,
  home: 1000,
  floor: 1100,
  type: 0,
  hp: 4,
  maxHp: 4,
  dir: -1,
  bound: 0,
  warn: 0,
  cool: 0,
  id,
  phase: "engage",
  phaseAt: 0,
  hurtAt: -999,
  diedAt: -999,
  attackDir: 1,
  attackHit: false,
  gait: 0,
  minX: 900,
  maxX: 1100,
  edgeMin: 700,
  edgeMax: 1300,
});

test("thorn shell turns a frontal normal hit but opens from behind or heavy blows", () => {
  const thorn = spawn("thorn");
  thorn.elite = "thorn";
  assert.equal(hurtCreature(thorn, 1, 1), "blocked");
  assert.equal(thorn.hp, 4);
  assert.equal(hurtCreature(thorn, 2, -1), "hit");
  assert.equal(thorn.hp, 3);
  assert.equal(hurtCreature(thorn, 3, 1, 12, true), "hit");
  assert.equal(thorn.hp, 2);
});

test("a warden shield absorbs one hit before health is lost", () => {
  const e = spawn("shielded");
  e.wardShield = 1;
  e.wardedBy = "warden";
  assert.equal(hurtCreature(e, 1, 1), "blocked");
  assert.equal(e.hp, 4);
  assert.equal(e.wardShield, 0);
  assert.equal(hurtCreature(e, 2, 1), "hit");
  assert.equal(e.hp, 3);
});

test("gale elites trade health for speed and attack frequency", () => {
  const gale = spawn("gale");
  gale.elite = "gale";
  const tuning = creatureTuning(gale);
  assert.ok(tuning.walk > CREATURES.moss.walk);
  assert.ok(tuning.chase > CREATURES.moss.chase);
  assert.ok(tuning.cooldown < CREATURES.moss.cooldown);
});

test("thunder assassin performs cross-through thunder slash, emits aftershock, chains return slash, and cancels on parry", () => {
  const dt = 1 / 60;
  const t1: Enemy = {
    ...spawn("thunder-1"),
    type: 4,
    hp: 5,
    maxHp: 5,
    x: 820,
    home: 1000,
    minX: 700,
    maxX: 1300,
    edgeMin: 600,
    edgeMax: 1400,
    elite: "thunder",
    seenAt: 0,
  };
  const player = { x: 1000, y: 1100, hp: 5 };
  const events: CreatureEvent[] = [];
  let windups = 0;
  let lastWindup = false;
  for (let now = dt; now < 3.0; now += dt) {
    coordinateCreatures([t1], now, player);
    stepCreature(t1, now, dt, player, events);
    const isWindup = t1.phase === "windup" && !!t1.thunderSlash;
    if (isWindup && !lastWindup) windups++;
    lastWindup = isWindup;
  }
  const slashes = events.filter((ev) => ev.kind === "thunder-slash");
  const shocks = events.filter((ev) => ev.kind === "thunder-aftershock");
  assert.ok(
    slashes.length >= 2,
    `expected 2 chained slashes, got ${slashes.length}`,
  );
  assert.ok(
    shocks.length >= 2,
    `expected delayed thunder aftershocks, got ${shocks.length}`,
  );
  assert.ok(windups >= 2);
  assert.ok(slashes[0].toX > player.x, "first slash must pierce behind player");

  // Parrying an incoming thunder slash cancels follow-up chain and stuns for 2s
  const tParry: Enemy = {
    ...spawn("thunder-parry"),
    type: 4,
    hp: 5,
    maxHp: 5,
    x: 860,
    elite: "thunder",
    thunderSlash: true,
    thunderChain: 1,
    phase: "strike",
    phaseAt: 5,
  };
  staggerCreature(tParry, 5.1, -1);
  assert.equal(tParry.thunderSlash, false);
  assert.equal(tParry.thunderChain, 0);
  assert.ok(tParry.cool >= 7.09);
});

test("paired thunder assassins take opposite flanks and stagger cross-slashes", () => {
  const dt = 1 / 60;
  const left: Enemy = {
    ...spawn("thunder-L"),
    type: 4,
    hp: 5,
    maxHp: 5,
    x: 780,
    home: 1000,
    edgeMin: 600,
    edgeMax: 1400,
    elite: "thunder",
    seenAt: 0,
  };
  const right: Enemy = {
    ...spawn("thunder-R"),
    type: 4,
    hp: 5,
    maxHp: 5,
    x: 1220,
    home: 1000,
    edgeMin: 600,
    edgeMax: 1400,
    elite: "thunder",
    seenAt: 0,
  };
  const player = { x: 1000, y: 1100, hp: 5 };
  const starts: { who: string; at: number }[] = [];
  let prevL = false,
    prevR = false;
  for (let now = dt; now < 4.5; now += dt) {
    coordinateCreatures([left, right], now, player);
    stepCreature(left, now, dt, player);
    stepCreature(right, now, dt, player);
    const lW =
      left.phase === "windup" &&
      !!left.thunderSlash &&
      (left.thunderChain ?? 0) === 1;
    const rW =
      right.phase === "windup" &&
      !!right.thunderSlash &&
      (right.thunderChain ?? 0) === 1;
    if (lW && !prevL) starts.push({ who: "L", at: now });
    if (rW && !prevR) starts.push({ who: "R", at: now });
    prevL = lW;
    prevR = rW;
  }
  assert.equal(left.thunderSide, -1);
  assert.equal(right.thunderSide, 1);
  assert.ok(
    starts.length >= 2,
    `expected staggered pair starts, got ${starts.length}`,
  );
  assert.ok(
    starts[1].at - starts[0].at >= 0.5,
    `paired thunder windups overlapped: delta=${starts[1].at - starts[0].at}`,
  );
});

test("lotus archer alternates 3-arrow fan volley and high-speed snipe with lotus mine, and kites close players", () => {
  const dt = 1 / 60;
  const archer: Enemy = {
    ...spawn("lotus-1"),
    type: 2,
    hp: 5,
    maxHp: 5,
    x: 700,
    home: 1000,
    minX: 600,
    maxX: 1400,
    edgeMin: 500,
    edgeMax: 1500,
    elite: "lotus",
    seenAt: 0,
  };
  const player = { x: 1020, y: 1100, hp: 5 };
  const events: CreatureEvent[] = [];
  for (let now = dt; now < 3.6; now += dt) {
    coordinateCreatures([archer], now, player);
    stepCreature(archer, now, dt, player, events);
  }
  const shots = events.filter((e) => e.kind === "lotus-shot");
  const volleys = shots.filter((e) => !e.snipe);
  const snipes = shots.filter((e) => e.snipe);
  const mines = events.filter((e) => e.kind === "lotus-mine");
  assert.ok(
    volleys.length >= 3,
    `expected 3-arrow volley, got ${volleys.length}`,
  );
  assert.ok(snipes.length >= 1, "expected high-speed snipe shot");
  assert.ok(mines.length >= 1, "expected delayed lotus mine");
  assert.ok(Math.hypot(snipes[0].vx, snipes[0].vy) >= 700);

  // Close player triggers kite retreat & lotus mine at origin
  const kiteEvents: CreatureEvent[] = [];
  const kiter: Enemy = {
    ...spawn("lotus-kite"),
    type: 2,
    hp: 5,
    maxHp: 5,
    x: 920,
    home: 1000,
    edgeMin: 500,
    edgeMax: 1500,
    elite: "lotus",
    seenAt: 0,
  };
  stepCreature(kiter, 1.0, dt, { x: 1000, y: 1100, hp: 5 }, kiteEvents);
  assert.equal(kiter.phase, "hop");
  assert.ok(kiteEvents.some((e) => e.kind === "lotus-mine"));
});

test("paired lotus archers split onto opposite flanks and stagger attacks", () => {
  const dt = 1 / 60;
  const l1: Enemy = {
    ...spawn("lotus-L"),
    type: 2,
    hp: 5,
    maxHp: 5,
    x: 680,
    home: 1000,
    edgeMin: 500,
    edgeMax: 1500,
    elite: "lotus",
    seenAt: 0,
  };
  const l2: Enemy = {
    ...spawn("lotus-R"),
    type: 2,
    hp: 5,
    maxHp: 5,
    x: 1320,
    home: 1000,
    edgeMin: 500,
    edgeMax: 1500,
    elite: "lotus",
    seenAt: 0,
  };
  const player = { x: 1000, y: 1100, hp: 5 };
  for (let now = dt; now < 1.5; now += dt) {
    coordinateCreatures([l1, l2], now, player);
    stepCreature(l1, now, dt, player);
    stepCreature(l2, now, dt, player);
  }
  assert.equal(l1.lotusSide, -1);
  assert.equal(l2.lotusSide, 1);
});

test("runeblade knight casts snare control field then chains high-damage cleave wave, and parry triggers 2.1s stagger", () => {
  const dt = 1 / 60;
  const knight: Enemy = {
    ...spawn("knight-1"),
    type: 3,
    hp: 7,
    maxHp: 7,
    x: 820,
    home: 1000,
    minX: 700,
    maxX: 1300,
    edgeMin: 600,
    edgeMax: 1400,
    elite: "knight",
    seenAt: 0,
  };
  const player = { x: 1000, y: 1100, hp: 5 };
  const events: CreatureEvent[] = [];
  for (let now = dt; now < 3.4; now += dt) {
    coordinateCreatures([knight], now, player);
    stepCreature(knight, now, dt, player, events);
  }
  const snares = events.filter((e) => e.kind === "knight-snare-cast");
  const charges = events.filter((e) => e.kind === "knight-cleave-charge");
  const cleaves = events.filter((e) => e.kind === "knight-cleave");
  assert.ok(snares.length >= 1, "expected snare control skill event");
  assert.ok(charges.length >= 1, "expected cleave charge event");
  assert.ok(cleaves.length >= 1, "expected cleave ground wave event");

  const parried: Enemy = {
    ...spawn("knight-parry"),
    type: 3,
    hp: 7,
    maxHp: 7,
    elite: "knight",
    knightSkill: "cleave",
    knightFollowup: true,
    phase: "strike",
    phaseAt: 5,
  };
  staggerCreature(parried, 5.1, -1);
  assert.equal(parried.knightSkill, undefined);
  assert.equal(parried.knightFollowup, false);
  assert.ok(parried.cool >= 7.19);
});

test("spitter and lotus compute flight-time scaled ballistic lead and lotus snipe locks final aim", () => {
  const eventsFast: CreatureEvent[] = [];
  const spitter: Enemy = {
    ...spawn("spitter-lead"),
    type: 2,
    x: 680,
    phase: "windup",
    phaseAt: 1,
    warn: 0.01,
    attackDir: 1,
    seenAt: 1,
  };
  stepCreature(
    spitter,
    1.79,
    dtForTest,
    {
      x: 1020,
      y: 1100,
      vx: 260,
      hp: 5,
    },
    eventsFast,
  );
  const proj = eventsFast.find((e) => e.kind === "projectile");
  assert.ok(proj && proj.kind === "projectile");
  // Aimed ahead of player (+vx lead -> vy slightly smaller than pure static slope if same y, vx strongly forward & positive)
  assert.ok(proj.vx > 350);

  const lotus: Enemy = {
    ...spawn("lotus-snipe-lock"),
    type: 2,
    hp: 5,
    maxHp: 5,
    x: 700,
    elite: "lotus",
    lotusMode: "snipe",
    phase: "windup",
    phaseAt: 2.0,
    attackDir: 1,
    seenAt: 2.0,
  };
  // Track during early lock (<0.45s), then verify final 0.27s ignores player dash away.
  stepCreature(lotus, 2.3, dtForTest, { x: 1040, y: 1100, vx: 200, hp: 5 });
  const lockedAimX = lotus.lotusAimX!;
  assert.ok(
    lockedAimX > 1040,
    "snipe incorporates flight-time lead during lock window",
  );
  stepCreature(lotus, 2.55, dtForTest, { x: 1320, y: 1100, vx: 400, hp: 5 });
  assert.equal(
    lotus.lotusAimX,
    lockedAimX,
    "snipe must freeze aim during final 0.27s telegraph for fair parry/dodge",
  );
});

const dtForTest = 1 / 60;

test("knight prioritizes immediate cleave and boosts pursuit when player is snared", () => {
  const knight: Enemy = {
    ...spawn("knight-snare-follow"),
    type: 3,
    hp: 7,
    maxHp: 7,
    x: 820,
    elite: "knight",
    phase: "engage",
    phaseAt: 1,
    seenAt: 1,
    knightSnareCooldown: -999,
    knightFollowup: false,
  };
  const events: CreatureEvent[] = [];
  const snaredPlayer = { x: 1000, y: 1100, hp: 5, snared: true };
  coordinateCreatures([knight], 1.1, snaredPlayer);
  stepCreature(knight, 1.1, dtForTest, snaredPlayer, events);
  assert.equal(knight.phase, "windup");
  assert.equal(knight.knightSkill, "cleave");
  assert.ok(events.some((e) => e.kind === "knight-cleave-charge"));
});

test("mobile elites trigger anti-stunlock escape after 3 light hits while armorBreak keeps pressure", () => {
  const lotus: Enemy = {
    ...spawn("lotus-poise"),
    type: 2,
    hp: 6,
    maxHp: 6,
    x: 1080,
    edgeMin: 600,
    edgeMax: 1500,
    elite: "lotus",
    seenAt: 1,
  };
  hurtCreature(lotus, 1.0, 1, 12, false);
  hurtCreature(lotus, 1.2, 1, 12, false);
  assert.equal(lotus.poiseEscape, undefined);
  hurtCreature(lotus, 1.4, 1, 12, false);
  assert.equal(lotus.poiseEscape, true);

  const escapeEvents: CreatureEvent[] = [];
  stepCreature(
    lotus,
    1.42,
    dtForTest,
    { x: 1000, y: 1100, hp: 5 },
    escapeEvents,
  );
  assert.equal(lotus.phase, "hop");
  assert.equal(lotus.poiseEscape, false);
  assert.ok(escapeEvents.some((e) => e.kind === "lotus-mine"));

  // armorBreak heavy hits reset poise count and keep enemy staggered in recover.
  const thunder: Enemy = {
    ...spawn("thunder-heavy-reset"),
    type: 4,
    hp: 6,
    maxHp: 6,
    x: 1080,
    elite: "thunder",
  };
  hurtCreature(thunder, 2.0, 1, 12, false);
  hurtCreature(thunder, 2.2, 1, 12, false);
  hurtCreature(thunder, 2.4, 1, 30, true);
  assert.equal(thunder.poiseHits, 0);
  assert.equal(thunder.poiseEscape, false);
  assert.equal(thunder.phase, "recover");
});

test("runeblade knight gains temporary poise armor after 3 consecutive light hits", () => {
  const knight: Enemy = {
    ...spawn("knight-poise"),
    type: 3,
    hp: 8,
    maxHp: 8,
    elite: "knight",
    phase: "windup",
    phaseAt: 1,
    warn: 0.7,
    knightSkill: "cleave",
  };
  hurtCreature(knight, 1.1, 1, 12, false);
  hurtCreature(knight, 1.3, 1, 12, false);
  hurtCreature(knight, 1.5, 1, 12, false);
  assert.ok((knight.poiseArmorUntil ?? 0) > 2.0);
  knight.phase = "windup";
  knight.knightSkill = "cleave";
  hurtCreature(knight, 1.7, 1, 12, false);
  assert.equal(
    knight.phase,
    "windup",
    "4th light hit during poiseArmorUntil should not interrupt knight windup",
  );
  // Heavy armorBreak still cracks through poise armor cleanly.
  hurtCreature(knight, 1.8, 1, 30, true);
  assert.equal(knight.phase, "recover");
});

test("isArmorBreakingMove distinguishes light swings from finishers, pogo, skills, and ripostes", () => {
  assert.equal(isArmorBreakingMove("attack", "slash1"), false);
  assert.equal(isArmorBreakingMove("attack", "slash2"), false);
  assert.equal(isArmorBreakingMove("attack", "air"), false);
  assert.equal(isArmorBreakingMove("attack", "slash3"), true);
  assert.equal(isArmorBreakingMove("attack", "pogo"), true);
  assert.equal(isArmorBreakingMove("skill", "branch"), true);
  assert.equal(isArmorBreakingMove("blink", "branch2"), true);
  assert.equal(isArmorBreakingMove("attack", "slash1", true, false), true);
  assert.equal(isArmorBreakingMove("attack", "slash2", false, true), true);
});

test("computeEliteMaxHp scales classic elites by region & difficulty and major elites by difficulty", () => {
  assert.equal(computeEliteMaxHp(3, undefined, "challenge", 5), 3);
  assert.equal(computeEliteMaxHp(3, "thorn", "normal", 0), 12);
  assert.equal(computeEliteMaxHp(3, "thorn", "normal", 5), 14);
  assert.equal(computeEliteMaxHp(3, "thorn", "challenge", 5), 18);
  assert.equal(computeEliteMaxHp(3, "thunder", "normal", 2), 18);
  assert.equal(computeEliteMaxHp(3, "thunder", "challenge", 2), 23);
  assert.equal(computeEliteMaxHp(5, "knight", "normal", 3), 26);
  assert.equal(computeEliteMaxHp(5, "knight", "challenge", 3), 34);
});

test("post-hit recovery cooldown tightens for classic and major/legion elites", () => {
  const mob = spawn("mob-cool");
  mob.hp = 6;
  mob.maxHp = 6;
  hurtCreature(mob, 10, 1, 12, false);
  assert.ok(Math.abs(mob.cool - 10.65) < 1e-6);

  const classic = spawn("classic-cool");
  classic.elite = "venom";
  classic.hp = 10;
  classic.maxHp = 10;
  hurtCreature(classic, 10, 1, 12, false);
  assert.ok(Math.abs(classic.cool - 10.52) < 1e-6);

  const major = spawn("major-cool");
  major.elite = "knight";
  major.hp = 26;
  major.maxHp = 26;
  hurtCreature(major, 10, 1, 12, false);
  assert.ok(Math.abs(major.cool - 10.42) < 1e-6);
});
