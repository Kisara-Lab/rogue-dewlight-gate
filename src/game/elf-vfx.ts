import type Phaser from "phaser";
import type { Enemy } from "../ai/types.ts";
import { isElfLegion } from "../ai/elf-legion.ts";
import type { EnemyProjectile } from "../projectiles.ts";
import type { ElfHazard } from "./hazards.ts";

function enchantColor(ench: Enemy["elfEnchant"]): number {
  return ench === "flame"
    ? 0xff7b42
    : ench === "frost"
      ? 0x78dcff
      : ench === "arcane"
        ? 0xf3d67a
        : 0x7ef5c8;
}

/** Braided dual-strand sinusoidal golden starlight ribbons linking channeling Chanter to allies. */
export function drawElfChanterLinks(
  g: Phaser.GameObjects.Graphics,
  enemies: readonly Enemy[],
  time: number,
  reduced: boolean,
) {
  for (const c of enemies) {
    if (
      c.elite !== "elf-chanter" ||
      c.hp <= 0 ||
      time < c.bound ||
      c.phase !== "windup" ||
      c.elfChantMode !== "buff"
    )
      continue;
    for (const e of enemies) {
      if (
        e.id === c.id ||
        e.hp <= 0 ||
        !isElfLegion(e) ||
        Math.hypot(e.x - c.x, e.y - c.y) > 480
      )
        continue;
      const pulse = reduced ? 0.6 : 0.55 + Math.sin(time * 8 + e.home) * 0.2;
      const sx = c.x;
      const sy = c.y - 48;
      const tx = e.x;
      const ty = e.y - 36;
      const segs = 12;
      for (const phaseSign of [-1, 1]) {
        g.lineStyle(
          phaseSign > 0 ? 2.2 : 1.4,
          phaseSign > 0 ? 0xf6de88 : 0x8ef5c8,
          pulse * 0.85,
        );
        g.beginPath();
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const wave =
            Math.sin(u * Math.PI * 3 - time * 7) * 6 * Math.sin(u * Math.PI);
          const px = sx + (tx - sx) * u;
          const py = sy + (ty - sy) * u + wave * phaseSign;
          if (s === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
      if (!reduced) {
        for (let k = 0; k < 2; k++) {
          const u = (time * 0.9 + k * 0.5) % 1;
          const px = sx + (tx - sx) * u;
          const py = sy + (ty - sy) * u;
          g.fillStyle(0xfff8d4, 0.92);
          g.fillCircle(px, py, 2.6);
        }
      }
    }
  }
}

/** Layered hexagram magic circle helper for Elven Chanter & Spellsword rituals. */
function drawHexagram(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  outerCol: number,
  innerCol: number,
  alpha: number,
  ryScale = 1,
) {
  g.lineStyle(1.8, outerCol, alpha * 0.9);
  g.strokeEllipse(cx, cy, radius * 2, radius * 2 * ryScale);
  g.lineStyle(1.2, innerCol, alpha * 0.7);
  g.strokeEllipse(cx, cy, radius * 1.48, radius * 1.48 * ryScale);
  for (const offset of [0, Math.PI / 3]) {
    g.lineStyle(1.4, offset ? innerCol : outerCol, alpha * 0.85);
    g.beginPath();
    for (let k = 0; k <= 3; k++) {
      const a = rot + offset + (k * Math.PI * 2) / 3;
      const px = cx + Math.cos(a) * radius * 0.92;
      const py = cy + Math.sin(a) * radius * 0.92 * ryScale;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
  }
  for (let k = 0; k < 6; k++) {
    const a = rot + (k * Math.PI) / 3;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius * ryScale;
    g.fillStyle(k % 2 ? 0xffffff : outerCol, alpha);
    g.fillCircle(px, py, 2.2);
  }
}

/** Passive, barrier, buff, and elemental aura VFX per living Elven Legion unit. */
export function drawElfUnitVfx(
  g: Phaser.GameObjects.Graphics,
  e: Enemy,
  time: number,
  reduced: boolean,
) {
  if (e.elite === "elf-shield") {
    const broken = time < (e.elfShieldBrokenUntil ?? -999);
    const front = e.dir;
    const flash = Math.max(0, 1 - (time - (e.blockedAt ?? -999)) / 0.25);
    const bx = e.x + front * 22;
    const by = e.y - 34;
    if (broken) {
      // Shattered spinning emerald tower-shield crystal shards
      for (let i = 0; i < 6; i++) {
        const a = (reduced ? 0 : time * 3.5) + (i * Math.PI) / 3;
        const sx = bx + Math.cos(a) * 18;
        const sy = by + Math.sin(a) * 22;
        g.fillStyle(0x7cf5c8, 0.72);
        g.fillTriangle(sx, sy - 4, sx + 4, sy + 2, sx - 3, sy + 4);
      }
    } else {
      // Triple-layer hexagonal honeycomb moon-silver energy barrier
      g.fillStyle(flash ? 0xffe488 : 0x7ef5c8, 0.08 + flash * 0.2);
      g.beginPath();
      for (let k = -3; k <= 3; k++) {
        const py = by + k * 9.5;
        const px = bx + front * (10 - Math.abs(k) * 2.2);
        if (k === -3) g.moveTo(bx - front * 2, py);
        g.lineTo(px, py);
      }
      g.closePath();
      g.fillPath();
      for (let tier = 0; tier < 2; tier++) {
        const rad = 26 + tier * 5;
        g.lineStyle(
          tier === 0 ? 2.8 : 1.5,
          flash ? 0xfff5be : tier === 0 ? 0x7ef5c8 : 0xf3d67a,
          flash ? 0.98 : 0.78 - tier * 0.22,
        );
        g.beginPath();
        g.arc(
          e.x + front * 10,
          by,
          rad,
          front > 0 ? -0.92 : Math.PI - 0.92,
          front > 0 ? 0.92 : Math.PI + 0.92,
        );
        g.strokePath();
      }
      if (flash > 0) {
        g.lineStyle(2.4, 0xffffff, flash);
        g.strokeCircle(bx + front * 6, by, 14 + (1 - flash) * 24);
      }
    }
  } else if (e.elite === "elf-archer") {
    const mx = e.x + e.dir * 22;
    const my = e.y - 36;
    const charging = e.phase === "windup" && e.bound <= time;
    if (charging) {
      const rot = reduced ? 0 : time * 4.2;
      g.lineStyle(1.8, 0x8effd4, 0.85);
      g.beginPath();
      g.arc(mx, my, 12, rot, rot + Math.PI * 1.3);
      g.strokePath();
      g.lineStyle(1.4, 0xf3d67a, 0.75);
      g.beginPath();
      g.arc(mx, my, 16, -rot, -rot + Math.PI * 1.2);
      g.strokePath();
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(mx, my, 2.8);
    }
  } else if (e.elite === "elf-chanter") {
    // Serene floating hexagram halo behind/under Starlight Chanter
    const rot = reduced ? 0 : time * 1.1;
    drawHexagram(
      g,
      e.x,
      e.y - 40,
      36,
      rot,
      0xf5dc84,
      0x88f5ca,
      e.phase === "windup" ? 0.85 : 0.45,
      0.34,
    );
  } else if (e.elite === "elf-blade") {
    const ench = time < (e.elfEnchantUntil ?? -999) ? e.elfEnchant : undefined;
    if (ench === "flame") {
      // Rising layered crimson-amber flame licks & bright embers
      g.lineStyle(1.8, 0xff8244, 0.75);
      g.strokeEllipse(e.x, e.floor - 3, 44, 12);
      if (!reduced) {
        for (let k = 0; k < 5; k++) {
          const p = (time * 1.8 + k * 0.21 + e.home) % 1;
          const fx = e.x + Math.sin(k * 2.1 + time * 4) * 18;
          const fy = e.floor - 6 - p * 48;
          g.fillStyle(k % 2 ? 0xff6e38 : 0xffdf78, (1 - p) * 0.92);
          g.fillCircle(fx, fy, (1 - p) * 3.8 + 1.2);
        }
      }
    } else if (ench === "frost") {
      // Orbiting 6-spoke hexagonal crystal snowflakes & cold mist ring
      g.lineStyle(1.8, 0x78dcff, 0.8);
      g.strokeEllipse(e.x, e.floor - 3, 46, 13);
      if (!reduced) {
        for (let k = 0; k < 4; k++) {
          const a = time * 2.8 + (k * Math.PI) / 2;
          const fx = e.x + Math.cos(a) * 26;
          const fy = e.y - 36 + Math.sin(a * 1.3) * 18;
          g.lineStyle(1.4, 0xd8f8ff, 0.92);
          g.lineBetween(fx - 4, fy, fx + 4, fy);
          g.lineBetween(fx - 2, fy - 3.5, fx + 2, fy + 3.5);
          g.lineBetween(fx - 2, fy + 3.5, fx + 2, fy - 3.5);
        }
      }
    } else if (ench === "arcane") {
      // Twin tilted golden celestial orbital rings & four-point star sparkles
      const rot = reduced ? 0 : time * 3.2;
      g.lineStyle(1.8, 0xf3d67a, 0.78);
      g.strokeEllipse(e.x, e.y - 36, 48, 16);
      if (!reduced) {
        for (let k = 0; k < 4; k++) {
          const a = rot + (k * Math.PI) / 2;
          const sx = e.x + Math.cos(a) * 24;
          const sy = e.y - 36 + Math.sin(a) * 18;
          g.fillStyle(k % 2 ? 0xfff8d2 : 0x8effd4, 0.95);
          g.fillTriangle(sx, sy - 4, sx + 3, sy, sx - 3, sy + 4);
        }
      }
    }
  }

  // Subtle royal emerald diamond ward prism + delicate golden laurel crown on buffed legion allies
  if (time < (e.elfBuffUntil ?? -999)) {
    const bob = reduced ? 0 : Math.sin(time * 6 + e.home) * 2;
    g.lineStyle(1.5, 0xf5dc84, 0.85);
    g.strokeEllipse(e.x, e.y - 78 + bob, 24, 7);
    if (e.wardShield && !reduced) {
      g.lineStyle(1.4, 0x8ef5c8, 0.65);
      g.beginPath();
      g.moveTo(e.x, e.y - 68);
      g.lineTo(e.x + 24, e.y - 36);
      g.lineTo(e.x, e.y - 4);
      g.lineTo(e.x - 24, e.y - 36);
      g.closePath();
      g.strokePath();
    }
  }
}

/** High-clarity bespoke Elven windup telegraphs keeping fair parry/dodge readability. */
export function drawElfWindupTelegraph(
  g: Phaser.GameObjects.Graphics,
  e: Enemy,
  p: number,
  dir: number,
  time: number,
  reduced: boolean,
  playerX: number,
  playerY?: number,
) {
  if (e.elite === "elf-shield") {
    const tx = e.x + dir * 130;
    g.fillStyle(0x7ef5c8, 0.12 + p * 0.16);
    g.fillRect(Math.min(e.x, tx), e.y - 54, Math.abs(tx - e.x), 48);
    g.lineStyle(2.4, 0xf3d67a, 0.78 + p * 0.22);
    g.lineBetween(e.x + dir * 18, e.y - 32, tx, e.y - 32);
    // Forward shield chevrons along charge lane
    for (let i = 1; i <= 2; i++) {
      const cx = e.x + dir * (36 + i * 38);
      g.lineStyle(2, 0xb8ffe4, 0.55 + p * 0.4);
      g.lineBetween(cx - dir * 8, e.y - 44, cx, e.y - 32);
      g.lineBetween(cx - dir * 8, e.y - 20, cx, e.y - 32);
    }
  } else if (e.elite === "elf-archer") {
    const sx = e.x + dir * 22;
    const sy = e.y - 36;
    if (e.elfArcherMode === "rain") {
      g.lineStyle(3.0, 0x8effd4, 0.6 + p * 0.35);
      g.lineBetween(sx, sy, sx + dir * 20, sy - 165);
      g.lineStyle(1.6, 0xf3d67a, 0.7 + p * 0.3);
      g.strokeCircle(sx + dir * 20, sy - 165, 8 + p * 12);
    } else {
      const aimY = (playerY ?? e.floor) - 34;
      const dx = playerX - sx;
      const dy = Math.max(-180, Math.min(180, aimY - sy));
      const len = Math.max(1, Math.hypot(dx, dy));
      const ux = dx / len;
      const uy = dy / len;
      g.lineStyle(1.8, 0x9ef6d8, 0.45 + p * 0.45);
      g.lineBetween(sx, sy, sx + ux * 460, sy + uy * 460);
      const retX = sx + ux * Math.min(460, len);
      const retY = sy + uy * Math.min(460, len);
      g.lineStyle(1.6, 0xf3d67a, 0.85);
      g.strokeCircle(retX, retY, 6 + (1 - p) * 10);
    }
  } else if (e.elite === "elf-chanter") {
    if (e.elfChantMode === "buff") {
      drawHexagram(
        g,
        e.x,
        e.y - 36,
        34 + p * 22,
        reduced ? 0 : time * 2.2,
        0xf6de88,
        0x8effd4,
        0.55 + p * 0.4,
        1,
      );
    } else {
      g.lineStyle(2, 0xf3d67a, 0.85);
      g.strokeCircle(e.x + dir * 22, e.y - 40, 12 + p * 6);
      g.fillStyle(0xfff6c4, 0.75);
      g.fillCircle(e.x + dir * 22, e.y - 40, 4 + p * 4);
    }
  } else if (e.elite === "elf-blade") {
    const ench = time < (e.elfEnchantUntil ?? -999) ? e.elfEnchant : undefined;
    const col = enchantColor(ench);
    if (e.elfBladeSkill === "enchant") {
      drawHexagram(
        g,
        e.x,
        e.floor - 3,
        36,
        reduced ? 0 : time * 3.5,
        0xf3d67a,
        col,
        0.75 + p * 0.25,
        0.34,
      );
      g.lineStyle(2.4, col, 0.65 + p * 0.35);
      g.lineBetween(e.x - 10, e.floor, e.x - 10, e.y - 95 * p);
      g.lineBetween(e.x + 10, e.floor, e.x + 10, e.y - 95 * p);
    } else if (e.elfBladeSkill === "rising") {
      g.lineStyle(3.2, col, 0.85);
      g.beginPath();
      g.arc(
        e.x + dir * 32,
        e.y - 32,
        78,
        dir > 0 ? -1.1 : Math.PI - 0.1,
        dir > 0 ? 0.1 : Math.PI + 1.1,
      );
      g.strokePath();
      drawHexagram(
        g,
        e.x + dir * 130,
        e.floor - 2,
        32 + p * 14,
        reduced ? 0 : time * 2.6,
        col,
        0xffffff,
        0.55 + p * 0.35,
        0.32,
      );
    } else {
      g.fillStyle(col, 0.13 + p * 0.16);
      g.fillTriangle(
        e.x,
        e.y - 22,
        e.x + dir * 155,
        e.y - 46,
        e.x + dir * 155,
        e.y + 4,
      );
      g.lineStyle(2.4, 0xffffff, 0.85);
      g.lineBetween(e.x + dir * 18, e.y - 34, e.x + dir * 155, e.y - 34);
    }
  }
}

/** Layered Elven battlefield hazards (starlight arrow-rain, magma flame-trail, crystalline frost-pulse). */
export function drawElfHazard(
  g: Phaser.GameObjects.Graphics,
  h: ElfHazard,
  clock: number,
  reduced: boolean,
) {
  if (clock < h.at) {
    const u = Math.max(
      0,
      Math.min(1, (clock - h.born) / Math.max(0.01, h.at - h.born)),
    );
    if (h.kind === "arrow-rain") {
      drawHexagram(
        g,
        h.x,
        h.y - 2,
        h.radius,
        reduced ? 0 : clock * 3,
        0xf3d67a,
        0x7ef5c8,
        0.45 + u * 0.5,
        0.32,
      );
      g.lineStyle(1.4, 0x9effda, 0.25 + u * 0.45);
      g.lineBetween(h.x, h.y - 220, h.x, h.y);
    } else {
      // Glowing magma fissure crack lines before flame eruption
      g.fillStyle(0xff6b38, 0.16 + u * 0.26);
      g.fillEllipse(h.x, h.y - 2, h.radius * 2 * u, 16);
      g.lineStyle(2.2, 0xffae52, 0.65 + u * 0.35);
      g.lineBetween(h.x - h.radius * 0.85, h.y - 3, h.x, h.y - 6);
      g.lineBetween(h.x, h.y - 6, h.x + h.radius * 0.85, h.y - 2);
    }
    return;
  }

  const dur = Math.max(0.08, h.end - h.at);
  const f = Math.max(0, 1 - (clock - h.at) / dur);
  if (h.kind === "arrow-rain") {
    // Silver-emerald crescent sky rift overhead
    g.lineStyle(4, 0x7ef5c8, 0.65 * f);
    g.beginPath();
    g.arc(h.x, h.y - 210, 32, Math.PI * 0.1, Math.PI * 0.9);
    g.strokePath();
    for (let k = -2; k <= 2; k++) {
      const ax = h.x + k * (h.radius * 0.34);
      const ayTop = h.y - 210 * (0.4 + 0.6 * f) - (Math.abs(k) % 2) * 24;
      const ayBot = h.y - 2;
      g.lineStyle(4, 0x7ef5c8, 0.28 * f);
      g.lineBetween(ax + 8, ayTop, ax, ayBot);
      g.lineStyle(2, 0xffffff, 0.95 * f);
      g.lineBetween(ax + 6, ayTop, ax, ayBot);
      g.fillStyle(0xf5e296, 0.95 * f);
      g.fillTriangle(ax, ayBot, ax - 3.5, ayBot - 10, ax + 4, ayBot - 10);
    }
    g.lineStyle(2.2, 0x9effda, 0.85 * f);
    g.strokeEllipse(h.x, h.y - 3, h.radius * (2.2 - f * 0.4), 18);
  } else if (h.kind === "flame-trail") {
    // Layered organic flame plumes (crimson outer + amber mid + ivory core)
    g.fillStyle(0xff4a1f, 0.26 * f);
    g.fillEllipse(h.x, h.y - 4, h.radius * 2.1, 20);
    for (let k = -1; k <= 1; k++) {
      const fx = h.x + k * (h.radius * 0.42);
      const hPlume = (48 - Math.abs(k) * 10) * f;
      const sway = reduced ? 0 : Math.sin(clock * 14 + k * 2) * 5;
      g.fillStyle(0xff6b2e, 0.72 * f);
      g.fillEllipse(fx + sway * 0.4, h.y - hPlume * 0.45, 20, hPlume);
      g.fillStyle(0xffd268, 0.82 * f);
      g.fillEllipse(fx + sway * 0.7, h.y - hPlume * 0.36, 11, hPlume * 0.72);
      g.fillStyle(0xfff8dc, 0.9 * f);
      g.fillEllipse(fx, h.y - hPlume * 0.2, 5, hPlume * 0.38);
    }
  } else {
    // Expanding 6-point crystal frost pulse + floor ice prism spikes
    const ring = (1 - f * 0.45) * h.radius * 2;
    drawHexagram(
      g,
      h.x,
      h.y - 2,
      ring * 0.5,
      reduced ? 0 : clock * 4,
      0xdcf8ff,
      0x78dcff,
      0.92 * f,
      0.34,
    );
    for (let k = -2; k <= 2; k++) {
      const ix = h.x + k * (h.radius * 0.32);
      const ih = (26 - Math.abs(k) * 5) * f;
      g.fillStyle(0x9eeeff, 0.72 * f);
      g.fillTriangle(ix, h.y - ih, ix - 6, h.y - 2, ix + 6, h.y - 2);
      g.lineStyle(1.4, 0xffffff, 0.9 * f);
      g.lineBetween(ix, h.y - ih, ix, h.y - 2);
    }
  }
}

/** Layered Elven projectiles (moon-arrow, spiral arcane-orb, crescent tri-elemental blade-wave). */
export function drawElfProjectile(
  g: Phaser.GameObjects.Graphics,
  p: EnemyProjectile,
  clock: number,
  reduced: boolean,
): boolean {
  if (p.elfArrow) {
    const speed = Math.max(1, Math.hypot(p.vx, p.vy));
    const ux = p.vx / speed;
    const uy = p.vy / speed;
    const nx = -uy;
    const ny = ux;
    g.lineStyle(7, p.reflected ? 0xffe488 : 0x6ce8b0, 0.3);
    g.lineBetween(p.x - ux * 24, p.y - uy * 24, p.x + ux * 16, p.y + uy * 16);
    g.lineStyle(2.4, 0xffffff, 0.96);
    g.lineBetween(p.x - ux * 18, p.y - uy * 18, p.x + ux * 16, p.y + uy * 16);
    g.fillStyle(0xf5e296, 0.98);
    g.fillTriangle(
      p.x + ux * 20,
      p.y + uy * 20,
      p.x + ux * 6 + nx * 4.5,
      p.y + uy * 6 + ny * 4.5,
      p.x + ux * 6 - nx * 4.5,
      p.y + uy * 6 - ny * 4.5,
    );
    return true;
  }
  if (p.arcaneOrb) {
    const rot = clock * 5.2;
    g.fillStyle(p.reflected ? 0xffe488 : 0xf5d678, 0.25);
    g.fillCircle(p.x, p.y, p.radius * 2.1);
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(p.x, p.y, p.radius * 0.85);
    g.lineStyle(1.8, 0x8effd4, 0.9);
    g.strokeCircle(p.x, p.y, p.radius * 1.4);
    if (!reduced) {
      for (let k = 0; k < 2; k++) {
        const a = rot + k * Math.PI;
        const sx = p.x + Math.cos(a) * p.radius * 1.45;
        const sy = p.y + Math.sin(a) * p.radius * 1.45;
        g.fillStyle(k === 0 ? 0xf3d67a : 0x8effd4, 0.95);
        g.fillCircle(sx, sy, 2.5);
      }
    }
    return true;
  }
  if (p.elfBladeWave) {
    const dir = p.facing ?? (Math.sign(p.vx) || 1);
    const col = enchantColor(p.enchant);
    const arcStart = dir > 0 ? -1.18 : Math.PI - 1.18;
    const arcEnd = dir > 0 ? 1.18 : Math.PI + 1.18;
    g.lineStyle(11, col, 0.3);
    g.beginPath();
    g.arc(p.x - dir * 8, p.y, p.radius * 1.18, arcStart, arcEnd, false);
    g.strokePath();
    g.lineStyle(4.2, p.reflected ? 0xfff5c0 : col, 0.9);
    g.beginPath();
    g.arc(p.x - dir * 6, p.y, p.radius * 1.15, arcStart, arcEnd, false);
    g.strokePath();
    g.lineStyle(2.2, 0xffffff, 0.98);
    g.beginPath();
    g.arc(p.x - dir * 5, p.y, p.radius * 1.14, arcStart, arcEnd, false);
    g.strokePath();
    return true;
  }
  return false;
}
