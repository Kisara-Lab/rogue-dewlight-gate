import { encodeLog, t } from "../i18n/index.ts";
import { grantBeadCoins, type Save } from "../state.ts";
import { ensureTownState } from "./economy.ts";
import {
  TOWN_WEST_AMBUSH_TRIGGER_X,
  TOWN_WEST_CLIFF_STOP_X,
  TOWN_WEST_WAKEUP_POS,
  type TownPlane,
} from "./level.ts";

export const WEST_ASSASSIN_TOTAL_SLASHES = 20;
export const WEST_ASSASSIN_PARRY_WINDOW = 0.14;
export const WEST_ASSASSIN_TRUE_FLASH_LEAD = 0.12;
export const WEST_ASSASSIN_TELEGRAPH_LEAD = WEST_ASSASSIN_TRUE_FLASH_LEAD;
export const TOWN_WEST_AMBUSH_RETREAT_X = -5860;

export type WestAssassinSlashKind = "snap" | "delay" | "feint";

export interface WestAssassinSlashSpec {
  kind: WestAssassinSlashKind;
  interval: number;
  holdLead?: number;
  feintLead?: number;
  lethal?: boolean;
}

const snap = (interval: number): WestAssassinSlashSpec => ({
  kind: "snap",
  interval,
});

const delay = (
  interval: number,
  holdLead: number,
  lethal = false,
): WestAssassinSlashSpec => ({
  kind: "delay",
  interval,
  holdLead,
  ...(lethal ? { lethal: true } : {}),
});

const feint = (
  interval: number,
  feintLead: number,
): WestAssassinSlashSpec => ({
  kind: "feint",
  interval,
  feintLead,
});

const STAGE_1_OPENING: readonly WestAssassinSlashSpec[] = [
  snap(0.36),
  snap(0.24),
  snap(0.20),
  snap(0.26),
];

const STAGE_2_POOLS: readonly (readonly WestAssassinSlashSpec[])[] = [
  [delay(0.76, 0.54), snap(0.22), feint(0.58, 0.30), snap(0.20)],
  [feint(0.56, 0.29), snap(0.21), delay(0.82, 0.60), delay(0.72, 0.50)],
  [delay(0.72, 0.50), delay(0.78, 0.56), snap(0.20), feint(0.58, 0.30)],
];

const STAGE_3_POOLS: readonly (readonly WestAssassinSlashSpec[])[] = [
  [snap(0.24), snap(0.19), snap(0.19), delay(0.74, 0.52), snap(0.21), feint(0.56, 0.29)],
  [snap(0.22), snap(0.19), feint(0.56, 0.29), snap(0.19), snap(0.19), delay(0.78, 0.56)],
  [feint(0.54, 0.28), snap(0.20), snap(0.19), snap(0.19), delay(0.76, 0.54), snap(0.22)],
];

const STAGE_4_POOLS: readonly (readonly WestAssassinSlashSpec[])[] = [
  [delay(0.80, 0.58), snap(0.20), feint(0.60, 0.31), delay(0.76, 0.54)],
  [feint(0.58, 0.30), delay(0.78, 0.56), snap(0.19), feint(0.58, 0.30)],
  [delay(0.74, 0.52), feint(0.56, 0.29), snap(0.19), snap(0.19)],
];

const STAGE_5_FINALE: readonly WestAssassinSlashSpec[] = [
  snap(0.24),
  delay(0.98, 0.78, true),
];

function pickPool(
  pools: readonly (readonly WestAssassinSlashSpec[])[],
  rng: () => number,
): readonly WestAssassinSlashSpec[] {
  const raw = rng();
  const idx = Math.max(0, Math.min(pools.length - 1, Math.floor(raw * pools.length)));
  return pools[idx]!;
}

/** Generate a 20-slash cadence combining rapid snaps, deceptive delay holds, and feint side-swaps. */
export function generateWestAssassinScript(
  rng: () => number = Math.random,
): WestAssassinSlashSpec[] {
  return [
    ...STAGE_1_OPENING,
    ...pickPool(STAGE_2_POOLS, rng),
    ...pickPool(STAGE_3_POOLS, rng),
    ...pickPool(STAGE_4_POOLS, rng),
    ...STAGE_5_FINALE,
  ];
}

export const WEST_ASSASSIN_TEMPO: readonly number[] = generateWestAssassinScript(
  () => 0,
).map((s) => s.interval);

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
  script: WestAssassinSlashSpec[];
  currentSpec: WestAssassinSlashSpec;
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
  holdRatio: number;
  holdEmittedFor: number;
  feintFlashUntil: number;
  feintFromX: number;
  feintEmittedFor: number;
  baitedWhiff: boolean;
  telegraphRatio: number;
  telegraphEmittedFor: number;
  slainFlashUntil: number;
  retreatLine: string;
}

