import { t } from "../i18n/index.ts";
import type { SfxKind } from "../sfx.ts";
import {
  grantBeadCoins,
  spendBeadCoins,
  type Save,
} from "../state.ts";
import { ensureTownState, townCoins } from "./economy.ts";
import {
  TOWN_MIN_X,
  TOWN_NPC_PLACEMENTS,
  TOWN_PLATFORMS,
  TOWN_STREET_Y,
  type TownPlane,
} from "./level.ts";
import { grantSiviStarSignetIfEligible, hasSiviStarSignet } from "./reputation.ts";
import { getDynamicNpcOverride } from "./vanguard-schedule.ts";

export type TownWantedLevel = 0 | 1 | 2 | 3;

export type TownCombatantRole =
  | "sivi-guard"
  | "sivi-archer"
  | "sivi-captain"
  | "sivi-mage";

const TOWN_ROLE_LABEL_KEY: Record<TownCombatantRole, string> = {
  "sivi-guard": "town.wanted.unitGuard",
  "sivi-archer": "town.wanted.unitArcher",
  "sivi-captain": "town.wanted.unitCaptain",
  "sivi-mage": "town.wanted.unitMage",
};

export function townUnitLabel(u: Pick<TownCombatant, "role" | "label">): string {
  const key = TOWN_ROLE_LABEL_KEY[u.role];
  return key ? t(key) : u.label;
}

export interface TownCombatant {
  id: string;
  role: TownCombatantRole;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  plane: TownPlane;
  hp: number;
  maxHp: number;
  lockHp: boolean;
  isCaptain: boolean;
  isDuel: boolean;
  phase: "patrol" | "chase" | "windup" | "attack" | "recover" | "stagger" | "defeated";
  phaseAt: number;
  windupKind: "slash" | "combo" | "lunge" | "slam" | "arrow" | "bolt";
  comboStep: number;
  poiseHits: number;
  boundUntil: number;
  blinkCdUntil: number;
  attackCycle: number;
  attackDeliveredCycle: number;
  staggerUntil: number;
  attackCdUntil: number;
  flashUntil: number;
  lastGuardHitAt: number;
  guardBrokenUntil: number;
  lastBlinkAt: number;
  defeatedAt: number;
  deathDir: 1 | -1;
  lastAttackReleasedAt: number;
  lastBoundBrokenAt: number;
  anchorX: number;
  anchorY: number;
  perchMinX?: number;
  perchMaxX?: number;
}

export type TownProjectileKind = "arrow" | "bolt" | "ballista-bolt" | "shockwave";

export interface TownProjectile {
  id: string;
  kind: TownProjectileKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  reflected: boolean;
  damage: number;
  hitHeroAt?: number;
}

export interface TownBallistaState {
  active: boolean;
  destroyed: boolean;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  phase: "idle" | "aim" | "cooldown" | "disabled";
  phaseAt: number;
  targetX: number;
  targetY: number;
  flashUntil: number;
}

export const TOWN_BALLISTA_POS = { x: -1320, y: 920 } as const;

export interface TownWantedState {
  level: TownWantedLevel;
  units: TownCombatant[];
  projectiles: TownProjectile[];
  ballista: TownBallistaState;
  duelActive: boolean;
  duelStake: number;
  escapeTimer: number;
  gateSlammedUntil: number;
  aggressionCount: number;
  lastAggressionAt: number;
  tavernBurstAt: number;
  defeatedNonCaptains: number;
  projSerial: number;
  swingSerial: number;
  lastSwingAt: number;
}

export type TownCombatEvent =
  | { type: "sfx"; sfx: SfxKind }
  | { type: "toast"; message: string }
  | {
      type: "heroHit";
      x: number;
      y: number;
      direction: number;
      instance: string;
      damage: number;
      projId?: string;
    }
  | { type: "gateSlam"; slams: number }
  | { type: "wantedEscalated"; level: TownWantedLevel }
  | { type: "wantedCleared"; reason: "fine" | "sewer" | "gate" | "repel" | "bailout" }
  | { type: "captainRepelled"; coins: number }
  | { type: "ballistaDestroyed"; byParry: boolean; x: number; y: number }
  | { type: "duelWon"; coins: number; rep: number; signetGranted: boolean };

function createBallistaState(active = false): TownBallistaState {
  return {
    active,
    destroyed: false,
    hp: 6,
    maxHp: 6,
    x: TOWN_BALLISTA_POS.x,
    y: TOWN_BALLISTA_POS.y,
    phase: active ? "idle" : "disabled",
    phaseAt: 0,
    targetX: TOWN_BALLISTA_POS.x - 240,
    targetY: TOWN_STREET_Y - 36,
    flashUntil: -999,
  };
}

export function townGroundYAt(x: number): number {
  for (const p of TOWN_PLATFORMS) {
    if (p.plane !== "exterior" || p.oneWay) continue;
    if (x < p.x || x > p.x + p.w) continue;
    if (p.slope) return p.y + (x - p.x) * Math.tan(p.slope);
    return p.y;
  }
  return x >= -80 ? 1100 : x <= -5250 ? 1220 : TOWN_STREET_Y;
}

