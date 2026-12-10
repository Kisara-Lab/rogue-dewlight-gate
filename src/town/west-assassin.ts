import { grantBeadCoins, type Save } from "../state.ts";
import { ensureTownState } from "./economy.ts";
import {
  TOWN_WEST_AMBUSH_TRIGGER_X,
  TOWN_WEST_CLIFF_STOP_X,
  TOWN_WEST_WAKEUP_POS,
  type TownPlane,
} from "./level.ts";

export const WEST_ASSASSIN_TOTAL_SLASHES = 20;
export const WEST_ASSASSIN_TELEGRAPH_LEAD = 0.16;

/**
 * 20-slash variable-tempo cadence (seconds before each strike lands).
 * Alternates rapid flurries (0.24s) with deceptive delayed beats (0.50-0.70s).
 */
export const WEST_ASSASSIN_TEMPO: readonly number[] = [
  0.38, 0.30, 0.28, 0.32, // Burst 1 (1-4): swift opening
  0.64, 0.26, 0.58, 0.26, // Burst 2 (5-8): feint pauses
  0.25, 0.24, 0.24, 0.26, 0.50, 0.25, // Burst 3 (9-14): shadow storm + sudden brake
  0.54, 0.25, 0.56, 0.25, // Burst 4 (15-18): staggered doubles
  0.70, 0.34, // Burst 5 (19-20): tense breath + final cross-heart cleave
];

export interface WestAssassinTrail {
  fromX: number;
  toX: number;
  y: number;
  born: number;
  parried: boolean;
  isFinal: boolean;
}

export type WestAssassinPhase = "idle" | "intro" | "active" | "retreat";

export interface WestAssassinState {
  phase: WestAssassinPhase;
  phaseAt: number;
  cooldownUntil: number;
  slashIndex: number;
  nextStrikeAt: number;
  currentInterval: number;
  slashDir: 1 | -1;
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  parryCount: number;
  hitsLanded: number;
  trails: WestAssassinTrail[];
  telegraphRatio: number;
  telegraphEmittedFor: number;
  slainFlashUntil: number;
  retreatLine: string;
}

export type WestAssassinEvent =
  | { type: "ambushStart"; x: number; y: number }
  | {
      type: "telegraph";
      slashNo: number;
      dir: 1 | -1;
      x: number;
      y: number;
      isFeint: boolean;
    }
  | {
      type: "strike";
      slashNo: number;
      total: number;
      dir: 1 | -1;
      fromX: number;
      toX: number;
      y: number;
      isFinal: boolean;
    }
  | {
      type: "retreat";
      firstClear: boolean;
      parries: number;
      total: number;
      perfect: boolean;
      coinsGranted: number;
      message: string;
    };

export function createWestAssassinState(): WestAssassinState {
  return {
    phase: "idle",
    phaseAt: 0,
    cooldownUntil: -999,
    slashIndex: 0,
    nextStrikeAt: Infinity,
    currentInterval: 0.38,
    slashDir: 1,
    x: TOWN_WEST_AMBUSH_TRIGGER_X - 180,
    y: TOWN_WEST_WAKEUP_POS.y,
    anchorX: TOWN_WEST_AMBUSH_TRIGGER_X,
    anchorY: TOWN_WEST_WAKEUP_POS.y,
    parryCount: 0,
    hitsLanded: 0,
    trails: [],
    telegraphRatio: 0,
    telegraphEmittedFor: -1,
    slainFlashUntil: -999,
    retreatLine: "",
  };
}

export function isWestAssassinActive(s: WestAssassinState): boolean {
  return s.phase === "intro" || s.phase === "active";
}

export function resetWestAssassin(
  s: WestAssassinState,
  now: number,
  cooldownSec = 2.2,
): void {
  s.phase = "idle";
  s.phaseAt = now;
  s.cooldownUntil = now + cooldownSec;
  s.slashIndex = 0;
  s.nextStrikeAt = Infinity;
  s.currentInterval = WEST_ASSASSIN_TEMPO[0];
  s.slashDir = 1;
  s.telegraphRatio = 0;
  s.telegraphEmittedFor = -1;
}

