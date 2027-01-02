import { usesChineseSource } from "./i18n/types.ts";
import { localizeText } from "./i18n/localized-content.ts";
import Phaser from "phaser";
import type { PhaserActor as ActionActor } from "@kisara-lab/action-a/phaser";
import type { IntentTarget } from "@kisara-lab/action-a";
import { getLocale, term } from "./i18n/index.ts";
import { princessAction } from "./action-drivers.ts";
import { createActor } from "./content/actors.ts";
import {
  PRINCESS_ELEMENTS,
  type ElvenPrincess,
  type PrincessSlot,
} from "./princess.ts";

export interface PrincessBurstVfx {
  kind:
    | "blink-flash"
    | "star-pull"
    | "parried"
    | "chant-interrupted"
    | "heal"
    | "verdict-slash";
  x: number;
  y: number;
  fromX?: number;
  dir?: number;
  born: number;
  dur: number;
  color: number;
}

function drawParryGlint(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  g.lineStyle(2.8, 0xfff8de, alpha);
  g.lineBetween(x - r, y, x + r, y);
  g.lineBetween(x, y - r, x, y + r);
  g.lineStyle(1.6, 0xffd96e, alpha * 0.92);
  const d = r * 0.58;
  g.lineBetween(x - d, y - d, x + d, y + d);
  g.lineBetween(x - d, y + d, x + d, y - d);
  g.fillStyle(0xffffff, alpha);
  g.fillCircle(x, y, r * 0.25);
}

function drawHexagram(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  radius: number,
  rot: number,
  outerCol: number,
  innerCol: number,
  alpha: number,
) {
  g.lineStyle(2, outerCol, alpha * 0.92);
  g.strokeCircle(cx, cy, radius);
  g.lineStyle(1.2, innerCol, alpha * 0.72);
  g.strokeCircle(cx, cy, radius * 0.72);
  for (const offset of [0, Math.PI / 3]) {
    g.lineStyle(1.5, offset ? innerCol : outerCol, alpha * 0.88);
    g.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = rot + offset + (i * Math.PI * 2) / 3;
      const px = cx + Math.cos(a) * radius;
      const py = cy + Math.sin(a) * radius;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
  }
}

export class PrincessArt {
  actor: ActionActor;
  private backdrop: Phaser.GameObjects.Graphics;
  private g: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private hit: Phaser.GameObjects.Text;
  private lastShield = 1;
  private shatterAt = -999;
  private bursts: PrincessBurstVfx[] = [];