export function createTownWantedState(): TownWantedState {
  return {
    level: 0,
    units: [],
    projectiles: [],
    ballista: createBallistaState(false),
    duelActive: false,
    duelStake: 12,
    escapeTimer: 0,
    gateSlammedUntil: -999,
    aggressionCount: 0,
    lastAggressionAt: -999,
    tavernBurstAt: -999,
    defeatedNonCaptains: 0,
    projSerial: 0,
    swingSerial: 0,
    lastSwingAt: -999,
  };
}

export function wantedFineCost(_state: TownWantedState, save: Save): number {
  return hasSiviStarSignet(save) ? 0 : 4;
}

function clampTownX(x: number, duelActive: boolean): number {
  if (duelActive) return Math.max(-4895, Math.min(-4460, x));
  return Math.max(TOWN_MIN_X + 90, Math.min(-180, x));
}

function makeUnit(
  id: string,
  role: TownCombatantRole,
  label: string,
  x: number,
  y: number,
  facing: 1 | -1,
  hp: number,
  now: number,
  opts?: {
    lockHp?: boolean;
    isCaptain?: boolean;
    isDuel?: boolean;
    perchMinX?: number;
    perchMaxX?: number;
  },
): TownCombatant {
  return {
    id,
    role,
    label,
    x,
    y,
    vx: 0,
    vy: 0,
    facing,
    plane: "exterior",
    hp,
    maxHp: hp,
    lockHp: !!opts?.lockHp,
    isCaptain: !!opts?.isCaptain,
    isDuel: !!opts?.isDuel,
    phase: "chase",
    phaseAt: now,
    windupKind:
      role === "sivi-archer" ? "arrow" : role === "sivi-mage" ? "bolt" : "slash",
    comboStep: 0,
    poiseHits: 0,
    boundUntil: -999,
    blinkCdUntil: -999,
    attackCycle: 0,
    attackDeliveredCycle: -1,
    staggerUntil: -999,
    attackCdUntil: now + 0.55,
    flashUntil: -999,
    lastGuardHitAt: -999,
    guardBrokenUntil: -999,
    lastBlinkAt: -999,
    defeatedAt: -999,
    deathDir: 1,
    lastAttackReleasedAt: -999,
    lastBoundBrokenAt: -999,
    anchorX: x,
    anchorY: y,
    perchMinX: opts?.perchMinX,
    perchMaxX: opts?.perchMaxX,
  };
}

export function setWantedLevel(
  state: TownWantedState,
  level: TownWantedLevel,
  heroX: number,
  now: number,
  save: Save,
): void {
  state.level = level;
  state.duelActive = false;
  state.escapeTimer = 0;
  state.projectiles.length = 0;
  state.ballista = createBallistaState(level >= 3);
  state.ballista.phaseAt = now + 0.6;

  if (level === 0) {
    state.units.length = 0;
    state.defeatedNonCaptains = 0;
    return;
  }
  if (level === 2) {
    state.defeatedNonCaptains = 0;
  }

  const town = ensureTownState(save);
  town.wantedPeak = Math.max(town.wantedPeak, level);
  const center = clampTownX(heroX, false);
  const units: TownCombatant[] = [];

  const g1x = clampTownX(center + 230, false);
  const g2x = clampTownX(center - 250, false);
  units.push(
    makeUnit(
      "guard-1",
      "sivi-guard",
      t("town.wanted.unitGuard"),
      g1x,
      townGroundYAt(g1x),
      -1,
      9,
      now,
    ),
    makeUnit(
      "guard-2",
      "sivi-guard",
      t("town.wanted.unitGuard"),
      g2x,
      townGroundYAt(g2x),
      1,
      9,
      now,
    ),
  );

  if (level >= 2) {
    const elevated = TOWN_PLATFORMS.filter(
      (p) =>
        p.plane === "exterior" &&
        (p.kind === "rooftop" || p.kind === "wood-deck" || p.kind === "canopy") &&
        p.y <= 980 &&
        p.w >= 140,
    ).sort((a, b) => {
      const midA = a.x + a.w * 0.5;
      const midB = b.x + b.w * 0.5;
      return Math.abs(midA - center) - Math.abs(midB - center);
    });
    const perches = elevated.slice(0, 2);
    perches.forEach((p, idx) => {
      const ax = Math.max(p.x + 28, Math.min(p.x + p.w - 28, p.x + p.w * 0.5));
      const facing: 1 | -1 = center >= ax ? 1 : -1;
      units.push(
        makeUnit(
          `archer-${idx + 1}`,
          "sivi-archer",
          t("town.wanted.unitArcher"),
          ax,
          p.y,
          facing,
          6,
          now,
          { perchMinX: p.x + 20, perchMaxX: p.x + p.w - 20 },
        ),
      );
    });
  }

  if (level >= 3) {
    state.tavernBurstAt = now;
    const bossX = clampTownX(
      Math.abs(center - -2880) < 480 ? -2880 : center + (center > -2880 ? -320 : 320),
      false,
    );
    const mageX = clampTownX(bossX + 140, false);
    units.push(
      makeUnit(
        "captain-roland",
        "sivi-captain",
        t("town.wanted.unitCaptain"),
        bossX,
        townGroundYAt(bossX),
        heroX < bossX ? -1 : 1,
        24,
        now,
        { lockHp: true, isCaptain: true },
      ),
      makeUnit(
        "mage-vena",
        "sivi-mage",
        t("town.wanted.unitMage"),
        mageX,
        townGroundYAt(mageX) - 12,
        heroX < bossX ? -1 : 1,
        11,
        now,
      ),
    );
  }

  state.units = units;
}

