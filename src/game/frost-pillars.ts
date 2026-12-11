import type Phaser from "phaser";
import {
  FROST_PILLAR_HP,
  FROST_PILLAR_LIFETIME,
  FROST_PILLAR_MAX,
  FROST_SLIDE_SPEED,
} from "../ai/frost-warden.ts";
import { clamp, type Enemy } from "../ai/types.ts";

export interface FrostPillar {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  born: number;
  expiresAt: number;
  state: "standing" | "sliding";
  vx: number;
  dir: number;
  sourceId: string;
  hitIds: string[];
  hurtAt: number;
}

export interface FrostPillarStepResult {
  hits: { pillar: FrostPillar; enemy: Enemy; dir: number }[];
  expired: { x: number; y: number; heroInRange: boolean }[];
}

/** Summon 1 or 2 standing frost pillars clamped within bounds and capped to 2 active standing pillars. */
export function spawnFrostPillars(
  list: FrostPillar[],
  x: number,
  y: number,
  dir: number,
  count: number,
  now: number,
  sourceId: string,
  bounds: { left: number; right: number },
  nextId: () => string,
): FrostPillar[] {
  const offsets = count >= 2 ? [-56, 56] : [0];
  const spawned: FrostPillar[] = [];
  for (const off of offsets) {
    const px = clamp(x + off, bounds.left + 44, bounds.right - 44);
    const standing = list.filter((p) => p.state === "standing");
    if (standing.length >= FROST_PILLAR_MAX) {
      const oldest = standing.reduce((a, b) => (a.born <= b.born ? a : b));
      const idx = list.indexOf(oldest);
      if (idx >= 0) list.splice(idx, 1);
    }
    const pillar: FrostPillar = {
      id: nextId(),
      x: px,
      y,
      hp: FROST_PILLAR_HP,
      maxHp: FROST_PILLAR_HP,
      born: now,
      expiresAt: now + FROST_PILLAR_LIFETIME,
      state: "standing",
      vx: 0,
      dir: dir >= 0 ? 1 : -1,
      sourceId,
      hitIds: [],
      hurtAt: -999,
    };
    list.push(pillar);
    spawned.push(pillar);
  }
  return spawned;
}

/** Crack a standing pillar with light attacks (2 hits) or immediately billiard-launch it on armorBreak/final hit. */
export function hitFrostPillar(
  pillar: FrostPillar,
  hitDir: number,
  armorBreak: boolean,
  now: number,
): "cracked" | "launched" {
  const d: -1 | 1 = hitDir >= 0 ? 1 : -1;
  pillar.hurtAt = now;
  if (armorBreak || pillar.hp <= 1) {
    pillar.hp = 0;
    pillar.state = "sliding";
    pillar.dir = d;
    pillar.vx = d * FROST_SLIDE_SPEED;
    pillar.expiresAt = now + 1.8;
    return "launched";
  }
  pillar.hp -= 1;
  return "cracked";
}

/** Step standing timers, sliding ice block physics, and billiard impacts against enemies. */
export function stepFrostPillars(
  list: FrostPillar[],
  dt: number,
  now: number,
  bounds: { left: number; right: number },
  enemies: readonly Enemy[],
  hero: { x: number; y: number },
): FrostPillarStepResult {
  const hits: { pillar: FrostPillar; enemy: Enemy; dir: number }[] = [];
  const expired: { x: number; y: number; heroInRange: boolean }[] = [];

  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (p.state === "standing") {
      if (now >= p.expiresAt) {
        const heroInRange =
          Math.abs(hero.x - p.x) <= 78 && Math.abs(hero.y - p.y) <= 84;
        expired.push({ x: p.x, y: p.y, heroInRange });
        list.splice(i, 1);
      }
      continue;
    }

    // Sliding billiard ice block
    p.x += p.vx * dt;
    if (now >= p.expiresAt || p.x < bounds.left + 12 || p.x > bounds.right - 12) {
      list.splice(i, 1);
      continue;
    }
    let consumed = false;
    for (const e of enemies) {
      if (e.dormant || e.hp <= 0 || p.hitIds.includes(e.id)) continue;
      if (Math.abs(p.x - e.x) < 42 && Math.abs(p.y - e.y) < 76) {
        p.hitIds.push(e.id);
        hits.push({ pillar: p, enemy: e, dir: p.dir });
        if (e.elite === "frost-warden") {
          consumed = true;
          break;
        }
      }
    }
    if (consumed) list.splice(i, 1);
  }
  return { hits, expired };
}

