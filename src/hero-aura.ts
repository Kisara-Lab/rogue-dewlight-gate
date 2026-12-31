import Phaser from "phaser";
import type { DollHitState } from "@kisara-lab/action-a";
import { PARRY_WINDOW } from "./content/skills.ts";

export interface HeroPose {
  skillPose?: import("./content/skills.ts").SkillPose;
  movePose?: import("./content/skills.ts").MovePose;
  strikeAt?: number;
  intentTarget?: import("@kisara-lab/action-a").IntentTarget;
  dollPose?: Readonly<DollHitState> | null;
  dollFloor?: number;
  support?: {
    id: string | number;
    x: number;
    y: number;
    left?: number;
    right?: number;
    slope?: number;
    heightAt?: (worldX: number) => number;
  };
  wallContact?: { side: -1 | 1; x: number; slideSpeed?: number };
  landingSpeed?: number;
  groundIndex?: number;
  turnAt?: number;
  brakeAt?: number;
  launchAt?: number;
  landAt?: number;
  attackStyle?: number;
  stride?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  onGround: boolean;
  clock: number;
  dashAt: number;
  attackAt: number;
  bindAt: number;
  hurtAt: number;
  hitDirection?: number;
  blinkAt?: number;
  riposteActive?: boolean;
  streakActive?: boolean;
  dewShield?: number;
  healAt?: number;
  parryAt?: number;
  parryGuardAge?: number;
  parryWindow?: number;
  airJumpAt?: number;
  dashLungeAt?: number;
  hp?: number;
  maxHp?: number;
  snared?: boolean;
  snareRemaining?: number;
  snareStruggleAt?: number;
  snareBreakAt?: number;
  chilled?: boolean;
  chillRemaining?: number;
  frozen?: boolean;
  frozenRemaining?: number;
  freezeStruggleAt?: number;
  freezeBreakAt?: number;
  freezeStruggleCount?: number;
  deflectedUntil?: number;
  deflectedAt?: number;
  stunned?: boolean;
  stunRemaining?: number;
  statusPreview?: import("@kisara-lab/action-a").StatusInput;
  cloakDye?: "default" | "crimson" | "sivi-blue" | "gold-dawn";
  bladeDye?: "default" | "frost-azure" | "amber-flame" | "moon-silver";
  townSheathed?: boolean;
}