export function registerStreetAggression(
  state: TownWantedState,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  now: number,
  save: Save,
): TownCombatEvent[] {
  if (plane !== "exterior" || state.duelActive) return [];
  if (heroX >= -60) return [];
  const nearFolk = TOWN_NPC_PLACEMENTS.some((n) => {
    const ov = getDynamicNpcOverride(n.id, save);
    const nPlane = ov?.plane ?? n.plane;
    const nx = ov?.x ?? n.x;
    const ny = ov?.y ?? n.y;
    return (
      nPlane === "exterior" &&
      Math.abs(heroX - nx) < 280 &&
      Math.abs(heroY - ny) < 170
    );
  });
  const nearActive = state.units.some(
    (u) => u.hp > 0 && Math.abs(heroX - u.x) < 340,
  );
  if (!nearFolk && !nearActive && state.level === 0) return [];

  if (state.level === 0) {
    state.aggressionCount = 1;
    state.lastAggressionAt = now;
    setWantedLevel(state, 1, heroX, now, save);
    return [
      { type: "sfx", sfx: "bossWarn" },
      { type: "wantedEscalated", level: 1 },
      {
        type: "toast",
        message: t("town.wanted.lv1", { cost: wantedFineCost(state, save) }),
      },
    ];
  }

  if (state.level === 1 && now - state.lastAggressionAt >= 0.55) {
    state.aggressionCount += 1;
    state.lastAggressionAt = now;
    setWantedLevel(state, 2, heroX, now, save);
    return [
      { type: "sfx", sfx: "bellToll" },
      { type: "wantedEscalated", level: 2 },
      {
        type: "toast",
        message: t("town.wanted.lv2Street"),
      },
    ];
  }

  return [];
}

export function payWantedFine(
  state: TownWantedState,
  save: Save,
): { ok: boolean; paid: number; reason?: string } {
  if (state.level !== 1) {
    return {
      ok: false,
      paid: 0,
      reason:
        state.level === 0
          ? t("town.wanted.noCase")
          : t("town.wanted.tooHigh"),
    };
  }
  const cost = wantedFineCost(state, save);
  if (cost > 0 && !spendBeadCoins(save, cost)) {
    return {
      ok: false,
      paid: 0,
      reason: t("town.wanted.fineNoCoins", { cost }),
    };
  }
  setWantedLevel(state, 0, -1400, 0, save);
  return { ok: true, paid: cost };
}

export function startLookoutDuel(
  state: TownWantedState,
  now: number,
  save: Save,
): { x: number; y: number; facing: 1 | -1 } | null {
  if (state.level > 0) return null;
  setWantedLevel(state, 0, -4740, now, save);
  state.duelActive = true;
  state.duelStake = 12;
  state.units = [
    makeUnit(
      "duel-roland",
      "sivi-captain",
      t("town.wanted.unitCaptain"),
      -4600,
      townGroundYAt(-4600),
      -1,
      20,
      now,
      { lockHp: true, isCaptain: true, isDuel: true },
    ),
  ];
  return { x: -4860, y: TOWN_STREET_Y, facing: 1 };
}

function resolveCaptainLockWin(
  state: TownWantedState,
  u: TownCombatant,
  now: number,
  save: Save,
  events: TownCombatEvent[],
): boolean {
  if (u.isDuel) {
    state.duelActive = false;
    state.units.length = 0;
    state.projectiles.length = 0;
    const town = ensureTownState(save);
    const firstWin = !town.rolandDuelWon;
    town.rolandDuelWon = true;
    if (firstWin) town.reputation += 8;
    grantBeadCoins(save, state.duelStake);
    const signetGranted = firstWin ? grantSiviStarSignetIfEligible(save) : false;
    events.push(
      { type: "sfx", sfx: "victory" },
      {
        type: "duelWon",
        coins: state.duelStake,
        rep: firstWin ? 8 : 0,
        signetGranted,
      },
      {
        type: "toast",
        message: signetGranted
          ? t("town.wanted.duelWinSignet", { stake: state.duelStake })
          : t("town.wanted.duelWin", { stake: state.duelStake }),
      },
    );
    return true;
  }
  if (u.isCaptain) {
    const town = ensureTownState(save);
    town.captainRepelled = true;
    grantBeadCoins(save, 8);
    setWantedLevel(state, 0, u.x, now, save);
    events.push(
      { type: "sfx", sfx: "victory" },
      { type: "captainRepelled", coins: 8 },
      { type: "wantedCleared", reason: "repel" },
      {
        type: "toast",
        message: t("town.wanted.captainRepelled"),
      },
    );
    return true;
  }
  return false;
}

export function parryTownUnit(
  state: TownWantedState,
  instanceId: string,
  now: number,
): { staggered: boolean; label: string; x: number; y: number } | null {
  for (const u of state.units) {
    if (u.hp <= 0 || u.phase === "defeated") continue;
    if (`town-${u.id}-${u.attackCycle}` !== instanceId) continue;
    u.phase = "stagger";
    u.comboStep = 0;
    u.poiseHits = 0;
    u.staggerUntil = now + (u.isCaptain ? 1.15 : 0.9);
    if (u.role === "sivi-guard") {
      u.guardBrokenUntil = Math.max(u.guardBrokenUntil, now + 1.0);
    }
    u.phaseAt = now;
    u.vx = -u.facing * (u.isCaptain ? 110 : 180);
    return { staggered: true, label: townUnitLabel(u), x: u.x, y: u.y };
  }
  return null;
}

