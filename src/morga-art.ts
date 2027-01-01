import { usesChineseSource } from "./i18n/types.ts";
import { localizeText } from "./i18n/localized-content.ts";
import Phaser from "phaser";
import type { PhaserActor as ActionActor } from "@kisara-lab/action-a/phaser";
import type { IntentTarget } from "@kisara-lab/action-a";
import { getLocale, term } from "./i18n/index.ts";
import { morgaAction } from "./action-drivers.ts";
import { createActor } from "./content/actors.ts";
import { OUTLAND_DIVIDER_BOTTOM } from "./outland-level.ts";
import type { MorgaBoss } from "./morga-boss.ts";

export interface MorgaVisualFx {
  beamSweep?: { x: number; y: number; dir: -1 | 1; until: number };
  crystalBackfire?: { x: number; y: number; until: number };
}

function drawParryGlint(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  g.lineStyle(3.2, 0xfff8de, alpha);
  g.lineBetween(x - r, y, x + r, y);
  g.lineBetween(x, y - r, x, y + r);
  g.lineStyle(1.8, 0xffde70, alpha * 0.92);
  const d = r * 0.6;
  g.lineBetween(x - d, y - d, x + d, y + d);
  g.lineBetween(x - d, y + d, x + d, y - d);
  g.fillStyle(0xffffff, alpha);
  g.fillCircle(x, y, r * 0.28);
}

function drawChainSegment(
  g: Phaser.GameObjects.Graphics,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  clock: number,
  swayAmp: number,
  col: number,
  alpha: number,
) {
  g.lineStyle(3.2, col, alpha);
  const segs = 12;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const s0 = swayAmp === 0 ? 0 : Math.sin(clock * 2.5 + i * 0.7) * swayAmp;
    const s1 =
      swayAmp === 0 ? 0 : Math.sin(clock * 2.5 + (i + 1) * 0.7) * swayAmp;
    g.lineBetween(
      x0 + (x1 - x0) * t0 + s0,
      y0 + (y1 - y0) * t0,
      x0 + (x1 - x0) * t1 + s1,
      y0 + (y1 - y0) * t1,
    );
  }
}

export class MorgaArt {
  readonly actor: ActionActor;
  private bgG: Phaser.GameObjects.Graphics;
  private fgG: Phaser.GameObjects.Graphics;
  private hudBg: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private hit: Phaser.GameObjects.Text;
  private fx: MorgaVisualFx = {};

  constructor(private scene: Phaser.Scene) {
    this.bgG = scene.add.graphics().setDepth(5.4);
    this.actor = createActor(scene, "morga", 6.2, true, "morga");
    this.fgG = scene.add.graphics().setDepth(7.4);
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
    this.bgG.clear();
    this.fgG.clear();
    this.hudBg.clear();
    this.actor.setVisible(false);
    this.title.setVisible(false);
    this.hit.setVisible(false);
  }

