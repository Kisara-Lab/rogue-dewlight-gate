import { usesChineseSource } from "./i18n/types.ts";
import { localizeText } from "./i18n/localized-content.ts";
import type { PhaserActor as ActionActor } from "@kisara-lab/action-a/phaser";
import { createActor } from "./content/actors.ts";
import type { SkinVariant } from "./content/rigs.ts";
import { getLocale, t, tBossName } from "./i18n/index.ts";
import { guardianAction } from "./action-drivers";
import Phaser from "phaser";
import type { DewGuardian } from "./boss";
import { BIND_COOLDOWN, SWEEP_REACH } from "./boss";
import { projectileAngle, warningProgress } from "./boss";

function bossVariantOf(b: DewGuardian): SkinVariant {
  if (b.bossId === "twin")
    return b.id.endsWith("-right") ? "twin-right" : "twin-left";
  return b.bossId;
}

function drawBossParryGlint(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  g.lineStyle(2.8, 0xfff9dc, alpha);
  g.lineBetween(x - r, y, x + r, y);
  g.lineBetween(x, y - r, x, y + r);
  g.lineStyle(1.6, 0xffde70, alpha * 0.9);
  const d = r * 0.58;
  g.lineBetween(x - d, y - d, x + d, y + d);
  g.lineBetween(x - d, y + d, x + d, y - d);
  g.fillStyle(0xffffff, alpha);
  g.fillCircle(x, y, r * 0.24);
}