function escalateWantedOnHitOrKill(
  state: TownWantedState,
  triggerX: number,
  now: number,
  save: Save,
  events: TownCombatEvent[],
): void {
  if (state.duelActive) return;
  if (state.level === 1) {
    setWantedLevel(state, 2, triggerX, now, save);
    events.push(
      { type: "sfx", sfx: "bellToll" },
      { type: "wantedEscalated", level: 2 },
      {
        type: "toast",
        message: t("town.wanted.lv2Guard"),
      },
    );
  } else if (state.level === 2 && state.defeatedNonCaptains >= 2) {
    setWantedLevel(state, 3, triggerX, now, save);
    events.push(
      { type: "sfx", sfx: "bossRoar" },
      { type: "wantedEscalated", level: 3 },
      {
        type: "toast",
        message: t("town.wanted.lv3"),
      },
    );
  }
}

export function bindTownCombatant(
  state: TownWantedState,
  heroX: number,
  heroY: number,
  facing: 1 | -1,
  plane: TownPlane,
  now: number,
  extraDamage = 0,
  save?: Save,
): {
  label: string;
  x: number;
  y: number;
  extraDealt: number;
  events: TownCombatEvent[];
} | null {
  let best: TownCombatant | null = null;
  let bestDist = Infinity;
  for (const u of state.units) {
    if (u.hp <= 0 || u.phase === "defeated" || u.plane !== plane) continue;
    const dx = u.x - heroX;
    const dy = Math.abs(u.y - heroY);
    if (Math.abs(dx) > 330 || dy > 160) continue;
    if (dx * facing < -45) continue;
    const d = Math.hypot(dx, dy);
    if (d < bestDist) {
      bestDist = d;
      best = u;
    }
  }
  if (!best) return null;
  best.boundUntil = now + 1.8;
  best.staggerUntil = Math.max(best.staggerUntil, now + 1.8);
  best.phase = "stagger";
  best.comboStep = 0;
  best.poiseHits = 0;
  if (best.role === "sivi-guard") {
    best.guardBrokenUntil = Math.max(best.guardBrokenUntil, now + 1.2);
  }
  best.phaseAt = now;
  best.vx = 0;
  const events: TownCombatEvent[] = [];
  let extraDealt = 0;
  if (extraDamage > 0) {
    best.flashUntil = now + 0.16;
    if (best.lockHp && best.hp - extraDamage <= 1) {
      extraDealt = Math.max(0, best.hp - 1);
      best.hp = 1;
      if (save && resolveCaptainLockWin(state, best, now, save, events)) {
        return {
          label: townUnitLabel(best),
          x: best.x,
          y: best.y - 36,
          extraDealt,
          events,
        };
      }
    } else {
      const beforeHp = best.hp;
      best.hp = Math.max(0, best.hp - extraDamage);
      extraDealt = beforeHp - best.hp;
      if (best.hp === 0) {
        best.phase = "defeated";
        best.defeatedAt = now;
        best.deathDir = facing;
        state.defeatedNonCaptains += 1;
        events.push({ type: "sfx", sfx: "heavyHit" });
      } else {
        events.push({ type: "sfx", sfx: "hit" });
      }
    }
    if (save && extraDealt > 0) {
      escalateWantedOnHitOrKill(state, best.x, now, save, events);
    }
  }
  return {
    label: townUnitLabel(best),
    x: best.x,
    y: best.y - 36,
    extraDealt,
    events,
  };
}

