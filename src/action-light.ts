import Phaser from "phaser";
import type { HeroPose } from "./art";

/** Shared painted illumination: all tiers retain action timing and ground bounce. */
export class ActionLight {
  private ground: Phaser.GameObjects.Image;
  private pulse: Phaser.GameObjects.Image;
  constructor(scene: Phaser.Scene) {
    for (const [key, color] of [
      ["action-warm", "255,217,147"],
      ["action-vine", "181,234,167"],
      ["action-riposte", "255,232,164"],
    ]) {
      const t = scene.textures.createCanvas(key, 256, 256)!;
      const c = t.context,
        g = c.createRadialGradient(128, 128, 0, 128, 128, 126);
      g.addColorStop(0, `rgba(${color},.65)`);
      g.addColorStop(0.23, `rgba(${color},.22)`);
      g.addColorStop(1, `rgba(${color},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      t.refresh();
    }
    this.ground = scene.add
      .image(0, 0, "action-warm")
      .setDepth(5.1)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.pulse = scene.add
      .image(0, 0, "action-warm")
      .setDepth(5.3)
      .setBlendMode(Phaser.BlendModes.ADD);
  }
  draw(p: HeroPose, title: boolean, reduced: boolean) {
    // A landed hit lights up like a swing at its brightest moment.
    const attackAge = Math.min(
        p.clock - p.attackAt,
        p.clock - (p.strikeAt ?? -999) + 0.12,
      ),
      castAge = p.clock - p.bindAt;
    const attack =
      attackAge >= 0.07 && attackAge < 0.32
        ? Math.sin(((attackAge - 0.07) / 0.25) * Math.PI)
        : 0;
    const cast =
      castAge >= 0 && castAge < 0.45 ? Math.sin((castAge / 0.45) * Math.PI) : 0;
    const groundKey = p.riposteActive
      ? "action-riposte"
      : cast > attack
        ? "action-vine"
        : "action-warm";
    this.ground
      .setVisible(!title && p.onGround)
      .setTexture(groundKey)
      .setPosition(p.x - p.facing * 8, p.y + 1)
      .setDisplaySize(124 + attack * 52, 22 + attack * 6)
      .setAlpha(0.28 + attack * 0.12 + (p.riposteActive ? 0.08 : 0));
    this.pulse
      .setVisible(!title && !reduced && (attack > 0 || cast > 0))
      .setTexture(
        cast > attack
          ? "action-vine"
          : p.riposteActive
            ? "action-riposte"
            : "action-warm",
      )
      .setPosition(p.x + p.facing * (cast > attack ? 24 : 40), p.y - 32)
      .setDisplaySize(95 + attack * 38, 80)
      .setAlpha(Math.max(attack, cast) * 0.27);
  }
}