  draw(
    b: MorgaBoss | null,
    clock: number,
    visible: boolean,
    reduced: boolean,
    viewW: number,
    target?: IntentTarget,
  ) {
    const bg = this.bgG;
    const fg = this.fgG;
    const hud = this.hudBg;
    bg.clear();
    fg.clear();
    hud.clear();
    if (!b || !visible || b.phase === "defeated") {
      this.actor.setVisible(false);
      this.title.setVisible(false);
      this.hit.setVisible(false);
      return;
    }

    // 1. Solve & draw Titan skeleton through @kisara-lab/action-a
    this.actor.draw(morgaAction(b, clock, reduced, visible, target));
    const shoulderBack = this.actor.worldBone("armBack");
    const shoulderFront = this.actor.worldBone("arm");
    const hammerTip = this.actor.weaponTip();

    const active = b.phase !== "sleep";
    const stagger = b.phase === "chain-broken" || b.phase === "bound";
    const pulse = reduced ? 1 : 0.78 + Math.sin(clock * 5.2) * 0.22;

    // 2. Live iron ceiling chains anchored from B2 divider ceiling (y=1480)
    //    to Morga's solved shoulders (Phase 1) or shattered ceiling stubs (Phase 2).
    const anchorLeftX = b.x - 165;
    const anchorRightX = b.x + 165;
    const anchorY = OUTLAND_DIVIDER_BOTTOM;
    const chainCol = b.phase2 ? 0xff7c64 : 0x8e6aa8;
    const chainAlpha = stagger ? 0.38 : 0.86;
    const sway = reduced || stagger ? 0 : 6;
    if (!b.phase2) {
      const leftShoulder =
        b.facing >= 0
          ? (shoulderBack ?? { x: b.x - 28, y: b.y - 96 })
          : (shoulderFront ?? { x: b.x - 28, y: b.y - 96 });
      const rightShoulder =
        b.facing >= 0
          ? (shoulderFront ?? { x: b.x + 28, y: b.y - 96 })
          : (shoulderBack ?? { x: b.x + 28, y: b.y - 96 });
      drawChainSegment(
        bg,
        anchorLeftX,
        anchorY,
        leftShoulder.x,
        leftShoulder.y,
        clock,
        sway,
        chainCol,
        chainAlpha,
      );
      drawChainSegment(
        bg,
        anchorRightX,
        anchorY,
        rightShoulder.x,
        rightShoulder.y,
        clock,
        sway,
        chainCol,
        chainAlpha,
      );
    } else {
      for (const [ax, dirBias] of [
        [anchorLeftX, -1],
        [anchorRightX, 1],
      ] as const) {
        drawChainSegment(
          bg,
          ax,
          anchorY,
          ax + dirBias * 24 + (reduced ? 0 : Math.sin(clock * 2.1 + dirBias) * 8),
          anchorY + 175,
          clock,
          reduced ? 0 : 4,
          chainCol,
          0.62,
        );
      }
    }

    // 3. Boss Arena Barrier Glow & Floor Foundry Aura
    if (active) {
      bg.lineStyle(2.5, 0xe8488a, 0.55 * pulse);
      bg.lineBetween(
        b.arena.left,
        b.arena.floor - 360,
        b.arena.left,
        b.arena.floor,
      );
      bg.lineBetween(
        b.arena.right,
        b.arena.floor - 360,
        b.arena.right,
        b.arena.floor,
      );
    }
    bg.fillStyle(
      b.phase2 ? 0xff5a3d : 0xc752c8,
      (active ? 0.18 : 0.09) * pulse,
    );
    bg.fillEllipse(b.x, b.arena.floor + 2, 138, 22);

    // 4. Foreground Parry Glint (pinned to solved hammer tip) & Hazard Telegraphs
    if (b.parryOpen) {
      drawParryGlint(fg, hammerTip.x, hammerTip.y, 24, 0.96);
    }

    if (b.phase === "pillars-warn") {
      for (const tx of b.pillarTargets) {
        fg.fillStyle(0xff5a66, 0.16 * pulse);
        fg.fillEllipse(tx, b.arena.floor - 2, 148, 22);
        fg.lineStyle(2.5, 0xff9478, 0.88);
        fg.strokeEllipse(tx, b.arena.floor - 2, 148, 22);
      }
    } else if (b.phase === "furnace-pillars") {
      const elapsed = Math.max(0, clock - b.phaseAt);
      for (const tx of b.pillarTargets) {
        if (elapsed < 0.16) {
          fg.fillStyle(0xff6b54, 0.28 + 0.25 * pulse);
          fg.fillEllipse(tx, b.arena.floor - 2, 136, 20);
          fg.lineStyle(2.5, 0xffd2b8, 0.92);
          fg.strokeEllipse(tx, b.arena.floor - 2, 118, 16);
        } else {
          fg.fillStyle(0xff6b54, 0.36);
          fg.fillRect(tx - 38, b.arena.floor - 110, 76, 110);
          fg.fillStyle(0xffd2b8, 0.72);
          fg.fillRect(tx - 14, b.arena.floor - 104, 28, 104);
          fg.fillStyle(0xff8e68, 0.14);
          fg.fillRect(tx - 24, b.arena.floor - 165, 48, 55);
        }
      }
    }

    const beamStartX = b.x + b.beamDir * 44;
    if (b.phase === "beam-warn") {
      fg.lineStyle(2.5, 0xff5a7a, 0.72 * pulse);
      fg.lineBetween(
        beamStartX,
        b.arena.floor - 54,
        beamStartX + b.beamDir * 780,
        b.arena.floor - 54,
      );
    } else if (b.phase === "rift-beam") {
      fg.fillStyle(0xe648b8, 0.32);
      fg.fillRect(
        b.beamDir > 0 ? beamStartX : beamStartX - 780,
        b.arena.floor - 96,
        780,
        84,
      );
      fg.fillStyle(0xffd9f5, 0.82);
      fg.fillRect(
        b.beamDir > 0 ? beamStartX : beamStartX - 780,
        b.arena.floor - 66,
        780,
        24,
      );
    }

    if (this.fx.crystalBackfire && clock < this.fx.crystalBackfire.until) {
      const p = 1 - (this.fx.crystalBackfire.until - clock) / 0.55;
      fg.lineStyle(4, 0xffe494, 1 - p);
      fg.strokeCircle(
        this.fx.crystalBackfire.x,
        this.fx.crystalBackfire.y,
        40 + p * 210,
      );
    }

    // 5. Floating status callout over Morga's head
    const locale = getLocale();
    const en = !usesChineseSource(locale);
    if (stagger) {
      this.hit
        .setText(
          b.phase === "chain-broken"
            ? en
              ? localizeText("CHAIN BROKEN!", locale)
              : localizeText("断链破核！", locale)
            : en
              ? localizeText("VINE BOUND!", locale)
              : localizeText("藤蔓禁锢！", locale),
        )
        .setPosition(b.x, b.y - 208)
        .setVisible(true);
    } else {
      this.hit.setVisible(false);
    }

    // 6. Screen-anchored Boss HP Bar when active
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
        .setText(
          `${term("boss-morga")}${b.phase2 ? (en ? localizeText(" · Rift Core Overdrive", locale) : localizeText(" · 裂隙熔核暴走", locale)) : ""}`,
        )
        .setPosition(viewW * 0.5, barY - 18)
        .setVisible(true);
    } else {
      this.title.setVisible(false);
    }
  }
}