/** Render standing hexagonal frost obelisks and high-speed sliding ice blocks. */
export function drawFrostPillars(
  cg: Phaser.GameObjects.Graphics,
  pillars: readonly FrostPillar[] | undefined,
  clock: number,
  reduced: boolean,
) {
  if (!pillars?.length) return;
  for (const p of pillars) {
    const rise = Math.min(1, Math.max(0.15, (clock - p.born) / 0.18));
    if (p.state === "standing") {
      const h = 68 * rise;
      const w = 15;
      const pulse = reduced ? 0.85 : 0.72 + 0.24 * Math.sin(clock * 6 + p.x);
      const hurtFlash = Math.max(0, 1 - (clock - p.hurtAt) / 0.16);
      const rem = Math.max(
        0,
        (p.expiresAt - clock) / Math.max(0.1, FROST_PILLAR_LIFETIME),
      );
      cg.fillStyle(hurtFlash > 0 ? 0xffffff : 0x7ee8ff, 0.22 * pulse);
      cg.fillEllipse(p.x, p.y - 2, 46, 13);
      cg.fillStyle(hurtFlash > 0 ? 0xe0fbff : 0x4cc9f0, 0.42);
      cg.lineStyle(2.2, hurtFlash > 0 ? 0xffffff : 0xbef5ff, 0.92);
      cg.beginPath();
      cg.moveTo(p.x, p.y - h - 10);
      cg.lineTo(p.x + w, p.y - h * 0.65);
      cg.lineTo(p.x + w * 0.85, p.y - 2);
      cg.lineTo(p.x - w * 0.85, p.y - 2);
      cg.lineTo(p.x - w, p.y - h * 0.65);
      cg.closePath();
      cg.fillPath();
      cg.strokePath();
      // Inner frost core crystal & crack lines at 1 HP
      cg.lineStyle(1.4, 0xffffff, 0.68);
      cg.lineBetween(p.x, p.y - h, p.x, p.y - 10);
      if (p.hp <= 1) {
        cg.lineStyle(2, 0xffe494, 0.92);
        cg.lineBetween(p.x - 10, p.y - h * 0.6, p.x + 8, p.y - h * 0.35);
        cg.lineBetween(p.x + 8, p.y - h * 0.35, p.x - 6, p.y - h * 0.14);
      }
      cg.lineStyle(1.8, 0xa8f5ff, 0.72);
      cg.beginPath();
      cg.arc(p.x, p.y - 4, 21, -Math.PI / 2, -Math.PI / 2 + rem * Math.PI * 2);
      cg.strokePath();
    } else {
      const dir = p.dir;
      cg.lineStyle(12, 0x7ee8ff, 0.26);
      cg.lineBetween(p.x, p.y - 24, p.x - dir * 56, p.y - 24);
      cg.fillStyle(0xb8f5ff, 0.88);
      cg.lineStyle(2.2, 0xffffff, 0.96);
      cg.beginPath();
      cg.moveTo(p.x + dir * 24, p.y - 24);
      cg.lineTo(p.x, p.y - 42);
      cg.lineTo(p.x - dir * 22, p.y - 28);
      cg.lineTo(p.x - dir * 18, p.y - 6);
      cg.lineTo(p.x + dir * 12, p.y - 6);
      cg.closePath();
      cg.fillPath();
      cg.strokePath();
    }
  }
}
