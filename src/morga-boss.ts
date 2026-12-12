import type { Difficulty } from "./boss.ts";
import { OUTLAND_BOSS_ARENA } from "./outland-level.ts";

export type MorgaPhase =
  | "sleep"
  | "intro"
  | "stalk"
  | "hammer-warn"
  | "hammer-slam"
  | "sweep-warn"
  | "chain-sweep"
  | "pillars-warn"
  | "furnace-pillars"
  | "meteor-warn"
  | "meteor-cleave"
  | "beam-warn"
  | "rift-beam"
  | "awaken"
  | "chain-broken"
  | "bound"
  | "recover"
  | "defeated";

export type MorgaMove =
  | "hammer"
  | "sweep"
  | "pillars"
  | "meteor"
  | "beam";

export type MorgaEvent =
  | { kind: "hammer-wave"; x: number; y: number; dir: -1 | 1 }
  | { kind: "furnace-pillars"; targets: number[]; y: number; radius: number }
  | { kind: "spawn-crystal"; x: number; y: number }
  | { kind: "meteor-impact"; x: number; y: number }
  | { kind: "beam-sweep"; x: number; y: number; dir: -1 | 1; progress: number }
  | { kind: "phase2"; x: number; y: number }
  | { kind: "chain-broken"; x: number; y: number }
  | { kind: "crystal-backfire"; x: number; y: number; damage: number }
  | { kind: "defeated"; x: number; y: number };

