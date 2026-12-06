import type Phaser from "phaser";
import {
  CHIME_BELL_LIFETIME,
  CHIME_BELL_MAX,
  CHIME_BELL_RING_WINDOW,
  CHIME_UPDRAFT_DURATION,
  CHIME_UPDRAFT_HEIGHT,
  CHIME_UPDRAFT_LIFT,
  CHIME_UPDRAFT_WIDTH,
} from "../ai/chime-sylph.ts";
import { clamp, type Enemy } from "../ai/types.ts";

export interface ChimeBell {
  id: string;
  x: number;
  y: number;
  floor: number;
  born: number;
  expiresAt: number;
  state: "hostile" | "resonating" | "detonated";
  sourceId: string;
  rungAt: number;
  chordRingAt: number;
  chordRadius: number;
  hitPlayer?: boolean;
}

export interface ChimeUpdraft {
  id: string;
  x: number;
  floor: number;
  w: number;
  h: number;
  lift: number;
  born: number;
  expiresAt: number;
}

export interface ChimePulse {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  born: number;
  expiresAt: number;
  wingBreak: boolean;
}

export interface ChimeRingResult {
  damage: number;
  wingBreak: boolean;
}

/** Spawn two suspended resonance chime bells on opposite aerial flanks, capped at CHIME_BELL_MAX hostile bells. */
export function spawnChimeBells(
  list: ChimeBell[],
  centerX: number,
  floor: number,
  now: number,
  sourceId: string,
  bounds: { left: number; right: number },
  nextId: () => string,
): ChimeBell[] {
  const specs = [
    { dx: -115, dy: 132 },
    { dx: 115, dy: 164 },
  ];
  const created: ChimeBell[] = [];
  for (const s of specs) {
    const hostile = list.filter((b) => b.state === "hostile");
    if (hostile.length >= CHIME_BELL_MAX) {
      const oldest = hostile.reduce((a, b) => (a.born <= b.born ? a : b));
      const idx = list.indexOf(oldest);
      if (idx >= 0) list.splice(idx, 1);
    }
    const bell: ChimeBell = {
      id: nextId(),
      x: clamp(centerX + s.dx, bounds.left + 64, bounds.right - 64),
      y: floor - s.dy,
      floor,
      born: now,
      expiresAt: now + CHIME_BELL_LIFETIME,
      state: "hostile",
      sourceId,
      rungAt: -999,
      chordRingAt: -999,
      chordRadius: 148,
    };
    list.push(bell);
    created.push(bell);
  }
  return created;
}

/** Ring a hostile bell: triggers resonance damage or 2-hit / chord-interrupt wing break. */
export function ringChimeBell(
  bell: ChimeBell,
  sylph: Enemy | undefined,
  now: number,
): ChimeRingResult {
  if (bell.state !== "hostile") return { damage: 0, wingBreak: false };
  bell.state = "resonating";
  bell.rungAt = now;
  bell.expiresAt = now + 1.15;
  const interruptingChord = Boolean(
    sylph && sylph.phase === "windup" && sylph.chimeSkill === "chord",
  );
  const chaining = Boolean(
    sylph &&
    sylph.chimeResonanceAt !== undefined &&
    now - sylph.chimeResonanceAt <= CHIME_BELL_RING_WINDOW &&
    (sylph.chimeResonanceCount ?? 0) >= 1,
  );
  const wingBreak = interruptingChord || chaining;
  if (sylph) {
    sylph.chimeResonanceAt = now;
    sylph.chimeResonanceCount = wingBreak ? 0 : 1;
  }
  return { damage: wingBreak ? 2 : 1, wingBreak };
}