export class GuardianArt {
  actor: ActionActor;
  private variant: SkinVariant;
  private backdrop: Phaser.GameObjects.Graphics;
  private g: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private hit: Phaser.GameObjects.Text;
  private lastShield = 0;
  private shatterAt = -999;
  constructor(
    private scene: Phaser.Scene,
    variant: SkinVariant = "dew-crown",
  ) {
    this.variant = variant;
    this.actor = createActor(scene, "guardian", 5.6, true, variant);
    this.backdrop = scene.add.graphics().setDepth(1.2);
    this.g = scene.add.graphics().setDepth(5.6);
    this.title = scene.add
      .text(0, 0, "", {
        fontFamily: "Microsoft YaHei",
        fontSize: "15px",
        color: "#fff0cb",
        backgroundColor: "#183c3ed9",
        padding: { x: 12, y: 8 },
      })
      .setOrigin(0.5)
      .setDepth(10);
    this.hit = scene.add
      .text(0, 0, "", {
        fontFamily: "Microsoft YaHei",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffedb0",
        stroke: "#24443e",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(11);
  }
  draw(
    b: DewGuardian,
    time: number,
    visible: boolean,
    reduced: boolean,
    target?: import("@kisara-lab/action-a").IntentTarget,
  ) {
    const wanted = bossVariantOf(b);
    if (this.variant !== wanted) {
      this.actor.setVisible(false);
      this.actor.destroy();
      this.variant = wanted;
      this.actor = createActor(this.scene, "guardian", 5.6, true, wanted);
    }
    const g = this.g;
    const bg = this.backdrop;
    g.clear();
    bg.clear();
    this.title.setVisible(visible);
    this.hit.setVisible(visible && time < b.hurtUntil);
    this.actor.draw(guardianAction(b, time, reduced, visible, target));
    if (!visible) return;
    const dead = b.phase === "defeated",
      warning = b.phase === "warn";
    const pulse = reduced ? 0 : Math.sin(time * 3);
    const age = Math.max(0, time - b.phaseAt);
    const phaseDur = Math.max(0.35, b.until - b.phaseAt);
    const windup = b.phase === "warn" ? Math.min(1, age / phaseDur) : 0;
    const slamWind = b.phase === "slam-warn" ? Math.min(1, age / phaseDur) : 0;
    const x = b.x,
      y = b.y;
    // Per-boss low-clutter arena floor & ceremonial backdrop motifs.
    const isPrimary = !b.id.endsWith("-right");
    const cx = b.arena.x,
      cy = b.arena.y;
    if (isPrimary && !dead) {
      if (b.bossId === "dew-crown") {
        bg.lineStyle(1.4, 0x9cdbb6, 0.22);
        bg.strokeEllipse(cx, cy - 1, 320, 22);
        bg.strokeEllipse(cx, cy - 1, 210, 14);
      } else if (b.bossId === "twin") {
        bg.lineStyle(1.4, 0x8ad8f5, 0.25);
        bg.strokeEllipse(cx - 150, cy - 1, 180, 16);
        bg.lineStyle(1.4, 0xf2a5ce, 0.25);
        bg.strokeEllipse(cx + 150, cy - 1, 180, 16);
      } else if (b.bossId === "mirror") {
        bg.lineStyle(1.6, 0xbcd6ff, 0.24);
        bg.strokeCircle(cx, cy - 190, 115);
        bg.lineStyle(1, 0xebc9ff, 0.2);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + (reduced ? 0 : time * 0.08);
          bg.lineBetween(
            cx + Math.cos(a) * 45,
            cy - 190 + Math.sin(a) * 45,
            cx + Math.cos(a) * 115,
            cy - 190 + Math.sin(a) * 115,
          );
        }
      } else if (b.bossId === "final") {
        bg.lineStyle(1.8, 0xff9e5c, 0.26);
        bg.strokeEllipse(cx, cy - 1, 380, 24);
        bg.lineStyle(1.4, 0xffd28c, 0.22);
        bg.strokeCircle(cx, cy - 205, 130 + (reduced ? 0 : pulse * 4));
      }
    }
    this.hit
      .setPosition(
        x + b.facing * 22,
        y - 155 - (0.25 - (b.hurtUntil - time)) * 65,
      )
      .setText(
        b.lastDamage <= 0
          ? t("combat.blocked")
          : b.lastDamage >= 2
            ? `✧ ${b.lastDamage}`
            : "1",
      );
    g.fillStyle(0x0e3037, 0.35);
    g.fillEllipse(x, y + 2, 108 * (1 - b.lift / 420), 16);
    const active = !dead && b.phase !== "sleep";
    // Enraged: embers climb off the shell and the crown burns.
    if (b.enraged && active) {
      const top = y - b.lift;
      g.fillStyle(0xff7a52, 0.1 + (reduced ? 0 : 0.04 * pulse));
      g.fillEllipse(x, top - 62, 150, 150);
      g.lineStyle(2, 0xffb07a, 0.55);
      g.strokeEllipse(x, top - 118, 46 + (reduced ? 0 : pulse * 4), 14);
      if (!reduced)
        for (let n = 0; n < 9; n++) {
          const u = (time * 0.55 + n * 0.37) % 1,
            ex = x + Math.sin(n * 2.4 + time * 1.3) * (34 + n * 4);
          g.fillStyle(n % 2 ? 0xffc890 : 0xff8a5c, 0.75 * (1 - u));
          g.fillCircle(ex, top - 20 - u * 135, 2.6 * (1 - u) + 0.6);
        }
    }
    if (b.shield && b.shield > 0 && active) {
      const flash = Math.max(0, 1 - (time - (b.shieldAt ?? -999)) / 0.35);
      for (let n = 0; n < b.shield; n++) {
        g.lineStyle(2.5, 0xa9e4df, 0.3 + flash * 0.45);
        g.strokeEllipse(x, y - 62, 96 + n * 28, 132 + n * 30);
      }
      g.fillStyle(0xd8fff2, 0.16 + flash * 0.35);
      g.fillCircle(x, y - 62, 12 + flash * 10);
    }
    const curShield = b.shield ?? 0;
    if (curShield < this.lastShield) this.shatterAt = time;
    this.lastShield = curShield;
    const shatterAge = time - this.shatterAt;
    if (shatterAge >= 0 && shatterAge < 0.45 && !reduced) {
      const u = shatterAge / 0.45;
      const fade = (1 - u) ** 1.5;
      g.lineStyle(3 * (1 - u) + 1, 0xd6f4ff, fade * 0.9);
      g.strokeCircle(x, y - 62, 36 + u * 110);
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2 + 0.2;
        const r = 34 + u * 125;
        const sx = x + Math.cos(a) * r;
        const sy = y - 62 + Math.sin(a) * r * 0.82;
        g.fillStyle(s % 2 ? 0xd6f4ff : 0xffffff, fade * 0.92);
        g.fillTriangle(sx, sy - 7, sx + 5, sy + 4, sx - 5, sy + 3);
      }
    }
    if (b.bossId === "final" && active) {
      const top = y - b.lift - 148;
      g.lineStyle(2.4, 0xffd088, 0.72);
      g.strokeEllipse(x, top, 54 + (reduced ? 0 : pulse * 4), 14);
      g.lineStyle(1.4, 0xfff3cb, 0.55);
      g.strokeEllipse(x, top - 8, 36, 9);
    }
    if (b.phase === "intro" || b.phase === "rage") {
      // A roar: rings thrown outward from the crown.
      const span = b.phase === "rage" ? 1.2 : 1.5,
        color = b.phase === "rage" ? 0xff9a6a : 0xffe2ad;
      for (let n = 0; n < 3; n++) {
        const u = age / span - n * 0.18;
        if (u <= 0 || u >= 1 || (reduced && n)) continue;
        g.lineStyle(5 * (1 - u) + 1, color, 0.85 * (1 - u));
        g.strokeEllipse(x, y - 60, 90 + u * 620, 60 + u * 330);
      }
      if (b.phase === "rage" && !reduced)
        for (let n = 0; n < 14; n++) {
          const a = (n / 14) * Math.PI * 2 + 0.3,
            r0 = 40 + age * 130,
            r1 = r0 + 26;
          g.lineStyle(3, 0xffd0a0, Math.max(0, 0.9 - age * 0.75));
          g.lineBetween(
            x + Math.cos(a) * r0,
            y - 60 + Math.sin(a) * r0 * 0.7,
            x + Math.cos(a) * r1,
            y - 60 + Math.sin(a) * r1 * 0.7,
          );
        }
    }
    if (b.phase === "charge" && !reduced) {
      // Afterimages and a torn line of dust behind the charge.
      for (let n = 1; n <= 4; n++) {
        g.fillStyle(b.enraged ? 0xff9a6a : 0xbfe6d2, 0.2 - n * 0.04);
        g.fillEllipse(x - b.facing * n * 34, y - 58, 92 - n * 8, 118 - n * 10);
      }
      g.lineStyle(2, 0xf3e3bd, 0.6);
      for (let n = 0; n < 6; n++) {
        const dx = x - b.facing * (50 + n * 26 + ((time * 400 + n * 13) % 20));
        g.lineBetween(
          dx,
          y - 3 - (n % 3) * 5,
          dx - b.facing * 22,
          y - 3 - (n % 3) * 5,
        );
      }
    }
    if (b.phase === "leap-warn" || b.phase === "leap") {
      // Where it will come down, and the roots that follow (unparryable crimson).
      const u = b.phase === "leap" ? 1 : Math.min(1, age / 0.7),
        tx = b.leapTo;
      g.fillStyle(0xff6259, 0.16 + u * 0.16);
      g.fillEllipse(tx, y - 2, 170, 22);
      g.lineStyle(3, 0xff9b8a, 0.55 + u * 0.45);
      g.strokeEllipse(tx, y - 2, 170, 22);
      g.strokeEllipse(tx, y - 2, 170 * (1.6 - u * 0.6), 22 * (1.6 - u * 0.6));
      g.lineStyle(2, 0xff9b8a, 0.78);
      for (const dir of [-1, 1]) {
        g.lineBetween(tx + dir * 95, y - 5, tx + dir * 250, y - 5);
        g.lineBetween(tx + dir * 250, y - 5, tx + dir * 238, y - 12);
      }
      if (b.phase === "leap-warn") {
        g.lineStyle(1.5, 0xff8a7a, 0.6);
        for (let n = 0; n < 10; n += 2) {
          const p = n / 10,
            q = (n + 1) / 10;
          g.lineBetween(
            x + (tx - x) * p,
            y - 60 - Math.sin(Math.PI * p) * 190,
            x + (tx - x) * q,
            y - 60 - Math.sin(Math.PI * q) * 190,
          );
        }
      }
    }
    if (b.phase === "sweep-warn" || b.phase === "sweep") {
      // Parryable sweep in radiant parry gold.
      const live = b.phase === "sweep",
        u = live ? 1 : Math.min(1, age / 0.6);
      g.fillStyle(live ? 0xffe999 : 0xffdb78, live ? 0.3 : 0.12 + u * 0.14);
      g.fillEllipse(x, y - 4, SWEEP_REACH * 2, 30);
      g.lineStyle(live ? 6 : 3, live ? 0xfff6cf : 0xffe999, 0.55 + u * 0.45);
      g.beginPath();
      g.arc(
        x,
        y - 30,
        SWEEP_REACH * (live ? 1 : 0.55 + u * 0.45),
        Math.PI,
        Math.PI * (live ? 2 : 1 + u),
      );
      g.strokePath();
      if (live) {
        g.lineStyle(14, 0xfff6cf, 0.22);
        g.beginPath();
        g.arc(x, y - 30, SWEEP_REACH - 12, Math.PI, Math.PI * 2);
        g.strokePath();
      } else if (u > 0.52 && !reduced) {
        drawBossParryGlint(g, x, y - 108, 13 + (u - 0.52) * 16, 0.6 + u * 0.4);
      }
    }
    if (b.phase === "slam") {
      // The floor cracks outward from the blow.
      const u = Math.min(1, age / 0.22);
      g.lineStyle(3, 0xfff0cf, 0.9 * (1 - u * 0.5));
      for (let n = -3; n <= 3; n++) {
        if (!n) continue;
        const reach = (60 + Math.abs(n) * 34) * u,
          sx = x + Math.sign(n) * 30;
        g.lineBetween(
          sx,
          y - 2,
          sx + Math.sign(n) * reach,
          y - 2 - (Math.abs(n) % 2) * 9 * u,
        );
      }
      g.strokeEllipse(x, y - 2, 120 + u * 220, 14 + u * 10);
    }
    if (b.phase === "recover" && !reduced) {
      // Dazed: lights wheel over the bowed crown.
      for (let n = 0; n < 3; n++) {
        const a = time * 5 + (n * Math.PI * 2) / 3;
        g.fillStyle(0xfff0c0, 0.9);
        g.fillCircle(x + Math.cos(a) * 30, y - 132 + Math.sin(a) * 7, 3.2);
      }
    }
    if (dead && age >= 0 && age < 1.1 && b.phaseAt > 0) {
      // The shell goes in a string of bursts, not one.
      for (let n = 0; n < 4; n++) {
        const u = (age - n * 0.16) / 0.5;
        if (u <= 0 || u >= 1 || (reduced && n)) continue;
        const bx = x + [0, -38, 34, -8][n],
          by = y - [60, 95, 40, 120][n];
        g.fillStyle(0xfff3cf, 0.5 * (1 - u));
        g.fillCircle(bx, by, 18 + u * 70);
        g.lineStyle(4 * (1 - u) + 1, 0xffe1a8, 1 - u);
        g.strokeCircle(bx, by, 26 + u * 120);
      }
    }
    if (warning) {
      g.fillStyle(0xffe999, 0.22);
      const end = b.chargeEnd;
      g.fillRect(Math.min(x, end) - 40, y - 10, Math.abs(end - x) + 80, 10);
      g.lineStyle(2.2, 0xfff6cf, 0.9);
      g.lineBetween(x, y - 8, end, y - 8);
      for (let n = 1; n < 5; n++) {
        const tx = x + ((end - x) * n) / 5;
        g.lineBetween(tx - b.facing * 9, y - 20, tx, y - 13);
        g.lineBetween(tx, y - 13, tx - b.facing * 9, y - 6);
      }
      if (windup > 0.52 && !reduced) {
        drawBossParryGlint(
          g,
          x + b.facing * 36,
          y - 78,
          14 + (windup - 0.52) * 18,
          0.6 + windup * 0.4,
        );
      }
    }
    if (b.phase === "slam-warn") {
      g.lineStyle(3, 0xff6259, 0.5 + slamWind * 0.5);
      g.strokeEllipse(x, y, 120 + slamWind * 100, 15);
      for (const dir of [-1, 1]) {
        g.lineStyle(2.4, 0xff9b8a, 0.8);
        g.lineBetween(x + dir * 65, y - 5, x + dir * 260, y - 5);
      }
    }
    for (const wave of b.wave) {
      g.lineStyle(8, 0xa6dcbb, 0.18);
      g.strokeEllipse(wave.x, y - 12, 34, 32);
      g.lineStyle(2, 0xffe9b9, 0.9);
      g.strokeEllipse(wave.x, y - 12, 26, 26);
      g.fillStyle(0xb4dcad, 0.85);
      g.fillTriangle(wave.x - 13, y, wave.x, y - 30, wave.x + 13, y);
    }
    for (const h of b.hazards) {
      const waiting = time < h.at && !h.reflected;
      const progress = warningProgress(time, b.phaseAt, h.at);
      const alpha = waiting
        ? 0.35 +
          0.35 *
            Math.min(1, (time - b.phaseAt) / Math.max(0.1, h.at - b.phaseAt))
        : 0.9;
      if (h.kind === "crystal") {
        if (waiting) {
          g.lineStyle(1.8, 0xffe999, alpha);
          g.lineBetween(h.x, h.y, h.x + h.vx * 1.8, h.y + h.vy * 1.8);
          g.strokeCircle(h.x + h.vx * 0.25, h.y + h.vy * 0.25, h.radius);
          if (progress > 0.55 && !reduced) {
            drawBossParryGlint(g, h.x, h.y, 10, 0.75);
          }
        } else {
          const angle = projectileAngle(h.vx, h.vy);
          const dx = Math.cos(angle),
            dy = Math.sin(angle);
          // A long tail; gold once it has been turned back on its maker.
          g.lineStyle(7, h.reflected ? 0xffe1a0 : 0x85b8b6, 0.16);
          g.lineBetween(h.x - dx * 86, h.y - dy * 86, h.x, h.y);
          g.lineStyle(3, h.reflected ? 0xfff0c4 : 0x85b8b6, 0.4);
          g.lineBetween(h.x - dx * 52, h.y - dy * 52, h.x, h.y);
          g.fillStyle(h.reflected ? 0xfff0c4 : 0xa9d8d1, 0.9);
          g.fillTriangle(
            h.x - dx * 17 - dy * 9,
            h.y - dy * 17 + dx * 9,
            h.x + dx * 19,
            h.y + dy * 19,
            h.x - dx * 17 + dy * 9,
            h.y - dy * 17 - dx * 9,
          );
          g.lineStyle(1.5, 0xffdb9e, 0.95);
          g.lineBetween(
            h.x - dx * 10,
            h.y - dy * 10,
            h.x + dx * 19,
            h.y + dy * 19,
          );
        }
      } else {
        const height = h.kind === "radiance" ? 380 : 90;
        g.fillStyle(waiting ? 0xff6259 : 0x91d4bb, waiting ? 0.14 : 0.35);
        g.fillRect(h.x - h.radius, h.y - height, h.radius * 2, height);
        g.lineStyle(2, waiting ? 0xff9b8a : 0xffd99f, alpha);
        g.strokeRect(h.x - h.radius, h.y - height, h.radius * 2, height);
        g.strokeEllipse(h.x, h.y - 3, h.radius * 2, 13);
        if (waiting) {
          g.lineStyle(3, 0xff8577, 0.85);
          g.lineBetween(
            h.x - h.radius,
            h.y - 3,
            h.x - h.radius + h.radius * 2 * progress,
            h.y - 3,
          );
          if (h.kind === "garden") {
            g.lineStyle(2, 0xb7d7a0, 0.7);
            g.lineBetween(h.x, h.y - 5, h.x, h.y - 12 - progress * 20);
            g.lineBetween(h.x, h.y - 12, h.x - 9, h.y - 20 - progress * 10);
            g.lineBetween(h.x, h.y - 17, h.x + 9, h.y - 25 - progress * 10);
          } else {
            g.lineStyle(1, 0xffe7b4, 0.5 + progress * 0.3);
            g.strokeEllipse(
              h.x,
              h.y - height + 22,
              h.radius * 2 * (1 - progress * 0.65),
              14,
            );
          }
          g.lineBetween(h.x - 9, h.y - 35, h.x, h.y - 20);
          g.lineBetween(h.x + 9, h.y - 35, h.x, h.y - 20);
        } else if (h.kind === "garden") {
          for (let n = -1; n <= 1; n++)
            g.fillTriangle(
              h.x + n * 18 - 9,
              h.y,
              h.x + n * 18,
              h.y - 85 + Math.abs(n) * 20,
              h.x + n * 18 + 9,
              h.y,
            );
        } else {
          g.fillStyle(0xffe3a0, 0.12);
          g.fillRect(
            h.x - h.radius * 0.7,
            h.y - height,
            h.radius * 1.4,
            height,
          );
          g.lineStyle(8, 0xffedbc, reduced ? 0.5 : 0.8);
          g.lineBetween(h.x, h.y - height, h.x, h.y);
        }
      }
    }
    if (b.phase === "bound") {
      g.lineStyle(3, 0xc5e7ab, 0.9);
      for (let n = 0; n < 3; n++) g.strokeEllipse(x, y - 60 + n * 15, 105, 22);
    }
    if (b.phase === "recover" || b.phase === "bound") {
      const reticlePulse = reduced ? 1 : 1 + Math.sin(time * 12) * 0.12;
      const r = 24 * reticlePulse;
      g.lineStyle(2.4, 0xffe99c, 0.92);
      g.strokePoints(
        [
          { x, y: y - 62 - r },
          { x: x + r, y: y - 62 },
          { x, y: y - 62 + r },
          { x: x - r, y: y - 62 },
        ],
        true,
      );
    }
    if (time < b.hurtUntil) {
      g.lineStyle(2, 0xffefc2, 0.7);
      g.strokeEllipse(x, y - 65, 100, 100);
    }
    const center = b.arena.twin ? b.x : (b.arena.left + b.arena.right) / 2;
    const locale = getLocale();
    const en = !usesChineseSource(locale);
    const bossLabel = tBossName(b.bossId);
    const hintText = en
      ? warning
        ? "→ Charge incoming · Jump, Dash through, or RMB Parry"
        : b.phase === "slam-warn"
          ? "↑ Root wave incoming · Jump over, or press T to interrupt"
          : b.phase === "crystal-warn"
            ? "◇ Crystal scatter · Weave through or RMB deflect"
            : b.phase === "garden-warn"
              ? "♧ Thorn bloom · Step off vine markers"
              : b.phase === "radiance-warn"
                ? "↓ Crown radiance · Move out of light pillars"
                : b.phase === "leap-warn" || b.phase === "leap"
                  ? "⤓ Leap strike · Clear landing zone, then jump wave"
                  : b.phase === "sweep-warn" || b.phase === "sweep"
                    ? "↔ Backhand sweep · Jump, back off, or RMB Parry"
                    : b.phase === "rage"
                      ? "✹ Thorn carapace shattering"
                      : b.phase === "recover"
                        ? "✧ Exhausted opening · Double attack damage"
                        : b.phase === "bound"
                          ? "✧ Vine-bound opening · Double attack damage"
                          : "RMB Parry · T Vine Bind · Y Retry"
      : warning
        ? "→ 冲锋将至 · 跳起、Shift 穿过或右键招架"
        : b.phase === "slam-warn"
          ? "↑ 根浪将至 · 空格跳过，T 可打断"
          : b.phase === "crystal-warn"
            ? "◇ 折冠散晶 · 穿过晶刃间隙，右键可反弹"
            : b.phase === "garden-warn"
              ? "♧ 根庭绽刺 · 离开藤芽标记"
              : b.phase === "radiance-warn"
                ? "↓ 露冠辉落 · 离开竖直光柱"
                : b.phase === "leap-warn" || b.phase === "leap"
                  ? "⤓ 跃击将至 · 离开落点，再跳过根浪"
                  : b.phase === "sweep-warn" || b.phase === "sweep"
                    ? "↔ 回身横扫 · 跳起、退开或右键招架"
                    : b.phase === "rage"
                      ? "✹ 荆壳炸裂"
                      : b.phase === "recover"
                        ? "✧ 疲惫破绽 · 左键双倍伤害"
                        : b.phase === "bound"
                          ? "✧ 藤蔓破绽 · 左键双倍伤害"
                          : "右键招架 · T 束缚 · Y 重试";
    this.title
      .setPosition(center, y - 235)
      .setText(
        dead
          ? `${bossLabel} · ${en ? localizeText("At Rest", locale) : localizeText("已安息", locale)}`
          : active
            ? `${bossLabel} · ${b.difficulty === "challenge" ? (en ? localizeText("Challenge", locale) : localizeText("挑战", locale)) : en ? localizeText("Normal", locale) : localizeText("普通", locale)}${b.enraged ? (en ? localizeText(" · ENRAGED", locale) : localizeText(" · 狂怒", locale)) : ""}${b.shield ? ` · ${en ? localizeText("Shield", locale) : localizeText("镜盾", locale)} ${b.shield}` : ""} · ${b.hp}/${b.maxHp}\n${localizeText(hintText, locale)}`
            : en
              ? localizeText("Slumbering {p0}", locale, { p0: bossLabel })
              : localizeText("沉睡的{p0}", locale, { p0: bossLabel }),
      );
    if (active) {
      const barW = b.arena.twin ? 150 : 300;
      g.fillStyle(0x183b40, 0.9);
      g.fillRoundedRect(center - barW / 2, y - 190, barW, 10, 5);
      g.fillStyle(b.enraged ? 0xff9468 : warning ? 0xf3bd91 : 0xc3deb0, 1);
      g.fillRoundedRect(
        center - barW / 2 + 2,
        y - 188,
        ((barW - 4) * b.hp) / b.maxHp,
        6,
        3,
      );
      const ready = time >= b.bindReadyAt;
      g.lineStyle(2, ready ? 0xc5edb7 : 0x6c8c82, 0.85);
      g.strokeCircle(x, y - 110 - b.lift, 9);
      if (!ready) {
        g.lineStyle(2, 0xf1d5a4, 1);
        g.beginPath();
        g.arc(
          x,
          y - 110 - b.lift,
          9,
          -Math.PI / 2,
          -Math.PI / 2 +
            Math.PI *
              2 *
              Math.max(0, 1 - (b.bindReadyAt - time) / BIND_COOLDOWN),
        );
        g.strokePath();
      }
    }
    // The first garden keeps its old exit arch; later arenas open on victory.
    if (b.bossId === "dew-crown") {
      g.lineStyle(5, 0x6eaa94, 0.9);
      g.strokeRoundedRect(3520, 960, 110, 140, 48);
      g.lineStyle(1, 0xf1dfad, 0.85);
      g.strokeRoundedRect(3530, 970, 90, 130, 40);
      g.fillStyle(0xc8f3d9, dead ? 0.15 : 0.035);
      g.fillRoundedRect(3530, 970, 90, 130, 40);
      if (!dead) {
        g.lineStyle(5, 0x3d6658, 1);
        for (let n = 0; n < 5; n++) {
          const ty = 1045 - n * 18;
          g.lineBetween(3200, ty + 25, 3235, ty);
          g.lineBetween(3235, ty, 3210, ty - 17);
          g.lineStyle(2, 0xb3bb8e, 0.8);
          g.lineBetween(3218, ty + 10, 3210, ty - 3);
          g.lineStyle(5, 0x3d6658, 1);
        }
      }
    }
  }
}