export function stepWestAssassin(
  s: WestAssassinState,
  _dt: number,
  now: number,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  save: Save,
  freezeAi = false,
): WestAssassinEvent[] {
  const events: WestAssassinEvent[] = [];
  s.trails = s.trails.filter((t) => now - t.born < 0.42);

  if (plane !== "exterior") {
    if (isWestAssassinActive(s)) {
      resetWestAssassin(s, now, 1.5);
    }
    return events;
  }

  if (s.phase === "idle") {
    s.telegraphRatio = 0;
    if (
      !freezeAi &&
      now >= s.cooldownUntil &&
      heroX <= TOWN_WEST_AMBUSH_TRIGGER_X
    ) {
      s.phase = "intro";
      s.phaseAt = now;
      s.slashIndex = 0;
      s.parryCount = 0;
      s.hitsLanded = 0;
      s.slashDir = 1;
      s.anchorX = heroX;
      s.anchorY = heroY;
      s.x = Math.max(TOWN_WEST_CLIFF_STOP_X + 36, heroX - 180);
      s.y = heroY;
      s.nextStrikeAt = Infinity;
      s.currentInterval = WEST_ASSASSIN_TEMPO[0];
      s.telegraphRatio = 0;
      s.telegraphEmittedFor = -1;
      s.retreatLine = "";
      const town = ensureTownState(save);
      town.westAssassinEncounters++;
      events.push({ type: "ambushStart", x: heroX, y: heroY });
    }
    return events;
  }

  if (s.phase === "intro") {
    s.anchorX = heroX;
    s.anchorY = heroY;
    s.x += (Math.max(TOWN_WEST_CLIFF_STOP_X + 36, heroX - 150) - s.x) * 0.25;
    s.y = heroY;
    if (now - s.phaseAt >= 0.62) {
      s.phase = "active";
      s.phaseAt = now;
      s.slashIndex = 0;
      s.currentInterval = WEST_ASSASSIN_TEMPO[0];
      s.nextStrikeAt = now + s.currentInterval;
    }
    return events;
  }

  if (s.phase === "active") {
    s.anchorX = heroX;
    s.anchorY = heroY;
    if (
      s.slashIndex >= WEST_ASSASSIN_TOTAL_SLASHES ||
      !Number.isFinite(s.nextStrikeAt)
    ) {
      s.telegraphRatio = 0;
      return events;
    }

    const timeLeft = s.nextStrikeAt - now;
    if (timeLeft <= WEST_ASSASSIN_TELEGRAPH_LEAD) {
      s.telegraphRatio = Math.max(
        0.05,
        Math.min(1, 1 - Math.max(0, timeLeft) / WEST_ASSASSIN_TELEGRAPH_LEAD),
      );
      s.x = heroX - s.slashDir * 145;
      s.y = heroY;
      if (s.telegraphEmittedFor !== s.slashIndex) {
        s.telegraphEmittedFor = s.slashIndex;
        events.push({
          type: "telegraph",
          slashNo: s.slashIndex + 1,
          dir: s.slashDir,
          x: heroX,
          y: heroY,
          isFeint: s.currentInterval >= 0.45,
        });
      }
    } else {
      s.telegraphRatio = 0;
      s.x = heroX - s.slashDir * 155;
      s.y = heroY;
    }

    if (now >= s.nextStrikeAt) {
      const dir = s.slashDir;
      const fromX = heroX - dir * 150;
      const toX = heroX + dir * 150;
      s.x = toX;
      s.y = heroY;
      s.slashIndex++;
      const isFinal = s.slashIndex >= WEST_ASSASSIN_TOTAL_SLASHES;
      s.trails.push({
        fromX,
        toX,
        y: heroY,
        born: now,
        parried: false,
        isFinal,
      });
      events.push({
        type: "strike",
        slashNo: s.slashIndex,
        total: WEST_ASSASSIN_TOTAL_SLASHES,
        dir,
        fromX,
        toX,
        y: heroY,
        isFinal,
      });
      s.slashDir = dir === 1 ? -1 : 1;
      s.telegraphRatio = 0;
      if (s.slashIndex < WEST_ASSASSIN_TOTAL_SLASHES) {
        const interval = WEST_ASSASSIN_TEMPO[s.slashIndex] ?? 0.3;
        s.currentInterval = interval;
        s.nextStrikeAt = now + interval;
      } else {
        s.nextStrikeAt = Infinity;
      }
    }
    return events;
  }

  if (s.phase === "retreat") {
    s.telegraphRatio = 0;
    s.x -= 2.8;
    if (now - s.phaseAt >= 2.0) {
      resetWestAssassin(s, now, 3.0);
    }
  }

  return events;
}