  constructor(private scene: Phaser.Scene) {
    this.actor = createActor(scene, "elf-princess", 6.2, true, "elf-princess");
    this.backdrop = scene.add.graphics().setDepth(1.2);
    this.g = scene.add.graphics().setDepth(10);
    this.title = scene.add
      .text(0, 0, term("elven-sovereign"), {
        fontFamily: "Georgia, 'Noto Serif SC', 'Microsoft YaHei', serif",
        fontSize: "13px",
        color: "#fff4e6",
        backgroundColor: "#1b0e33d9",
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.hit = scene.add
      .text(0, 0, "", {
        fontFamily: "Georgia, 'Noto Serif SC', serif",
        fontSize: "20px",
        color: "#fff8db",
        stroke: "#261442",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(11);
  }

  addBurst(vfx: PrincessBurstVfx) {
    this.bursts.push(vfx);
  }

  hide() {
    this.actor.setVisible(false);
    this.backdrop.clear();
    this.g.clear();
    this.title.setVisible(false);
    this.hit.setVisible(false);
    this.bursts = [];
  }

  draw(
    p: ElvenPrincess,
    target: IntentTarget | undefined,
    time: number,
    reduced: boolean,
  ) {
    const visible = p.phase !== "defeated" || time - p.phaseAt < 1.25;
    this.actor.draw(princessAction(p, time, reduced, visible, target));

    const g = this.g.clear();
    const bg = this.backdrop.clear();
    this.title.setVisible(false);
    this.hit.setVisible(false);

    if (!visible) return;

    const { x, y, lift } = p;
    const topY = y - lift;
    const pulse = reduced ? 0 : Math.sin(time * 3.8);
    const dead = p.phase === "defeated";
    const age = time - p.phaseAt;

    // Floor contact shadow (subtle iridescent indigo-rose starlight pool)
    bg.fillStyle(p.phase2 ? 0x261040 : 0x16122e, dead ? 0.15 : 0.36);
    bg.fillEllipse(x, y + 2, Math.max(42, 74 * (1 - lift / 260)), 13);

    // Moonlight violet-gold serene back-halo + rising starlight petals behind Princess silhouette
    if (!dead) {
      const cx = (p.arena.left + p.arena.right) / 2;
      bg.fillStyle(
        p.phase2 ? 0xf4a4d8 : 0xb59eff,
        0.12 + (reduced ? 0 : pulse * 0.02),
      );
      bg.fillCircle(x, topY - 68, 56);
      bg.lineStyle(1.2, p.phase2 ? 0xf69bd4 : 0xd6b8ff, 0.22);
      bg.strokeEllipse(cx, y - 1, 460, 26);
      if (p.phase2) {
        bg.lineStyle(1.2, 0xffe49c, 0.22);
        bg.strokeCircle(cx, y - 210, 128 + (reduced ? 0 : pulse * 4));
      }
      if (!reduced) {
        for (let k = 0; k < 6; k++) {
          const u = (time * 0.42 + k * 0.31) % 1;
          const px = x + Math.sin(k * 2.2 + time * 1.4) * (24 + k * 5);
          const py = y - 12 - u * 112;
          bg.fillStyle(k % 2 ? 0xffdef2 : 0xfff0b8, 0.65 * (1 - u));
          bg.fillEllipse(px, py, 3.6, 2.2);
        }
      }
    }

    // Floating Crown Name Tag & Parry/Interrupt Status cleanly above sword/tiara
    if (!dead) {
      const locale = getLocale();
      const en = !usesChineseSource(locale);
      const statusSuffix =
        p.phase === "chant"
          ? en
            ? " · ✦ Dual Chanting"
            : " · ✦ 双重咏唱中"
          : p.phase === "awaken"
            ? en
              ? " · ✧ Morningstar Awakened"
              : " · ✧ 晨星觉醒"
            : p.phase2
              ? en
                ? " · Morningstar Form"
                : " · 晨星形态"
              : "";
      this.title
        .setVisible(true)
        .setPosition(x, topY - 154)
        .setText(`${term("elven-sovereign")}${localizeText(statusSuffix, locale)}`);
    }

    if (time < p.hurtUntil && !dead) {
      this.hit
        .setVisible(true)
        .setPosition(
          x + p.facing * 20,
          topY - 126 - (0.16 - (p.hurtUntil - time)) * 65,
        )
        .setText("✧");
    }

    // Starlight Sovereign Shield: airy 4-corner celestial arc brackets (zero lines crossing face!)
    if (p.shieldLayers > 0 && !dead) {
      const flash = Math.max(0, 1 - (time - p.shieldAt) / 0.35);
      for (let layer = 0; layer < p.shieldLayers; layer++) {
        const r = 64 + layer * 12;
        const col = layer % 2 ? 0xfff0b2 : 0xf4a8dc;
        const alpha = 0.34 + flash * 0.42;
        bg.lineStyle(1.8, col, alpha);
        for (const q of [
          0.18,
          Math.PI - 0.56,
          Math.PI + 0.18,
          Math.PI * 2 - 0.56,
        ]) {
          bg.beginPath();
          bg.arc(x, topY - 58, r, q, q + 0.38);
          bg.strokePath();
        }
        bg.fillStyle(col, alpha + 0.15);
        for (const [sx, sy] of [
          [x - r, topY - 58],
          [x + r, topY - 58],
        ]) {
          bg.fillCircle(sx, sy, 2.6);
        }
      }
    }
    if (p.shieldLayers < this.lastShield) this.shatterAt = time;
    this.lastShield = p.shieldLayers;

    const shatterAge = time - this.shatterAt;
    if (shatterAge >= 0 && shatterAge < 0.42 && !reduced) {
      const u = shatterAge / 0.42;
      const fade = (1 - u) ** 1.5;
      g.lineStyle(3 * (1 - u) + 1, 0xffe4f5, fade * 0.9);
      g.strokeCircle(x, topY - 56, 30 + u * 92);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = 28 + u * 105;
        const sx = x + Math.cos(a) * r;
        const sy = topY - 56 + Math.sin(a) * r * 0.85;
        g.fillStyle(i % 2 ? 0xffe8a6 : 0xf8b0df, fade);
        g.fillTriangle(sx, sy - 6, sx + 4, sy + 4, sx - 4, sy + 3);
      }
    }

    // Orbiting Dual-Slot Runic Orbs [Slot A] and [Slot B] flanking wings/shoulders
    const shownSlots: readonly (PrincessSlot | null)[] =
      p.phase === "chant" && p.pendingChant ? p.pendingChant.slots : p.slots;
    if (!dead) {
      shownSlots.forEach((slot, idx) => {
        if (!slot) return;
        const col = PRINCESS_ELEMENTS[slot.element].tint;
        const side = idx === 0 ? -1 : 1;
        const ox =
          x +
          side * (p.phase === "chant" ? 68 : 48) +
          (reduced ? 0 : Math.cos(time * 3.4 + idx * Math.PI) * 4);
        const oy =
          topY - 74 + (reduced ? 0 : Math.sin(time * 4.2 + idx * 1.9) * 5);

        if (slot.mode === "enchant") {
          g.fillStyle(col, 0.25);
          g.fillCircle(ox, oy, 13);
          g.fillStyle(col, 0.95);
          g.fillCircle(ox, oy, 5.5);
          g.lineStyle(1.8, 0xffffff, 0.88);
          g.strokeCircle(ox, oy, 9.5);
          g.lineStyle(1.2, col, 0.35);
          g.lineBetween(ox, oy, x + p.facing * 26, topY - 38);
        } else {
          drawHexagram(
            bg,
            ox,
            oy,
            p.phase === "chant" ? 24 : 13,
            time * (idx === 0 ? 2.4 : -2.4),
            col,
            0xfff5d4,
            0.84,
          );
        }
      });
    }

    // Twin-Chant Dual Hexagram Ritual Circles framed beside wings
    if (p.phase === "chant" && p.pendingChant && !dead) {
      const [sA, sB] = p.pendingChant.slots;
      const u = Math.max(0, Math.min(1, age / (p.phase2 ? 0.8 : 0.95)));
      const cA = PRINCESS_ELEMENTS[sA.element].tint;
      const cB = PRINCESS_ELEMENTS[sB.element].tint;
      drawHexagram(
        bg,
        x - 68,
        topY - 72,
        26 + u * 6,
        time * 2.8,
        cA,
        0xffeeb8,
        0.86,
      );
      drawHexagram(
        bg,
        x + 68,
        topY - 72,
        26 + u * 6,
        -time * 2.8,
        cB,
        0xffeeb8,
        0.86,
      );
      bg.lineStyle(2, 0xffe8a6, 0.38 + u * 0.42);
      bg.strokeEllipse(x, y - 4, 136 * (0.7 + u * 0.38), 16);
    }

    // Parryable Glints on flurry-warn & dash-warn
    if (
      (p.phase === "flurry-warn" || p.phase === "dash-warn") &&
      p.parryOpen &&
      !dead
    ) {
      const u = Math.min(1, age / 0.54);
      g.lineStyle(2.4, 0xffe596, 0.45 + u * 0.5);
      g.beginPath();
      g.arc(
        x + p.facing * 12,
        topY - 42,
        66,
        p.facing > 0 ? -Math.PI * 0.6 : Math.PI * 0.4,
        p.facing > 0 ? Math.PI * 0.4 : Math.PI * 1.4,
      );
      g.strokePath();
      if (u > 0.35 && !reduced) {
        drawParryGlint(
          g,
          x + p.facing * 26,
          topY - 74,
          11 + u * 8,
          0.65 + u * 0.35,
        );
      }
    }

    // Anti-jump Rise-Warn & Sovereign Verdict Visuals
    if (p.phase === "rise-warn" && !dead) {
      const u = Math.min(1, age / 0.54);
      g.lineStyle(2.4, 0xff7a9e, 0.5 + u * 0.45);
      g.strokeEllipse(x, y - 4, 118, 16);
      g.lineBetween(x - 36, y, x + p.facing * 28, topY - 140);
      g.lineBetween(x + 36, y, x + p.facing * 28, topY - 140);
    }

    if (p.phase === "awaken" && !dead) {
      for (let i = 0; i < 3; i++) {
        const u = age / 1.05 - i * 0.2;
        if (u <= 0 || u >= 1) continue;
        g.lineStyle(4 * (1 - u) + 1, i % 2 ? 0xf7a4d6 : 0xffe59c, 1 - u);
        g.strokeEllipse(x, topY - 40, 70 + u * 440, 50 + u * 260);
      }
    }

    if (p.phase === "verdict-warn" && !dead) {
      const u = Math.min(1, age / 0.72);
      g.lineStyle(3, 0xff7ca8, 0.6 + u * 0.4);
      g.strokeCircle(x, topY - 50, 54 + u * 28);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + time * 1.8;
        g.lineBetween(
          x + Math.cos(a) * 58,
          topY - 50 + Math.sin(a) * 58,
          x + Math.cos(a) * (94 + u * 24),
          topY - 50 + Math.sin(a) * (94 + u * 24),
        );
      }
    }

    // Recover daze stars
    if (
      p.phase === "recover" &&
      (p.parryStagger || p.chantInterrupted) &&
      !reduced &&
      !dead
    ) {
      for (let n = 0; n < 3; n++) {
        const a = time * 5.2 + (n * Math.PI * 2) / 3;
        g.fillStyle(p.chantInterrupted ? 0xb496ff : 0xfff0b2, 0.92);
        g.fillCircle(x + Math.cos(a) * 26, topY - 104 + Math.sin(a) * 7, 3.2);
      }
    }

    // Transient Burst VFX (blink, star-pull, verdict-slash, parried, chant-interrupted, heal)
    this.bursts = this.bursts.filter((b) => time - b.born < b.dur);
    for (const b of this.bursts) {
      const u = Math.max(0, Math.min(1, (time - b.born) / b.dur));
      const fade = (1 - u) ** 1.4;
      if (b.kind === "blink-flash") {
        if (b.fromX !== undefined) {
          g.lineStyle(2, 0xf2b4e8, fade * 0.7);
          g.lineBetween(b.fromX, b.y - 46, b.x, b.y - 46);
          g.strokeCircle(b.fromX, b.y - 46, 20 + u * 34);
        }
        g.lineStyle(2.5, 0xffe49c, fade * 0.9);
        g.strokeCircle(b.x, b.y - 46, 16 + u * 44);
      } else if (b.kind === "star-pull") {
        const r = 260 * (1 - u * 0.85);
        g.lineStyle(2.5, 0xc792ff, fade * 0.85);
        g.strokeEllipse(b.x, b.y - 16, r * 2, r * 0.42);
        g.lineStyle(1.6, 0xffe596, fade * 0.7);
        g.strokeEllipse(b.x, b.y - 16, r * 1.2, r * 0.25);
      } else if (b.kind === "verdict-slash") {
        const dir = b.dir ?? 1;
        g.lineStyle(6 * fade + 1.5, 0xf9a4d8, fade * 0.95);
        g.lineBetween(b.x - dir * 130, b.y - 86, b.x + dir * 140, b.y + 8);
        g.lineStyle(2.4, 0xfff6d8, fade);
        g.lineBetween(b.x - dir * 120, b.y - 78, b.x + dir * 130, b.y + 4);
      } else if (b.kind === "parried" || b.kind === "chant-interrupted") {
        g.lineStyle(3.2 * fade + 1, b.color, fade);
        g.strokeCircle(b.x, b.y - 54, 22 + u * 96);
      } else if (b.kind === "heal") {
        g.lineStyle(2, 0xffe8a6, fade);
        g.strokeEllipse(b.x, b.y - 4 - u * 44, 58, 16);
      }
    }
  }
}
