import type { PhaserActor as ActionActor } from "@dewlight/action-a/phaser";
import { createActor } from "./content/actors.ts";
import { creatureAction } from "./action-drivers";
import Phaser from "phaser";
import { creatureKind, type CreatureKind } from "./content/creatures.ts";
import type { ActorKind, SkinVariant } from "./content/rigs.ts";
import { elfWindupDuration, isElfLegion } from "./ai/elf-legion.ts";
import { isMajorOrLegionElite } from "./content/elites.ts";
import {
  drawElfChanterLinks,
  drawElfUnitVfx,
  drawElfWindupTelegraph,
} from "./game/elf-vfx.ts";
import { creatureTuning, type Enemy } from "./creature";

function drawParryGlint(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  g.lineStyle(2.5, 0xfff9db, alpha);
  g.lineBetween(x - r, y, x + r, y);
  g.lineBetween(x, y - r, x, y + r);
  g.lineStyle(1.4, 0xffdf78, alpha * 0.85);
  const d = r * 0.55;
  g.lineBetween(x - d, y - d, x + d, y + d);
  g.lineBetween(x - d, y + d, x + d, y - d);
  g.fillStyle(0xffffff, alpha * 0.9);
  g.fillCircle(x, y, r * 0.22);
}

export class CreatureDirector {
  private actors = new Map<
    string,
    { actor: ActionActor; actorKind: ActorKind; variant: SkinVariant }
  >();
  private ink: Phaser.GameObjects.Graphics;
  constructor(private scene: Phaser.Scene) {
    this.ink = scene.add.graphics().setDepth(4.2);
  }
  reset() {
    this.actors.forEach((entry) => entry.actor.reset());
  }
  prune(validIds: Set<string>) {
    for (const [id, entry] of this.actors) {
      if (!validIds.has(id)) {
        entry.actor.setVisible(false);
        this.actors.delete(id);
      }
    }
  }
  draw(
    enemies: Enemy[],
    time: number,
    cam: Phaser.Cameras.Scene2D.Camera,
    reduced: boolean,
    visible: boolean,
    playerX: number,
    playerY?: number,
  ) {
    this.ink.clear();
    this.actors.forEach((entry) => entry.actor.setVisible(false));
    if (!visible) return;
    const g = this.ink;
    // Warden links are drawn beneath the creatures, as braided crystal threads.
    for (const w of enemies)
      if (w.elite === "warden" && w.hp > 0 && time >= w.bound)
        for (const e of enemies)
          if (e.wardedBy === w.id && e.hp > 0) {
            const pulse = reduced
              ? 0.45
              : 0.35 + Math.sin(time * 7 + w.x) * 0.14;
            g.lineStyle(4, 0x72d8ba, pulse * 0.25);
            g.lineBetween(w.x, w.y - 45, e.x, e.y - 30);
            g.lineStyle(1.6, 0xb8fae4, pulse);
            g.lineBetween(w.x, w.y - 45, e.x, e.y - 30);
            for (const frac of [0.3, 0.5, 0.7]) {
              const bx = w.x + (e.x - w.x) * frac;
              const by = w.y - 45 + (e.y - 30 - (w.y - 45)) * frac;
              g.fillStyle(0xe8fff5, pulse * 0.85);
              g.fillCircle(bx, by, frac === 0.5 ? 3 : 2);
            }
          }
    // Elven Chanter braided golden starlight ribbons while channeling
    drawElfChanterLinks(g, enemies, time, reduced);
    enemies.forEach((e) => {
      if (e.dormant) return;
      if (
        e.x < cam.scrollX - 200 ||
        e.x > cam.scrollX + cam.width / cam.zoom + 200 ||
        e.y < cam.scrollY - 180 ||
        e.y > cam.scrollY + cam.height / cam.zoom + 180
      )
        return;
      const dead = e.hp <= 0,
        corpse = reduced ? undefined : e.corpse,
        age = time - (corpse ? (corpse.restAt ?? time) : e.diedAt);
      if (dead && age > 0.65) return;
      const tune = creatureTuning(e);
      const kind = creatureKind(e.type);
      const bound = e.bound > time,
        hurt = time - e.hurtAt < 0.2;
      let entry = this.actors.get(e.id);
      const isStalker =
        kind === "stalker" ||
        e.elite === "thunder" ||
        e.elite === "lotus" ||
        e.elite === "knight" ||
        e.elite === "elf-blade";
      const variant: SkinVariant =
        e.elite === "thunder" ||
        e.elite === "lotus" ||
        e.elite === "knight" ||
        e.elite === "elf-shield" ||
        e.elite === "elf-archer" ||
        e.elite === "elf-chanter" ||
        e.elite === "elf-blade"
          ? e.elite
          : kind;
      const actorKind: ActorKind =
        e.elite === "elf-chanter"
          ? "elf-float"
          : e.elite === "lotus"
            ? "lotus"
            : e.elite === "knight"
              ? "knight"
              : e.elite === "elf-shield"
                ? "elf-shield"
                : e.elite === "elf-archer" || e.elite === "elf-blade"
                  ? "elf"
                  : tune.flying
                    ? "moth"
                    : "moss";
      if (
        !entry ||
        entry.actorKind !== actorKind ||
        entry.variant !== variant
      ) {
        entry?.actor.setVisible(false);
        entry = {
          actor: createActor(this.scene, actorKind, 4, isStalker, variant),
          actorKind,
          variant,
        };
        this.actors.set(e.id, entry);
      }
      entry.actor.draw(
        creatureAction(
          e,
          time,
          reduced,
          playerY === undefined
            ? undefined
            : { id: "hero", x: playerX, y: playerY, threat: true },
        ),
      );
      if (hurt && !dead) {
        const flash = Math.max(0, 1 - (time - e.hurtAt) / 0.2);
        g.lineStyle(1.4, 0xf7efd0, flash * 0.65);
        for (let n = 0; n < 4; n++) {
          const a = (n * Math.PI) / 2 + 0.3,
            r = 25 + (1 - flash) * 18;
          g.lineBetween(
            e.x + Math.cos(a) * r,
            e.y - 25 + Math.sin(a) * r,
            e.x + Math.cos(a) * (r + 7),
            e.y - 25 + Math.sin(a) * (r + 7),
          );
        }
      }
      if (dead) return;
      // Subtle ambient details integrated with bespoke Canvas 2D skins.
      if (
        kind === "spitter" &&
        e.elite !== "lotus" &&
        e.elite !== "elf-archer"
      ) {
        const mx = e.x + e.dir * 16,
          my = e.y - 38;
        const charge =
          e.phase === "windup" && !bound ? 1 - e.warn / tune.windup : 0;
        g.fillStyle(0x98f7a6, 0.26 + charge * 0.35);
        g.fillCircle(mx, my, 6 + charge * 6);
        g.fillStyle(0xeaffd8, 0.85);
        g.fillCircle(mx, my, 2.2 + charge * 2.2);
      } else if (kind === "crusher" && e.elite !== "knight") {
        if (e.phase === "windup" && !bound) {
          const u = 1 - e.warn / tune.windup;
          g.lineStyle(2, 0xffe299, 0.4 + u * 0.45);
          g.strokeEllipse(e.x, e.floor - 1, 66 + u * 18, 12);
        }
      } else if (kind === "stalker") {
        g.lineStyle(1.8, 0xf27ea8, 0.55);
        g.lineBetween(e.x + e.dir * 10, e.y - 24, e.x + e.dir * 32, e.y - 28);
        if (
          !reduced &&
          e.blinkAt !== undefined &&
          time - e.blinkAt < 0.55 &&
          e.blinkFromX !== undefined
        ) {
          const fade = 1 - (time - e.blinkAt) / 0.55;
          g.lineStyle(6, 0xe8739e, 0.22 * fade);
          g.lineBetween(e.blinkFromX, e.y - 28, e.x, e.y - 28);
          g.lineStyle(2, 0xffd0e3, 0.72 * fade);
          g.lineBetween(e.blinkFromX, e.y - 28, e.x, e.y - 28);
          g.strokeCircle(e.blinkFromX, e.y - 28, 18 * fade);
        }
      } else if (kind === "spore") {
        const swell =
          e.phase === "windup" && !bound
            ? 1 + (1 - e.warn / tune.windup) * 0.45
            : 1 + (reduced ? 0 : Math.sin(time * 5 + e.home) * 0.07);
        g.fillStyle(e.phase === "windup" ? 0xff9b6b : 0xcbf77c, 0.16);
        g.fillCircle(e.x, e.y - 24, 24 * swell);
        if (!reduced) {
          for (let n = 0; n < 3; n++) {
            const ang = time * 2.1 + n * 2.1 + e.home;
            g.fillStyle(0xefffba, 0.55);
            g.fillCircle(
              e.x + Math.cos(ang) * 18 * swell,
              e.y - 24 + Math.sin(ang * 1.3) * 14,
              1.7,
            );
          }
        }
      }

      if (e.wardShield && !isElfLegion(e)) {
        g.lineStyle(2, 0xb9f4df, 0.75);
        g.strokeCircle(e.x, e.y - 34, 32);
        g.lineStyle(1, 0xe8fff5, 0.45);
        g.strokeCircle(e.x, e.y - 34, 36);
      }
      if (e.mirageOf) {
        g.lineStyle(1.6, 0x8ae8ff, 0.65);
        g.strokeEllipse(e.x, e.y - 30, 46, 56);
      }
      if (e.elite === "thorn") {
        const front = e.dir;
        const flash = Math.max(0, 1 - (time - (e.blockedAt ?? -999)) / 0.25);
        const col = flash ? 0xfff1b8 : 0xd4a96a;
        g.lineStyle(2.4, col, flash ? 0.95 : 0.75);
        for (let n = -1; n <= 1; n++) {
          const sx = e.x + front * 22,
            sy = e.y - 28 + n * 10;
          g.lineBetween(sx, sy, sx + front * (13 + flash * 8), sy - 5);
        }
        g.beginPath();
        g.arc(
          e.x + front * 10,
          e.y - 28,
          24,
          front > 0 ? -0.9 : Math.PI - 0.9,
          front > 0 ? 0.9 : Math.PI + 0.9,
        );
        g.strokePath();
      } else if (e.elite === "gale") {
        const rot = reduced ? 0 : time * 4;
        for (let n = 0; n < 2; n++) {
          const a = rot + n * Math.PI;
          g.lineStyle(1.8, 0x9fe8f2, 0.62);
          g.beginPath();
          g.arc(e.x, e.y - 30, 26 + n * 6, a, a + 1.4);
          g.strokePath();
        }
      } else if (e.elite === "warden") {
        const rot = reduced ? 0 : time * 1.4;
        g.lineStyle(1.8, 0xffe7a4, 0.75);
        g.strokeCircle(e.x, e.y - 56, 15);
        for (let n = 0; n < 4; n++) {
          const a = rot + (n * Math.PI) / 2;
          g.fillStyle(0xfff4c9, 0.85);
          g.fillCircle(
            e.x + Math.cos(a) * 15,
            e.y - 56 + Math.sin(a) * 15,
            2.2,
          );
        }
      } else if (e.elite === "venom") {
        g.lineStyle(1.8, 0x8ef279, 0.75);
        g.strokeEllipse(e.x, e.floor - 3, 48, 12);
        if (!reduced) {
          for (let n = 0; n < 3; n++) {
            const p = (time * 0.8 + n * 0.33 + e.home) % 1;
            g.fillStyle(0xb5ff8f, (1 - p) * 0.85);
            g.fillCircle(
              e.x + Math.sin(n * 2.5 + time * 2) * 14,
              e.floor - 6 - p * 26,
              2.2,
            );
          }
        }
      } else if (e.elite === "mirage" && !e.mirageOf) {
        const sway = reduced ? 6 : 6 + Math.sin(time * 6) * 4;
        g.lineStyle(1.5, 0x8ae8ff, 0.5);
        g.strokeEllipse(e.x - sway, e.y - 30, 38, 52);
        g.strokeEllipse(e.x + sway, e.y - 30, 38, 52);
      } else if (e.elite === "thunder") {
        g.lineStyle(1.8, 0x7ceeff, 0.65);
        g.strokeEllipse(e.x, e.y - 30, 48, 58);
        if (!reduced) {
          for (let n = 0; n < 3; n++) {
            const a = time * 8 + n * 2.1;
            const ax = e.x + Math.cos(a) * 24;
            const ay = e.y - 30 + Math.sin(a * 1.4) * 22;
            g.lineStyle(1.6, n % 2 ? 0xfff2a8 : 0x9ef6ff, 0.88);
            g.lineBetween(ax, ay, ax + Math.cos(a + 1.2) * 11, ay - 9);
          }
        }
      } else if (e.elite === "lotus") {
        // Rotating crimson-gold lotus halo + rising ember motes
        const rot = reduced ? 0 : time * 2.2;
        g.lineStyle(1.6, 0xff6b59, 0.68);
        g.strokeEllipse(e.x, e.y - 32, 52, 62);
        if (!reduced) {
          for (let n = 0; n < 4; n++) {
            const a = rot + (n * Math.PI) / 2;
            const px = e.x + Math.cos(a) * 26;
            const py = e.y - 32 + Math.sin(a) * 20;
            g.fillStyle(n % 2 ? 0xff705a : 0xffde88, 0.85);
            g.fillTriangle(px, py - 4, px + 3, py, px - 3, py + 4);
          }
        }
      } else if (e.elite === "knight") {
        // Heavy violet-gold runic aura & orbiting runes
        const rot = reduced ? 0 : time * 1.8;
        g.lineStyle(2, 0xb874ff, 0.72);
        g.strokeEllipse(e.x, e.y - 34, 60, 72);
        if (!reduced) {
          for (let n = 0; n < 4; n++) {
            const a = rot + (n * Math.PI) / 2;
            const rx = e.x + Math.cos(a) * 30;
            const ry = e.y - 34 + Math.sin(a) * 24;
            g.fillStyle(n % 2 ? 0xffe49c : 0xd08aff, 0.88);
            g.fillCircle(rx, ry, 2.4);
          }
        }
      } else if (isElfLegion(e)) {
        drawElfUnitVfx(g, e, time, reduced);
      }

      g.fillStyle(
        0x0d2932,
        tune.flying ? 0.12 : kind === "crusher" ? 0.34 : 0.25,
      );
      g.fillEllipse(
        e.x,
        e.floor + 2,
        tune.flying ? 34 : kind === "crusher" ? 88 : 58,
        tune.flying ? 5 : 8,
      );
      if (e.phase === "windup" && !bound) {
        const lotusSnipe = e.elite === "lotus" && e.lotusMode === "snipe";
        const knightSnare = e.elite === "knight" && e.knightSkill === "snare";
        const windupDur = e.thunderSlash
          ? (e.thunderChain ?? 0) === 0
            ? 0.52
            : 0.62
          : e.elite === "lotus"
            ? lotusSnipe
              ? 0.72
              : 0.66
            : e.elite === "knight"
              ? knightSnare
                ? 0.56
                : 0.78
              : isElfLegion(e)
                ? (elfWindupDuration(e) ?? tune.windup)
                : tune.windup;
        const p = Math.max(0, Math.min(1, 1 - e.warn / windupDur)),
          dir = e.attackDir;
        const unparryable =
          (tune.attackMode === "slam" && e.elite !== "knight") ||
          tune.attackMode === "explode" ||
          knightSnare ||
          (e.elite === "elf-archer" && e.elfArcherMode === "rain") ||
          (e.elite === "elf-chanter" && e.elfChantMode === "buff") ||
          (e.elite === "elf-blade" &&
            (e.elfBladeSkill === "enchant" || e.elfBladeSkill === "rising"));
        const arcColor = unparryable
          ? knightSnare
            ? 0xc878ff
            : e.elite === "elf-chanter"
              ? 0xf3d67a
              : e.elite === "elf-archer"
                ? 0x7ef5c8
                : 0xff5e57
          : e.thunderSlash
            ? 0x8ceeff
            : e.elite === "lotus"
              ? 0xff7059
              : e.elite === "knight"
                ? 0xd99cff
                : isElfLegion(e)
                  ? 0x7ef5c8
                  : 0xffe999;
        const markerColor = unparryable
          ? knightSnare
            ? 0xe8bdff
            : e.elite === "elf-chanter"
              ? 0xfff2a8
              : 0xff9482
          : 0xfff7d1;
        if (e.thunderSlash && e.thunderToX !== undefined) {
          // Horizontal lightning cross-slash telegraph line + landing ring
          const tx = e.thunderToX;
          g.lineStyle(6, 0x45c8ff, 0.22 + p * 0.24);
          g.lineBetween(e.x, e.y - 28, tx, e.y - 28);
          g.lineStyle(2.2, p > 0.55 ? 0xfff8c7 : 0x9ef6ff, 0.72 + p * 0.28);
          g.lineBetween(e.x, e.y - 28, tx, e.y - 28);
          g.lineStyle(1.8, 0x9ef6ff, 0.78);
          g.strokeCircle(tx, e.y - 28, 12 + (1 - p) * 14);
        } else if (e.elite === "lotus") {
          const sx = e.x + dir * 24;
          const sy = e.y - 40;
          const aimX = e.lotusAimX ?? e.x + dir * 320;
          const aimY = e.lotusAimY ?? e.y - 34;
          const dx = aimX - sx;
          const dy = Math.max(-170, Math.min(170, aimY - sy));
          const len = Math.max(1, Math.hypot(dx, dy));
          const ux = dx / len;
          const uy = dy / len;
          if (lotusSnipe) {
            const locked = time - e.phaseAt >= 0.45;
            const beamLen = 780;
            g.lineStyle(
              locked ? 8 : 5,
              0xff4942,
              locked ? 0.34 : 0.18 + p * 0.16,
            );
            g.lineBetween(sx, sy, sx + ux * beamLen, sy + uy * beamLen);
            g.lineStyle(
              locked ? 2.6 : 1.6,
              locked ? 0xfff7cc : 0xff8a75,
              locked ? 0.96 : 0.72,
            );
            g.lineBetween(sx, sy, sx + ux * beamLen, sy + uy * beamLen);
            g.lineStyle(2, 0xffd088, 0.85);
            g.strokeCircle(aimX, e.floor - 4, 10 + (1 - p) * 26);
          } else {
            for (const spread of [-0.17, 0, 0.17]) {
              const cos = Math.cos(spread);
              const sin = Math.sin(spread);
              const rx = ux * cos - uy * sin;
              const ry = ux * sin + uy * cos;
              g.lineStyle(2, 0xff7d66, 0.36 + p * 0.45);
              g.lineBetween(sx, sy, sx + rx * 410, sy + ry * 410);
            }
          }
          g.fillStyle(0xff6b59, 0.45 + p * 0.4);
          g.fillCircle(sx, sy, 5 + p * 5);
        } else if (e.elite === "knight") {
          if (knightSnare) {
            const tx = e.knightSnareX ?? e.x + dir * 160;
            g.lineStyle(5, 0x8433eb, 0.3 + p * 0.35);
            g.lineBetween(e.x + dir * 18, e.y - 36, tx, e.floor - 4);
            g.lineStyle(1.8, 0xf0d0ff, 0.8 + p * 0.2);
            g.lineBetween(e.x + dir * 18, e.y - 36, tx, e.floor - 4);
          } else {
            // Super-armor heavy greatsword cleave telegraph
            g.lineStyle(2.8, 0xc878ff, 0.78);
            g.strokeRoundedRect(e.x - 32, e.y - 72, 64, 62, 12);
            g.fillStyle(0xb768ff, 0.14 + p * 0.18);
            g.fillTriangle(
              e.x,
              e.y - 18,
              e.x + dir * 138,
              e.y - 54,
              e.x + dir * 138,
              e.y + 4,
            );
            g.lineStyle(2.4, 0xffe69c, 0.82);
            g.lineBetween(e.x + dir * 24, e.y - 56, e.x + dir * 138, e.y - 4);
          }
        } else if (isElfLegion(e)) {
          drawElfWindupTelegraph(g, e, p, dir, time, reduced, playerX, playerY);
        } else if (tune.attackMode === "ranged") {
          g.lineStyle(1.8, 0xffe999, 0.48 + p * 0.45);
          g.lineBetween(e.x + dir * 20, e.y - 34, e.x + dir * 340, e.y - 34);
          g.fillStyle(0xfff7d1, 0.92);
          g.fillCircle(e.x + dir * 22, e.y - 34, 4 + p * 4);
        } else if (tune.attackMode === "slam") {
          g.lineStyle(3, 0xff5e57, 0.85);
          g.strokeRoundedRect(e.x - 30, e.y - 68, 60, 58, 12);
          g.fillStyle(0xff5e57, 0.12 + p * 0.18);
          g.fillEllipse(e.x, e.floor, 150 * p + 60, 18);
          g.lineStyle(2.4, 0xff9482, 0.85);
          g.lineBetween(e.x - 160, e.floor - 4, e.x + 160, e.floor - 4);
        } else if (tune.attackMode === "explode") {
          const rad = tune.explosionRadius ?? 138;
          g.fillStyle(0xff5e57, 0.1 + p * 0.22);
          g.fillCircle(e.x, e.y - 24, rad * p);
          g.lineStyle(2.2, 0xff9482, 0.85);
          g.strokeCircle(e.x, e.y - 24, rad);
        } else {
          g.fillStyle(0xffe999, 0.09 + p * 0.12);
          g.fillTriangle(
            e.x,
            e.y - 14,
            e.x + dir * (kind === "stalker" ? 145 : 100),
            e.y - 28,
            e.x + dir * (kind === "stalker" ? 145 : 100),
            e.y + 1,
          );
        }
        g.lineStyle(2.2, arcColor, 0.88);
        g.beginPath();
        g.arc(
          e.x,
          e.y - 25,
          43 - p * 10,
          -Math.PI / 2,
          -Math.PI / 2 + p * Math.PI * 2,
        );
        g.strokePath();
        g.fillStyle(markerColor);
        g.fillTriangle(e.x, e.y - 74, e.x - 4, e.y - 66, e.x + 4, e.y - 66);
        if (!unparryable && p > 0.52 && !reduced) {
          drawParryGlint(
            g,
            e.x + dir * 24,
            e.y - 34,
            8 + (p - 0.52) * 14,
            0.55 + (p - 0.52) * 0.9,
          );
        }
      }
      if (e.phase === "alert" && !bound) {
        const p = Math.min(1, (time - e.phaseAt) / tune.alert);
        g.fillStyle(0xfff1c4, 0.9 * (1 - p * 0.4));
        g.fillTriangle(
          e.x - 3,
          e.y - 82 - p * 4,
          e.x + 3,
          e.y - 82 - p * 4,
          e.x,
          e.y - 68 - p * 4,
        );
        g.fillCircle(e.x, e.y - 62 - p * 4, 2);
      }
      if (e.phase === "strike" && !bound && tune.attackMode !== "ranged") {
        g.lineStyle(2, kind === "stalker" ? 0xffa6c4 : 0xf7d5a0, 0.65);
        for (let n = 0; n < 3; n++)
          g.lineBetween(
            e.x - e.attackDir * (24 + n * 7),
            e.y - 14 - n * 8,
            e.x - e.attackDir * (52 + n * 9),
            e.y - 14 - n * 8,
          );
      }
      if (bound) {
        const remaining = Math.max(0, e.bound - time);
        g.lineStyle(1, 0xc4e9aa, 0.45);
        g.beginPath();
        g.arc(
          e.x,
          e.y - 25,
          39,
          -Math.PI / 2,
          -Math.PI / 2 + Math.min(1, remaining / 3) * Math.PI * 2,
        );
        g.strokePath();
      }
      if (
        !reduced &&
        e.thunderSlashAt !== undefined &&
        time - e.thunderSlashAt < 0.48 &&
        e.thunderFromX !== undefined &&
        e.thunderToX !== undefined
      ) {
        const fade = 1 - (time - e.thunderSlashAt) / 0.48;
        const fx = e.thunderFromX,
          tx = e.thunderToX,
          yMid = e.y - 28;
        g.lineStyle(10, 0x5cd8ff, 0.24 * fade);
        g.lineBetween(fx, yMid, tx, yMid);
        g.lineStyle(3.2, 0xffffff, 0.9 * fade);
        const segs = 6;
        for (let s = 0; s < segs; s++) {
          const x0 = fx + ((tx - fx) * s) / segs;
          const x1 = fx + ((tx - fx) * (s + 1)) / segs;
          const j0 = s === 0 ? 0 : (s % 2 ? 1 : -1) * 9;
          const j1 = s === segs - 1 ? 0 : ((s + 1) % 2 ? 1 : -1) * 9;
          g.lineBetween(x0, yMid + j0, x1, yMid + j1);
        }
      }
      if (e.phase === "recover" && !bound && !hurt) {
        const progress = Math.min(1, (time - e.phaseAt) / 0.45);
        for (let n = 0; n < 3; n++) {
          const x = e.x - 18 + n * 16,
            y = e.y - 45 + progress * 18 + n * 3;
          g.fillStyle(0xe3d3a2, (1 - progress) * 0.55);
          g.fillEllipse(x, y, 3, 1.5);
        }
      }
      const totalHp = e.maxHp ?? tune.baseHp;
      if (
        Math.abs(e.x - playerX) < 480 &&
        (e.hp < totalHp || e.phase !== "patrol" || bound || !!e.elite)
      ) {
        const barY =
          e.y -
          (e.elite === "lotus"
            ? 98
            : isElfLegion(e)
              ? 84
              : kind === "crusher"
                ? 84
                : kind === "spitter" || kind === "stalker"
                  ? 74
                  : kind === "spore"
                    ? 70
                    : 65);
        if (totalHp <= 8) {
          const barW = (totalHp - 1) * 9 + 7;
          const startX = e.x - barW / 2;
          g.fillStyle(0x0c2228, 0.68);
          g.fillRoundedRect(startX - 4, barY - 3, barW + 8, 9, 3);
          for (let n = 0; n < totalHp; n++) {
            g.fillStyle(
              n < e.hp ? (e.elite ? 0xffd28a : 0xddd7a5) : 0x36585a,
              0.94,
            );
            g.fillRoundedRect(startX + n * 9, barY, 7, 3, 1);
          }
        } else {
          const barW =
            e.elite === "elf-blade"
              ? 74
              : isElfLegion(e)
                ? 68
                : isMajorOrLegionElite(e.elite)
                  ? 64
                  : 54;
          const barH = 5;
          const startX = e.x - barW / 2;
          g.fillStyle(0x0c2228, 0.78);
          g.fillRoundedRect(startX - 2, barY - 2, barW + 4, barH + 4, 2.5);
          const borderColor = isElfLegion(e)
            ? 0xe5cf94
            : isMajorOrLegionElite(e.elite)
              ? 0xf2b97e
              : 0xdcc28c;
          g.lineStyle(1.1, borderColor, 0.62);
          g.strokeRoundedRect(startX - 2, barY - 2, barW + 4, barH + 4, 2.5);
          if ((e.wardShield ?? 0) > 0) {
            g.lineStyle(1.8, 0x8cf7dc, 0.9);
            g.strokeRoundedRect(
              startX - 3.5,
              barY - 3.5,
              barW + 7,
              barH + 7,
              3.5,
            );
          }
          const ratio = Math.max(0, Math.min(1, e.hp / totalHp));
          const fillW = Math.max(e.hp > 0 ? 3 : 0, Math.round(barW * ratio));
          if (fillW > 0) {
            const fillColor = isElfLegion(e)
              ? 0xf2d179
              : isMajorOrLegionElite(e.elite)
                ? 0xffae66
                : 0xffd28a;
            g.fillStyle(fillColor, 0.95);
            g.fillRoundedRect(startX, barY, fillW, barH, 1.5);
          }
          g.lineStyle(1, 0x0c2228, 0.55);
          for (let mark = 5; mark < totalHp; mark += 5) {
            const mx = startX + (barW * mark) / totalHp;
            g.lineBetween(mx, barY, mx, barY + barH);
          }
        }
      }
    });
  }
}