export interface MorgaBoss {
  id: string;
  name: string;
  subtitle: string;
  arena: { left: number; right: number; floor: number };
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  hp: number;
  maxHp: number;
  difficulty: Difficulty;
  phase: MorgaPhase;
  phaseAt: number;
  until: number;
  phase2: boolean;
  parryOpen: boolean;
  struck: boolean;
  hurtUntil: number;
  attacks: number;
  lastMove?: MorgaMove;
  leapFromX: number;
  leapToX: number;
  pillarTargets: number[];
  beamDir: -1 | 1;
  beamHitCooldownAt: number;
  crystalCooldownAt: number;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export function createMorgaBoss(opts: {
  difficulty: Difficulty;
  clock: number;
  phase2?: boolean;
}): MorgaBoss {
  const maxHp = opts.difficulty === "challenge" ? 120 : 90;
  const startHp = opts.phase2 ? Math.ceil(maxHp * 0.48) : maxHp;
  return {
    id: "boss-morga",
    name: "烬渊铸主 · 莫尔加",
    subtitle: "FORGE LORD MORGA · 极渊先遣元帅",
    arena: {
      left: OUTLAND_BOSS_ARENA.left,
      right: OUTLAND_BOSS_ARENA.right,
      floor: OUTLAND_BOSS_ARENA.floorY,
    },
    x: OUTLAND_BOSS_ARENA.bossX,
    y: OUTLAND_BOSS_ARENA.floorY,
    vx: 0,
    vy: 0,
    facing: 1,
    hp: startHp,
    maxHp,
    difficulty: opts.difficulty,
    phase: opts.phase2 ? "stalk" : "sleep",
    phaseAt: opts.clock,
    until: opts.clock + (opts.phase2 ? 0.55 : 999),
    phase2: Boolean(opts.phase2),
    parryOpen: false,
    struck: false,
    hurtUntil: -999,
    attacks: 0,
    leapFromX: OUTLAND_BOSS_ARENA.bossX,
    leapToX: OUTLAND_BOSS_ARENA.bossX,
    pillarTargets: [],
    beamDir: 1,
    beamHitCooldownAt: -999,
    crystalCooldownAt: -999,
  };
}

function chooseMorgaMove(
  b: MorgaBoss,
  playerX: number,
  clock: number,
): MorgaMove {
  const dist = Math.abs(playerX - b.x);
  const pool: MorgaMove[] = b.phase2
    ? ["hammer", "sweep", "pillars", "meteor", "beam"]
    : ["hammer", "sweep", "pillars"];
  const candidates = pool.filter((m) => m !== b.lastMove);
  const available = candidates.filter(
    (m) => (m !== "pillars" && m !== "beam") || clock >= b.crystalCooldownAt,
  );
  const activePool = available.length > 0 ? available : candidates;
  if (b.attacks === 0) return "hammer";
  if (b.phase2 && activePool.includes("beam") && clock >= b.crystalCooldownAt && b.attacks % 4 === 2) {
    return "beam";
  }
  if (b.phase2 && dist > 360 && activePool.includes("meteor")) return "meteor";
  if (dist < 175 && activePool.includes("sweep")) return "sweep";
  if (clock >= b.crystalCooldownAt && activePool.includes("pillars")) return "pillars";
  return activePool[b.attacks % activePool.length] ?? "hammer";
}

export function stepMorgaBoss(
  b: MorgaBoss,
  player: { x: number; y: number },
  dt: number,
  clock: number,
  onHitPlayer?: (damage: number, dir: -1 | 1, stagger?: boolean) => void,
): MorgaEvent[] {
  const events: MorgaEvent[] = [];
  if (b.hp <= 0 || b.phase === "defeated") {
    b.phase = "defeated";
    b.vx = 0;
    return events;
  }

  if (b.phase === "sleep") {
    if (player.x <= OUTLAND_BOSS_ARENA.triggerX && player.x >= b.arena.left && Math.abs(player.y - b.arena.floor) < 280) {
      b.phase = "intro";
      b.phaseAt = clock;
      b.until = clock + 0.95;
      b.facing = player.x < b.x ? -1 : 1;
    }
    return events;
  }

  if (!b.phase2 && b.hp <= b.maxHp * 0.5 && b.phase !== "awaken" && b.phase !== "chain-broken") {
    b.phase2 = true;
    b.parryOpen = false;
    b.phase = "awaken";
    b.phaseAt = clock;
    b.until = clock + 1.05;
    b.vx = 0;
    events.push({ kind: "phase2", x: b.x, y: b.y });
    return events;
  }

  if (b.phase === "bound" || b.phase === "chain-broken") {
    b.vx = 0;
    b.parryOpen = false;
    if (clock >= b.until) {
      b.phase = "stalk";
      b.phaseAt = clock;
      b.until = clock + 0.45;
    }
    return events;
  }

  const enter = (next: MorgaPhase, duration: number) => {
    b.phase = next;
    b.phaseAt = clock;
    b.until = clock + duration;
    b.struck = false;
    b.parryOpen = false;
  };

  if (b.phase === "intro" || b.phase === "awaken" || b.phase === "recover") {
    b.vx = 0;
    if (clock >= b.until) {
      enter("stalk", 0.45);
    }
    return events;
  }

  if (b.phase === "stalk") {
    const dx = player.x - b.x;
    b.facing = dx < 0 ? -1 : 1;
    const targetDist = 170;
    if (Math.abs(dx) > targetDist) {
      const spd = b.phase2 ? 235 : 185;
      b.vx = b.facing * spd;
      b.x = clamp(b.x + b.vx * dt, b.arena.left + 72, b.arena.right - 72);
    } else {
      b.vx = 0;
    }
    if (clock >= b.until || Math.abs(dx) <= 220) {
      const move = chooseMorgaMove(b, player.x, clock);
      b.lastMove = move;
      b.attacks++;
      b.facing = player.x < b.x ? -1 : 1;
      const ws = b.difficulty === "challenge" ? 0.85 : 1;
      if (move === "hammer") {
        enter("hammer-warn", Math.max(0.62, 0.78 * ws));
      } else if (move === "sweep") {
        enter("sweep-warn", Math.max(0.6, 0.72 * ws));
      } else if (move === "pillars") {
        b.pillarTargets = [
          clamp(player.x - 110, b.arena.left + 80, b.arena.right - 80),
          clamp(player.x + 110, b.arena.left + 80, b.arena.right - 80),
        ];
        enter("pillars-warn", Math.max(0.68, 0.85 * ws));
      } else if (move === "meteor") {
        b.leapFromX = b.x;
        b.leapToX = clamp(player.x, b.arena.left + 110, b.arena.right - 110);
        enter("meteor-warn", Math.max(0.62, 0.74 * ws));
      } else {
        b.beamDir = player.x < b.x ? -1 : 1;
        enter("beam-warn", Math.max(0.74, 0.92 * ws));
      }
    }
    return events;
  }

  // Warn phases
  if (b.phase === "hammer-warn") {
    b.vx = 0;
    if (clock >= b.until) {
      enter("hammer-slam", 0.34);
      const sx = clamp(b.x + b.facing * 72, b.arena.left + 40, b.arena.right - 40);
      events.push({ kind: "hammer-wave", x: sx, y: b.arena.floor, dir: -1 });
      events.push({ kind: "hammer-wave", x: sx, y: b.arena.floor, dir: 1 });
      if (
        onHitPlayer &&
        Math.abs(player.x - sx) < 128 &&
        Math.abs(player.y - b.arena.floor) < 88
      ) {
        b.struck = true;
        onHitPlayer(1, b.facing, false);
      }
    }
    return events;
  }

  if (b.phase === "sweep-warn") {
    b.vx = 0;
    b.parryOpen = clock >= b.until - 0.15;
    if (clock >= b.until) {
      enter("chain-sweep", 0.32);
    }
    return events;
  }

  if (b.phase === "pillars-warn") {
    b.vx = 0;
    if (clock >= b.until) {
      const canSpawnCrystal = clock >= b.crystalCooldownAt;
      b.crystalCooldownAt = clock + 7.5;
      enter("furnace-pillars", 0.42);
      events.push({
        kind: "furnace-pillars",
        targets: [...b.pillarTargets],
        y: b.arena.floor,
        radius: 78,
      });
      if (canSpawnCrystal) {
        events.push({
          kind: "spawn-crystal",
          x: clamp(b.x + b.facing * 145, b.arena.left + 90, b.arena.right - 90),
          y: b.arena.floor,
        });
      }
    }
    return events;
  }

  if (b.phase === "meteor-warn") {
    b.vx = 0;
    if (clock >= b.until) {
      enter("meteor-cleave", 0.56);
    }
    return events;
  }

  if (b.phase === "beam-warn") {
    b.vx = 0;
    if (clock >= b.until) {
      enter("rift-beam", 0.92);
    }
    return events;
  }

  // Active execution phases
  if (b.phase === "hammer-slam") {
    b.vx = 0;
    if (clock >= b.until) enter("recover", 0.62);
    return events;
  }

  if (b.phase === "chain-sweep") {
    const progress = clamp((clock - b.phaseAt) / 0.32, 0, 1);
    b.parryOpen = progress <= 0.45;
    b.x = clamp(b.x + b.facing * 180 * dt, b.arena.left + 72, b.arena.right - 72);
    const ahead = (player.x - b.x) * b.facing;
    if (
      !b.struck &&
      onHitPlayer &&
      ahead > -45 &&
      ahead < 215 &&
      Math.abs(player.y - b.y) < 96
    ) {
      b.struck = true;
      onHitPlayer(1, b.facing, false);
    }
    if (clock >= b.until) enter("recover", 0.58);
    return events;
  }

  if (b.phase === "furnace-pillars") {
    b.vx = 0;
    if (clock >= b.until) enter("recover", 0.52);
    return events;
  }

  if (b.phase === "meteor-cleave") {
    const t = clamp((clock - b.phaseAt) / 0.44, 0, 1);
    b.x = b.leapFromX + (b.leapToX - b.leapFromX) * t;
    b.y = b.arena.floor - Math.sin(t * Math.PI) * 260;
    if (t >= 1 && !b.struck) {
      b.y = b.arena.floor;
      b.struck = true;
      events.push({ kind: "meteor-impact", x: b.x, y: b.arena.floor });
      events.push({ kind: "hammer-wave", x: b.x, y: b.arena.floor, dir: -1 });
      events.push({ kind: "hammer-wave", x: b.x, y: b.arena.floor, dir: 1 });
      if (
        onHitPlayer &&
        Math.abs(player.x - b.x) < 165 &&
        Math.abs(player.y - b.arena.floor) < 105
      ) {
        onHitPlayer(1, player.x < b.x ? -1 : 1, true);
      }
    }
    if (clock >= b.until) {
      b.y = b.arena.floor;
      enter("recover", 0.68);
    }
    return events;
  }

  if (b.phase === "rift-beam") {
    b.vx = 0;
    const progress = clamp((clock - b.phaseAt) / 0.92, 0, 1);
    events.push({
      kind: "beam-sweep",
      x: b.x,
      y: b.y - 54,
      dir: b.beamDir,
      progress,
    });
    const playerAhead = (player.x - b.x) * b.beamDir;
    if (
      onHitPlayer &&
      clock >= b.beamHitCooldownAt &&
      playerAhead >= 36 &&
      playerAhead <= 820 &&
      player.y >= b.arena.floor - 110
    ) {
      b.beamHitCooldownAt = clock + 0.45;
      onHitPlayer(1, b.beamDir, false);
    }
    if (clock >= b.until) enter("recover", 0.72);
    return events;
  }

  return events;
}

export function hitMorgaBoss(
  b: MorgaBoss,
  damage: number,
  clock: number,
): boolean {
  if (b.hp <= 0 || b.phase === "sleep" || b.phase === "defeated") return false;
  const mult = b.phase === "chain-broken" ? 1.5 : 1;
  const finalDmg = Math.max(1, Math.round(damage * mult));
  b.hp = Math.max(0, b.hp - finalDmg);
  b.hurtUntil = clock + 0.16;
  if (b.hp <= 0) {
    b.phase = "defeated";
    b.parryOpen = false;
    b.y = b.arena.floor;
  }
  return true;
}

export function parryMorgaBoss(b: MorgaBoss, clock: number): boolean {
  if (b.hp <= 0 || !b.parryOpen) return false;
  b.parryOpen = false;
  b.phase = "chain-broken";
  b.phaseAt = clock;
  b.until = clock + 2.6;
  b.y = b.arena.floor;
  return true;
}

export function bindMorgaBoss(b: MorgaBoss, clock: number): boolean {
  if (
    b.hp <= 0 ||
    b.phase === "sleep" ||
    b.phase === "defeated" ||
    b.phase === "chain-broken"
  ) {
    return false;
  }
  b.parryOpen = false;
  b.phase = "bound";
  b.phaseAt = clock;
  b.until = clock + 1.8;
  b.y = b.arena.floor;
  return true;
}

/** Called when player slices a summoned AbyssPrism / Forge Crystal during Morga fight. */
export function detonateMorgaCrystal(
  b: MorgaBoss,
  clock: number,
  damage = 10,
): boolean {
  if (b.hp <= 0 || b.phase === "sleep" || b.phase === "defeated") return false;
  b.hp = Math.max(0, b.hp - damage);
  b.hurtUntil = clock + 0.28;
  b.parryOpen = false;
  b.y = b.arena.floor;
  if (b.hp <= 0) {
    b.phase = "defeated";
  } else {
    b.phase = "chain-broken";
    b.phaseAt = clock;
    b.until = clock + 2.6;
  }
  return true;
}
