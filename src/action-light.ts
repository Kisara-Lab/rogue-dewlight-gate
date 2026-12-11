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
      ["action-heal", "144,248,205"],
    ]) {
      if (scene.textures.exists(key)) continue;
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
    const healAge = p.clock - (p.healAt ?? -999);
    const heal =
      healAge >= 0 && healAge < 0.55 ? Math.sin((healAge / 0.55) * Math.PI) : 0;
    const parryAge = p.clock - (p.parryAt ?? -999);
    const parryFlash =
      parryAge >= 0 && parryAge < 0.35
        ? Math.sin((parryAge / 0.35) * Math.PI)
        : p.parryGuardAge !== undefined && p.parryGuardAge < 0.18
          ? 0.55
          : 0;
    const cast =
      castAge >= 0 && castAge < 0.45 ? Math.sin((castAge / 0.45) * Math.PI) : 0;
    const groundKey = p.riposteActive
      ? "action-riposte"
      : heal > 0.2
        ? "action-heal"
        : cast > attack
          ? "action-vine"
          : "action-warm";
    this.ground
      .setVisible(!title && p.onGround)
      .setTexture(groundKey)
      .setPosition(p.x - p.facing * 8, p.y + 1)
      .setDisplaySize(
        124 + Math.max(attack, heal * 0.9, parryFlash * 0.8) * 52,
        22 + Math.max(attack, heal) * 7,
      )
      .setAlpha(
        0.28 +
          Math.max(attack, heal * 0.9, parryFlash) * 0.14 +
          (p.riposteActive ? 0.1 : 0),
      );
    const pulseStrength = Math.max(attack, cast, heal, parryFlash);
    this.pulse
      .setVisible(!title && !reduced && pulseStrength > 0.01)
      .setTexture(
        heal >= Math.max(attack, cast)
          ? "action-heal"
          : cast > attack
            ? "action-vine"
            : p.riposteActive || parryFlash > attack
              ? "action-riposte"
              : "action-warm",
      )
      .setPosition(
        p.x + p.facing * (heal > attack ? 0 : cast > attack ? 24 : 38),
        p.y - 32,
      )
      .setDisplaySize(95 + pulseStrength * 44, 80 + heal * 24)
      .setAlpha(pulseStrength * 0.3);
  }
}