/** Spawn a temporary dive-trail updraft wind column capped to 2 active columns. */
export function spawnChimeUpdraft(
  list: ChimeUpdraft[],
  x: number,
  floor: number,
  now: number,
  nextId: () => string,
): ChimeUpdraft {
  if (list.length >= 2) list.shift();
  const updraft: ChimeUpdraft = {
    id: nextId(),
    x,
    floor,
    w: CHIME_UPDRAFT_WIDTH,
    h: CHIME_UPDRAFT_HEIGHT,
    lift: CHIME_UPDRAFT_LIFT,
    born: now,
    expiresAt: now + CHIME_UPDRAFT_DURATION,
  };
  list.push(updraft);
  return updraft;
}

/** Sample active chime updraft lift for the hero at `(x, feetY)`. */
export function sampleChimeUpdrafts(
  list: readonly ChimeUpdraft[],
  x: number,
  feetY: number,
  now: number,
): { x: number; lift: number } {
  let maxLift = 0;
  for (const u of list) {
    if (now >= u.expiresAt) continue;
    const left = u.x - u.w * 0.5;
    const right = u.x + u.w * 0.5;
    const top = u.floor - u.h;
    if (x >= left && x <= right && feetY > top && feetY <= u.floor + 8) {
      const edge = Math.min(1, (x - left) / 26, (right - x) / 26);
      const fade = Math.min(1, Math.max(0.35, (u.expiresAt - now) / 0.6));
      maxLift = Math.max(maxLift, u.lift * edge * fade);
    }
  }
  return { x: 0, lift: maxLift };
}

/** Convert all hostile bells into detonated harmonic rings and return explosion centers. */
export function detonateHostileChimeBells(
  list: ChimeBell[],
  now: number,
): { x: number; y: number; radius: number }[] {
  const bursts: { x: number; y: number; radius: number }[] = [];
  for (const b of list) {
    if (b.state !== "hostile") continue;
    b.state = "detonated";
    b.chordRingAt = now;
    b.expiresAt = now + 0.55;
    bursts.push({ x: b.x, y: b.y, radius: b.chordRadius });
  }
  return bursts;
}

export function stepChimeEntities(
  bells: ChimeBell[],
  updrafts: ChimeUpdraft[],
  pulses: ChimePulse[],
  now: number,
) {
  for (let i = bells.length - 1; i >= 0; i--) {
    if (now >= bells[i].expiresAt) bells.splice(i, 1);
  }
  for (let i = updrafts.length - 1; i >= 0; i--) {
    if (now >= updrafts[i].expiresAt) updrafts.splice(i, 1);
  }
  for (let i = pulses.length - 1; i >= 0; i--) {
    if (now >= pulses[i].expiresAt) pulses.splice(i, 1);
  }
}