export function applyHeroStrikeToTown(
  state: TownWantedState,
  hitRect: { left: number; right: number; top: number; bottom: number },
  damage: number,
  facing: 1 | -1,
  plane: TownPlane,
  now: number,
  save: Save,
  armorBreak = false,
  claim?: (targetId: string) => boolean,
): { hits: number; damageHits: number; boundHits: number; events: TownCombatEvent[] } {
  const events: TownCombatEvent[] = [];
  if (plane !== "exterior" && !state.duelActive) {
    return { hits: 0, damageHits: 0, boundHits: 0, events };
  }
  let hits = 0;
  let damageHits = 0;
  let boundHits = 0;

  // Allow direct melee/skill attacks to shatter the ★3 Watchtower Ballista
  if (
    plane === "exterior" &&
    state.ballista.active &&
    !state.ballista.destroyed &&
    state.ballista.hp > 0
  ) {
    const bx = state.ballista.x;
    const by = state.ballista.y;
    if (
      bx + 36 >= hitRect.left &&
      bx - 36 <= hitRect.right &&
      by + 8 >= hitRect.top &&
      by - 56 <= hitRect.bottom &&
      (!claim || claim("town:ballista"))
    ) {
      hits++;
      damageHits++;
      state.ballista.flashUntil = now + 0.16;
      state.ballista.hp = Math.max(0, state.ballista.hp - damage);
      if (state.ballista.hp === 0) {
        state.ballista.destroyed = true;
        state.ballista.phase = "disabled";
        events.push(
          { type: "sfx", sfx: "explode" },
          { type: "ballistaDestroyed", byParry: false, x: bx, y: by - 26 },
          {
            type: "toast",
            message: t("town.wanted.ballistaBroken"),
          },
        );
      } else {
        events.push({ type: "sfx", sfx: "shieldBreak" });
      }
    }
  }

  for (const u of state.units) {
    if (u.hp <= 0 || u.phase === "defeated") continue;
    if (u.plane !== plane) continue;
    const ux1 = u.x - 24;
    const ux2 = u.x + 24;
    const uy1 = u.y - 72;
    const uy2 = u.y + 8;
    if (
      ux2 < hitRect.left ||
      ux1 > hitRect.right ||
      uy2 < hitRect.top ||
      uy1 > hitRect.bottom
    ) {
      continue;
    }
    if (claim && !claim(`town:${u.id}`)) {
      continue;
    }

    hits++;
    // Shieldbearer frontal block vs light slashes when not staggered/bound/guard-broken
    if (
      u.role === "sivi-guard" &&
      !armorBreak &&
      u.phase !== "stagger" &&
      now >= u.boundUntil &&
      now >= u.guardBrokenUntil &&
      facing !== u.facing
    ) {
      u.vx = facing * 65;
      u.flashUntil = now + 0.08;
      u.lastGuardHitAt = now;
      events.push(
        { type: "sfx", sfx: "elfShieldClang" },
        {
          type: "toast",
          message: t("town.wanted.shieldBlock"),
        },
      );
      continue;
    }

    damageHits++;
    if (now < u.boundUntil) {
      boundHits++;
    }
    u.flashUntil = now + 0.16;
    const canBreakPoise =
      armorBreak ||
      u.phase === "stagger" ||
      now < u.boundUntil ||
      ++u.poiseHits >= (u.isCaptain ? 4 : u.role === "sivi-guard" ? 3 : 2);

    if (u.lockHp && u.hp - damage <= 1) {
      u.hp = 1;
      if (resolveCaptainLockWin(state, u, now, save, events)) {
        return { hits, damageHits, boundHits, events };
      }
    }

    u.hp = Math.max(0, u.hp - damage);
    if (u.hp === 0) {
      u.phase = "defeated";
      u.defeatedAt = now;
      u.deathDir = facing;
      state.defeatedNonCaptains += 1;
      events.push({ type: "sfx", sfx: "heavyHit" });
    } else if (canBreakPoise) {
      u.poiseHits = 0;
      u.comboStep = 0;
      u.vx = facing * (u.isCaptain ? 135 : 220);
      u.phase = "stagger";
      u.staggerUntil = Math.max(u.staggerUntil, now + (u.isCaptain ? 0.45 : 0.42));
      if (u.role === "sivi-guard") {
        u.guardBrokenUntil = Math.max(u.guardBrokenUntil, now + 0.85);
      }
      u.phaseAt = now;
      events.push({ type: "sfx", sfx: armorBreak ? "shieldBreak" : "hit" });
    } else {
      // Hyper-armor absorbs stagger while telegraphing or swinging
      u.vx = facing * 35;
      events.push({ type: "sfx", sfx: "hit" });
    }
  }

  if (damageHits > 0) {
    escalateWantedOnHitOrKill(
      state,
      (hitRect.left + hitRect.right) * 0.5,
      now,
      save,
      events,
    );
  }

  return { hits, damageHits, boundHits, events };
}

export function reflectTownProjectile(
  state: TownWantedState,
  projId: string,
  now: number,
): boolean {
  const proj = state.projectiles.find((p) => p.id === projId);
  if (!proj || proj.reflected) return false;
  proj.hitHeroAt = undefined;
  proj.reflected = true;
  if (proj.kind === "ballista-bolt" && state.ballista.active && !state.ballista.destroyed) {
    const dx = state.ballista.x - proj.x;
    const dy = state.ballista.y - 18 - proj.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    proj.vx = (dx / len) * 960;
    proj.vy = (dy / len) * 960;
    proj.life = 2.0;
    proj.damage = 6;
  } else {
    proj.vx = -proj.vx * 1.45;
    proj.vy = proj.kind === "shockwave" ? 0 : -Math.abs(proj.vy) * 0.35 - 35;
    proj.life = 1.6;
  }
  proj.born = now;
  return true;
}

export function consumeTownProjectile(
  state: TownWantedState,
  projId: string,
): boolean {
  const idx = state.projectiles.findIndex((p) => p.id === projId && !p.reflected);
  if (idx < 0) return false;
  state.projectiles.splice(idx, 1);
  return true;
}

