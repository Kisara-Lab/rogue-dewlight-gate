import type Phaser from "phaser";
import type { Enemy } from "../ai/types.ts";

export interface AbyssPrism {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  born: number;
  expiresAt: number;
  source: "forgemaster" | "morga";
  ownerId?: string;
}

export interface AbyssPrismDetonation {
  x: number;
  y: number;
  radius: number;
  damage: number;
  bossDamage: number;
  source: "forgemaster" | "morga";
}

export const ABYSS_PRISM_MAX = 3;
export const ABYSS_PRISM_RADIUS = 280;
export const ABYSS_PRISM_LIFETIME = 14;

export function spawnAbyssPrism(
  list: AbyssPrism[],
  opts: {
    x: number;
    y: number;
    clock: number;
    source: "forgemaster" | "morga";
    ownerId?: string;
  },
): AbyssPrism {
  while (list.length >= ABYSS_PRISM_MAX) {
    list.shift();
  }
  const prism: AbyssPrism = {
    id: `abyss-prism-${Math.round(opts.clock * 1000)}-${list.length}`,
    x: opts.x,
    y: opts.y,
    hp: 1,
    maxHp: 1,
    born: opts.clock,
    expiresAt: opts.clock + ABYSS_PRISM_LIFETIME,
    source: opts.source,
    ownerId: opts.ownerId,
  };
  list.push(prism);
  return prism;
}

export function stepAbyssPrisms(list: AbyssPrism[], clock: number): void {
  for (let i = list.length - 1; i >= 0; i--) {
    if (clock >= list[i].expiresAt || list[i].hp <= 0) {
      list.splice(i, 1);
    }
  }
}

export function slashAbyssPrisms(
  list: AbyssPrism[],
  box: { left: number; right: number; top: number; bottom: number },
): AbyssPrismDetonation[] {
  const detonations: AbyssPrismDetonation[] = [];
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    const py = p.y - 54;
    if (
      p.x + 28 >= box.left &&
      p.x - 28 <= box.right &&
      py + 38 >= box.top &&
      py - 38 <= box.bottom
    ) {
      p.hp = 0;
      detonations.push({
        x: p.x,
        y: py,
        radius: ABYSS_PRISM_RADIUS,
        damage: 4,
        bossDamage: 10,
        source: p.source,
      });
      list.splice(i, 1);
    }
  }
  return detonations;
}

export function drawAbyssPrisms(
  g: Phaser.GameObjects.Graphics,
  list: readonly AbyssPrism[],
  enemies: readonly Enemy[],
  clock: number,
  reduced: boolean,
) {
  for (const p of list) {
    const cy = p.y - 54 + (reduced ? 0 : Math.sin(clock * 3.4 + p.x * 0.02) * 5);
    const pulse = reduced ? 1 : 0.78 + 0.22 * Math.sin(clock * 6.5);
    const isBossCrystal = p.source === "morga";
    const auraColor = isBossCrystal ? 0xff7054 : 0xd66bff;

    // Aura tethers linking Forgemaster's black prism to nearby Demon Vanguard allies
    if (p.source === "forgemaster") {
      for (const e of enemies) {
        if (e.hp <= 0 || e.dormant || e.id === p.ownerId) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) > 460) continue;
        g.lineStyle(2, 0xb854f0, 0.45 * pulse);
        g.lineBetween(p.x, cy, e.x, e.y - 34);
      }
    }

    g.fillStyle(auraColor, 0.12 * pulse);
    g.fillCircle(p.x, cy, 42);
    g.lineStyle(1.4, 0xffc4ec, 0.65 * pulse);
    g.strokeCircle(p.x, cy, 28 + (reduced ? 0 : Math.sin(clock * 5) * 3));

    // Inverted obsidian diamond core
    g.fillStyle(0x160924, 0.94);
    g.beginPath();
    g.moveTo(p.x, cy - 28);
    g.lineTo(p.x + 17, cy);
    g.lineTo(p.x, cy + 28);
    g.lineTo(p.x - 17, cy);
    g.closePath();
    g.fillPath();
    g.lineStyle(2.2, auraColor, 0.92);
    g.strokePath();

    // Inner bright star gleam (slashable weakpoint hint)
    g.fillStyle(0xfff0fa, 0.9 * pulse);
    g.fillCircle(p.x, cy, 4.5);
  }
}
