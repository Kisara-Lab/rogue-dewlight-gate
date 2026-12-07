import Phaser from "phaser";
import { OUTLAND_DIVIDER_BOTTOM } from "./outland-level.ts";
import type { MorgaBoss } from "./morga-boss.ts";

export interface MorgaVisualFx {
  beamSweep?: { x: number; y: number; dir: -1 | 1; until: number };
  crystalBackfire?: { x: number; y: number; until: number };
}

export class MorgaArt {
  private g: Phaser.GameObjects.Graphics;
  private hudBg: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private hit: Phaser.GameObjects.Text;
  private fx: MorgaVisualFx = {};

  constructor(private scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(6.3);
    this.hudBg = scene.add.graphics().setDepth(10.5).setScrollFactor(0);
    this.title = scene.add
      .text(0, 0, "", {
        fontFamily: "Georgia, 'Noto Serif SC', 'Microsoft YaHei', serif",
        fontSize: "14px",
        color: "#ffe4d9",
        stroke: "#1b0612",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(11)
      .setScrollFactor(0);
    this.hit = scene.add
      .text(0, 0, "", {
        fontFamily: "Georgia, 'Noto Serif SC', serif",
        fontSize: "20px",
        color: "#ffd9f2",
        stroke: "#240819",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(11);
  }

  triggerBeam(x: number, y: number, dir: -1 | 1, until: number) {
    this.fx.beamSweep = { x, y, dir, until };
  }

  triggerBackfire(x: number, y: number, until: number) {
    this.fx.crystalBackfire = { x, y, until };
  }

  hide() {
    this.g.clear();
    this.hudBg.clear();
    this.title.setVisible(false);
    this.hit.setVisible(false);
  }

  draw(
    b: MorgaBoss | null,
    clock: number,
    visible: boolean,
    reduced: boolean,
    viewW: number,
  ) {
    const g = this.g;
    const hud = this.hudBg;
    g.clear();
    hud.clear();
    if (!b || !visible || b.phase === "defeated") {
      this.title.setVisible(false);
      this.hit.setVisible(false);
      return;
    }

    const active = b.phase !== "sleep";
    const hurt = clock < b.hurtUntil;
    const stagger = b.phase === "chain-broken" || b.phase === "bound";
    const pulse = reduced ? 1 : 0.78 + Math.sin(clock * 5.2) * 0.22;

    // 1. Live iron ceiling chains anchored from B2 divider ceiling (y=1480) to Morga's shoulders & hammer
    const anchorLeftX = b.x - 165;
    const anchorRightX = b.x + 165;
    const anchorY = OUTLAND_DIVIDER_BOTTOM;
    const chainCol = b.phase2 ? 0xff7c64 : 0x8e6aa8;
    const chainAlpha = stagger ? 0.35 : 0.85;
    for (const [ax, sx, sy] of [
      [anchorLeftX, b.x - 32, b.y - 102],
      [anchorRightX, b.x + 32, b.y - 102],
    ]) {
      g.lineStyle(3.2, chainCol, chainAlpha);
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const t0 = i / segs;
        const t1 = (i + 1) / segs;
        const sway0 = stagger ? 0 : Math.sin(clock * 2.5 + i * 0.7) * 6;
        const sway1 = stagger ? 0 : Math.sin(clock * 2.5 + (i + 1) * 0.7) * 6;
        g.lineBetween(
          ax + (sx - ax) * t0 + sway0,
          anchorY + (sy - anchorY) * t0,
          ax + (sx - ax) * t1 + sway1,
          anchorY + (sy - anchorY) * t1,
        );
      }
    }

    // 2. Boss Arena Barrier Glow while fighting
    if (active) {
      g.lineStyle(2.5, 0xe8488a, 0.55 * pulse);
      g.lineBetween(b.arena.left, b.arena.floor - 360, b.arena.left, b.arena.floor);
      g.lineBetween(b.arena.right, b.arena.floor - 360, b.arena.right, b.arena.floor);
    }

    // 3. Titan Armor Body (tall imposing obsidian-magma Forge Lord)
    const dir = b.facing;
    const armorCol = hurt ? 0xfff0f8 : stagger ? 0x3b2a4d : b.phase2 ? 0x361425 : 0x241530;
    const trimCol = b.phase2 ? 0xff704d : 0xd966d0;
    const breath = reduced || stagger ? 0 : Math.sin(clock * 3) * 3;
    const bx = b.x;
    const by = b.y + breath;

    // Aura under feet
    g.fillStyle(b.phase2 ? 0xff5a3d : 0xc752c8, (active ? 0.16 : 0.08) * pulse);
    g.fillEllipse(b.x, b.arena.floor + 2, 130, 22);

    // Tattered obsidian mantle
    g.fillStyle(0x160a1f, 0.94);
    g.fillTriangle(bx - 42, by - 110, bx + 42, by - 110, bx - dir * 64, by - 6);

    // Legs & heavy sabatons
    g.fillStyle(armorCol, 1);
    g.fillRoundedRect(bx - 30, by - 52, 22, 52, 5);
    g.fillRoundedRect(bx + 8, by - 52, 22, 52, 5);

    // Massive furnace chest cuirass
    g.fillStyle(armorCol, 1);
    g.fillRoundedRect(bx - 40, by - 118, 80, 72, 12);
    g.lineStyle(2.4, trimCol, 0.9);
    g.strokeRoundedRect(bx - 40, by - 118, 80, 72, 12);

    // Molten furnace chest core
    g.fillStyle(b.phase2 ? 0xff6e42 : 0xeb5ac4, 0.92 * pulse);
    g.fillCircle(bx, by - 84, b.phase2 ? 15 : 11);
    g.fillStyle(0xfff0d4, 0.85);
    g.fillCircle(bx, by - 84, 5);

    // Horned abyssal helm
    g.fillStyle(armorCol, 1);
    g.fillRoundedRect(bx - 20, by - 152, 40, 36, 9);
    g.lineStyle(2, trimCol, 0.92);
    g.strokeRoundedRect(bx - 20, by - 152, 40, 36, 9);
    // Crown horns
    g.fillStyle(b.phase2 ? 0xff8a66 : 0x9b5de5, 1);
    g.fillTriangle(bx - 14, by - 146, bx - 44, by - 178, bx - 6, by - 154);
    g.fillTriangle(bx + 14, by - 146, bx + 44, by - 178, bx + 6, by - 154);
    // Visor slit
    g.fillStyle(0xffc9a8, 0.96);
    g.fillRect(bx + dir * 4 - 9, by - 137, 18, 4);

    // Massive Abyssal Chain-Hammer
    const swingAngle =
      b.phase === "hammer-warn" || b.phase === "meteor-warn"
        ? -dir * 1.15
        : b.phase === "hammer-slam" || b.phase === "meteor-cleave"
          ? dir * 0.85
          : b.phase === "sweep-warn"
            ? -dir * 1.35
            : b.phase === "chain-sweep"
              ? dir * 1.1
              : dir * 0.25;
    const hx = bx + Math.sin(swingAngle) * 76 + dir * 24;
    const hy = by - 88 - Math.cos(swingAngle) * 58;
    g.lineStyle(5, 0x7c5a9c, 0.95);
    g.lineBetween(bx + dir * 26, by - 92, hx, hy);
    g.fillStyle(hurt ? 0xffffff : 0x261233, 1);
    g.fillRoundedRect(hx - 24, hy - 18, 48, 36, 6);
    g.lineStyle(2.4, b.phase2 ? 0xff704d : 0xff94e2, 0.95);
    g.strokeRoundedRect(hx - 24, hy - 18, 48, 36, 6);

    // 4. Telegraph & Active Combat VFX
    if (b.parryOpen) {
      // Golden parry glint on hammer head
      g.lineStyle(3, 0xfff8de, 0.96);
      g.lineBetween(hx - 24, hy, hx + 24, hy);
      g.lineBetween(hx, hy - 24, hx, hy + 24);
      g.fillStyle(0xffde70, 0.85);
      g.fillCircle(hx, hy, 8);
    }

    if (b.phase === "pillars-warn") {
      for (const tx of b.pillarTargets) {
        g.fillStyle(0xff5a66, 0.16 * pulse);
        g.fillEllipse(tx, b.arena.floor - 2, 148, 22);
        g.lineStyle(2.5, 0xff9478, 0.88);
        g.strokeEllipse(tx, b.arena.floor - 2, 148, 22);
      }
    } else if (b.phase === "furnace-pillars") {
      for (const tx of b.pillarTargets) {
        g.fillStyle(0xff6b54, 0.34);
        g.fillRect(tx - 38, b.arena.floor - 420, 76, 420);
        g.fillStyle(0xffd2b8, 0.65);
        g.fillRect(tx - 14, b.arena.floor - 420, 28, 420);
      }
    }

    if (b.phase === "beam-warn") {
      g.lineStyle(2.5, 0xff5a7a, 0.72 * pulse);
      g.lineBetween(bx + b.beamDir * 30, b.arena.floor - 54, bx + b.beamDir * 820, b.arena.floor - 54);
    } else if (b.phase === "rift-beam") {
      g.fillStyle(0xe648b8, 0.32);
      g.fillRect(
        b.beamDir > 0 ? bx : bx - 820,
        b.arena.floor - 96,
        820,
        84,
      );
      g.fillStyle(0xffd9f5, 0.82);
      g.fillRect(
        b.beamDir > 0 ? bx : bx - 820,
        b.arena.floor - 66,
        820,
        24,
      );
    }

    if (this.fx.crystalBackfire && clock < this.fx.crystalBackfire.until) {
      const p = 1 - (this.fx.crystalBackfire.until - clock) / 0.55;
      g.lineStyle(4, 0xffe494, 1 - p);
      g.strokeCircle(this.fx.crystalBackfire.x, this.fx.crystalBackfire.y, 40 + p * 210);
    }

    // Floating status callout over Morga's head
    if (stagger) {
      this.hit
        .setText(b.phase === "chain-broken" ? "断链破核！" : "藤蔓禁锢！")
        .setPosition(bx, by - 196)
        .setVisible(true);
    } else {
      this.hit.setVisible(false);
    }

    // 5. Screen-anchored Boss HP Bar when active
    if (active) {
      const barW = Math.min(460, viewW - 180);
      const barX = (viewW - barW) * 0.5;
      const barY = 80;
      hud.fillStyle(0x110618, 0.86);
      hud.fillRoundedRect(barX - 6, barY - 6, barW + 12, 22, 6);
      hud.lineStyle(1.6, b.phase2 ? 0xff7c64 : 0xd66bff, 0.85);
      hud.strokeRoundedRect(barX - 6, barY - 6, barW + 12, 22, 6);
      const ratio = Math.max(0, Math.min(1, b.hp / b.maxHp));
      hud.fillStyle(b.phase2 ? 0xff5a48 : 0xd44cb8, 0.95);
      hud.fillRoundedRect(barX, barY, Math.max(4, barW * ratio), 10, 3);
      this.title
        .setText(`${b.name}${b.phase2 ? " · 裂隙熔核暴走" : ""}`)
        .setPosition(viewW * 0.5, barY - 18)
        .setVisible(true);
    } else {
      this.title.setVisible(false);
    }
  }
}