export function recordWestAssassinSlashResult(
  s: WestAssassinState,
  parried: boolean,
  now: number,
  save: Save,
): WestAssassinEvent | null {
  const latest = s.trails[s.trails.length - 1];
  if (latest) latest.parried = parried;
  if (parried) s.parryCount++;
  else s.hitsLanded++;

  if (s.slashIndex < WEST_ASSASSIN_TOTAL_SLASHES) {
    return null;
  }

  // Hero survived all 20 slashes -> trigger assassin retreat & first-clear reward
  s.phase = "retreat";
  s.phaseAt = now;
  s.cooldownUntil = now + 4.5;
  s.nextStrikeAt = Infinity;
  s.telegraphRatio = 0;

  const town = ensureTownState(save);
  const firstClear = !town.westAssassinDefeated;
  town.westAssassinDefeated = true;
  town.westAssassinBestParries = Math.max(
    town.westAssassinBestParries,
    s.parryCount,
  );
  let coinsGranted = 0;
  if (firstClear) {
    town.assassinContractShard = true;
    grantBeadCoins(save, 20);
    coinsGranted = 20;
  }

  save.bestiary["boss:west-assassin"] =
    (save.bestiary["boss:west-assassin"] ?? 0) + 1;

  const perfect = s.parryCount >= WEST_ASSASSIN_TOTAL_SLASHES;
  s.retreatLine = perfect
    ? "「……二十连影斩一刀未漏？雇主给的价码可没算这一出……今日之约作罢。」"
    : "「……竟能撑过二十连穿身斩？这单暗契，暂且封刃。」";

  const logLine =
    "西维古驿断道：硬生生接下雾隙无影客的二十连变速穿身斩，迫使不知受谁雇佣的清道夫遁入西雾。";
  if (!save.logs.includes(logLine)) {
    save.logs.push(logLine);
  }

  const message = firstClear
    ? `✦ 熬过二十连穿身斩（格挡 ${s.parryCount}/20）！无名刺客收刃遁雾 · 获「无名暗契残片」+ 20 珠币`
    : perfect
      ? "✦ 完美二十连弹！雾隙无影客惊愕退散（已持无名暗契残片）"
      : `✦ 接下二十连穿身斩（格挡 ${s.parryCount}/20）！无名刺客收刃退入雾中`;

  return {
    type: "retreat",
    firstClear,
    parries: s.parryCount,
    total: WEST_ASSASSIN_TOTAL_SLASHES,
    perfect,
    coinsGranted,
    message,
  };
}

export function resolveWestAssassinHeroSlain(
  s: WestAssassinState,
  now: number,
  save: Save,
): { x: number; y: number; message: string } {
  s.slainFlashUntil = now + 0.55;
  resetWestAssassin(s, now, 2.5);
  const logLine =
    "西维古驿断道：越过断截旧界碑后遭雾中无名刺客高速二十连穿身斩伏击，冷汗涔涔地在望风崖惊醒。";
  if (!save.logs.includes(logLine)) {
    save.logs.push(logLine);
  }
  return {
    x: TOWN_WEST_WAKEUP_POS.x,
    y: TOWN_WEST_WAKEUP_POS.y,
    message:
      "白刃掠雾！你甚至没看清那道黑影的来路……冷汗涔涔地在望风崖栏杆旁惊醒（零损失）",
  };
}
