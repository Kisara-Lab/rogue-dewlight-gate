import type { PhaserActor as ActionActor } from "@dewlight/action-a/phaser";
import { createActor } from "./content/actors.ts";
import { creatureAction } from "./action-drivers";
import Phaser from "phaser";
import { creatureKind } from "./content/creatures.ts";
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
    { actor: ActionActor; flying: boolean; stalker: boolean }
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
    // Warden links are drawn beneath the creatures, like strands of light.
    for (const w of enemies)
      if (w.elite === "warden" && w.hp > 0 && time >= w.bound)
        for (const e of enemies)
          if (e.wardedBy === w.id && e.hp > 0) {
            const pulse = reduced
              ? 0.4
              : 0.35 + Math.sin(time * 7 + w.x) * 0.12;
            g.lineStyle(2, 0x9fe8d4, pulse);
            g.lineBetween(w.x, w.y - 45, e.x, e.y - 30);
            g.fillStyle(0xd9fff0, pulse * 0.8);
            g.fillCircle((w.x + e.x) / 2, (w.y + e.y) / 2 - 37, 2.4);
          }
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
      const isStalker = kind === "stalker";
      if (
        !entry ||
        entry.flying !== tune.flying ||
        entry.stalker !== isStalker
      ) {
        entry?.actor.setVisible(false);
        entry = {
          actor: createActor(
            this.scene,
            tune.flying ? "moth" : "moss",
            4,
            isStalker,
          ),
          flying: tune.flying,
          stalker: isStalker,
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
      // Distinct archetype silhouettes & visual motifs over the shared ActionActor rig.
      if (kind === "spitter") {
        g.fillStyle(0x52c49c, 0.85);
        g.fillTriangle(e.x - 10, e.y - 42, e.x, e.y - 62, e.x + 10, e.y - 42);
        g.fillStyle(0xd9ffe6, 0.9);
        g.fillCircle(e.x + e.dir * 13, e.y - 36, 4);
      } else if (kind === "crusher") {
        g.lineStyle(3, 0xb88f62, 0.9);
        g.strokeRoundedRect(e.x - 24, e.y - 54, 48, 44, 10);
        g.fillStyle(0x7c5a3f, 0.35);
        g.fillRoundedRect(e.x - 22, e.y - 52, 44, 40, 8);
      } else if (kind === "stalker") {
        g.lineStyle(2.2, 0xe8739e, 0.85);
        g.lineBetween(e.x - e.dir * 8, e.y - 36, e.x - e.dir * 32, e.y - 44);
        g.lineBetween(e.x + e.dir * 10, e.y - 26, e.x + e.dir * 34, e.y - 30);
        if (
          !reduced &&
          e.blinkAt !== undefined &&
          time - e.blinkAt < 0.55 &&
          e.blinkFromX !== undefined
        ) {
          const fade = 1 - (time - e.blinkAt) / 0.55;
          g.lineStyle(2, 0xf27ea8, 0.65 * fade);
          g.lineBetween(e.blinkFromX, e.y - 28, e.x, e.y - 28);
          g.strokeCircle(e.blinkFromX, e.y - 28, 18 * fade);
        }
      } else if (kind === "spore") {
        const swell =
          e.phase === "windup" && !bound
            ? 1 + (1 - e.warn / tune.windup) * 0.6
            : 1 + (reduced ? 0 : Math.sin(time * 5 + e.home) * 0.08);
        g.fillStyle(e.phase === "windup" ? 0xff9b6b : 0xbdf27c, 0.32);
        g.fillCircle(e.x, e.y - 24, 21 * swell);
        g.lineStyle(2, e.phase === "windup" ? 0xffd28a : 0xd6ff9e, 0.88);
        g.strokeCircle(e.x, e.y - 24, 18 * swell);
      }

      if (e.wardShield) {
        g.lineStyle(2, 0xb9f4df, 0.75);
        g.strokeCircle(e.x, e.y - 34, 32);
      }
      if (e.mirageOf) {
        g.lineStyle(2, 0x8ae8ff, 0.75);
        g.strokeCircle(e.x, e.y - 30, 26);
      }
      if (e.elite === "thorn") {
        const front = e.dir;
        const flash = Math.max(0, 1 - (time - (e.blockedAt ?? -999)) / 0.25);
        g.lineStyle(3, flash ? 0xfff1b8 : 0xc69a62, flash ? 0.95 : 0.7);
        for (let n = -1; n <= 1; n++) {
          g.lineBetween(
            e.x + front * 20,
            e.y - 26 + n * 9,
            e.x + front * (34 + flash * 8),
            e.y - 34 + n * 10,
          );
        }
      } else if (e.elite === "gale") {
        g.lineStyle(1.5, 0x9fe8f2, 0.55);
        for (let n = 0; n < 3; n++)
          g.lineBetween(
            e.x - e.dir * (28 + n * 12),
            e.y - 48 + n * 10,
            e.x - e.dir * (56 + n * 16),
            e.y - 48 + n * 10,
          );
      } else if (e.elite === "warden") {
        g.lineStyle(2, 0xffe7a4, 0.7);
        g.strokeCircle(e.x, e.y - 52, 18);
        g.fillStyle(0xfff3c7, 0.8);
        g.fillCircle(e.x, e.y - 52, 4);
      } else if (e.elite === "venom") {
        g.lineStyle(2, 0x8ef279, 0.75);
        g.strokeEllipse(e.x, e.floor - 4, 46, 12);
        g.fillStyle(0xb5ff8f, 0.85);
        g.fillCircle(e.x - 10, e.y - 38, 3);
        g.fillCircle(e.x + 12, e.y - 22, 2.5);
      } else if (e.elite === "mirage" && !e.mirageOf) {
        const sway = reduced ? 6 : 6 + Math.sin(time * 6) * 4;
        g.lineStyle(1.6, 0x8ae8ff, 0.55);
        g.strokeCircle(e.x - sway, e.y - 30, 22);
        g.strokeCircle(e.x + sway, e.y - 30, 22);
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
        const p = Math.max(0, Math.min(1, 1 - e.warn / tune.windup)),
          dir = e.attackDir;
        const unparryable =
          tune.attackMode === "slam" || tune.attackMode === "explode";
        const arcColor = unparryable ? 0xff5e57 : 0xffe999;
        const markerColor = unparryable ? 0xff9482 : 0xfff7d1;
        if (tune.attackMode === "ranged") {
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
        const barW = (totalHp - 1) * 9 + 7;
        const startX = e.x - barW / 2;
        const barY =
          e.y -
          (kind === "crusher"
            ? 84
            : kind === "spitter" || kind === "stalker"
              ? 74
              : kind === "spore"
                ? 70
                : 65);
        g.fillStyle(0x0c2228, 0.68);
        g.fillRoundedRect(startX - 4, barY - 3, barW + 8, 9, 3);
        for (let n = 0; n < totalHp; n++) {
          g.fillStyle(
            n < e.hp ? (e.elite ? 0xffd28a : 0xddd7a5) : 0x36585a,
            0.94,
          );
          g.fillRoundedRect(startX + n * 9, barY, 7, 3, 1);
        }
      }
    });
  }
}
