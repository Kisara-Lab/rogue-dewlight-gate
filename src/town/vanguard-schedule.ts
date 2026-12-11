import type { SfxKind } from "../sfx.ts";
import { grantBeadCoins, type Save } from "../state.ts";
import { ensureTownState } from "./economy.ts";
import {
  TOWN_CLIFF_Y,
  TOWN_STREET_Y,
  type TownPlane,
} from "./level.ts";
import { grantSiviStarSignetIfEligible } from "./reputation.ts";

export type VanguardSchedulePhase = "tavern" | "waystone" | "east-assist";

export interface DynamicNpcOverride {
  x: number;
  y: number;
  plane: TownPlane;
  facing: 1 | -1;
}

export interface EastRiftMob {
  id: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  flashUntil: number;
  hitCdUntil: number;
}

export interface EastSlopeAssistState {
  phase: VanguardSchedulePhase;
  mobs: EastRiftMob[];
  lastAllyStrikeAt: number;
  playerParticipated?: boolean;
}

export type AssistEvent =
  | { type: "sfx"; sfx: SfxKind }
  | { type: "toast"; message: string }
  | { type: "eastAssistWon"; coins: number; rep: number; signetGranted: boolean };

export function resolveVanguardPhase(save: Save): VanguardSchedulePhase {
  if (
    (save.outlandGateUnlocked || save.clearedBosses.length >= 2) &&
    !save.town?.eastSlopeDefended
  ) {
    return "east-assist";
  }
  if (save.clearedBosses.length >= 1) {
    return "waystone";
  }
  return "tavern";
}

export function getDynamicNpcOverride(
  npcId: string,
  save: Save,
): DynamicNpcOverride | null {
  const phase = resolveVanguardPhase(save);
  if (phase === "waystone") {
    if (npcId === "hero-captain") {
      return { x: -5320, y: TOWN_CLIFF_Y, plane: "exterior", facing: -1 };
    }
    if (npcId === "hero-mage") {
      return { x: -690, y: 1188, plane: "exterior", facing: 1 };
    }
    if (npcId === "hero-scout") {
      return { x: -590, y: 1178, plane: "exterior", facing: -1 };
    }
  }
  if (phase === "east-assist") {
    if (npcId === "hero-captain") {
      return { x: -860, y: 1218, plane: "exterior", facing: 1 };
    }
    if (npcId === "hero-mage") {
      return { x: -935, y: 1230, plane: "exterior", facing: 1 };
    }
    if (npcId === "hero-scout") {
      return { x: -1010, y: 1242, plane: "exterior", facing: 1 };
    }
  }
  return null;
}

export function createEastSlopeAssistState(save: Save): EastSlopeAssistState {
  const phase = resolveVanguardPhase(save);
  const mobs: EastRiftMob[] =
    phase === "east-assist"
      ? [
          {
            id: "east-rift-1",
            label: "外溢裂隙虫",
            x: -540,
            y: 1168,
            vx: 0,
            facing: -1,
            hp: 4,
            maxHp: 4,
            flashUntil: -999,
            hitCdUntil: 0,
          },
          {
            id: "east-rift-2",
            label: "外溢蚀爪魔",
            x: -440,
            y: 1152,
            vx: 0,
            facing: -1,
            hp: 5,
            maxHp: 5,
            flashUntil: -999,
            hitCdUntil: 0,
          },
        ]
      : [];
  return {
    phase,
    mobs,
    lastAllyStrikeAt: -999,
    playerParticipated: false,
  };
}

export function syncEastSlopeAssist(
  state: EastSlopeAssistState,
  save: Save,
): void {
  const next = resolveVanguardPhase(save);
  if (next === state.phase) return;
  const fresh = createEastSlopeAssistState(save);
  state.phase = fresh.phase;
  state.mobs = fresh.mobs;
  state.playerParticipated = false;
}