export function drawChimeEntities(
  cg: Phaser.GameObjects.Graphics,
  bells: readonly ChimeBell[] | undefined,
  updrafts: readonly ChimeUpdraft[] | undefined,
  pulses: readonly ChimePulse[] | undefined,
  clock: number,
  reduced: boolean,
  sylphChordWarn = false,
) {
  if (updrafts) {
    for (const u of updrafts) {
      const rem = Math.max(0, Math.min(1, (u.expiresAt - clock) / 0.7));
      const halfW = u.w * 0.5;
      const top = u.floor - u.h;
      cg.fillStyle(0x7be0b4, 0.1 * rem);
      cg.fillRect(u.x - halfW, top, u.w, u.h);
      cg.lineStyle(2, 0xbcf6c8, 0.45 * rem);
      cg.lineBetween(u.x - halfW, u.floor, u.x - halfW, top + 24);
      cg.lineBetween(u.x + halfW, u.floor, u.x + halfW, top + 24);
      cg.fillStyle(0xf5e29b, 0.16 * rem);
      cg.fillEllipse(u.x, u.floor - 3, u.w * 0.92, 16);
      const streaks = reduced ? 3 : 5;
      for (let i = 0; i < streaks; i++) {
        const phase = (((clock * 1.45 + i / streaks) % 1) + 1) % 1;
        const cy = u.floor - phase * (u.h - 28);
        const cx = u.x + (i % 2 === 0 ? -1 : 1) * (16 + ((i * 19) % 34));
        cg.lineStyle(
          2.2,
          i % 2 === 0 ? 0xaefad4 : 0xffe99a,
          0.75 * rem * (1 - phase * 0.5),
        );
        cg.lineBetween(cx - 8, cy + 7, cx, cy);
        cg.lineBetween(cx, cy, cx + 8, cy + 7);
      }
    }
  }
  if (bells) {
    for (const b of bells) {
      if (b.state === "detonated") {
        const p = Math.max(0, Math.min(1, (clock - b.chordRingAt) / 0.55));
        const r = 24 + p * (b.chordRadius - 24);
        const alpha = 1 - p;
        cg.fillStyle(0xff8c66, 0.24 * alpha);
        cg.fillCircle(b.x, b.y, r * 0.88);
        cg.lineStyle(3.2, 0xffe49e, 0.92 * alpha);
        cg.strokeCircle(b.x, b.y, r);
        continue;
      }
      const resonating = b.state === "resonating";
      const age = clock - b.rungAt;
      const pulseR = resonating ? 18 + Math.min(1, age / 0.5) * 64 : 0;
      const sway = reduced
        ? 0
        : Math.sin(clock * (resonating ? 18 : 3.2) + b.x * 0.05) *
          (resonating ? 0.24 : 0.07);
      const glowColor = resonating
        ? 0xa4ffd8
        : sylphChordWarn
          ? 0xff9368
          : 0xffe394;
      cg.fillStyle(glowColor, resonating ? 0.28 : sylphChordWarn ? 0.24 : 0.14);
      cg.fillCircle(b.x, b.y, resonating ? 34 : 28);
      cg.lineStyle(
        sylphChordWarn && !resonating ? 2.6 : 1.8,
        glowColor,
        resonating ? 0.92 : 0.7,
      );
      cg.strokeCircle(b.x, b.y, resonating ? 30 : 25);
      if (resonating && age < 0.65) {
        cg.lineStyle(3, 0xb8ffe2, Math.max(0, 1 - age / 0.65));
        cg.strokeCircle(b.x, b.y, pulseR);
      }
      // Crown hook + flared brass-jade chime bell + swinging clapper
      cg.lineStyle(2, 0xf6de93, 0.85);
      cg.strokeCircle(b.x, b.y - 20, 4);
      const tilt = sway * 16;
      cg.fillStyle(resonating ? 0x7ae8bf : 0xdcb463, 0.95);
      cg.fillTriangle(
        b.x,
        b.y - 17,
        b.x - 16 + tilt * 0.4,
        b.y + 12,
        b.x + 16 + tilt * 0.4,
        b.y + 12,
      );
      cg.fillStyle(0x164a46, 0.92);
      cg.fillEllipse(b.x + tilt * 0.4, b.y + 12, 30, 8);
      cg.lineStyle(2.2, 0xfff0be, 0.94);
      cg.strokeEllipse(b.x + tilt * 0.4, b.y + 12, 30, 8);
      cg.fillStyle(0xfdf2b8, 0.98);
      cg.fillCircle(b.x + tilt, b.y + 18, 4.2);
    }
  }
  if (pulses) {
    for (const pl of pulses) {
      const rem = Math.max(0, Math.min(1, (pl.expiresAt - clock) / 0.35));
      cg.lineStyle(
        pl.wingBreak ? 8 : 5,
        pl.wingBreak ? 0xffeb9c : 0x7ff5cc,
        0.35 * rem,
      );
      cg.lineBetween(pl.fromX, pl.fromY, pl.toX, pl.toY);
      cg.lineStyle(pl.wingBreak ? 3.2 : 2, 0xf6fff7, 0.96 * rem);
      cg.lineBetween(pl.fromX, pl.fromY, pl.toX, pl.toY);
      if (pl.wingBreak) {
        cg.lineStyle(3, 0xffec9c, 0.9 * rem);
        cg.strokeCircle(pl.toX, pl.toY, 44 * (1.2 - rem * 0.4));
      }
    }
  }
}