/** Diegetic hero body auras: parry shield arc, dew shield drops, riposte motes, heal petals, jump/dash rings, and snare chains. */
export function drawHeroAura(
  g: Phaser.GameObjects.Graphics,
  pose: HeroPose,
  title: boolean,
  reduced: boolean,
) {
  g.clear().setVisible(!title);
  if (title) return;
  const { x, y, facing, clock } = pose;
  const cy = y - 28;

  // 0. Town cloak/blade dye aura & sheath ring
  if (pose.cloakDye && pose.cloakDye !== "default") {
    const cloakColor =
      pose.cloakDye === "crimson"
        ? 0xe85a48
        : pose.cloakDye === "sivi-blue"
          ? 0x5292e6
          : 0xf4cf72;
    g.lineStyle(2.4, cloakColor, 0.42);
    g.strokeEllipse(x - facing * 4, cy + 4, 34, 46);
  }
  if (pose.townSheathed) {
    const pommelColor =
      pose.bladeDye === "amber-flame"
        ? 0xffb24a
        : pose.bladeDye === "frost-azure"
          ? 0x6cd4ff
          : 0x9ef5d8;
    // Diagonal slung scabbard across hip/back when walking peacefully in town
    const sx = x - facing * 8;
    const sy = cy + 6;
    g.lineStyle(5, 0x26353a, 0.92);
    g.lineBetween(sx - facing * 14, sy + 14, sx + facing * 12, sy - 16);
    g.lineStyle(2, 0xc8b27c, 0.9);
    g.lineBetween(sx - facing * 14, sy + 14, sx - facing * 10, sy + 10);
    g.lineBetween(sx + facing * 7, sy - 10, sx + facing * 13, sy - 17);
    g.fillStyle(pommelColor, 0.92);
    g.fillCircle(sx + facing * 14, sy - 18, 2.5);
  }
  if (pose.bladeDye && pose.bladeDye !== "default" && !pose.townSheathed) {
    const bladeColor =
      pose.bladeDye === "amber-flame"
        ? 0xffb24a
        : pose.bladeDye === "frost-azure"
          ? 0x72d8ff
          : 0xe6f6ff;
    g.fillStyle(bladeColor, 0.28);
    g.fillCircle(x + facing * 14, cy + 2, 10);
  }

  // 1. Active parry window guard shield arc in front of the hero
  const activeParryWindow = pose.parryWindow ?? PARRY_WINDOW;
  if (
    pose.parryGuardAge !== undefined &&
    pose.parryGuardAge >= 0 &&
    pose.parryGuardAge < activeParryWindow
  ) {
    const u = pose.parryGuardAge / activeParryWindow;
    const fade = 1 - u * 0.45;
    const cx = x + facing * 14;
    const arcStart = facing > 0 ? -1.15 : Math.PI - 1.15;
    const arcEnd = facing > 0 ? 1.15 : Math.PI + 1.15;
    g.lineStyle(8, 0x8ef5de, 0.28 * fade);
    g.beginPath();
    g.arc(cx, cy, 34, arcStart, arcEnd, false);
    g.strokePath();
    g.lineStyle(2.4, 0xf2fffb, 0.92 * fade);
    g.beginPath();
    g.arc(cx, cy, 35, arcStart, arcEnd, false);
    g.strokePath();
    const glintX = cx + facing * 35;
    g.fillStyle(0xffffff, 0.9 * fade);
    g.fillTriangle(glintX, cy - 6, glintX + facing * 6, cy, glintX, cy + 6);
    g.fillTriangle(glintX, cy - 6, glintX - facing * 4, cy, glintX, cy + 6);
  }

  // 2. Dew Shield orbiting crystal drops
  if ((pose.dewShield ?? 0) > 0) {
    g.lineStyle(1.4, 0x9bf5e0, 0.24);
    g.strokeEllipse(x, cy, 52, 64);
    for (let i = 0; i < 2; i++) {
      const a = clock * 2.5 + i * Math.PI;
      const ox = x + Math.cos(a) * 26;
      const oy = cy + Math.sin(a) * 14 - 4;
      g.fillStyle(0xb8fff0, 0.88);
      g.fillCircle(ox, oy, 3.2);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(ox - 0.8, oy - 0.8, 1.3);
    }
  }

  // 3. Riposte golden surging motes & blade highlight cue
  if (pose.riposteActive && !reduced) {
    for (let i = 0; i < 4; i++) {
      const phase = (clock * 1.9 + i * 0.25) % 1;
      const mx = x + Math.sin(clock * 4 + i * 2.1) * 18;
      const my = y - 10 - phase * 42;
      g.fillStyle(i % 2 ? 0xffe490 : 0xffffe8, (1 - phase) * 0.85);
      g.fillCircle(mx, my, 2.2 * (1 - phase * 0.4));
    }
  }

  // 4. Heal blossom (V): lotus base ring + ascending petals
  const healAge = clock - (pose.healAt ?? -999);
  if (healAge >= 0 && healAge < 0.65) {
    const t = healAge / 0.65;
    const fade = (1 - t) ** 1.4;
    const r = 16 + t * 30;
    g.lineStyle(2.5 * (1 - t) + 0.8, 0x9ef5c8, fade * 0.85);
    g.strokeEllipse(x, y - 2, r * 2, r * 0.46);
    g.fillStyle(0xb2ffe0, fade * 0.14);
    g.fillRect(
      x - 16 * (1 - t * 0.4),
      y - 62 * (0.4 + 0.6 * t),
      32 * (1 - t * 0.4),
      62 * (0.4 + 0.6 * t),
    );
    if (!reduced) {
      for (let i = 0; i < 6; i++) {
        const a = clock * 5 + (i * Math.PI) / 3;
        const px = x + Math.cos(a) * (14 + t * 14);
        const py = y - 6 - t * 56 - i * 4;
        g.fillStyle(i % 2 ? 0x9ef5c8 : 0xfff5cb, fade * 0.9);
        g.fillTriangle(px, py - 4, px + 3, py, px - 3, py + 3);
      }
    }
  }

  // 5. Air jump dew ring under boots
  const jumpAge = clock - (pose.airJumpAt ?? -999);
  if (jumpAge >= 0 && jumpAge < 0.32) {
    const t = jumpAge / 0.32;
    const fade = (1 - t) ** 1.8;
    const r = 12 + t * 28;
    g.lineStyle(2.4 * (1 - t) + 0.6, 0xb8fff0, fade * 0.9);
    g.strokeEllipse(x, y - 2, r * 2, r * 0.42);
  }

  // 6. Dash / Dash-lunge wind slipstreams
  const dashAge = Math.min(
    clock - pose.dashAt >= 0 ? clock - pose.dashAt : 999,
    clock - (pose.dashLungeAt ?? -999) >= 0
      ? clock - (pose.dashLungeAt ?? -999)
      : 999,
  );
  if (!reduced && dashAge >= 0 && dashAge < 0.24) {
    const t = dashAge / 0.24;
    const fade = (1 - t) ** 1.5;
    for (let i = 0; i < 3; i++) {
      const sy = y - 14 - i * 12;
      const len = 26 + i * 10 - t * 14;
      g.lineStyle(2 - i * 0.3, i === 1 ? 0xfff7d4 : 0x9ef5e2, fade * 0.78);
      g.lineBetween(
        x - facing * 8,
        sy,
        x - facing * (8 + len),
        sy + (i - 1) * 3,
      );
    }
  }

  // 7. Snared state: glowing dark-violet rune prison & crossed magic chains around hero
  if (pose.snared) {
    const pulse = reduced ? 0.85 : 0.75 + 0.25 * Math.sin(clock * 12);
    const urgent = Math.min(1, (pose.snareRemaining ?? 1) / 1.75);
    g.lineStyle(2.4, 0xc878ff, 0.85 * pulse);
    g.strokeEllipse(x, y - 1, 56, 16);
    g.fillStyle(0x521899, 0.24 * pulse);
    g.fillEllipse(x, y - 1, 54, 15);
    for (let i = 0; i < 6; i++) {
      const a = (reduced ? 0 : clock * 2.4) + (i * Math.PI) / 3;
      const px = x + Math.cos(a) * 26;
      const py = y - 1 + Math.sin(a) * 6;
      g.fillStyle(i % 2 ? 0xffe494 : 0xd88cff, 0.9);
      g.fillCircle(px, py, 2.3);
    }
    g.lineStyle(6, 0x7c2ae8, 0.35 * urgent);
    g.lineBetween(x - 22, y - 50, x + 22, y - 12);
    g.lineBetween(x + 22, y - 50, x - 22, y - 12);
    g.lineBetween(x - 20, y - 30, x + 20, y - 4);
    g.lineBetween(x + 20, y - 30, x - 20, y - 4);
    g.lineStyle(2.2, 0xf2d4ff, 0.92 * pulse);
    g.lineBetween(x - 22, y - 50, x + 22, y - 12);
    g.lineBetween(x + 22, y - 50, x - 22, y - 12);
    g.lineBetween(x - 20, y - 30, x + 20, y - 4);
    g.lineBetween(x + 20, y - 30, x - 20, y - 4);
    g.fillStyle(0xffe89e, 0.95);
    g.fillCircle(x, cy, 3.8);
    g.fillCircle(x, y - 17, 3.2);
  }

  // 8. Chilled state: frost crystal ring & drifting ice motes around boots
  if (pose.chilled) {
    const pulse = reduced ? 0.8 : 0.65 + 0.25 * Math.sin(clock * 8);
    const rem = Math.min(1, (pose.chillRemaining ?? 1) / 1.8);
    g.lineStyle(2.2, 0x78dcff, 0.82 * pulse);
    g.strokeEllipse(x, y - 2, 50, 14);
    g.fillStyle(0x78dcff, 0.14 * rem);
    g.fillEllipse(x, y - 2, 48, 13);
    if (!reduced) {
      for (let i = 0; i < 4; i++) {
        const a = clock * 2.1 + (i * Math.PI) / 2;
        const fx = x + Math.cos(a) * 22;
        const fy = cy + Math.sin(a * 1.4) * 14;
        g.fillStyle(0xdcf6ff, 0.9);
        g.fillTriangle(fx, fy - 4, fx + 3, fy, fx - 3, fy + 4);
      }
    }
  }

  // 9. Stunned state (3s Rift Witch Arcane Bind): rising violet-gold seal pillars + countdown arc
  if (pose.stunned) {
    const pulse = reduced ? 0.9 : 0.78 + 0.22 * Math.sin(clock * 10);
    const ratio = clamp01((pose.stunRemaining ?? 1) / 3.0);
    g.fillStyle(0x4c1d95, 0.24 * pulse);
    g.fillEllipse(x, y - 2, 60, 16);
    g.lineStyle(2.4, 0xc084fc, 0.92 * pulse);
    g.strokeEllipse(x, y - 2, 60, 16);
    g.lineStyle(1.8, 0xffd280, 0.72 * pulse);
    g.lineBetween(x - 24, y - 62, x - 24, y - 2);
    g.lineBetween(x + 24, y - 62, x + 24, y - 2);
    g.lineStyle(3.2, 0xffdf80, 0.9);
    g.beginPath();
    g.arc(x, y - 34, 34, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
    g.strokePath();
  }

  // 10. Frozen state: outer frost countdown arc + 3 struggle shatter pips
  if (pose.frozen) {
    const pulse = reduced ? 0.9 : 0.78 + 0.22 * Math.sin(clock * 11);
    const ratio = clamp01((pose.frozenRemaining ?? 1) / 2.4);
    const struggleHits = Math.max(
      0,
      Math.min(3, pose.freezeStruggleCount ?? 0),
    );
    g.fillStyle(0x4cc9f0, 0.2 * pulse);
    g.fillEllipse(x, y - 2, 58, 15);
    g.lineStyle(2.4, 0x9ef6ff, 0.92 * pulse);
    g.strokeEllipse(x, y - 2, 58, 15);
    g.lineStyle(3, 0xbef8ff, 0.92);
    g.beginPath();
    g.arc(x, y - 36, 36, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
    g.strokePath();
    for (let s = 0; s < 3; s++) {
      const cracked = s < struggleHits;
      const px = x + (s - 1) * 14;
      const py = y - 82;
      g.fillStyle(cracked ? 0xffe494 : 0x7ee8ff, cracked ? 0.96 : 0.38);
      g.fillTriangle(px, py - 5, px + 4, py + 3, px - 4, py + 3);
      g.lineStyle(1, 0xffffff, cracked ? 0.9 : 0.45);
      g.strokeTriangle(px, py - 5, px + 4, py + 3, px - 4, py + 3);
    }
  }

  // 11. Ice breakout shockwave burst
  const freezeBreakAge = clock - (pose.freezeBreakAt ?? -999);
  if (freezeBreakAge >= 0 && freezeBreakAge < 0.35 && !reduced) {
    const u = freezeBreakAge / 0.35;
    const rad = 22 + u * 92;
    g.lineStyle(3.2 * (1 - u) + 1, 0xc0f6ff, (1 - u) * 0.92);
    g.strokeCircle(x, y - 28, rad);
  }
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}