export function stepEastSlopeAssist(
  state: EastSlopeAssistState,
  dt: number,
  now: number,
  heroX: number,
  plane: TownPlane,
  save: Save,
  freezeAi = false,
): AssistEvent[] {
  syncEastSlopeAssist(state, save);
  if (
    state.phase !== "east-assist" ||
    plane !== "exterior" ||
    freezeAi ||
    save.town?.eastSlopeDefended
  ) {
    return [];
  }

  const events: AssistEvent[] = [];
  const alive = state.mobs.filter((m) => m.hp > 0);
  if (alive.length === 0) return events;

  // When player joins the defense near the East Slope, vanguard trio assists periodically
  const heroEngaged = heroX >= -1180 && heroX <= -150;
  for (const m of alive) {
    m.vx *= Math.exp(-dt * 8);
    m.x = Math.max(-780, Math.min(-240, m.x + m.vx * dt));
    const slopeT = (m.x - -1150) / 1070;
    m.y = TOWN_STREET_Y + (1100 - TOWN_STREET_Y) * Math.max(0, Math.min(1, slopeT));
    if (heroEngaged) {
      const targetX = Math.abs(heroX - m.x) < 260 ? heroX : -740;
      m.facing = targetX >= m.x ? 1 : -1;
      if (Math.abs(targetX - m.x) > 54) {
        m.vx = m.facing * 75;
      }
    }
  }

  if (heroEngaged && now - state.lastAllyStrikeAt >= 2.2) {
    state.lastAllyStrikeAt = now;
    const minHp = state.playerParticipated ? 0 : 1;
    const frontMob = alive.find((m) => m.hp > minHp);
    if (frontMob) {
      frontMob.hp = Math.max(minHp, frontMob.hp - 1);
      frontMob.flashUntil = now + 0.16;
      frontMob.vx = 140;
      events.push({ type: "sfx", sfx: "slash" });
      if (state.playerParticipated && state.mobs.every((m) => m.hp <= 0)) {
        finishEastSlopeDefense(save, events);
      }
    }
  }

  return events;
}

export function applyHeroStrikeToEastRift(
  state: EastSlopeAssistState,
  hitRect: { left: number; right: number; top: number; bottom: number },
  damage: number,
  facing: 1 | -1,
  plane: TownPlane,
  now: number,
  save: Save,
  claim?: (targetId: string) => boolean,
): { hits: number; events: AssistEvent[] } {
  if (plane !== "exterior" || state.phase !== "east-assist") {
    return { hits: 0, events: [] };
  }
  const events: AssistEvent[] = [];
  let hits = 0;

  for (const m of state.mobs) {
    if (m.hp <= 0) continue;
    if (
      m.x + 26 < hitRect.left ||
      m.x - 26 > hitRect.right ||
      m.y + 14 < hitRect.top ||
      m.y - 60 > hitRect.bottom
    ) {
      continue;
    }
    if (claim && !claim(`east:${m.id}`)) {
      continue;
    }
    hits++;
    state.playerParticipated = true;
    m.hp = Math.max(0, m.hp - damage);
    m.flashUntil = now + 0.16;
    m.vx = facing * 210;
    events.push({ type: "sfx", sfx: m.hp === 0 ? "heavyHit" : "hit" });
  }

  if (hits > 0 && state.mobs.every((m) => m.hp <= 0)) {
    finishEastSlopeDefense(save, events);
  }

  return { hits, events };
}

function finishEastSlopeDefense(save: Save, events: AssistEvent[]): void {
  const town = ensureTownState(save);
  if (town.eastSlopeDefended) return;
  town.eastSlopeDefended = true;
  town.reputation += 8;
  grantBeadCoins(save, 8);
  const signetGranted = grantSiviStarSignetIfEligible(save);
  events.push(
    { type: "sfx", sfx: "victory" },
    { type: "eastAssistWon", coins: 8, rep: 8, signetGranted },
    {
      type: "toast",
      message: signetGranted
        ? "与西维勇者三人组并肩击退东坡外溢裂隙魔物！获赏 8 珠币 · 西维声望 +8 · ✦ 获颁「西维北境星徽」：最大生命 +1！"
        : "与西维勇者三人组并肩击退东坡外溢裂隙魔物！获赏 8 珠币 · 西维声望 +8",
    },
  );
}
