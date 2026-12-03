import type Phaser from "phaser";
import type { CombatDrop } from "../drops.ts";
import type { EnemyProjectile, GroundWave, VenomPool } from "../projectiles.ts";
import { drawElfHazard, drawElfProjectile } from "./elf-vfx.ts";

export interface ThunderBolt {
  id: string;
  x: number;
  y: number;
  radius: number;
  born: number;
  at: number;
  end: number;
  hit: boolean;
}

export interface LotusMine {
  id: string;
  x: number;
  y: number;
  radius: number;
  born: number;
  at: number;
  end: number;
  hit: boolean;
}

export interface KnightSnare {
  id: string;
  x: number;
  y: number;
  radius: number;
  born: number;
  at: number;
  end: number;
  hit: boolean;
  sourceId: string;
}

export interface ElfHazard {
  id: string;
  kind: "arrow-rain" | "flame-trail" | "frost-pulse";
  x: number;
  y: number;
  radius: number;
  born: number;
  at: number;
  end: number;
  hit: boolean;
  sourceId: string;
}

export interface CombatHazardDrawContext {
  clock: number;
  reduced: boolean;
  x: number;
  y: number;
  dollRecoveryActive: boolean;
  venomPools: readonly VenomPool[];
  thunderBolts: readonly ThunderBolt[];
  lotusMines: readonly LotusMine[];
  knightSnares: readonly KnightSnare[];
  elfHazards?: readonly ElfHazard[];
  groundWaves: readonly GroundWave[];
  projectiles: readonly EnemyProjectile[];
  drops: readonly CombatDrop[];
  worldText: (
    text: string,
    x: number,
    y: number,
    size: number,
    color: number,
  ) => void;
}

