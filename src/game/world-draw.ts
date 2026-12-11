import type Phaser from "phaser";
import type { DewGuardian } from "../boss.ts";
import type { BossId } from "../content/bosses.ts";
import { drawMonument } from "../entities.ts";
import { t, tRoomName } from "../i18n/index.ts";
import {
  combatProps,
  GROUND_Y,
  groundPits,
  memories,
  prisms,
  ROOM_WIDTH,
  rooms,
  springPads,
  stones,
  type Encounter,
} from "../level.ts";
import type { Save } from "../state.ts";
import {
  drawBead,
  drawBossBarrier,
  drawCombatProp,
  drawEncounterSeal,
  drawGroundPit,
  drawMemory,
  drawPortal,
  drawPrism,
  drawRoomGate,
  drawSpringPad,
} from "../world-props-art.ts";
import {
  isInOutland,
  OUTLAND_ENTRY,
  outlandMemories,
  RIFT_GATE_SURFACE,
} from "../outland-level.ts";
import { drawRiftGatePortal } from "../outland-theme.ts";

export interface WorldDrawContext {
  camScrollX: number;
  viewW: number;
  clock: number;
  reduced: boolean;
  x: number;
  y?: number;
  training: boolean;
  save: Pick<Save, "stones" | "lenses" | "angles" | "outlandGateUnlocked">;
  gateOpen: (room: number) => boolean;
  lockedEncounter?: Encounter;
  bosses: readonly DewGuardian[];
  bossCleared: (id: BossId) => boolean;
  beads: ReadonlyArray<{ id: string; x: number; y: number }>;
  collected: ReadonlySet<string>;
  springAt: ReadonlyMap<string, number>;
  brokenProps: ReadonlySet<string>;
  worldText: (
    text: string,
    x: number,
    y: number,
    size: number,
    color: number,
  ) => void;
}

