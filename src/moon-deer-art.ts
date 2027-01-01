import type Phaser from "phaser";
import type { DialogueCue, DialogueMood } from "./dialogue.ts";
import { ELVEN_SKY_GATE } from "./elven-gate.ts";

export interface MoonDeerStageState {
  active: boolean;
  startedAt: number;
  elapsed: number;
  cue: DialogueCue;
  mood: DialogueMood;
  cueAt: number;
  mirrorGivenAt: number;
  vanishAt: number;
  heroX: number;
  heroY: number;
}

function drawStarDiamond(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
) {
  g.beginPath();
  g.moveTo(cx, cy - ry);
  g.lineTo(cx + rx, cy);
  g.lineTo(cx, cy + ry);
  g.lineTo(cx - rx, cy);
  g.closePath();
}

function drawCrescentMoon(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  r: number,
  color: number,
  alpha: number,
) {
  g.fillStyle(color, alpha);
  g.beginPath();
  g.arc(cx, cy, r, Math.PI * 0.22, Math.PI * 1.78, false);
  g.arc(cx + r * 0.42, cy - r * 0.14, r * 0.78, Math.PI * 1.72, Math.PI * 0.28, true);
  g.closePath();
  g.fillPath();
}

/** Draw the Moon-Deer projection, lunar bind rings on the hero, Moon Mirror toss arc, and vanish burst. */
export function drawMoonDeerCutscene(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  clock: number,
  reduced: boolean,
  state: MoonDeerStageState | null,
) {
  g.clear();
  air.clear();
  if (!state) return;

  const vanishElapsed = state.vanishAt >= 0 ? clock - state.vanishAt : -1;
  if (!state.active && (vanishElapsed < 0 || vanishElapsed > 1.05)) return;

  const alphaScale =
    !state.active && vanishElapsed >= 0
      ? Math.max(0, 1 - vanishElapsed / 0.85)
      : 1;
  const age = Math.max(0, clock - state.startedAt);
  const enterT = Math.min(1, age / 1.15);
  const easeEnter = 1 - Math.pow(1 - enterT, 3);

  // ── 1. Silver-blue Lunar Bind Rings around Hero ───────────────────────────
  const hx = state.heroX;
  const hy = state.heroY - 28;
  if (state.active) {
    const bindPulse = reduced ? 1 : 0.86 + Math.sin(clock * 6.5) * 0.14;
    // Overhead starlight silk tethers pinning hero in place
    air.lineStyle(1.3, 0xa8e2ff, 0.34 * bindPulse);
    air.lineBetween(hx - 14, hy - 140, hx - 14, hy - 12);
    air.lineBetween(hx + 14, hy - 140, hx + 14, hy - 12);
    air.lineStyle(2.1, 0xe8f9ff, 0.26 * bindPulse);
    air.lineBetween(hx, hy - 180, hx, hy + 26);

    // Three counter-rotating elliptical lunar rings
    for (let i = 0; i < 3; i++) {
      const rx = 28 + i * 7;
      const ry = 10 + i * 4;
      const oy = hy + (i - 1) * 14;
      const phase = reduced ? i : clock * (i % 2 === 0 ? 3.2 : -2.6) + i * 2.1;
      g.lineStyle(1.9, i === 1 ? 0xfff5d4 : 0x9ad8ff, 0.86);
      g.strokeEllipse(hx, oy, rx * 2, ry * 2);
      air.lineStyle(2.8, 0x9ad8ff, 0.28 * bindPulse);
      air.strokeEllipse(hx, oy, rx * 2 + 4, ry * 2 + 2);
      const orbX = hx + Math.cos(phase) * rx;
      const orbY = oy + Math.sin(phase) * ry;
      air.fillStyle(0xffffff, 0.92);
      air.fillCircle(orbX, orbY, 2.5);
    }

    // Floor moon-seal under bound hero feet
    g.lineStyle(1.6, 0x9ad8ff, 0.72);
    g.strokeEllipse(hx, state.heroY - 3, 68, 13);
    air.fillStyle(0x8ed4ff, 0.16);
    air.fillEllipse(hx, state.heroY - 3, 56, 10);
  } else if (vanishElapsed >= 0 && vanishElapsed < 0.7) {
    // Lunar ring shatter ripple when Serena releases the bind on exit
    const k = vanishElapsed / 0.7;
    const rad = 32 + k * 76;
    air.lineStyle(2.6 * (1 - k), 0xcff2ff, 0.9 * (1 - k));
    air.strokeCircle(hx, hy, rad);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8 + k * 0.9;
      air.fillStyle(0xeaf9ff, 0.85 * (1 - k));
      air.fillCircle(hx + Math.cos(a) * rad, hy + Math.sin(a) * rad * 0.65, 2.8);
    }
  }

  // ── 2. Silver-Blue Crescent Spirit Stag (月之鹿) ──────────────────────────
  const targetX = ELVEN_SKY_GATE.x + 124;
  const startY = ELVEN_SKY_GATE.gateBaseY + 26;
  const restY = ELVEN_SKY_GATE.platformY - 34;
  const hoverBob = reduced
    ? 0
    : state.mood === "panicked"
      ? Math.sin(clock * 16) * 3.5
      : Math.sin(clock * 2.7) * 5;
  const panicLift =
    state.cue === "sister-warn" || state.mood === "panicked"
      ? -Math.min(18, Math.max(0, clock - state.cueAt) * 14)
      : 0;
  const vanishRise = vanishElapsed > 0 ? vanishElapsed * 72 : 0;
  const sx = targetX + (state.mood === "panicked" && !reduced ? Math.sin(clock * 24) * 2.5 : 0);
  const sy = startY + (restY - startY) * easeEnter + hoverBob + panicLift - vanishRise;

  if (alphaScale > 0.02) {
    const coreColor = state.mood === "tsundere" ? 0xc2ecff : 0xa4dcff;
    const trimColor = state.mood === "panicked" ? 0xffd2ee : 0xeffaff;

    // Sister morning-star flash warning beam at overhead gate
    if (state.cue === "sister-warn" || state.cue === "vanish") {
      const warnAge = Math.max(0, clock - state.cueAt);
      const warnFade = Math.max(0, 1 - warnAge / 1.4);
      if (warnFade > 0.02) {
        air.fillStyle(0xffaad8, 0.14 * warnFade);
        air.fillCircle(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.gateBaseY - 70, 120 + warnAge * 60);
        air.lineStyle(2.4, 0xffd8f0, 0.65 * warnFade);
        air.lineBetween(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.gateBaseY - 40, sx - 18, sy - 68);
      }
    }

    // Moonlit aura halo behind stag
    air.fillStyle(coreColor, 0.16 * alphaScale);
    air.fillCircle(sx, sy - 38, 66);
    air.fillStyle(0xffffff, 0.09 * alphaScale);
    air.fillCircle(sx - 6, sy - 46, 40);

    // Starlight ripple rings beneath hovering hooves
    for (let r = 0; r < 2; r++) {
      const wave = reduced ? r * 0.5 : (clock * 0.9 + r * 0.5) % 1;
      const rRx = 26 + wave * 34;
      const rRy = 6 + wave * 6;
      air.lineStyle(1.4, trimColor, (1 - wave) * 0.55 * alphaScale);
      air.strokeEllipse(sx, sy + 24, rRx * 2, rRy * 2);
    }

    // Orbiting lunar mirror shards around the Moon-Deer
    const scanning = state.cue === "mirror-scan";
    const scanPulse = scanning
      ? 0.8 + 0.2 * Math.sin(clock * 14)
      : 1;
    for (let m = 0; m < 4; m++) {
      const ma = (reduced ? 0 : clock * (scanning ? 2.8 : 1.4)) + (m * Math.PI) / 2;
      const orbitRx = scanning ? 66 : 58;
      const orbitRy = scanning ? 22 : 18;
      const mx = sx + Math.cos(ma) * orbitRx;
      const my = sy - 36 + Math.sin(ma) * orbitRy;
      if (scanning) {
        air.fillStyle(0xb6f2ff, 0.36 * alphaScale * scanPulse);
        air.fillCircle(mx, my, 12);
      }
      g.fillStyle(scanning ? 0xe0faff : 0xbceeff, (scanning ? 0.85 : 0.52) * alphaScale);
      drawStarDiamond(g, mx, my, scanning ? 5.5 : 4.5, scanning ? 9.5 : 8);
      g.fillPath();
      g.lineStyle(1, 0xffffff, 0.85 * alphaScale);
      g.strokePath();
    }

    // Flowing luminous starlight tail (rightward behind stag facing left)
    const tailWave = reduced ? 0 : Math.sin(clock * 4.2) * 6;
    air.fillStyle(coreColor, 0.42 * alphaScale);
    air.beginPath();
    air.moveTo(sx + 26, sy - 26);
    air.lineTo(sx + 58, sy - 14 + tailWave);
    air.lineTo(sx + 74, sy + 2 - tailWave * 0.6);
    air.lineTo(sx + 44, sy + 6);
    air.closePath();
    air.fillPath();

    // Slender hovering legs (4 limbs, forward graceful prance)
    g.lineStyle(3.2, 0x9ed8ff, 0.86 * alphaScale);
    const prance = reduced ? 0 : Math.sin(clock * 4.5) * 4;
    // Back legs
    g.lineBetween(sx + 18, sy - 12, sx + 28, sy + 4);
    g.lineBetween(sx + 28, sy + 4, sx + 22, sy + 18);
    g.lineBetween(sx + 10, sy - 12, sx + 16, sy + 3);
    g.lineBetween(sx + 16, sy + 3, sx + 9, sy + 16);
    // Front legs
    g.lineBetween(sx - 18, sy - 14, sx - 28, sy + 2 - prance * 0.5);
    g.lineBetween(sx - 28, sy + 2 - prance * 0.5, sx - 22, sy + 17 - prance);
    g.lineBetween(sx - 10, sy - 14, sx - 16, sy + 4 + prance * 0.3);
    g.lineBetween(sx - 16, sy + 4 + prance * 0.3, sx - 12, sy + 18 + prance * 0.4);

    // Torso (translucent royal spirit stag body)
    g.fillStyle(0x285886, 0.82 * alphaScale);
    g.beginPath();
    g.moveTo(sx - 24, sy - 24);
    g.lineTo(sx + 24, sy - 28);
    g.lineTo(sx + 30, sy - 14);
    g.lineTo(sx + 16, sy - 8);
    g.lineTo(sx - 18, sy - 8);
    g.lineTo(sx - 26, sy - 15);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.8, trimColor, 0.9 * alphaScale);
    g.strokePath();

    // Arched neck & radiant chest crest
    g.fillStyle(0x3a76a8, 0.86 * alphaScale);
    g.beginPath();
    g.moveTo(sx - 24, sy - 16);
    g.lineTo(sx - 30, sy - 54);
    g.lineTo(sx - 16, sy - 54);
    g.lineTo(sx - 10, sy - 20);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.7, trimColor, 0.92 * alphaScale);
    g.strokePath();

    // Head facing left toward hero
    const headTilt = state.mood === "smug" ? -3 : state.mood === "annoyed" ? 2 : 0;
    const headX = sx - 26;
    const headY = sy - 58 + headTilt;
    g.fillStyle(0x4b8ec2, 0.92 * alphaScale);
    g.beginPath();
    g.moveTo(headX + 10, headY - 9);
    g.lineTo(headX - 4, headY - 12);
    g.lineTo(headX - 20, headY - 2);
    g.lineTo(headX - 18, headY + 5);
    g.lineTo(headX + 4, headY + 6);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.7, 0xf2fbff, 0.95 * alphaScale);
    g.strokePath();

    // Ear & glowing cyan eye
    g.fillStyle(0x88ccf8, 0.88 * alphaScale);
    g.fillTriangle(headX + 4, headY - 8, headX + 18, headY - 17, headX + 12, headY - 4);
    g.fillStyle(state.mood === "panicked" ? 0xffffff : 0xb2f8ff, alphaScale);
    g.fillCircle(headX - 7, headY - 4, state.mood === "panicked" ? 3 : 2.3);
    if (state.mood === "tsundere") {
      air.fillStyle(0xff9cd4, 0.45 * alphaScale);
      air.fillEllipse(headX - 5, headY + 1, 8, 4);
    }

    // Twin branching lunar crystal antlers cradling a glowing crescent moon
    g.lineStyle(2.4, 0xe8f9ff, 0.95 * alphaScale);
    // Main left-back branch
    g.lineBetween(headX + 2, headY - 10, headX + 10, headY - 34);
    g.lineBetween(headX + 10, headY - 34, headX + 24, headY - 52);
    g.lineBetween(headX + 10, headY - 34, headX - 2, headY - 48);
    // Forward branch
    g.lineBetween(headX - 2, headY - 11, headX - 6, headY - 30);
    g.lineBetween(headX - 6, headY - 30, headX - 16, headY - 44);
    g.lineBetween(headX - 6, headY - 30, headX + 4, headY - 42);

    // Suspended Crescent Moon above antlers
    drawCrescentMoon(air, headX + 4, headY - 56, 11, 0xf6fcff, 0.95 * alphaScale);
    air.fillStyle(0xfff5c6, (scanning ? 0.68 : 0.42) * alphaScale);
    air.fillCircle(headX + 4, headY - 56, scanning ? 21 : 15);

    // ── Lunar Mirror Scan Beam & Curtain over Bound Hero ─────────────────────
    if (scanning && state.active) {
      const scanAge = Math.max(0, clock - state.cueAt);
      const beamX = headX + 4;
      const beamY = headY - 56;
      const haloY = hy - 58;
      // Overhead projection beam & glowing crescent lens above hero
      air.lineStyle(2.2, 0xc8f4ff, 0.72 * alphaScale);
      air.lineBetween(beamX, beamY, hx, haloY);
      air.lineStyle(6, 0x9ad8ff, 0.16 * alphaScale);
      air.lineBetween(beamX, beamY, hx, haloY);
      air.fillStyle(0xd8f8ff, 0.22 * alphaScale);
      air.fillEllipse(hx, haloY, 64, 14);
      air.lineStyle(1.6, 0xffffff, 0.78 * alphaScale);
      air.strokeEllipse(hx, haloY, 64, 14);

      // Vertical translucent scan cone + sweeping horizontal lunar scan curtain
      const sweep = reduced ? 0.5 : 0.5 - 0.5 * Math.cos(scanAge * 4.2);
      const scanY = hy - 52 + sweep * 76;
      air.fillStyle(0x9ad8ff, 0.11 * alphaScale);
      air.fillRect(hx - 30, hy - 54, 60, 80);
      air.lineStyle(3, 0xe8fbff, 0.92 * alphaScale);
      air.lineBetween(hx - 34, scanY, hx + 34, scanY);
      air.lineStyle(7, 0x8ad4ff, 0.28 * alphaScale);
      air.lineBetween(hx - 36, scanY, hx + 36, scanY);
      if (!reduced) {
        for (let s = 0; s < 6; s++) {
          const mx = hx - 24 + s * 9.6;
          const my = scanY + Math.sin(clock * 8 + s * 1.4) * 5;
          air.fillStyle(0xffffff, 0.82 * alphaScale);
          air.fillCircle(mx, my, 1.6);
        }
      }
    }
  }

  // Vanish scatter motes when Moon-Deer dissolves
  if (!state.active && vanishElapsed >= 0 && vanishElapsed < 1.0) {
    const t = vanishElapsed;
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI * 2) / 18 + i * 0.37;
      const dist = 16 + t * (70 + (i % 5) * 26);
      const px = sx - 10 + Math.cos(a) * dist;
      const py = sy - 38 + Math.sin(a) * dist * 0.72 - t * 38;
      air.fillStyle(i % 3 === 0 ? 0xfff4c4 : 0xa8e4ff, (1 - t) * 0.9);
      air.fillCircle(px, py, i % 4 === 0 ? 3.5 : 2.2);
    }
  }

  // ── 3. Bestowed Moon Mirror Arc (from Stag to Hero) ────────────────────────
  if (state.mirrorGivenAt >= 0) {
    const mAge = clock - state.mirrorGivenAt;
    if (mAge >= 0 && mAge <= 1.25) {
      const k = Math.min(1, mAge / 0.85);
      const arcX = sx - 26 + (hx - (sx - 26)) * k;
      const arcY =
        sy - 54 + (hy - 6 - (sy - 54)) * k - Math.sin(k * Math.PI) * 92;
      const arrivalFade = mAge > 0.85 ? Math.max(0, 1 - (mAge - 0.85) / 0.4) : 1;
      air.fillStyle(0xa8e6ff, 0.36 * arrivalFade);
      air.fillCircle(arcX, arcY, 22);
      g.fillStyle(0x285686, 0.95 * arrivalFade);
      g.fillEllipse(arcX, arcY, 16, 22);
      g.lineStyle(2.2, 0xf2fbff, arrivalFade);
      g.strokeEllipse(arcX, arcY, 16, 22);
      drawCrescentMoon(g, arcX, arcY, 6, 0xfff5c8, arrivalFade);
      if (mAge >= 0.82 && mAge <= 1.25) {
        const ring = (mAge - 0.82) / 0.43;
        air.lineStyle(2.2 * (1 - ring), 0xc8f2ff, 0.95 * (1 - ring));
        air.strokeCircle(hx, hy - 6, 16 + ring * 52);
      }
    }
  }
}
