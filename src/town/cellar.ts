import { t } from "../i18n/index.ts";
import type { SfxKind } from "../sfx.ts";
import { type Save } from "../state.ts";
import { ensureTownState } from "./economy.ts";
import { TOWN_SEWER_Y, type TownPlane } from "./level.ts";

export interface CellarMob {
  id: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  phase: "patrol" | "windup" | "lunge" | "stagger" | "defeated";
  phaseAt: number;
  cdUntil: number;
  flashUntil: number;
  homeX: number;
}

export interface TownCellarState {
  mobs: CellarMob[];
}

export type CellarEvent =
  | { type: "sfx"; sfx: SfxKind }
  | { type: "toast"; message: string }
  | {
      type: "heroHit";
      x: number;
      y: number;
      direction: number;
      instance: string;
      damage: number;
    }
  | { type: "cleared" };

export function createTownCellarState(alreadyCleared = false): TownCellarState {
  if (alreadyCleared) return { mobs: [] };
  return {
    mobs: [
      {
        id: "cellar-rat-1",
        label: "蚀苔穴鼠",
        x: -2920,
        y: TOWN_SEWER_Y,
        vx: 0,
        facing: 1,
        hp: 2,
        maxHp: 2,
        phase: "patrol",
        phaseAt: 0,
        cdUntil: 0,
        flashUntil: -999,
        homeX: -2920,
      },
      {
        id: "cellar-rat-2",
        label: "蚀苔穴鼠",
        x: -2780,
        y: TOWN_SEWER_Y,
        vx: 0,
        facing: -1,
        hp: 2,
        maxHp: 2,
        phase: "patrol",
        phaseAt: 0,
        cdUntil: 0,
        flashUntil: -999,
        homeX: -2780,
      },
      {
        id: "cellar-rat-3",
        label: "巨型窖鼠王",
        x: -2660,
        y: TOWN_SEWER_Y,
        vx: 0,
        facing: -1,
        hp: 3,
        maxHp: 3,
        phase: "patrol",
        phaseAt: 0,
        cdUntil: 0,
        flashUntil: -999,
        homeX: -2660,
      },
    ],
  };
}

export function stepCellarMobs(
  state: TownCellarState,
  dt: number,
  now: number,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  freezeAi = false,
): CellarEvent[] {
  if (plane !== "sewer" || freezeAi) return [];
  const events: CellarEvent[] = [];

  for (const m of state.mobs) {
    if (m.hp <= 0 || m.phase === "defeated") continue;
    m.vx *= Math.exp(-dt * 8);
    m.x = Math.max(-3140, Math.min(-2480, m.x + m.vx * dt));

    if (m.phase === "stagger") {
      if (now - m.phaseAt >= 0.34) {
        m.phase = "patrol";
        m.phaseAt = now;
      }
      continue;
    }

    const dx = heroX - m.x;
    const dy = heroY - m.y;
    const dist = Math.hypot(dx, dy);

    if (m.phase === "windup") {
      if (now - m.phaseAt >= 0.42) {
        m.phase = "lunge";
        m.phaseAt = now;
        m.vx = m.facing * 260;
        events.push({ type: "sfx", sfx: "spit" });
      }
      continue;
    }

    if (m.phase === "lunge") {
      if (Math.abs(dx) < 34 && Math.abs(dy) < 42) {
        events.push({
          type: "heroHit",
          x: m.x,
          y: m.y - 18,
          direction: m.facing,
          instance: `cellar-${m.id}-${Math.floor(m.phaseAt * 10)}`,
          damage: 1,
        });
      }
      if (now - m.phaseAt >= 0.28) {
        m.phase = "patrol";
        m.phaseAt = now;
        m.cdUntil = now + 1.1;
      }
      continue;
    }

    if (dist < 260 && Math.abs(dy) < 85) {
      m.facing = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) < 76 && now >= m.cdUntil) {
        m.phase = "windup";
        m.phaseAt = now;
      } else {
        m.vx = m.facing * 95;
      }
    } else {
      const target = m.homeX + Math.sin(now * 1.4 + m.homeX * 0.01) * 55;
      m.facing = target >= m.x ? 1 : -1;
      m.vx = (target - m.x) * 1.2;
    }
  }

  return events;
}

export function applyHeroStrikeToCellar(
  state: TownCellarState,
  hitRect: { left: number; right: number; top: number; bottom: number },
  damage: number,
  facing: 1 | -1,
  plane: TownPlane,
  now: number,
  save: Save,
  claim?: (targetId: string) => boolean,
): { hits: number; events: CellarEvent[] } {
  if (plane !== "sewer") return { hits: 0, events: [] };
  const events: CellarEvent[] = [];
  let hits = 0;

  for (const m of state.mobs) {
    if (m.hp <= 0 || m.phase === "defeated") continue;
    if (
      m.x + 22 < hitRect.left ||
      m.x - 22 > hitRect.right ||
      m.y + 8 < hitRect.top ||
      m.y - 44 > hitRect.bottom
    ) {
      continue;
    }
    if (claim && !claim(`cellar:${m.id}`)) {
      continue;
    }
    hits++;
    m.hp = Math.max(0, m.hp - damage);
    m.flashUntil = now + 0.16;
    m.vx = facing * 220;
    if (m.hp === 0) {
      m.phase = "defeated";
      events.push({ type: "sfx", sfx: "heavyHit" });
    } else {
      m.phase = "stagger";
      m.phaseAt = now;
      events.push({ type: "sfx", sfx: "hit" });
    }
  }

  if (hits > 0) {
    const alive = state.mobs.filter((m) => m.hp > 0 && m.phase !== "defeated").length;
    if (alive === 0) {
      const town = ensureTownState(save);
      if (!town.cellarCleared) {
        town.cellarCleared = true;
        events.push(
          { type: "sfx", sfx: "boon" },
          { type: "cleared" },
          {
            type: "toast",
            message: t("town.cellar.cleared"),
          },
        );
      }
    }
  }

  return { hits, events };
}