/** Render world interactables, gates, seals, landmarks, pickups, and ambient dust. */
export function drawWorldInteractables(
  g: Phaser.GameObjects.Graphics,
  ctx: WorldDrawContext,
) {
  const { camScrollX, viewW, clock, reduced, save } = ctx;
  if (ctx.training && ctx.x < 1100) {
    ctx.worldText(t("world.trainTitle"), 470, 858, 13, 0xe5e9bd);
    ctx.worldText(t("world.trainSub"), 500, 880, 11, 0xb7d8bf);
  }
  if (save.stones.length === 3) {
    g.lineStyle(3, 0xf9e8ac, 0.55);
    for (let i = 0; i < stones.length - 1; i++)
      g.lineBetween(
        stones[i].x,
        stones[i].y - 75,
        stones[i + 1].x,
        stones[i + 1].y - 75,
      );
    g.fillStyle(0xf5e6ab, 0.045);
    g.fillRect(stones[0].x, GROUND_Y - 130, stones[2].x - stones[0].x, 110);
  }
  for (const room of rooms) {
    if (room.x + ROOM_WIDTH < camScrollX || room.x > camScrollX + viewW)
      continue;
    const i = rooms.indexOf(room),
      open = ctx.gateOpen(i);
    ctx.worldText(tRoomName(i), room.x + 85, GROUND_Y - 210, 15, 0xdde3b6);
    drawRoomGate(g, room.gate, GROUND_Y, open, clock, reduced);
  }
  const seal = ctx.lockedEncounter;
  if (seal) {
    const left = seal.x - seal.width / 2 + 32,
      right = seal.x + seal.width / 2 - 32;
    drawEncounterSeal(g, left, right, seal.y, clock, reduced, seal.room >= 6);
  }
  const riftUnlocked = save.outlandGateUnlocked === true;
  if (
    RIFT_GATE_SURFACE.x >= camScrollX - 180 &&
    RIFT_GATE_SURFACE.x <= camScrollX + viewW + 180
  ) {
    const nearGate =
      Math.abs(ctx.x - RIFT_GATE_SURFACE.x) < 110 &&
      Math.abs((ctx.y ?? GROUND_Y) - RIFT_GATE_SURFACE.y) < 95;
    drawRiftGatePortal(
      g,
      RIFT_GATE_SURFACE.x,
      RIFT_GATE_SURFACE.y,
      clock,
      riftUnlocked,
      nearGate,
      false,
      reduced,
    );
    if (riftUnlocked) {
      ctx.worldText(
        t("world.outlandRiftGate"),
        RIFT_GATE_SURFACE.x - 42,
        RIFT_GATE_SURFACE.y - 156,
        12,
        0xf2a6ff,
      );
    }
  }
  if (
    OUTLAND_ENTRY.x >= camScrollX - 180 &&
    OUTLAND_ENTRY.x <= camScrollX + viewW + 180
  ) {
    const nearReturn =
      Math.abs(ctx.x - OUTLAND_ENTRY.x) < 110 &&
      Math.abs((ctx.y ?? GROUND_Y) - OUTLAND_ENTRY.y) < 95;
    drawRiftGatePortal(
      g,
      OUTLAND_ENTRY.x,
      OUTLAND_ENTRY.y,
      clock,
      true,
      nearReturn,
      true,
      reduced,
    );
    ctx.worldText(
      t("world.returnBridgeGate"),
      OUTLAND_ENTRY.x - 46,
      OUTLAND_ENTRY.y - 156,
      12,
      0xb5f4ff,
    );
  }
  const bossArenas = [
    ...new Set(
      ctx.bosses
        .filter((b) => b.hp > 0 && b.phase !== "sleep")
        .map((b) => b.arena),
    ),
  ];
  for (const a of bossArenas) {
    if (Math.abs(ctx.x - a.x) > 1600) continue;
    drawBossBarrier(g, a.left, a.right, GROUND_Y, clock, reduced);
  }
  for (const prism of prisms) {
    if (prism.x < camScrollX - 200 || prism.x > camScrollX + viewW + 200)
      continue;
    const active = save.lenses.includes(prism.id),
      ready =
        prism.order === 0 ||
        save.lenses.includes(`lens-${prism.room}-${prism.order - 1}`);
    const px = prism.x,
      py = prism.y;
    drawPrism(
      g,
      px,
      py,
      prism.order,
      prism.mechanic,
      active,
      ready,
      save.angles[prism.id] ?? 0,
      prism.direction,
      clock,
      reduced,
    );
    ctx.worldText(`${prism.order + 1}`, px - 4, py - 120, 12, 0xe0deac);
    if (active && prism.order < 3) {
      const other = prisms.find(
        (p) => p.room === prism.room && p.order === prism.order + 1,
      )!;
      g.lineStyle(2, 0xf0dda1, 0.45);
      g.lineBetween(px, py - 67, other.x, other.y - 67);
      g.fillStyle(0xf1e3aa, 0.04);
      g.fillTriangle(px, py - 73, other.x, other.y - 73, other.x, other.y - 50);
    }
    if (active && prism.order === 3) {
      g.lineStyle(1, 0xcce9c5, 0.4);
      g.lineBetween(px, py - 67, rooms[prism.room].gate, 160);
    }
  }
  for (const pit of groundPits) {
    if (pit.right < camScrollX - 120 || pit.left > camScrollX + viewW + 120)
      continue;
    drawGroundPit(g, pit.left, pit.right, GROUND_Y, clock, reduced, pit.room);
  }
  const act1Ready = save.stones.includes(0) || ctx.bossCleared("dew-crown");
  for (const portal of [
    {
      x: 3600,
      ready: act1Ready,
      title: act1Ready ? t("world.dawnGateOpen") : t("world.dawnGateClosed"),
    },
    ...(act1Ready
      ? [{ x: 12080, ready: true, title: t("world.courtyardReturn") }]
      : []),
  ]) {
    if (portal.x < camScrollX - 180 || portal.x > camScrollX + viewW + 180)
      continue;
    const px = portal.x;
    drawPortal(g, px, GROUND_Y, portal.ready, clock, reduced);
    ctx.worldText(
      portal.title,
      px - (portal.ready ? 32 : 44),
      GROUND_Y - 148,
      12,
      portal.ready ? 0xf2e4ad : 0x9ab8a8,
    );
  }
  for (const m of [...memories, ...outlandMemories]) {
    if (m.x < camScrollX - 80 || m.x > camScrollX + viewW + 80) continue;
    drawMemory(g, m.x, m.y, clock, reduced);
  }
  stones.forEach((s, i) => {
    const active = save.stones.includes(i);
    drawMonument(g, s.x, s.y, active, i, clock, reduced);
    ctx.worldText(`0${i + 1}`, s.x - 9, s.y - 121, 12, 0xd6d9af);
  });
  ctx.beads.forEach((b) => {
    if (b.x < camScrollX - 50 || b.x > camScrollX + viewW + 50) return;
    if (ctx.collected.has(b.id)) return;
    drawBead(g, b.x, b.y, clock, reduced);
  });
  for (const pad of springPads) {
    if (pad.x < camScrollX - 80 || pad.x > camScrollX + viewW + 80) continue;
    const bounce = Math.max(
      0,
      1 - (clock - (ctx.springAt.get(pad.id) ?? -999)) / 0.35,
    );
    drawSpringPad(g, pad.x, pad.y, bounce, clock, reduced);
  }
  for (const cp of combatProps) {
    if (ctx.brokenProps.has(cp.id)) continue;
    if (cp.x < camScrollX - 80 || cp.x > camScrollX + viewW + 80) continue;
    drawCombatProp(g, cp.x, cp.y, clock, reduced);
  }
  if (!reduced && !isInOutland(ctx.x)) {
    g.fillStyle(0xf5edb4, 0.5);
    for (let i = 0; i < 65; i++) {
      const px =
          camScrollX -
          100 +
          ((i * 97 + Math.sin(clock * 0.25 + i) * 30) % (viewW + 200)),
        py = 100 + ((i * 79) % 580) + Math.sin(clock * 0.5 + i) * 13;
      g.fillCircle(px, py, i % 3 === 0 ? 2 : 1);
    }
  }
}