export function stepTownCombat(
  state: TownWantedState,
  dt: number,
  now: number,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  save: Save,
  freezeAi = false,
): TownCombatEvent[] {
  const events: TownCombatEvent[] = [];

  // 1. Iron gate slam escape when fleeing back east past x = 0 under wanted pressure
  if (!state.duelActive && state.level > 0 && heroX >= 0) {
    const town = ensureTownState(save);
    town.gateSlams += 1;
    state.gateSlammedUntil = now + 4.5;
    setWantedLevel(state, 0, heroX, now, save);
    events.push(
      { type: "sfx", sfx: "gateCreak" },
      { type: "gateSlam", slams: town.gateSlams },
      { type: "wantedCleared", reason: "gate" },
      {
        type: "toast",
        message: t("town.wanted.gateSlam"),
      },
    );
    return events;
  }

  // 2. Underground sewer evasion timer
  if (!state.duelActive && state.level > 0) {
    if (plane === "sewer") {
      state.escapeTimer += dt;
      if (state.escapeTimer >= 5) {
        setWantedLevel(state, 0, heroX, now, save);
        events.push(
          { type: "sfx", sfx: "boon" },
          { type: "wantedCleared", reason: "sewer" },
          {
            type: "toast",
            message: t("town.wanted.sewerEvade"),
          },
        );
        return events;
      }
    } else {
      state.escapeTimer = Math.max(0, state.escapeTimer - dt * 1.5);
    }
  }

  if (freezeAi || (state.level === 0 && !state.duelActive)) {
    return events;
  }

  // 3. Step active units on exterior street/cliff (snapped cleanly to slopes)
  for (const u of state.units) {
    if (u.hp <= 0 || u.phase === "defeated") continue;
    u.vx *= Math.exp(-dt * 9);
    u.x = clampTownX(u.x + u.vx * dt, state.duelActive);
    if (u.role === "sivi-archer") {
      if (u.perchMinX !== undefined && u.perchMaxX !== undefined) {
        u.x = Math.max(u.perchMinX, Math.min(u.perchMaxX, u.x));
      } else {
        u.y = townGroundYAt(u.x);
      }
    } else if (u.role === "sivi-guard" || u.role === "sivi-captain") {
      u.y = townGroundYAt(u.x);
    } else if (u.role === "sivi-mage") {
      u.y = townGroundYAt(u.x) - 12;
    }

    if (plane !== u.plane) continue;

    if (u.boundUntil > 0 && now >= u.boundUntil && u.lastBoundBrokenAt < u.boundUntil) {
      u.lastBoundBrokenAt = now;
    }

    if (u.phase === "stagger") {
      if (now >= u.staggerUntil && now >= u.boundUntil) {
        u.phase = "chase";
        u.phaseAt = now;
      }
      continue;
    }

    const dx = heroX - u.x;
    const dy = heroY - u.y;
    const absDx = Math.abs(dx);
    u.facing = dx >= 0 ? 1 : -1;

    if (u.phase === "windup") {
      const windDur =
        u.role === "sivi-archer"
          ? 0.52
          : u.role === "sivi-mage"
            ? 0.62
            : u.windupKind === "slam"
              ? 0.58
              : u.windupKind === "lunge"
                ? 0.48
                : u.windupKind === "combo" && u.comboStep === 1
                  ? 0.32
                  : u.isCaptain
                    ? 0.42
                    : 0.44;
      if (now - u.phaseAt >= windDur) {
        u.phase = "attack";
        u.phaseAt = now;
        u.attackCycle += 1;
        if (u.role === "sivi-archer") {
          const aimVx = Math.max(-580, Math.min(580, dx * 1.45));
          const aimVy = Math.max(-340, Math.min(220, dy * 1.2 - 80));
          state.projectiles.push({
            id: `tarrow-${++state.projSerial}`,
            kind: "arrow",
            x: u.x + u.facing * 20,
            y: u.y - 36,
            vx: Math.abs(aimVx) < 200 ? u.facing * 440 : aimVx,
            vy: aimVy,
            born: now,
            life: 2.2,
            reflected: false,
            damage: 1,
          });
          events.push({ type: "sfx", sfx: "lotusShot" });
          u.lastAttackReleasedAt = now;
        } else if (u.role === "sivi-mage") {
          const baseAng = Math.atan2(dy, dx);
          for (const spread of [-0.14, 0.14]) {
            const ang = baseAng + spread;
            state.projectiles.push({
              id: `tbolt-${++state.projSerial}`,
              kind: "bolt",
              x: u.x + u.facing * 18,
              y: u.y - 38,
              vx: Math.cos(ang) * 370,
              vy: Math.sin(ang) * 370,
              born: now,
              life: 2.5,
              reflected: false,
              damage: 1,
            });
          }
          events.push({ type: "sfx", sfx: "elfChant" });
        } else if (u.isCaptain) {
          u.vx =
            u.facing *
            (u.windupKind === "lunge"
              ? 410
              : u.windupKind === "slam"
                ? 280
                : u.comboStep === 1
                  ? 310
                  : 240);
          events.push({
            type: "sfx",
            sfx:
              u.windupKind === "slam" || u.comboStep === 1
                ? "heavySlash"
                : "slash",
          });
          if (u.windupKind === "slam") {
            for (const dir of [-1, 1] as const) {
              state.projectiles.push({
                id: `twave-${++state.projSerial}`,
                kind: "shockwave",
                x: u.x + dir * 26,
                y: u.y - 12,
                vx: dir * 360,
                vy: 0,
                born: now,
                life: 0.95,
                reflected: false,
                damage: 1,
              });
            }
          }
        } else {
          u.vx = u.facing * 225;
          events.push({ type: "sfx", sfx: "slash" });
        }
      }
      continue;
    }

    if (u.phase === "attack") {
      if (
        (u.role === "sivi-guard" || u.role === "sivi-captain") &&
        u.attackDeliveredCycle !== u.attackCycle
      ) {
        const reach =
          u.windupKind === "slam"
            ? 132
            : u.windupKind === "lunge"
              ? 122
              : u.isCaptain
                ? u.comboStep === 1
                  ? 124
                  : 108
                : 84;
        if (absDx <= reach && Math.abs(dy) <= 82 && dx * u.facing >= -28) {
          u.attackDeliveredCycle = u.attackCycle;
          events.push({
            type: "heroHit",
            x: u.x,
            y: u.y - 36,
            direction: u.facing,
            instance: `town-${u.id}-${u.attackCycle}`,
            damage: 1,
          });
        }
      }
      const swingDur = u.isCaptain && u.windupKind === "combo" && u.comboStep === 0 ? 0.18 : 0.24;
      if (now - u.phaseAt >= swingDur) {
        if (u.isCaptain && u.windupKind === "combo" && u.comboStep === 0) {
          // Direct 2-hit follow-up cleave
          u.comboStep = 1;
          u.phase = "windup";
          u.phaseAt = now;
        } else {
          u.comboStep = 0;
          u.phase = "recover";
          u.phaseAt = now;
          u.attackCdUntil = now + (u.isCaptain ? 0.58 : 0.95);
        }
      }
      continue;
    }

    if (u.phase === "recover") {
      if (now >= u.attackCdUntil) {
        u.phase = "chase";
        u.phaseAt = now;
      }
      continue;
    }

    // Chase / patrol movement & trigger attack windups
    if (u.role === "sivi-archer") {
      if (now >= u.attackCdUntil && absDx < 780) {
        u.phase = "windup";
        u.phaseAt = now;
        u.windupKind = "arrow";
      }
      continue;
    }

    if (u.role === "sivi-mage") {
      if (absDx < 96 && now >= u.blinkCdUntil) {
        u.blinkCdUntil = now + 4.2;
        u.lastBlinkAt = now;
        u.x = clampTownX(u.x - u.facing * 165, state.duelActive);
        u.y = townGroundYAt(u.x) - 12;
        events.push({ type: "sfx", sfx: "blink" });
        continue;
      }
      if (absDx > 290) {
        u.vx = u.facing * 125;
      } else if (absDx < 155) {
        u.vx = -u.facing * 105;
      }
      if (now >= u.attackCdUntil && absDx < 620) {
        u.phase = "windup";
        u.phaseAt = now;
        u.windupKind = "bolt";
      }
      continue;
    }

    if (u.isCaptain) {
      if (absDx >= 135 && absDx <= 315 && Math.abs(dy) <= 105 && now >= u.attackCdUntil) {
        u.phase = "windup";
        u.phaseAt = now;
        u.comboStep = 0;
        u.windupKind = u.attackCycle % 3 === 2 ? "slam" : "lunge";
      } else if (absDx <= 118 && Math.abs(dy) <= 95 && now >= u.attackCdUntil) {
        u.phase = "windup";
        u.phaseAt = now;
        u.comboStep = 0;
        u.windupKind = u.attackCycle % 3 === 2 ? "slam" : "combo";
      } else {
        u.vx = u.facing * 230;
      }
      continue;
    }

    const triggerDist = 86;
    if (absDx <= triggerDist && Math.abs(dy) <= 90 && now >= u.attackCdUntil) {
      u.phase = "windup";
      u.phaseAt = now;
      u.windupKind = "slash";
    } else if (absDx > triggerDist * 0.72) {
      u.vx = u.facing * 155;
    }
  }

  // 3b. ★3 East Watchtower Sivi Siege Ballista
  if (
    state.ballista.active &&
    !state.ballista.destroyed &&
    plane === "exterior"
  ) {
    const b = state.ballista;
    const age = now - b.phaseAt;
    const inRange = heroX >= -2650 && heroX <= -90;
    if (b.phase === "idle") {
      if (inRange && age >= 1.8) {
        b.phase = "aim";
        b.phaseAt = now;
        b.targetX = heroX;
        b.targetY = heroY - 30;
        events.push({ type: "sfx", sfx: "elfChant" });
      }
    } else if (b.phase === "aim") {
      if (age < 0.8) {
        // Track hero smoothly before locking aim for last 0.3s
        b.targetX += (heroX - b.targetX) * Math.min(1, dt * 8);
        b.targetY += (heroY - 30 - b.targetY) * Math.min(1, dt * 8);
      }
      if (age >= 1.1) {
        const dx = b.targetX - b.x;
        const dy = b.targetY - (b.y - 24);
        const len = Math.max(1, Math.hypot(dx, dy));
        state.projectiles.push({
          id: `tballista-${++state.projSerial}`,
          kind: "ballista-bolt",
          x: b.x + (dx / len) * 24,
          y: b.y - 24 + (dy / len) * 24,
          vx: (dx / len) * 780,
          vy: (dy / len) * 780,
          born: now,
          life: 2.2,
          reflected: false,
          damage: 2,
        });
        b.phase = "cooldown";
        b.phaseAt = now;
        events.push({ type: "sfx", sfx: "heavySlash" });
      }
    } else if (b.phase === "cooldown") {
      if (age >= 2.8) {
        b.phase = "idle";
        b.phaseAt = now;
      }
    }
  }

  // 4. Step projectiles & resolve reflected hits (including Siege Ballista parry-back!)
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    if (!p.reflected && p.hitHeroAt !== undefined) {
      state.projectiles.splice(i, 1);
      continue;
    }
    if (now - p.born >= p.life) {
      state.projectiles.splice(i, 1);
      continue;
    }
    if (p.kind === "arrow") {
      p.vy += 320 * dt;
    } else if (p.kind === "shockwave") {
      p.y = townGroundYAt(p.x) - 12;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (!p.reflected && plane === "exterior") {
      const hitW = p.kind === "ballista-bolt" ? 26 : p.kind === "shockwave" ? 28 : 22;
      const hitH = p.kind === "shockwave" ? 30 : 32;
      if (Math.abs(p.x - heroX) < hitW && Math.abs(p.y - (heroY - 28)) < hitH) {
        p.hitHeroAt = now;
        events.push({
          type: "heroHit",
          x: p.x,
          y: p.y,
          direction: p.vx >= 0 ? 1 : -1,
          instance: `town-proj-${p.id}`,
          damage: p.damage,
          projId: p.id,
        });
        continue;
      }
    } else if (p.reflected && plane === "exterior") {
      if (
        p.kind === "ballista-bolt" &&
        state.ballista.active &&
        !state.ballista.destroyed &&
        Math.hypot(p.x - state.ballista.x, p.y - (state.ballista.y - 20)) <= 46
      ) {
        state.ballista.hp = 0;
        state.ballista.destroyed = true;
        state.ballista.phase = "disabled";
        state.ballista.flashUntil = now + 0.25;
        state.projectiles.splice(i, 1);
        events.push(
          { type: "sfx", sfx: "explode" },
          {
            type: "ballistaDestroyed",
            byParry: true,
            x: state.ballista.x,
            y: state.ballista.y - 24,
          },
          {
            type: "toast",
            message: t("town.wanted.ballistaParried"),
          },
        );
        continue;
      }
      let struck = false;
      let hitX = p.x;
      for (const u of state.units) {
        if (u.hp <= 0 || u.phase === "defeated") continue;
        if (u.plane !== plane) continue;
        if (Math.abs(p.x - u.x) < 28 && Math.abs(p.y - (u.y - 34)) < 40) {
          u.flashUntil = now + 0.16;
          hitX = u.x;
          const dmg = Math.max(2, p.damage);
          if (u.lockHp && u.hp - dmg <= 1) {
            u.hp = 1;
            if (resolveCaptainLockWin(state, u, now, save, events)) {
              state.projectiles.splice(i, 1);
              return events;
            }
          } else {
            u.hp = Math.max(0, u.hp - dmg);
            if (u.hp === 0) {
              u.phase = "defeated";
              u.defeatedAt = now;
              u.deathDir = p.vx >= 0 ? 1 : -1;
              state.defeatedNonCaptains += 1;
            }
          }
          events.push({ type: "sfx", sfx: "heavyHit" });
          struck = true;
          break;
        }
      }
      if (struck) {
        state.projectiles.splice(i, 1);
        if (!state.duelActive) {
          if (state.level === 1) {
            setWantedLevel(state, 2, hitX, now, save);
            events.push(
              { type: "sfx", sfx: "bellToll" },
              { type: "wantedEscalated", level: 2 },
              {
                type: "toast",
                message: t("town.wanted.lv2Guard"),
              },
            );
            return events;
          } else if (state.level === 2 && state.defeatedNonCaptains >= 2) {
            setWantedLevel(state, 3, hitX, now, save);
            events.push(
              { type: "sfx", sfx: "bossRoar" },
              { type: "wantedEscalated", level: 3 },
              {
                type: "toast",
                message: t("town.wanted.lv3"),
              },
            );
            return events;
          }
        }
      }
    }
  }

  return events;
}