export type WestAssassinEvent =
  | { type: "ambushStart"; x: number; y: number }
  | {
      type: "delayHold";
      slashNo: number;
      dir: 1 | -1;
      x: number;
      y: number;
      lethal: boolean;
    }
  | {
      type: "feintFlash";
      slashNo: number;
      fakeDir: 1 | -1;
      x: number;
      y: number;
    }
  | {
      type: "telegraph";
      slashNo: number;
      kind: WestAssassinSlashKind;
      dir: 1 | -1;
      x: number;
      y: number;
      lethal: boolean;
    }
  | {
      type: "strike";
      slashNo: number;
      total: number;
      kind: WestAssassinSlashKind;
      dir: 1 | -1;
      fromX: number;
      toX: number;
      y: number;
      damage: number;
      baitedWhiff: boolean;
      isFinal: boolean;
      lethal: boolean;
    }
  | {
      type: "retreat";
      firstClear: boolean;
      parries: number;
      total: number;
      perfect: boolean;
      coinsGranted: number;
      message: string;
    }
  | { type: "disengage"; message: string };

export function createWestAssassinState(): WestAssassinState {
  const initialScript = generateWestAssassinScript(() => 0);
  return {
    phase: "idle",
    phaseAt: 0,
    cooldownUntil: -999,
    slashIndex: 0,
    script: initialScript,
    currentSpec: initialScript[0]!,
    nextStrikeAt: Infinity,
    currentInterval: initialScript[0]!.interval,
    slashDir: 1,
    x: TOWN_WEST_AMBUSH_TRIGGER_X - 180,
    y: TOWN_WEST_WAKEUP_POS.y,
    anchorX: TOWN_WEST_AMBUSH_TRIGGER_X,
    anchorY: TOWN_WEST_WAKEUP_POS.y,
    parryCount: 0,
    hitsLanded: 0,
    trails: [],
    holdRatio: 0,
    holdEmittedFor: -1,
    feintFlashUntil: -999,
    feintFromX: TOWN_WEST_AMBUSH_TRIGGER_X - 145,
    feintEmittedFor: -1,
    baitedWhiff: false,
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
  s.currentInterval = s.script[0]?.interval ?? 0.36;
  s.slashDir = 1;
  s.holdRatio = 0;
  s.holdEmittedFor = -1;
  s.feintFlashUntil = -999;
  s.feintEmittedFor = -1;
  s.baitedWhiff = false;
  s.telegraphRatio = 0;
  s.telegraphEmittedFor = -1;
  s.slainFlashUntil = -999;
  s.trails.length = 0;
  s.retreatLine = "";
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
  heroParryWhiffing = false,
  rng: () => number = Math.random,
): WestAssassinEvent[] {
  const events: WestAssassinEvent[] = [];
  s.trails = s.trails.filter((t) => now - t.born < 0.42);

  if (plane !== "exterior") {
    if (isWestAssassinActive(s)) {
      resetWestAssassin(s, now, 1.5);
    }
    return events;
  }

  if (isWestAssassinActive(s) && heroX > TOWN_WEST_AMBUSH_RETREAT_X) {
    resetWestAssassin(s, now, 3.0);
    events.push({
      type: "disengage",
      message: t("town.assassin.disengage"),
    });
    return events;
  }

  if (s.phase === "idle") {
    s.telegraphRatio = 0;
    s.holdRatio = 0;
    if (
      !freezeAi &&
      now >= s.cooldownUntil &&
      heroX <= TOWN_WEST_AMBUSH_TRIGGER_X
    ) {
      s.script = generateWestAssassinScript(rng);
      s.currentSpec = s.script[0]!;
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
      s.currentInterval = s.currentSpec.interval;
      s.holdRatio = 0;
      s.holdEmittedFor = -1;
      s.feintFlashUntil = -999;
      s.feintEmittedFor = -1;
      s.baitedWhiff = false;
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
      s.currentSpec = s.script[0]!;
      s.currentInterval = s.currentSpec.interval;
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
      s.holdRatio = 0;
      return events;
    }

    const spec = s.script[s.slashIndex] ?? snap(0.24);
    s.currentSpec = spec;
    const timeLeft = s.nextStrikeAt - now;

    // 1. Deceptive raised-blade delay hold before pure-white true flash
    if (spec.kind === "delay") {
      const holdLead = spec.holdLead ?? 0.54;
      if (timeLeft <= holdLead) {
        s.holdRatio = Math.max(
          0.05,
          Math.min(1, 1 - Math.max(0, timeLeft) / holdLead),
        );
        if (s.holdEmittedFor !== s.slashIndex) {
          s.holdEmittedFor = s.slashIndex;
          events.push({
            type: "delayHold",
            slashNo: s.slashIndex + 1,
            dir: s.slashDir,
            x: heroX,
            y: heroY,
            lethal: !!spec.lethal,
          });
        }
        if (heroParryWhiffing && timeLeft > WEST_ASSASSIN_TRUE_FLASH_LEAD) {
          s.baitedWhiff = true;
        }
      } else {
        s.holdRatio = 0;
      }
    } else {
      s.holdRatio = 0;
    }

    // 2. Fake crimson flash + side-swap feint before real opposite-side strike
    if (spec.kind === "feint") {
      const feintLead = spec.feintLead ?? 0.30;
      if (timeLeft <= feintLead && s.feintEmittedFor !== s.slashIndex) {
        s.feintEmittedFor = s.slashIndex;
        s.feintFromX = heroX - s.slashDir * 145;
        s.feintFlashUntil = now + 0.18;
        events.push({
          type: "feintFlash",
          slashNo: s.slashIndex + 1,
          fakeDir: s.slashDir,
          x: heroX,
          y: heroY,
        });
        // Swap sides immediately after the fake crimson glint
        s.slashDir = s.slashDir === 1 ? -1 : 1;
      }
      if (
        s.feintEmittedFor === s.slashIndex &&
        heroParryWhiffing &&
        timeLeft > WEST_ASSASSIN_TRUE_FLASH_LEAD
      ) {
        s.baitedWhiff = true;
      }
    }

    // 3. Final 0.12s pure-white true glint (strictly < 0.14s parry window)
    if (timeLeft <= WEST_ASSASSIN_TRUE_FLASH_LEAD) {
      s.telegraphRatio = Math.max(
        0.08,
        Math.min(1, 1 - Math.max(0, timeLeft) / WEST_ASSASSIN_TRUE_FLASH_LEAD),
      );
      s.x = heroX - s.slashDir * 145;
      s.y = heroY;
      if (s.telegraphEmittedFor !== s.slashIndex) {
        s.telegraphEmittedFor = s.slashIndex;
        events.push({
          type: "telegraph",
          slashNo: s.slashIndex + 1,
          kind: spec.kind,
          dir: s.slashDir,
          x: heroX,
          y: heroY,
          lethal: !!spec.lethal,
        });
      }
    } else {
      s.telegraphRatio = 0;
      s.x = heroX - s.slashDir * 155;
      s.y = heroY;
    }

    // 4. Execute through-slash impact
    if (now >= s.nextStrikeAt) {
      const dir = s.slashDir;
      const fromX = heroX - dir * 150;
      const toX = heroX + dir * 150;
      s.x = toX;
      s.y = heroY;
      s.slashIndex++;
      const isFinal = s.slashIndex >= WEST_ASSASSIN_TOTAL_SLASHES;
      const baitedWhiff =
        s.baitedWhiff || (heroParryWhiffing && spec.kind !== "snap");
      const damage = spec.lethal ? 99 : baitedWhiff ? 3 : 2;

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
        kind: spec.kind,
        dir,
        fromX,
        toX,
        y: heroY,
        damage,
        baitedWhiff,
        isFinal,
        lethal: !!spec.lethal,
      });

      s.slashDir = dir === 1 ? -1 : 1;
      s.telegraphRatio = 0;
      s.holdRatio = 0;
      s.baitedWhiff = false;

      if (s.slashIndex < WEST_ASSASSIN_TOTAL_SLASHES) {
        const nextSpec = s.script[s.slashIndex] ?? snap(0.24);
        s.currentSpec = nextSpec;
        s.currentInterval = nextSpec.interval;
        s.nextStrikeAt = now + nextSpec.interval;
      } else {
        s.nextStrikeAt = Infinity;
      }
    }
    return events;
  }

  if (s.phase === "retreat") {
    s.telegraphRatio = 0;
    s.holdRatio = 0;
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
  s.holdRatio = 0;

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
    ? t("town.assassin.retreatPerfect")
    : t("town.assassin.retreatClear");

  const legacyLogLine =
    "西维古驿断道：硬生生接下雾隙无影客的二十连变速穿身斩，迫使不知受谁雇佣的清道夫遁入西雾。";
  const encodedLogLine = encodeLog("log.westAssassinClear");
  if (!save.logs.includes(legacyLogLine) && !save.logs.includes(encodedLogLine)) {
    save.logs.push(encodedLogLine);
  }

  const message = firstClear
    ? t("town.assassin.toastFirst", { parries: s.parryCount })
    : perfect
      ? t("town.assassin.toastPerfect")
      : t("town.assassin.toastClear", { parries: s.parryCount });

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
  resetWestAssassin(s, now, 2.5);
  s.slainFlashUntil = now + 0.55;
  const legacyLogLine =
    "西维古驿断道：越过断截旧界碑后遭雾中无名刺客高速二十连穿身斩伏击，冷汗涔涔地在望风崖惊醒。";
  const encodedLogLine = encodeLog("log.westAssassinSlain");
  if (!save.logs.includes(legacyLogLine) && !save.logs.includes(encodedLogLine)) {
    save.logs.push(encodedLogLine);
  }
  return {
    x: TOWN_WEST_WAKEUP_POS.x,
    y: TOWN_WEST_WAKEUP_POS.y,
    message: t("town.assassin.wakeup"),
  };
}
