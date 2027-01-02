import { type Difficulty } from "./boss.ts";
import { t } from "./i18n/index.ts";

export type PrincessElement = "flame" | "frost" | "storm" | "starlight";
export type PrincessSlotMode = "enchant" | "spell";
export type PrincessDualMode = "dual-enchant" | "hybrid" | "dual-spell";

export interface PrincessSlot {
  element: PrincessElement;
  mode: PrincessSlotMode;
  spell?:
    | "flame-trail"
    | "frost-nova"
    | "storm-bolt"
    | "star-prison"
    | "star-orb"
    | "blade-wave"
    | "star-pull"
    | "arrow-rain";
  expiresAt: number;
}

export type PrincessPhase =
  | "dialog"
  | "stalk"
  | "chant"
  | "flurry-warn"
  | "flurry"
  | "rise-warn"
  | "rise"
  | "dash-warn"
  | "dash"
  | "blink"
  | "awaken"
  | "verdict-warn"
  | "verdict"
  | "recover"
  | "bound"
  | "defeated";

export type PrincessTarget = {
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  onGround?: boolean;
};

export type PrincessTacticTag =
  | "retain-chant"
  | "blink-chant"
  | "shield-poise"
  | "parry-read"
  | "stagger-combo";

export type PrincessEvent =
  | {
      kind: "chant-start";
      mode: PrincessDualMode;
      slots: [PrincessSlot, PrincessSlot];
      retainedSlot?: 0 | 1;
    }
  | {
      kind: "chant-complete";
      mode: PrincessDualMode;
      slots: [PrincessSlot, PrincessSlot];
    }
  | { kind: "chant-interrupted"; x: number; y: number }
  | { kind: "heal"; amount: number; x: number; y: number }
  | { kind: "shield-up"; layers: number; x: number; y: number }
  | { kind: "shield-break"; layersLeft: number; x: number; y: number }
  | {
      kind: "melee";
      damage: number;
      range: number;
      x: number;
      y: number;
      dir: number;
      comboStep: number;
      enchanted: Record<PrincessElement, boolean>;
    }
  | { kind: "parried"; x: number; y: number }
  | { kind: "flame-trail"; x: number; y: number; delay?: number }
  | { kind: "frost-nova"; x: number; y: number; radius: number; delay?: number }
  | { kind: "storm-bolt"; x: number; y: number; damage: number; delay?: number }
  | { kind: "star-prison"; x: number; y: number; radius: number }
  | {
      kind: "star-orb";
      x: number;
      y: number;
      vx: number;
      vy: number;
      damage: number;
    }
  | {
      kind: "blade-wave";
      x: number;
      y: number;
      dir: number;
      speed: number;
      damage: number;
      frost?: boolean;
    }
  | { kind: "star-pull"; x: number; y: number; radius: number; duration?: number }
  | { kind: "arrow-rain"; x: number; y: number; damage: number; delay?: number }
  | { kind: "blink-flash"; fromX: number; toX: number; y: number }
  | { kind: "awaken"; x: number; y: number }
  | {
      kind: "verdict-slash";
      x: number;
      y: number;
      dir: number;
      damage: number;
    }
  | {
      kind: "tactic-callout";
      tag: PrincessTacticTag;
      text: string;
      x: number;
      y: number;
    }
  | { kind: "defeated"; x: number; y: number };

export interface ElvenPrincess {
  id: string;
  encounterId: string;
  name: string;
  title: string;
  arena: { left: number; right: number };
  x: number;
  y: number;
  floorY: number;
  lift: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  difficulty: Difficulty;
  shieldLayers: number;
  shieldPips: number;
  maxShields: number;
  shieldAt: number;
  slots: [PrincessSlot | null, PrincessSlot | null];
  starPull?: { x: number; until: number };
  pendingChant?: {
    mode: PrincessDualMode;
    slots: [PrincessSlot, PrincessSlot];
  };
  phase: PrincessPhase;
  phaseAt: number;
  until: number;
  facing: number;
  parryOpen: boolean;
  parryUntil: number;
  parryStagger: boolean;
  chantInterrupted: boolean;
  phase2: boolean;
  starlightHealed: boolean;
  comboStep: number;
  comboMax: number;
  verdictStep: number;
  verdictsUsed: number;
  struck: boolean;
  lightHitsTaken: number;
  hurtUntil: number;
  flinchAt: number;
  flinchDir: number;
  flinchPower: number;
  enchantTrailAt: number;
  chantCooldownAt: number;
  actionCooldownAt: number;
  verdictCooldownAt: number;
  chantCount: number;
  blinkToX: number;
  blinkAt: number;
  verdictStepAt: number;
  lastChantMode?: PrincessDualMode;
  chantReleaseAt: number;
  chantReleaseColors?: [number, number];
  chantInterruptedAt: number;
  pendingBlinkChant: boolean;
  recentParryTimes: number[];
  parryReadReady: boolean;
  feintChecked: boolean;
  feintDelayed: boolean;
  recentInterruptAt: number;
  postChantRush?: "dash" | "flurry" | "rise";
  blinkCooldownAt: number;
  airbornePressureSec: number;
}

export const PRINCESS_NAME = "晨星王女 · 艾蕾诺亚";
export const PRINCESS_SUBTITLE = "ELVEN SOVEREIGN · TWIN-CHANT DUELIST";

export const PRINCESS_ELEMENTS: Record<
  PrincessElement,
  { name: string; color: string; tint: number }
