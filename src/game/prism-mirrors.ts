import type Phaser from "phaser";
import { PRISM_MIRROR_LIFETIME, PRISM_MIRROR_MAX } from "../ai/prism-weaver.ts";
import { clamp } from "../ai/types.ts";

export interface PrismPoint {
  x: number;
  y: number;
}

export interface PrismMirror {
  id: string;
  x: number;
  y: number;
  floor: number;
  born: number;
  expiresAt: number;
  state: "hostile" | "reflected";
  sourceId: string;
  flippedAt: number;
  hitFlashAt: number;
}

export interface PrismBeamEffect {
  id: string;
  points: PrismPoint[];
  born: number;
  expiresAt: number;
  kind: "hostile" | "single-reflect" | "double-reflect" | "parry-reflect";
}

export interface PrismPreviewBeam {
  points: PrismPoint[];
  progress: number;
  hitsWeaver: boolean;
  reflectedCount: number;
}

export interface PrismBeamPathResult {
  points: PrismPoint[];
  reflectedCount: number;
  hitsWeaver: boolean;
}

/** Deploy 1 or 2 interactive floating prism mirrors clamped in bounds, capped at PRISM_MIRROR_MAX. */
export function spawnPrismMirrors(
  list: PrismMirror[],
  centerX: number,
  floor: number,
  count: number,
  now: number,
  sourceId: string,
  bounds: { left: number; right: number },
  nextId: () => string,
): PrismMirror[] {
  const specs =
    count >= 2
      ? [
          { dx: -110, dy: 72 },
          { dx: 110, dy: 112 },
        ]
      : [{ dx: 0, dy: 82 }];
  const created: PrismMirror[] = [];
  for (const s of specs) {
    if (list.length >= PRISM_MIRROR_MAX) {
      const oldest = list.reduce((a, b) => (a.born <= b.born ? a : b));
      const idx = list.indexOf(oldest);
      if (idx >= 0) list.splice(idx, 1);
    }
    const mirror: PrismMirror = {
      id: nextId(),
      x: clamp(centerX + s.dx, bounds.left + 64, bounds.right - 64),
      y: floor - s.dy,
      floor,
      born: now,
      expiresAt: now + PRISM_MIRROR_LIFETIME,
      state: "hostile",
      sourceId,
      flippedAt: -999,
      hitFlashAt: -999,
    };
    list.push(mirror);
    created.push(mirror);
  }
  return created;
}

/** Slash-flip a hostile mirror into a Weaver-targeting reflection state. */
export function flipPrismMirror(mirror: PrismMirror, now: number): boolean {
  if (mirror.state !== "hostile") return false;
  mirror.state = "reflected";
  mirror.flippedAt = now;
  mirror.hitFlashAt = now;
  mirror.expiresAt = Math.max(mirror.expiresAt, now + 4.5);
  return true;
}

/** Route the Prism Beam from source through active mirrors to either the target or back into the Weaver. */
export function computePrismBeamPath(
  source: PrismPoint,
  mirrors: readonly PrismMirror[],
  target: PrismPoint,
): PrismBeamPathResult {
  const sorted = [...mirrors].sort(
    (a, b) =>
      Math.hypot(a.x - source.x, a.y - source.y) -
      Math.hypot(b.x - source.x, b.y - source.y),
  );
  const reflected = sorted.filter((m) => m.state === "reflected");
  if (reflected.length >= 2) {
    return {
      points: [
        source,
        { x: reflected[0].x, y: reflected[0].y },
        { x: reflected[1].x, y: reflected[1].y },
        source,
      ],
      reflectedCount: 2,
      hitsWeaver: true,
    };
  }
  if (reflected.length === 1) {
    const firstIdx = sorted.indexOf(reflected[0]);
    const chain = sorted
      .slice(0, firstIdx + 1)
      .map((m) => ({ x: m.x, y: m.y }));
    return {
      points: [source, ...chain, source],
      reflectedCount: 1,
      hitsWeaver: true,
    };
  }
  return {
    points: [source, ...sorted.map((m) => ({ x: m.x, y: m.y })), target],
    reflectedCount: 0,
    hitsWeaver: false,
  };
}

export function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-6) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function beamHitsPoint(
  points: readonly PrismPoint[],
  px: number,
  py: number,
  radius: number,
): boolean {
  for (let i = 0; i < points.length - 1; i++) {
    if (
      pointToSegmentDist(
        px,
        py,
        points[i].x,
        points[i].y,
        points[i + 1].x,
        points[i + 1].y,
      ) <= radius
    ) {
      return true;
    }
  }
  return false;
}