/** Render active combat hazards, recovery prompts, projectiles, and field drops. */
export function drawCombatHazards(
  cg: Phaser.GameObjects.Graphics,
  ctx: CombatHazardDrawContext,
) {
  const { clock, reduced } = ctx;
  for (const pool of ctx.venomPools) {
    const fade = Math.max(0.25, Math.min(1, (pool.until - clock) / 1.2));
    cg.fillStyle(0x74d966, 0.28 * fade);
    cg.fillEllipse(pool.x, pool.y - 2, pool.radius * 2, 18);
    cg.lineStyle(2, 0xb8ff8f, 0.78 * fade);
    cg.strokeEllipse(pool.x, pool.y - 2, pool.radius * 1.9, 15);
  }
  for (const bolt of ctx.thunderBolts) {
    if (clock < bolt.at) {
      const u = Math.max(
        0,
        Math.min(1, (clock - bolt.born) / Math.max(0.01, bolt.at - bolt.born)),
      );
      cg.fillStyle(0x5ed6ff, 0.12 + u * 0.2);
      cg.fillEllipse(bolt.x, bolt.y - 2, bolt.radius * 2 * u, 16);
      cg.lineStyle(2, 0xff9d88, 0.48 + u * 0.48);
      cg.strokeEllipse(bolt.x, bolt.y - 2, bolt.radius * 2, 16);
      cg.lineStyle(1.4, 0x9ef6ff, 0.4 + u * 0.4);
      cg.lineBetween(bolt.x, bolt.y - 230, bolt.x, bolt.y);
    } else {
      const f = Math.max(0, 1 - (clock - bolt.at) / 0.2);
      cg.fillStyle(0xbcf8ff, 0.38 * f);
      cg.fillRect(
        bolt.x - bolt.radius * 0.45,
        bolt.y - 260,
        bolt.radius * 0.9,
        260,
      );
      cg.lineStyle(4, 0xfff8cc, 0.95 * f);
      cg.lineBetween(bolt.x, bolt.y - 260, bolt.x - 8, bolt.y - 130);
      cg.lineBetween(bolt.x - 8, bolt.y - 130, bolt.x + 8, bolt.y - 45);
      cg.lineBetween(bolt.x + 8, bolt.y - 45, bolt.x, bolt.y);
    }
  }
  for (const mine of ctx.lotusMines) {
    if (clock < mine.at) {
      const u = Math.max(
        0,
        Math.min(1, (clock - mine.born) / Math.max(0.01, mine.at - mine.born)),
      );
      cg.fillStyle(0xff4a42, 0.14 + u * 0.22);
      cg.fillEllipse(mine.x, mine.y - 2, mine.radius * 2 * u, 18);
      cg.lineStyle(2.2, 0xff7059, 0.55 + u * 0.45);
      cg.strokeEllipse(mine.x, mine.y - 2, mine.radius * 2, 18);
      // Rotating 6-petal crimson lotus glyph
      const rot = clock * 2.8;
      for (let k = 0; k < 6; k++) {
        const a = rot + (k * Math.PI) / 3;
        const px = mine.x + Math.cos(a) * mine.radius * 0.72 * u;
        const py = mine.y - 3 + Math.sin(a) * 6;
        cg.fillStyle(k % 2 ? 0xff7059 : 0xffdc88, 0.45 + u * 0.45);
        cg.fillTriangle(px, py - 8 * u - 3, px + 4, py, px - 4, py);
      }
    } else {
      const f = Math.max(0, 1 - (clock - mine.at) / 0.3);
      cg.fillStyle(0xff5245, 0.34 * f);
      cg.fillEllipse(mine.x, mine.y - 16, mine.radius * 2.1, 42);
      cg.fillStyle(0xffe08a, 0.42 * f);
      cg.fillRect(
        mine.x - mine.radius * 0.45 * f,
        mine.y - 125 * f,
        mine.radius * 0.9 * f,
        125 * f,
      );
      cg.lineStyle(2.6, 0xfff5cc, 0.9 * f);
      cg.strokeEllipse(
        mine.x,
        mine.y - 4,
        mine.radius * (2 + (1 - f) * 0.7),
        22,
      );
    }
  }
  for (const s of ctx.knightSnares) {
    if (clock < s.at) {
      const u = Math.max(
        0,
        Math.min(1, (clock - s.born) / Math.max(0.01, s.at - s.born)),
      );
      cg.fillStyle(0x7c2ae8, 0.16 + u * 0.24);
      cg.fillEllipse(s.x, s.y - 2, s.radius * 2 * u, 20);
      cg.lineStyle(2.4, 0xd88cff, 0.58 + u * 0.42);
      cg.strokeEllipse(s.x, s.y - 2, s.radius * 2, 20);
      const rot = -clock * 3.2;
      for (let k = 0; k < 6; k++) {
        const a = rot + (k * Math.PI) / 3;
        const px = s.x + Math.cos(a) * s.radius * 0.78 * (1 - u * 0.35);
        const py = s.y - 3 + Math.sin(a) * 8;
        cg.fillStyle(k % 2 ? 0xffe49c : 0xc878ff, 0.55 + u * 0.4);
        cg.fillCircle(px, py, 3);
      }
    } else {
      const f = Math.max(0, 1 - (clock - s.at) / 0.3);
      cg.lineStyle(5, 0x9b4eff, 0.45 * f);
      cg.lineBetween(s.x - s.radius * 0.65, s.y, s.x + 18, s.y - 78);
      cg.lineBetween(s.x + s.radius * 0.65, s.y, s.x - 18, s.y - 78);
      cg.lineStyle(2, 0xf2d4ff, 0.92 * f);
      cg.lineBetween(s.x - s.radius * 0.65, s.y, s.x + 18, s.y - 78);
      cg.lineBetween(s.x + s.radius * 0.65, s.y, s.x - 18, s.y - 78);
      cg.lineStyle(2.4, 0xe8bdff, 0.85 * f);
      cg.strokeEllipse(s.x, s.y - 4, s.radius * 1.9, 18);
    }
  }
  for (const h of ctx.elfHazards ?? []) {
    drawElfHazard(cg, h, clock, reduced);
  }
  for (const w of ctx.groundWaves) {
    const dir = Math.sign(w.vx) || 1;
    if (w.knight) {
      cg.fillStyle(0x7428d8, 0.42);
      cg.fillTriangle(
        w.x - dir * 24,
        w.y,
        w.x + dir * 10,
        w.y - w.height,
        w.x + dir * 22,
        w.y,
      );
      cg.lineStyle(3.2, 0xf0d0ff, 0.95);
      cg.beginPath();
      cg.arc(
        w.x - dir * 6,
        w.y - 22,
        28,
        dir > 0 ? -1.1 : Math.PI - 1.1,
        dir > 0 ? 1.1 : Math.PI + 1.1,
      );
      cg.strokePath();
      continue;
    }
    cg.fillStyle(0xff6b5e, 0.52);
    cg.fillTriangle(
      w.x - dir * 16,
      w.y,
      w.x,
      w.y - w.height,
      w.x + dir * 16,
      w.y,
    );
    cg.lineStyle(2.5, 0xffd0c4, 0.94);
    cg.strokeEllipse(w.x, w.y - 12, w.radius * 1.2, 24);
  }
  if (ctx.dollRecoveryActive) {
    const pulse = reduced ? 0.85 : 0.72 + 0.28 * Math.sin(clock * 18);
    const radius = 34 + (reduced ? 0 : Math.sin(clock * 18) * 4);
    cg.lineStyle(6, 0x9ef5c8, 0.24 * pulse);
    cg.strokeCircle(ctx.x, ctx.y - 28, radius + 4);
    cg.lineStyle(2.2, 0xffe99c, 0.92 * pulse);
    cg.strokeCircle(ctx.x, ctx.y - 28, radius);
    ctx.worldText("空格/Shift 受身", ctx.x - 42, ctx.y - 84, 12, 0xbefae0);
  }
  for (const p of ctx.projectiles) {
    if (drawElfProjectile(cg, p, clock, reduced)) continue;
    if (p.crescent) {
      const dir = p.facing ?? (Math.sign(p.vx) || 1);
      const cx = p.x - dir * 8;
      const arcStart = dir > 0 ? -1.1 : Math.PI - 1.1;
      const arcEnd = dir > 0 ? 1.1 : Math.PI + 1.1;
      cg.lineStyle(12, 0xffdc78, 0.32);
      cg.beginPath();
      cg.arc(cx, p.y, p.radius * 1.12, arcStart, arcEnd, false);
      cg.strokePath();
      cg.lineStyle(4.5, 0xfffce4, 0.96);
      cg.beginPath();
      cg.arc(cx, p.y, p.radius * 1.18, arcStart, arcEnd, false);
      cg.strokePath();
      cg.lineStyle(2, 0xb8fff0, 0.72);
      cg.lineBetween(p.x, p.y - 10, p.x - p.vx * 0.06, p.y - 4);
      cg.lineBetween(p.x, p.y + 10, p.x - p.vx * 0.06, p.y + 4);
      continue;
    }
    if (p.lotus) {
      const speed = Math.max(1, Math.hypot(p.vx, p.vy));
      const ux = p.vx / speed;
      const uy = p.vy / speed;
      const nx = -uy;
      const ny = ux;
      const len = p.snipe ? 24 : 15;
      const tail = p.snipe ? 0.065 : 0.045;
      cg.lineStyle(p.snipe ? 9 : 5, p.reflected ? 0xffe488 : 0xff4942, 0.32);
      cg.lineBetween(p.x, p.y, p.x - p.vx * tail, p.y - p.vy * tail);
      cg.fillStyle(p.reflected ? 0xfff6c4 : p.color, 0.96);
      cg.fillTriangle(
        p.x + ux * len,
        p.y + uy * len,
        p.x - ux * 8 + nx * (p.snipe ? 7 : 5),
        p.y - uy * 8 + ny * (p.snipe ? 7 : 5),
        p.x - ux * 8 - nx * (p.snipe ? 7 : 5),
        p.y - uy * 8 - ny * (p.snipe ? 7 : 5),
      );
      cg.fillStyle(0xffffff, 0.95);
      cg.fillCircle(p.x, p.y, p.snipe ? 4 : 2.8);
      continue;
    }
    cg.fillStyle(0x0c2426, 0.55);
    cg.fillCircle(p.x, p.y, p.radius * 1.35);
    cg.fillStyle(p.color, 0.28);
    cg.fillCircle(p.x, p.y, p.radius * 1.95);
    cg.fillStyle(p.color, 0.96);
    cg.fillCircle(p.x, p.y, p.radius);
    cg.lineStyle(2, p.reflected ? 0xfff7c7 : 0xe4ffec, 0.9);
    cg.lineBetween(p.x, p.y, p.x - p.vx * 0.045, p.y - p.vy * 0.045);
  }
  for (const d of ctx.drops) {
    const glow = d.kind === "dew-heart" ? 0x8cf5be : 0xffe494;
    const core = d.kind === "dew-heart" ? 0xd8ffea : 0xfff8d2;
    cg.fillStyle(0x0d2628, 0.5);
    cg.fillCircle(d.x, d.y, 11.5);
    cg.fillStyle(glow, 0.3);
    cg.fillCircle(d.x, d.y, 16);
    cg.fillStyle(core, 0.96);
    cg.fillCircle(d.x, d.y, 7.5);
    cg.lineStyle(1.5, glow, 0.92);
    cg.strokeCircle(d.x, d.y, 10.5);
  }
}