export function resolveTownDefeat(
  state: TownWantedState,
  save: Save,
): {
  kind: "duel-loss" | "bailout";
  reason: "duel" | "rescue" | "paid" | "signet-waived" | "no-coins";
  x: number;
  y: number;
  plane: TownPlane;
  bailPaid: number;
} {
  if (state.duelActive) {
    setWantedLevel(state, 0, -4860, 0, save);
    return {
      kind: "duel-loss",
      reason: "duel",
      x: -4860,
      y: TOWN_STREET_Y,
      plane: "exterior",
      bailPaid: 0,
    };
  }
  if (state.level === 0) {
    setWantedLevel(state, 0, -140, 0, save);
    return {
      kind: "bailout",
      reason: "rescue",
      x: -140,
      y: 1104,
      plane: "exterior",
      bailPaid: 0,
    };
  }
  const prevLevel = state.level;
  const town = ensureTownState(save);
  town.bailoutCount += 1;
  const signetWaived = hasSiviStarSignet(save);
  const targetBail = signetWaived ? 0 : 3 * prevLevel;
  const bailPaid = Math.min(townCoins(save), targetBail);
  if (bailPaid > 0) spendBeadCoins(save, bailPaid);
  setWantedLevel(state, 0, -140, 0, save);
  return {
    kind: "bailout",
    reason:
      bailPaid > 0 ? "paid" : signetWaived ? "signet-waived" : "no-coins",
    x: -140,
    y: 1104,
    plane: "exterior",
    bailPaid,
  };
}