export function stepPrismEntities(
  mirrors: PrismMirror[],
  beams: PrismBeamEffect[],
  now: number,
) {
  for (let i = mirrors.length - 1; i >= 0; i--) {
    if (now >= mirrors[i].expiresAt) mirrors.splice(i, 1);
  }
  for (let i = beams.length - 1; i >= 0; i--) {
    if (now >= beams[i].expiresAt) beams.splice(i, 1);
  }
}

export function drawPrismEntities(
  cg: Phaser.GameObjects.Graphics,
  mirrors: readonly PrismMirror[] | undefined,
  beams: readonly PrismBeamEffect[] | undefined,
  previewBeams: readonly PrismPreviewBeam[] | undefined,
  clock: number,
  reduced: boolean,
) {
  if (previewBeams) {
    for (const pb of previewBeams) {
      const colOuter = pb.hitsWeaver ? 0xffe48a : 0xff5a8a;
      const colInner = pb.hitsWeaver ? 0xffffff : 0xffe4f0;
      const alpha = 0.35 + pb.progress * 0.55;
      for (let i = 0; i < pb.points.length - 1; i++) {
        const a = pb.points[i];
        const b = pb.points[i + 1];
        cg.lineStyle(pb.hitsWeaver ? 7 : 5, colOuter, alpha * 0.35);
        cg.lineBetween(a.x, a.y, b.x, b.y);
        cg.lineStyle(1.8 + pb.progress * 1.4, colInner, alpha);
        cg.lineBetween(a.x, a.y, b.x, b.y);
      }
      const last = pb.points[pb.points.length - 1];
      if (last) {
        cg.lineStyle(2, colOuter, alpha);
        cg.strokeCircle(last.x, last.y, 12 + (1 - pb.progress) * 14);
      }
    }
  }

  if (mirrors) {
    for (const m of mirrors) {
      const refl = m.state === "reflected";
      const bob = reduced ? 0 : Math.sin(clock * 3.1 + m.x * 0.04) * 3.5;
      const my = m.y + bob;
      const auraCol = refl ? 0xffe48a : 0x8ef0ff;
      const coreCol = refl ? 0xfff6cf : 0xb8f6ff;
      const flash = Math.max(0, 1 - (clock - m.hitFlashAt) / 0.25);

      cg.fillStyle(auraCol, (refl ? 0.28 : 0.16) + flash * 0.25);
      cg.fillCircle(m.x, my, refl ? 30 : 25);
      cg.lineStyle(refl ? 2.4 : 1.6, auraCol, refl ? 0.92 : 0.72);
      cg.strokeCircle(m.x, my, refl ? 28 : 22);

      // Faceted diamond crystal mirror
      cg.fillStyle(refl ? 0x544a22 : 0x163d4d, 0.92);
      cg.beginPath();
      cg.moveTo(m.x, my - 22);
      cg.lineTo(m.x + 15, my);
      cg.lineTo(m.x, my + 22);
      cg.lineTo(m.x - 15, my);
      cg.closePath();
      cg.fillPath();

      cg.lineStyle(2.4, coreCol, 0.96);
      cg.strokePath();

      cg.fillStyle(refl ? 0xffeb9e : 0x9bf4ff, 0.48);
      cg.fillTriangle(m.x, my - 18, m.x + 10, my, m.x - 4, my + 4);
      cg.fillStyle(0xffffff, 0.95);
      cg.fillCircle(m.x, my, refl ? 4.2 : 3);
    }
  }

  if (beams) {
    for (const beam of beams) {
      const rem = Math.max(0, Math.min(1, (beam.expiresAt - clock) / 0.28));
      const wide = beam.kind === "double-reflect" ? 18 : 11;
      const outer =
        beam.kind === "hostile"
          ? 0xff4978
          : beam.kind === "double-reflect"
            ? 0xffe478
            : 0x9ef8ff;
      const mid =
        beam.kind === "double-reflect"
          ? 0xfff4ba
          : beam.kind === "hostile"
            ? 0xffa6c4
            : 0xe4ffff;
      for (let i = 0; i < beam.points.length - 1; i++) {
        const a = beam.points[i];
        const b = beam.points[i + 1];
        cg.lineStyle(wide, outer, 0.38 * rem);
        cg.lineBetween(a.x, a.y, b.x, b.y);
        cg.lineStyle(wide * 0.52, mid, 0.78 * rem);
        cg.lineBetween(a.x, a.y, b.x, b.y);
        cg.lineStyle(2.6, 0xffffff, 0.98 * rem);
        cg.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (let i = 1; i < beam.points.length; i++) {
        const p = beam.points[i];
        cg.fillStyle(outer, 0.4 * rem);
        cg.fillCircle(
          p.x,
          p.y,
          beam.kind === "double-reflect" ? 22 * rem : 14 * rem,
        );
      }
    }
  }
}