> = {
  flame: { name: "赤焰", color: "#ff8c52", tint: 0xff8c52 },
  frost: { name: "霜华", color: "#80e8ff", tint: 0x80e8ff },
  storm: { name: "霆威", color: "#c292ff", tint: 0xc292ff },
  starlight: { name: "星穹", color: "#ffe596", tint: 0xffe596 },
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export function shouldTriggerPrincess(rng = Math.random): boolean {
  return rng() < 0.5;
}

export function createElvenPrincess(opts: {
  id: string;
  encounterId: string;
  x: number;
  y: number;
  arena: { left: number; right: number };
  difficulty?: Difficulty;
  clock?: number;
  startInDialog?: boolean;
}): ElvenPrincess {
  const difficulty = opts.difficulty ?? "normal";
  const clock = opts.clock ?? 0;
  const maxHp = difficulty === "challenge" ? 115 : 90;
  const clampedX = clamp(opts.x, opts.arena.left + 80, opts.arena.right - 80);
  return {
    id: opts.id,
    encounterId: opts.encounterId,
    name: PRINCESS_NAME,
    title: PRINCESS_SUBTITLE,
    arena: { ...opts.arena },
    x: clampedX,
    y: opts.y,
    floorY: opts.y,
    lift: opts.startInDialog ? 24 : 8,
    vx: 0,
    vy: 0,
    hp: maxHp,
    maxHp,
    difficulty,
    shieldLayers: 1,
    shieldPips: 3,
    maxShields: 2,
    shieldAt: -10,
    slots: [null, null],
    phase: opts.startInDialog ? "dialog" : "stalk",
    phaseAt: clock,
    until: clock + 0.5,
    facing: -1,
    parryOpen: false,
    parryUntil: -10,
    parryStagger: false,
    chantInterrupted: false,
    phase2: false,
    starlightHealed: false,
    comboStep: 0,
    comboMax: 2,
    verdictStep: 0,
    verdictsUsed: 0,
    struck: false,
    lightHitsTaken: 0,
    hurtUntil: -10,
    flinchAt: -10,
    flinchDir: 1,
    flinchPower: 0,
    enchantTrailAt: clock,
    chantCooldownAt: clock + 0.45,
    actionCooldownAt: clock + 0.5,
    verdictCooldownAt: clock + 4.5,
    chantCount: 0,
    blinkToX: clampedX,
    blinkAt: -10,
    verdictStepAt: -10,
    chantReleaseAt: -10,
    chantInterruptedAt: -10,
    pendingBlinkChant: false,
    recentParryTimes: [],
    parryReadReady: false,
    feintChecked: false,
    feintDelayed: false,
    recentInterruptAt: -10,
    blinkCooldownAt: -10,
    airbornePressureSec: 0,
  };
}

export function startPrincessDuel(p: ElvenPrincess, time: number): void {
  if (p.phase !== "dialog") return;
  p.phase = "stalk";
  p.phaseAt = time;
  p.until = time + 0.3;
  p.chantCooldownAt = time + 0.25;
  p.actionCooldownAt = time + 0.35;
  p.verdictCooldownAt = time + 5.0;
}

export function hasPrincessEnchant(
  p: ElvenPrincess,
  element: PrincessElement,
  time: number,
): boolean {
  return p.slots.some(
    (s) =>
      s !== null &&
      s.mode === "enchant" &&
      s.element === element &&
      time < s.expiresAt,
  );
}

export function activePrincessEnchants(
  p: ElvenPrincess,
  time: number,
): Record<PrincessElement, boolean> {
  return {
    flame: hasPrincessEnchant(p, "flame", time),
    frost: hasPrincessEnchant(p, "frost", time),
    storm: hasPrincessEnchant(p, "storm", time),
    starlight: hasPrincessEnchant(p, "starlight", time),
  };
}

export function getPrincessHaste(p: ElvenPrincess, time: number): number {
  return hasPrincessEnchant(p, "storm", time) ? 1.28 : 1;
}

function chooseTwinChantLoadout(
  p: ElvenPrincess,
  dist: number,
  time: number,
  rng: () => number,
): { mode: PrincessDualMode; slots: [PrincessSlot, PrincessSlot] } {
  const enchantDur = 11.5;
  const spellDur = 2.4;
  const roll = p.chantCount++ % 3;
  const mode: PrincessDualMode =
    roll === 0 ? "dual-enchant" : roll === 1 ? "hybrid" : "dual-spell";

  if (mode === "dual-enchant") {
    const defensive =
      p.hp < p.maxHp * 0.72 && !p.starlightHealed && rng() < 0.55;
    const [eA, eB]: [PrincessElement, PrincessElement] = defensive
      ? ["frost", "starlight"]
      : ["flame", "storm"];
    return {
      mode,
      slots: [
        { element: eA, mode: "enchant", expiresAt: time + enchantDur },
        { element: eB, mode: "enchant", expiresAt: time + enchantDur },
      ],
    };
  }

  if (mode === "hybrid") {
    const enchantEl: PrincessElement =
      p.phase2 || rng() < 0.5 ? "storm" : "flame";
    const spellEl: PrincessElement = dist > 190 ? "frost" : "starlight";
    const spell =
      dist > 190
        ? "blade-wave"
        : p.phase2 && rng() < 0.45
          ? "star-pull"
          : "frost-nova";
    return {
      mode,
      slots: [
        { element: enchantEl, mode: "enchant", expiresAt: time + enchantDur },
        {
          element: spell === "frost-nova" ? "frost" : spellEl,
          mode: "spell",
          spell,
          expiresAt: time + spellDur,
        },
      ],
    };
  }

  // dual-spell
  if (p.phase2 && rng() < 0.5) {
    return {
      mode,
      slots: [
        {
          element: "starlight",
          mode: "spell",
          spell: "star-pull",
          expiresAt: time + spellDur,
        },
        {
          element: "storm",
          mode: "spell",
          spell: "arrow-rain",
          expiresAt: time + spellDur,
        },
      ],
    };
  }
  if (dist > 210) {
    return {
      mode,
      slots: [
        {
          element: "starlight",
          mode: "spell",
          spell: "star-orb",
          expiresAt: time + spellDur,
        },
        {
          element: "frost",
          mode: "spell",
          spell: "blade-wave",
          expiresAt: time + spellDur,
        },
      ],
    };
  }
  return {
    mode,
    slots: [
      {
        element: "starlight",
        mode: "spell",
        spell: "star-prison",
        expiresAt: time + spellDur,
      },
      {
        element: "storm",
        mode: "spell",
        spell: "storm-bolt",
        expiresAt: time + spellDur,
      },
    ],
  };
}

function leadTargetX(
  p: ElvenPrincess,
  target: PrincessTarget,
  scale = 0.34,
): number {
  const lead = clamp((target.vx ?? 0) * scale, -120, 120);
  return clamp(target.x + lead, p.arena.left + 44, p.arena.right - 44);
}

function chooseSafeBlinkX(
  p: ElvenPrincess,
  targetX: number,
  distance = 260,
): number {
  const minX = p.arena.left + 64;
  const maxX = p.arena.right - 64;
  const awayDir = p.x >= targetX ? 1 : -1;
  const primary = clamp(targetX + awayDir * distance, minX, maxX);
  const alternate = clamp(targetX - awayDir * distance, minX, maxX);
  return Math.abs(primary - targetX) >= Math.abs(alternate - targetX)
    ? primary
    : alternate;
}

function chooseChallengeSituationSpell(
  p: ElvenPrincess,
  dist: number,
  airborne: boolean,
  time: number,
  rng: () => number,
): PrincessSlot {
  const spellDur = 2.4;
  if (airborne) {
    return rng() < 0.55
      ? { element: "starlight", mode: "spell", spell: "star-orb", expiresAt: time + spellDur }
      : { element: "storm", mode: "spell", spell: "arrow-rain", expiresAt: time + spellDur };
  }
  if (dist < 165) {
    return rng() < 0.55
      ? { element: "frost", mode: "spell", spell: "frost-nova", expiresAt: time + spellDur }
      : { element: "starlight", mode: "spell", spell: "star-prison", expiresAt: time + spellDur };
  }
  if (dist > 220) {
    return rng() < 0.5
      ? { element: "starlight", mode: "spell", spell: "star-pull", expiresAt: time + spellDur }
      : { element: "frost", mode: "spell", spell: "blade-wave", expiresAt: time + spellDur };
  }
  return rng() < 0.5
    ? { element: "storm", mode: "spell", spell: "storm-bolt", expiresAt: time + spellDur }
    : { element: "frost", mode: "spell", spell: "blade-wave", expiresAt: time + spellDur };
}

function chooseChallengeTwinChantLoadout(
  p: ElvenPrincess,
  target: PrincessTarget,
  dist: number,
  time: number,
  rng: () => number,
): {
  mode: PrincessDualMode;
  slots: [PrincessSlot, PrincessSlot];
  retainedSlot?: 0 | 1;
} {
  const enchantDur = 11.5;
  const spellDur = 2.4;
  const airborne =
    target.y < p.floorY - 46 || p.airbornePressureSec >= 0.45;
  const enchantPriority: Record<PrincessElement, number> = {
    starlight: p.shieldLayers === 0 || p.hp <= p.maxHp * 0.6 ? 4 : 1,
    storm: 3,
    flame: 2,
    frost: 1.5,
  };

  // Single-slot hot-swap: keep active enchant with >= 3.5s remaining instead of overwriting both slots.
  const activeEnchants: { idx: 0 | 1; slot: PrincessSlot; score: number }[] = [];
  for (const idx of [0, 1] as const) {
    const s = p.slots[idx];
    if (s && s.mode === "enchant" && s.expiresAt - time >= 3.5) {
      activeEnchants.push({
        idx,
        slot: s,
        score: enchantPriority[s.element],
      });
    }
  }
  if (activeEnchants.length > 0) {
    activeEnchants.sort((a, b) => b.score - a.score);
    const keep = activeEnchants[0];
    const keptSlot: PrincessSlot = { ...keep.slot };
    const needShieldOrHeal =
      p.shieldLayers === 0 || (p.hp <= p.maxHp * 0.6 && !p.starlightHealed);
    let replacement: PrincessSlot;
    if (needShieldOrHeal && keptSlot.element !== "starlight") {
      replacement = {
        element: "starlight",
        mode: "enchant",
        expiresAt: time + enchantDur,
      };
    } else if (activeEnchants.length === 1 && !airborne && dist >= 145 && dist <= 225 && rng() < 0.35) {
      const complementary: PrincessElement =
        keptSlot.element === "storm" ? "flame" : "storm";
      replacement = {
        element: complementary,
        mode: "enchant",
        expiresAt: time + enchantDur,
      };
    } else {
      replacement = chooseChallengeSituationSpell(p, dist, airborne, time, rng);
    }
    const mode: PrincessDualMode =
      replacement.mode === "enchant" ? "dual-enchant" : "hybrid";
    const slots: [PrincessSlot, PrincessSlot] =
      keep.idx === 0 ? [keptSlot, replacement] : [replacement, keptSlot];
    p.chantCount++;
    return { mode, slots, retainedSlot: keep.idx };
  }

  p.chantCount++;

  // 1. Shield-broken or low-HP survival recovery
  if (p.shieldLayers === 0 || (p.hp <= p.maxHp * 0.6 && !p.starlightHealed)) {
    if (dist < 165) {
      return {
        mode: "hybrid",
        slots: [
          { element: "starlight", mode: "enchant", expiresAt: time + enchantDur },
          { element: "frost", mode: "spell", spell: "frost-nova", expiresAt: time + spellDur },
        ],
      };
    }
    return {
      mode: "dual-enchant",
      slots: [
        { element: "starlight", mode: "enchant", expiresAt: time + enchantDur },
        {
          element: p.phase2 || dist > 200 ? "storm" : "frost",
          mode: "enchant",
          expiresAt: time + enchantDur,
        },
      ],
    };
  }

  // 2. Anti-air response when hero stays airborne
  if (airborne) {
    if (rng() < 0.68) {
      return {
        mode: "dual-spell",
        slots: [
          { element: "starlight", mode: "spell", spell: "star-orb", expiresAt: time + spellDur },
          { element: "storm", mode: "spell", spell: "arrow-rain", expiresAt: time + spellDur },
        ],
      };
    }
    return {
      mode: "hybrid",
      slots: [
        { element: "storm", mode: "enchant", expiresAt: time + enchantDur },
        { element: "starlight", mode: "spell", spell: "star-orb", expiresAt: time + spellDur },
      ],
    };
  }

  // 3. Close-range pressure break (also right after a close-range blink-chant escape)
  const justBlinkEscaped = time - p.blinkAt <= 0.05;
  if (dist < 165 || justBlinkEscaped) {
    if (rng() < 0.6) {
      return {
        mode: "dual-spell",
        slots: [
          { element: "starlight", mode: "spell", spell: "star-prison", expiresAt: time + spellDur },
          { element: "storm", mode: "spell", spell: "storm-bolt", expiresAt: time + spellDur },
        ],
      };
    }
    return {
      mode: "hybrid",
      slots:
        dist < 165
          ? [
              { element: "flame", mode: "enchant", expiresAt: time + enchantDur },
              { element: "frost", mode: "spell", spell: "frost-nova", expiresAt: time + spellDur },
            ]
          : [
              { element: "storm", mode: "enchant", expiresAt: time + enchantDur },
              { element: "frost", mode: "spell", spell: "blade-wave", expiresAt: time + spellDur },
            ],
    };
  }

  // 4. Long-range pull or zoning trap
  if (dist > 220) {
    if (rng() < 0.58) {
      return {
        mode: "dual-spell",
        slots: [
          { element: "starlight", mode: "spell", spell: "star-pull", expiresAt: time + spellDur },
          { element: "frost", mode: "spell", spell: "frost-nova", expiresAt: time + spellDur },
        ],
      };
    }
    return {
      mode: "dual-spell",
      slots: [
        { element: "frost", mode: "spell", spell: "blade-wave", expiresAt: time + spellDur },
        { element: "storm", mode: "spell", spell: "arrow-rain", expiresAt: time + spellDur },
      ],
    };
  }

  // 5. Standard mid-range duel escalation
  if (rng() < 0.45) {
    return {
      mode: "dual-enchant",
      slots: [
        { element: "flame", mode: "enchant", expiresAt: time + enchantDur },
        { element: "storm", mode: "enchant", expiresAt: time + enchantDur },
      ],
    };
  }
  return {
    mode: "hybrid",
    slots: [
      { element: p.phase2 ? "storm" : "flame", mode: "enchant", expiresAt: time + enchantDur },
      { element: "frost", mode: "spell", spell: "blade-wave", expiresAt: time + spellDur },
    ],
  };
}

const STAR_PULL_RADIUS = 290;

function emitSpellForSlot(
  p: ElvenPrincess,
  slot: PrincessSlot,
  targetX: number,
  targetY: number,
  events: PrincessEvent[],
  delay = 0,
) {
  const dir = targetX >= p.x ? 1 : -1;
  switch (slot.spell) {
    case "flame-trail":
      for (const offset of [-48, 0, 48]) {
        events.push({
          kind: "flame-trail",
          x: clamp(
            p.x + dir * (64 + offset),
            p.arena.left + 32,
            p.arena.right - 32,
          ),
          y: p.floorY,
          ...(delay > 0 ? { delay } : {}),
        });
      }
      break;
    case "frost-nova":
      events.push({
        kind: "frost-nova",
        x: p.x,
        y: p.floorY,
        radius: delay > 0 ? 165 : 150,
        ...(delay > 0 ? { delay } : {}),
      });
      break;
    case "storm-bolt":
      events.push({
        kind: "storm-bolt",
        x: clamp(targetX, p.arena.left + 40, p.arena.right - 40),
        y: p.floorY,
        damage: 2,
        ...(delay > 0 ? { delay } : {}),
      });
      break;
    case "star-prison":
      events.push({
        kind: "star-prison",
        x: clamp(targetX, p.arena.left + 44, p.arena.right - 44),
        y: p.floorY,
        radius: 68,
      });
      break;
    case "star-orb": {
      const fan =
        p.difficulty === "challenge" && targetY < p.floorY - 40
          ? [-115, -55, 15]
          : p.difficulty === "challenge"
            ? [-72, -16, 26]
            : [-65, 25];
      for (const vy of fan) {
        events.push({
          kind: "star-orb",
          x: p.x + dir * 24,
          y: p.floorY - 46 + vy * 0.15,
          vx: dir * (p.phase2 ? 320 : 280),
          vy,
          damage: 1,
        });
      }
      break;
    }
    case "blade-wave":
      events.push({
        kind: "blade-wave",
        x: p.x + dir * 28,
        y: p.floorY - 34,
        dir,
        speed: p.phase2 ? 430 : 380,
        damage: 2,
        frost: slot.element === "frost",
      });
      break;
    case "star-pull":
      events.push({ kind: "star-pull", x: p.x, y: p.floorY, radius: STAR_PULL_RADIUS });
      break;
    case "arrow-rain":
      for (const off of [-75, 0, 75]) {
        events.push({
          kind: "arrow-rain",
          x: clamp(targetX + off, p.arena.left + 36, p.arena.right - 36),
          y: p.floorY,
          damage: 2,
          ...(delay > 0 ? { delay } : {}),
        });
      }
      break;
  }
}

function emitChallengeTwinSpells(
  p: ElvenPrincess,
  slots: readonly [PrincessSlot, PrincessSlot],
  target: PrincessTarget,
  events: PrincessEvent[],
) {
  const spellSlots = slots.filter((s) => s.mode === "spell");
  if (spellSlots.length === 0) return;

  const predX = leadTargetX(p, target, 0.34);
  if (spellSlots.length === 1) {
    const s = spellSlots[0];
    const tx = s.spell === "storm-bolt" || s.spell === "arrow-rain" ? predX : target.x;
    emitSpellForSlot(p, s, tx, target.y, events);
    return;
  }

  const [a, b] = spellSlots;
  const has = (name: PrincessSlot["spell"]) =>
    a.spell === name || b.spell === name;

  // 1. Star-Prison (lock position) + Staggered Predictive Storm-Bolt (punish escape lane)
  if (has("star-prison") && has("storm-bolt")) {
    emitSpellForSlot(
      p,
      { element: "starlight", mode: "spell", spell: "star-prison", expiresAt: a.expiresAt },
      target.x,
      target.y,
      events,
    );
    const awayDir = Math.sign((target.vx ?? 0) || target.x - p.x || 1);
    events.push(
      {
        kind: "storm-bolt",
        x: predX,
        y: p.floorY,
        damage: 2,
        delay: 0.34,
      },
      {
        kind: "storm-bolt",
        x: clamp(target.x - awayDir * 115, p.arena.left + 44, p.arena.right - 44),
        y: p.floorY,
        damage: 2,
        delay: 0.42,
      },
      {
        kind: "tactic-callout",
        tag: "stagger-combo",
        text: t("princess.ai.stagger"),
        x: p.x,
        y: p.floorY,
      },
    );
    return;
  }

  // 2. Star-Pull (yank inward) + Delayed Frost-Nova (detonate as player arrives)
  if (has("star-pull") && has("frost-nova")) {
    const delay = 0.28;
    events.push({
      kind: "star-pull",
      x: p.x,
      y: p.floorY,
      radius: STAR_PULL_RADIUS,
      duration: delay,
    });
    emitSpellForSlot(
      p,
      { element: "frost", mode: "spell", spell: "frost-nova", expiresAt: b.expiresAt },
      target.x,
      target.y,
      events,
      delay,
    );
    events.push({
      kind: "tactic-callout",
      tag: "stagger-combo",
      text: t("princess.ai.stagger"),
      x: p.x,
      y: p.floorY,
    });
    return;
  }

  // 3. Any other dual-spell combination: immediate setup + delayed follow-up aiming predicted landing spot
  emitSpellForSlot(p, a, target.x, target.y, events, 0);
  emitSpellForSlot(
    p,
    b,
    b.spell === "arrow-rain" || b.spell === "storm-bolt" ? predX : target.x,
    target.y,
    events,
    0.28,
  );
  events.push({
    kind: "tactic-callout",
    tag: "stagger-combo",
    text: t("princess.ai.stagger"),
    x: p.x,
    y: p.floorY,
  });
}

function beginPrincessChant(
  p: ElvenPrincess,
  target: PrincessTarget,
  dist: number,
  time: number,
  rng: () => number,
  events: PrincessEvent[],
) {
  const loadout: {
    mode: PrincessDualMode;
    slots: [PrincessSlot, PrincessSlot];
    retainedSlot?: 0 | 1;
  } =
    p.difficulty === "challenge"
      ? chooseChallengeTwinChantLoadout(p, target, dist, time, rng)
      : chooseTwinChantLoadout(p, dist, time, rng);
  p.pendingChant = { mode: loadout.mode, slots: loadout.slots };
  p.phase = "chant";
  p.phaseAt = time;
  p.until =
    time +
    (p.difficulty === "challenge"
      ? p.phase2
        ? 0.72
        : 0.85
      : p.phase2
        ? 0.8
        : 0.95);
  p.vx = 0;
  p.postChantRush =
    p.difficulty === "challenge" && loadout.mode === "hybrid"
      ? dist >= 175
        ? "dash"
        : "flurry"
      : undefined;
  const retainedSlot = loadout.retainedSlot;
  events.push({
    kind: "chant-start",
    mode: loadout.mode,
    slots: loadout.slots,
    ...(retainedSlot !== undefined ? { retainedSlot } : {}),
  });
  if (retainedSlot !== undefined) {
    events.push({
      kind: "tactic-callout",
      tag: "retain-chant",
      text: t("princess.ai.holdSlot"),
      x: p.x,
      y: p.floorY,
    });
  }
}

export function stepElvenPrincess(
  p: ElvenPrincess,
  target: PrincessTarget,
  dt: number,
  time: number,
  rng = Math.random,
): PrincessEvent[] {
  const events: PrincessEvent[] = [];
  if (p.phase === "defeated") {
    const prevLift = p.lift;
    p.vx = 0;
    p.lift = Math.max(0, p.lift - 40 * dt);
    p.vy = dt > 0 ? -(p.lift - prevLift) / dt : 0;
    return events;
  }

  // Expire elapsed enchantments cleanly
  p.slots = [
    p.slots[0] && time < p.slots[0].expiresAt ? p.slots[0] : null,
    p.slots[1] && time < p.slots[1].expiresAt ? p.slots[1] : null,
  ];
  if (p.difficulty === "challenge") {
    const heroAirborne =
      target.y < p.floorY - 46 || target.onGround === false;
    p.airbornePressureSec = heroAirborne
      ? Math.min(2, p.airbornePressureSec + dt)
      : Math.max(0, p.airbornePressureSec - dt * 1.5);
  }

  const dx = target.x - p.x;
  const dist = Math.abs(dx);
  const haste = getPrincessHaste(p, time);
  const enchants = activePrincessEnchants(p, time);

  // Target aerial height per phase
  const targetLift =
    p.phase === "dialog"
      ? 24
      : p.phase === "awaken" || p.phase === "verdict-warn"
        ? 46
        : p.phase === "rise-warn" || p.phase === "rise"
          ? 74
          : p.phase === "chant"
            ? 28
            : p.phase === "recover" || p.phase === "bound"
              ? 4
              : 10;
  const prevLift = p.lift;
  p.lift += (targetLift - p.lift) * Math.min(1, dt * 8);
  p.vy = dt > 0 ? -(p.lift - prevLift) / dt : 0;

  if (p.phase === "dialog") {
    p.facing = dx >= 0 ? 1 : -1;
    p.vx = 0;
    return events;
  }

  // Phase 2 Awakening check at <= 50% HP
  if (
    !p.phase2 &&
    p.hp <= p.maxHp * 0.5 &&
    p.phase !== "awaken" &&
    p.phase !== "bound"
  ) {
    p.phase2 = true;
    p.shieldLayers = Math.min(p.maxShields, Math.max(p.shieldLayers, 2));
    p.shieldPips = 3;
    p.parryOpen = false;
    p.parryStagger = false;
    p.chantInterrupted = false;
    p.pendingChant = undefined;
    p.phase = "awaken";
    p.phaseAt = time;
    p.until = time + 1.05;
    p.vx = 0;
    p.facing = dx >= 0 ? 1 : -1;
    events.push(
      { kind: "awaken", x: p.x, y: p.floorY },
      { kind: "shield-up", layers: p.shieldLayers, x: p.x, y: p.floorY },
    );
    return events;
  }

  if (p.phase === "bound" || p.phase === "recover") {
    p.vx = 0;
    if (time >= p.until) {
      p.parryStagger = false;
      p.chantInterrupted = false;
      p.phase = "stalk";
      p.phaseAt = time;
    }
    return events;
  }

  if (p.phase === "awaken") {
    p.vx = 0;
    p.facing = dx >= 0 ? 1 : -1;
    if (time >= p.until) {
      p.phase = "verdict-warn";
      p.phaseAt = time;
      p.until = time + 0.72;
      p.verdictStep = 0;
      p.verdictsUsed++;
      p.verdictCooldownAt = time + 11.0;
      for (const off of [-140, -40, 40, 140]) {
        events.push({
          kind: "arrow-rain",
          x: clamp(target.x + off, p.arena.left + 40, p.arena.right - 40),
          y: p.floorY,
          damage: 2,
        });
      }
    }
    return events;
  }

  if (p.phase === "chant") {
    p.vx = 0;
    p.facing = dx >= 0 ? 1 : -1;
    if (time >= p.until && p.pendingChant) {
      const done = p.pendingChant;
      p.pendingChant = undefined;
      p.slots = [{ ...done.slots[0] }, { ...done.slots[1] }];
      p.enchantTrailAt = time;
      p.chantCooldownAt =
        time +
        (p.difficulty === "challenge"
          ? p.phase2
            ? 5.2
            : 6.4
          : p.phase2
            ? 6.2
            : 7.8);
      p.actionCooldownAt =
        time +
        (p.difficulty === "challenge" && done.mode === "hybrid" ? 0.06 : 0.16);
      const healThreshold = p.difficulty === "challenge" ? 0.6 : 0.85;
      for (const s of p.slots) {
        if (!s) continue;
        if (s.mode === "enchant" && s.element === "starlight") {
          if (p.shieldLayers < p.maxShields) {
            p.shieldLayers++;
            p.shieldPips = 3;
            events.push({
              kind: "shield-up",
              layers: p.shieldLayers,
              x: p.x,
              y: p.floorY,
            });
          }
          if (!p.starlightHealed && p.hp <= p.maxHp * healThreshold) {
            p.starlightHealed = true;
            const heal = 10;
            p.hp = Math.min(p.maxHp, p.hp + heal);
            events.push({ kind: "heal", amount: heal, x: p.x, y: p.floorY });
          }
        } else if (p.difficulty !== "challenge" && s.mode === "spell") {
          emitSpellForSlot(p, s, target.x, target.y, events);
        }
      }
      if (p.difficulty === "challenge") {
        emitChallengeTwinSpells(
          p,
          p.slots as [PrincessSlot, PrincessSlot],
          target,
          events,
        );
      }
      p.lastChantMode = done.mode;
      p.chantReleaseAt = time;
      p.chantReleaseColors = [
        PRINCESS_ELEMENTS[done.slots[0].element].tint,
        PRINCESS_ELEMENTS[done.slots[1].element].tint,
      ];
      events.push({
        kind: "chant-complete",
        mode: done.mode,
        slots: [done.slots[0], done.slots[1]],
      });
      p.phase = "stalk";
      p.phaseAt = time;
    }
    return events;
  }

  if (p.phase === "stalk") {
    p.facing = dx >= 0 ? 1 : -1;
    const bothEmpty = p.slots[0] === null && p.slots[1] === null;
    if (
      time >= p.chantCooldownAt ||
      (bothEmpty && p.chantCount === 0 && time >= p.phaseAt + 0.15)
    ) {
      if (
        p.difficulty === "challenge" &&
        time >= p.blinkCooldownAt &&
        (dist < 155 || time - p.recentInterruptAt < 7.0)
      ) {
        const fromX = p.x;
        const safeX = chooseSafeBlinkX(p, target.x, 265);
        p.pendingBlinkChant = true;
        p.blinkCooldownAt = time + 5.0;
        p.blinkToX = safeX;
        p.phase = "blink";
        p.phaseAt = time;
        p.until = time + 0.22;
        p.parryOpen = false;
        p.vx = 0;
        events.push(
          { kind: "blink-flash", fromX, toX: safeX, y: p.floorY },
          {
            kind: "tactic-callout",
            tag: "blink-chant",
            text: t("princess.ai.blinkCast"),
            x: fromX,
            y: p.floorY,
          },
        );
        return events;
      }
      beginPrincessChant(p, target, dist, time, rng, events);
      return events;
    }

    if (p.phase2 && time >= p.verdictCooldownAt && p.verdictsUsed < 3) {
      p.phase = "verdict-warn";
      p.phaseAt = time;
      p.until = time + 0.72;
      p.verdictStep = 0;
      p.verdictsUsed++;
      p.verdictCooldownAt = time + 12.0;
      p.vx = 0;
      for (const off of [-130, -35, 35, 130]) {
        events.push({
          kind: "arrow-rain",
          x: clamp(target.x + off, p.arena.left + 40, p.arena.right - 40),
          y: p.floorY,
          damage: 2,
        });
      }
      return events;
    }

    if (target.y < p.floorY - 42 && dist < 165 && time >= p.actionCooldownAt) {
      const warnDur = Math.max(0.52, (p.phase2 ? 0.54 : 0.6) / haste);
      p.postChantRush = undefined;
      p.phase = "rise-warn";
      p.phaseAt = time;
      p.until = time + warnDur;
      p.parryOpen = false;
      p.vx = 0;
      return events;
    }

    const rushMelee = p.difficulty === "challenge" && !!p.postChantRush;
    if ((dist <= 112 || (rushMelee && dist < 165)) && time >= p.actionCooldownAt) {
      const warnDur = Math.max(0.52, (p.phase2 ? 0.54 : 0.62) / haste);
      p.postChantRush = undefined;
      p.feintChecked = false;
      p.feintDelayed = false;
      p.comboStep = 0;
      p.comboMax = p.phase2 ? 3 : 2;
      p.phase = "flurry-warn";
      p.phaseAt = time;
      p.until = time + warnDur;
      p.parryOpen = true;
      p.parryUntil = p.until;
      p.vx = 0;
      return events;
    }

    if ((dist >= 195 || (rushMelee && dist >= 165)) && time >= p.actionCooldownAt) {
      const warnDur = Math.max(0.52, (p.phase2 ? 0.54 : 0.6) / haste);
      p.postChantRush = undefined;
      p.feintChecked = false;
      p.feintDelayed = false;
      p.phase = "dash-warn";
      p.phaseAt = time;
      p.until = time + warnDur;
      p.parryOpen = true;
      p.parryUntil = p.until;
      p.struck = false;
      p.vx = 0;
      return events;
    }

    // Challenge mid-range blind-spot counter: flank blink or pressure wave
    if (
      p.difficulty === "challenge" &&
      dist > 112 &&
      dist < 195 &&
      time >= p.actionCooldownAt &&
      time >= p.blinkCooldownAt &&
      rng() < 0.45
    ) {
      const fromX = p.x;
      const flankX = clamp(
        target.x + (dx >= 0 ? 115 : -115),
        p.arena.left + 64,
        p.arena.right - 64,
      );
      p.blinkCooldownAt = time + 4.8;
      p.blinkToX = flankX;
      p.phase = "blink";
      p.phaseAt = time;
      p.until = time + 0.22;
      p.parryOpen = false;
      p.vx = 0;
      events.push({ kind: "blink-flash", fromX, toX: flankX, y: p.floorY });
      return events;
    }

    // Agile stalk chase toward ideal engagement pocket (brief follow-through ease right after chant release)
    const releaseEase = time - p.chantReleaseAt < 0.24 ? 0.35 : 1;
    const desiredSpeed = (p.phase2 ? 255 : 215) * haste * releaseEase;
    if (dist > 64) {
      p.vx = p.facing * desiredSpeed;
      p.x = clamp(p.x + p.vx * dt, p.arena.left + 46, p.arena.right - 46);
      if (enchants.flame && time >= p.enchantTrailAt + 0.42) {
        p.enchantTrailAt = time;
        events.push({ kind: "flame-trail", x: p.x, y: p.floorY });
      }
    } else {
      p.vx = 0;
    }
    return events;
  }

  if (p.phase === "flurry-warn") {
    p.vx = 0;
    if (time - p.phaseAt < 0.14 && p.comboStep === 0)
      p.facing = dx >= 0 ? 1 : -1;
    if (
      p.difficulty === "challenge" &&
      p.comboStep === 0 &&
      p.parryReadReady &&
      !p.feintChecked &&
      p.until - time <= 0.24
    ) {
      p.feintChecked = true;
      p.parryReadReady = false;
      p.recentParryTimes = [];
      if (rng() < 0.55) {
        const fromX = p.x;
        const dest = chooseSafeBlinkX(p, target.x, 180);
        p.parryOpen = false;
        p.blinkCooldownAt = time + 4.2;
        p.blinkToX = dest;
        p.phase = "blink";
        p.phaseAt = time;
        p.until = time + 0.2;
        events.push(
          { kind: "blink-flash", fromX, toX: dest, y: p.floorY },
          {
            kind: "tactic-callout",
            tag: "parry-read",
            text: t("princess.ai.readParry"),
            x: fromX,
            y: p.floorY,
          },
        );
        return events;
      }
      p.feintDelayed = true;
      p.until += 0.24;
      p.parryUntil = p.until;
      events.push({
        kind: "tactic-callout",
        tag: "parry-read",
        text: t("princess.ai.readParryFeint"),
        x: p.x,
        y: p.floorY,
      });
    }
    if (time >= p.until) {
      p.parryOpen = false;
      p.phase = "flurry";
      p.phaseAt = time;
      p.until = time + 0.22;
      p.x = clamp(
        p.x + p.facing * (p.comboStep === 0 ? 48 : 38),
        p.arena.left + 46,
        p.arena.right - 46,
      );
      events.push({
        kind: "melee",
        damage: p.comboStep === 2 ? 2 : 1,
        range: 112,
        x: p.x,
        y: p.floorY,
        dir: p.facing,
        comboStep: p.comboStep,
        enchanted: enchants,
      });
      if (enchants.flame) {
        events.push({ kind: "flame-trail", x: p.x, y: p.floorY });
      }
      if (enchants.storm && p.comboStep === p.comboMax - 1) {
        events.push({
          kind: "storm-bolt",
          x: clamp(target.x, p.arena.left + 40, p.arena.right - 40),
          y: p.floorY,
          damage: 2,
        });
      }
    }
    return events;
  }

  if (p.phase === "flurry") {
    p.vx = p.facing * 240 * Math.max(0, 1 - (time - p.phaseAt) / 0.22);
    if (time >= p.until) {
      p.comboStep++;
      if (p.comboStep < p.comboMax && dist < 175) {
        p.facing = dx >= 0 ? 1 : -1;
        p.phase = "flurry-warn";
        p.phaseAt = time;
        p.until = time + 0.52;
        p.parryOpen = true;
        p.parryUntil = p.until;
      } else {
        p.phase = "recover";
        p.phaseAt = time;
        p.until = time + (p.phase2 ? 0.48 : 0.62) / haste;
        p.actionCooldownAt = p.until + 0.35;
      }
    }
    return events;
  }

  if (p.phase === "dash-warn") {
    p.vx = 0;
    if (time - p.phaseAt < 0.16) p.facing = dx >= 0 ? 1 : -1;
    if (
      p.difficulty === "challenge" &&
      p.parryReadReady &&
      !p.feintChecked &&
      p.until - time <= 0.24
    ) {
      p.feintChecked = true;
      p.parryReadReady = false;
      p.recentParryTimes = [];
      if (rng() < 0.55) {
        const fromX = p.x;
        const dest = chooseSafeBlinkX(p, target.x, 195);
        p.parryOpen = false;
        p.blinkCooldownAt = time + 4.2;
        p.blinkToX = dest;
        p.phase = "blink";
        p.phaseAt = time;
        p.until = time + 0.2;
        events.push(
          { kind: "blink-flash", fromX, toX: dest, y: p.floorY },
          {
            kind: "tactic-callout",
            tag: "parry-read",
            text: t("princess.ai.readParry"),
            x: fromX,
            y: p.floorY,
          },
        );
        return events;
      }
      p.feintDelayed = true;
      p.until += 0.24;
      p.parryUntil = p.until;
      events.push({
        kind: "tactic-callout",
        tag: "parry-read",
        text: t("princess.ai.readParryFeint"),
        x: p.x,
        y: p.floorY,
      });
    }
    if (time >= p.until) {
      p.parryOpen = false;
      p.phase = "dash";
      p.phaseAt = time;
      p.until = time + 0.28;
      p.struck = false;
      if (enchants.storm) {
        events.push({
          kind: "storm-bolt",
          x: clamp(target.x, p.arena.left + 40, p.arena.right - 40),
          y: p.floorY,
          damage: 2,
        });
      }
    }
    return events;
  }

  if (p.phase === "dash") {
    p.vx = p.facing * (p.phase2 ? 1240 : 1080);
    p.x = clamp(p.x + p.vx * dt, p.arena.left + 46, p.arena.right - 46);
    if (!p.struck && Math.abs(target.x - p.x) < 92) {
      p.struck = true;
      events.push({
        kind: "melee",
        damage: 2,
        range: 108,
        x: p.x,
        y: p.floorY,
        dir: p.facing,
        comboStep: 0,
        enchanted: enchants,
      });
    }
    if (enchants.flame && time >= p.enchantTrailAt + 0.08) {
      p.enchantTrailAt = time;
      events.push({ kind: "flame-trail", x: p.x, y: p.floorY });
    }
    if (time >= p.until) {
      p.vx = 0;
      p.phase = "recover";
      p.phaseAt = time;
      p.until = time + (p.phase2 ? 0.52 : 0.68) / haste;
      p.actionCooldownAt = p.until + 0.4;
    }
    return events;
  }

  if (p.phase === "rise-warn") {
    p.vx = 0;
    p.facing = dx >= 0 ? 1 : -1;
    if (time >= p.until) {
      p.phase = "rise";
      p.phaseAt = time;
      p.until = time + 0.28;
      p.x = clamp(p.x + p.facing * 44, p.arena.left + 46, p.arena.right - 46);
      events.push({
        kind: "melee",
        damage: 2,
        range: 118,
        x: p.x,
        y: p.floorY - 40,
        dir: p.facing,
        comboStep: 0,
        enchanted: enchants,
      });
      if (enchants.frost || enchants.starlight) {
        events.push({
          kind: "blade-wave",
          x: p.x + p.facing * 24,
          y: p.floorY - 38,
          dir: p.facing,
          speed: 390,
          damage: 1,
          frost: enchants.frost,
        });
      }
    }
    return events;
  }

  if (p.phase === "rise") {
    p.vx = 0;
    if (time >= p.until) {
      p.phase = "recover";
      p.phaseAt = time;
      p.until = time + 0.56 / haste;
      p.actionCooldownAt = p.until + 0.4;
    }
    return events;
  }

  if (p.phase === "blink") {
    p.vx = 0;
    if (time >= p.until) {
      p.x = p.blinkToX;
      p.blinkAt = time;
      p.facing = target.x >= p.x ? 1 : -1;
      if (p.pendingBlinkChant) {
        p.pendingBlinkChant = false;
        beginPrincessChant(
          p,
          target,
          Math.abs(target.x - p.x),
          time,
          rng,
          events,
        );
        return events;
      }
      events.push({
        kind: "blade-wave",
        x: p.x + p.facing * 24,
        y: p.floorY - 32,
        dir: p.facing,
        speed: p.difficulty === "challenge" ? 460 : 410,
        damage: 1,
        frost: enchants.frost,
      });
      p.phase = "stalk";
      p.phaseAt = time;
      p.actionCooldownAt = time + (p.difficulty === "challenge" ? 0.22 : 0.35);
    }
    return events;
  }

  if (p.phase === "verdict-warn") {
    p.vx = 0;
    p.facing = dx >= 0 ? 1 : -1;
    if (time >= p.until) {
      p.phase = "verdict";
      p.phaseAt = time;
      p.verdictStep = 0;
      p.until = time + 1.15;
    }
    return events;
  }

  if (p.phase === "verdict") {
    const stepIdx = Math.floor(((time - p.phaseAt) / 1.15) * 3);
    if (stepIdx >= p.verdictStep && p.verdictStep < 3) {
      const sweepDir = p.verdictStep % 2 === 0 ? 1 : -1;
      const anchorX =
        p.difficulty === "challenge" && p.verdictStep === 2
          ? target.x + clamp((target.vx ?? 0) * 0.25, -90, 90)
          : target.x;
      const stepOffset =
        p.difficulty === "challenge" && p.verdictStep === 2 ? 125 : 155;
      const destX = clamp(
        anchorX + sweepDir * stepOffset,
        p.arena.left + 52,
        p.arena.right - 52,
      );
      p.x = destX;
      p.verdictStepAt = time;
      p.facing = target.x >= p.x ? 1 : -1;
      events.push({
        kind: "verdict-slash",
        x: p.x,
        y: p.floorY - 12,
        dir: p.facing,
        damage: 2,
      });
      if (p.verdictStep === 2) {
        events.push({
          kind: "star-orb",
          x: p.x,
          y: p.floorY - 44,
          vx: p.facing * (p.difficulty === "challenge" ? 315 : 280),
          vy: -30,
          damage: 1,
        });
      }
      p.verdictStep++;
    }
    if (time >= p.until) {
      p.vx = 0;
      p.phase = "recover";
      p.phaseAt = time;
      p.until = time + (p.difficulty === "challenge" ? 0.72 : 0.95);
      p.actionCooldownAt = p.until + (p.difficulty === "challenge" ? 0.28 : 0.4);
    }
    return events;
  }

  return events;
}

export function hitElvenPrincess(
  p: ElvenPrincess,
  amount: number,
  dir: number,
  time: number,
  opts?: { heavy?: boolean; lightCombo?: boolean },
): {
  dealt: number;
  shieldBroken: boolean;
  chantInterrupted: boolean;
  blinked: boolean;
  defeated: boolean;
  events: PrincessEvent[];
} {
  const events: PrincessEvent[] = [];
  if (
    p.phase === "dialog" ||
    p.phase === "defeated" ||
    p.phase === "blink" ||
    p.phase === "awaken"
  ) {
    return {
      dealt: 0,
      shieldBroken: false,
      chantInterrupted: false,
      blinked: false,
      defeated: p.phase === "defeated",
      events,
    };
  }

  let chantInterrupted = false;
  let shieldBroken = false;
  let blinked = false;

  if (p.phase === "chant" && opts?.heavy) {
    if (p.difficulty === "challenge" && p.shieldLayers > 0) {
      events.push({
        kind: "tactic-callout",
        tag: "shield-poise",
        text: t("princess.ai.shieldCast"),
        x: p.x,
        y: p.floorY,
      });
    } else {
      chantInterrupted = true;
      p.pendingChant = undefined;
      p.phase = "recover";
      p.phaseAt = time;
      p.until = time + 1.8;
      p.chantInterrupted = true;
      p.chantInterruptedAt = time;
      p.recentInterruptAt = time;
      p.parryOpen = false;
      events.push({ kind: "chant-interrupted", x: p.x, y: p.floorY });
    }
  }

  let dealt = amount;
  if (p.shieldLayers > 0) {
    p.shieldAt = time;
    if (opts?.heavy || amount >= 2) {
      p.shieldLayers--;
      p.shieldPips = 3;
      shieldBroken = true;
      events.push({
        kind: "shield-break",
        layersLeft: p.shieldLayers,
        x: p.x,
        y: p.floorY,
      });
    } else {
      dealt = Math.max(0, amount - 1);
      p.shieldPips--;
      if (p.shieldPips <= 0) {
        p.shieldLayers--;
        p.shieldPips = 3;
        shieldBroken = true;
        events.push({
          kind: "shield-break",
          layersLeft: p.shieldLayers,
          x: p.x,
          y: p.floorY,
        });
      }
    }
  }

  p.hp = Math.max(0, p.hp - dealt);
  p.hurtUntil = time + 0.16;
  p.flinchAt = time;
  p.flinchDir = dir;
  p.flinchPower = opts?.heavy ? 1.2 : 0.7;

  if (p.hp <= 0) {
    p.phase = "defeated";
    p.parryOpen = false;
    p.vx = 0;
    events.push({ kind: "defeated", x: p.x, y: p.floorY });
    return {
      dealt,
      shieldBroken,
      chantInterrupted,
      blinked: false,
      defeated: true,
      events,
    };
  }

  // Light spam evasion counter (does not trigger during parry/recover/bound stagger!)
  if (
    opts?.lightCombo &&
    !opts?.heavy &&
    !chantInterrupted &&
    !p.parryStagger &&
    p.phase !== "recover" &&
    p.phase !== "bound"
  ) {
    p.lightHitsTaken++;
    if (p.lightHitsTaken >= 3) {
      p.lightHitsTaken = 0;
      const fromX = p.x;
      const rawTo = p.x - dir * 190;
      const bounded =
        rawTo < p.arena.left + 64
          ? clamp(p.x + 190, p.arena.left + 64, p.arena.right - 64)
          : clamp(rawTo, p.arena.left + 64, p.arena.right - 64);
      p.blinkToX = bounded;
      if (p.phase === "chant") {
        p.pendingChant = undefined;
      }
      p.phase = "blink";
      p.phaseAt = time;
      p.until = time + 0.24;
      p.parryOpen = false;
      blinked = true;
      events.push({ kind: "blink-flash", fromX, toX: bounded, y: p.floorY });
    }
  }

  return {
    dealt,
    shieldBroken,
    chantInterrupted,
    blinked,
    defeated: false,
    events,
  };
}

export function parryElvenPrincess(
  p: ElvenPrincess,
  time: number,
): PrincessEvent[] | null {
  const activeWarnParry =
    p.parryOpen &&
    time <= p.parryUntil &&
    (p.phase === "flurry-warn" || p.phase === "dash-warn");
  const activeStrikeParry = p.phase === "flurry" || p.phase === "dash";
  if (!activeWarnParry && !activeStrikeParry) {
    return null;
  }
  const events: PrincessEvent[] = [{ kind: "parried", x: p.x, y: p.floorY }];
  p.parryOpen = false;
  p.parryStagger = true;
  p.lightHitsTaken = 0;
  p.phase = "recover";
  p.phaseAt = time;
  p.until = time + 2.2;
  p.actionCooldownAt = p.until + 0.4;
  if (p.difficulty === "challenge") {
    p.recentParryTimes = [
      ...p.recentParryTimes.filter((t) => time - t <= 8.0),
      time,
    ];
    if (p.recentParryTimes.length >= 2) {
      p.parryReadReady = true;
    }
  }
  if (p.shieldLayers > 0) {
    p.shieldLayers--;
    p.shieldPips = 3;
    p.shieldAt = time;
    events.push({
      kind: "shield-break",
      layersLeft: p.shieldLayers,
      x: p.x,
      y: p.floorY,
    });
  }
  return events;
}

export function bindElvenPrincess(
  p: ElvenPrincess,
  time: number,
  duration = 1.6,
): PrincessEvent[] {
  if (p.phase === "dialog" || p.phase === "defeated" || p.phase === "awaken") {
    return [];
  }
  const events: PrincessEvent[] = [];
  if (p.phase === "chant") {
    p.pendingChant = undefined;
    p.chantInterrupted = true;
    p.chantInterruptedAt = time;
    p.recentInterruptAt = time;
    events.push({ kind: "chant-interrupted", x: p.x, y: p.floorY });
  }
  p.parryOpen = false;
  p.parryStagger = false;
  const keepLonger = p.phase === "recover" || p.phase === "bound";
  p.phase = "bound";
  p.phaseAt = time;
  p.until = keepLonger ? Math.max(p.until, time + duration) : time + duration;
  p.vx = 0;
  return events;
}
