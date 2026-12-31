import type { HeroPose } from "../hero-aura.ts";
import type { WitchHazard } from "./hazards.ts";
import type { FrostPillar } from "./frost-pillars.ts";
import type { ChimeBell, ChimePulse, ChimeUpdraft } from "./chime-bells.ts";
import type { PrismBeamEffect, PrismMirror } from "./prism-mirrors.ts";
import { createGuardian, type DewGuardian, type Difficulty } from "../boss.ts";
import { BOSSES, type BossId } from "../content/bosses.ts";
import { ELITES, computeEliteMaxHp } from "../content/elites.ts";
import { creatureTuning, type Enemy } from "../creature.ts";
import { encounters, GROUND_Y, platforms } from "../level.ts";
import {
  OUTLAND_B1_Y,
  OUTLAND_B2_Y,
  OUTLAND_BOSS_ARENA,
  OUTLAND_SHAFT,
  outlandWildSpawns,
  RIFT_GATE_SURFACE,
} from "../outland-level.ts";
import { ELVEN_SKY_GATE } from "../elven-gate.ts";
import type { AbyssPrism } from "./abyss-prisms.ts";
import { spawnAbyssPrism } from "./abyss-prisms.ts";

export interface PreviewSceneTarget {
  x: number;
  y: number;
  facing: number;
  region: number;
  safe: { x: number; y: number };
  freezePreviewAi: boolean;
  training: boolean;
  guideEnabled: boolean;
  dewShield: number;
  riposteUntil: number;
  energy: number;
  hp: number;
  maxHp: number;
  clock: number;
  previewLotusPose?: string | null;
  terrainPreviewMode?: "steps" | "slope" | "edge" | "wall";
  onGround?: boolean;
  vx?: number;
  vy?: number;
  support?: HeroPose["support"];
  wallContact?: HeroPose["wallContact"];
  statusPreview?: import("@kisara-lab/action-a").StatusInput;
  deflectedUntil?: number;
  deflectedAt?: number;
  stunnedUntil?: number;
  witchHazards?: WitchHazard[];
  frozenUntil?: number;
  freezeStruggleAt?: number;
  freezeBreakAt?: number;
  freezeStruggleCount?: number;
  chilledUntil?: number;
  frostPillars?: FrostPillar[];
  chimeBells?: ChimeBell[];
  chimeUpdrafts?: ChimeUpdraft[];
  chimePulses?: ChimePulse[];
  prismMirrors?: PrismMirror[];
  prismBeams?: PrismBeamEffect[];
  abyssPrisms?: AbyssPrism[];
  enemies: Enemy[];
  bosses: DewGuardian[];
}

export interface PreviewSceneOps {
  difficulty: Difficulty;
  startFresh: () => void;
  clearToast: () => void;
  syncGuardianArts: (count: number) => void;
  rematchBoss: (id: BossId) => void;
  spawnPrincessPreview?: (
    mode: "dialog" | "combat",
    pose?: string | null,
    difficulty?: Difficulty | null,
  ) => void;
  unlockStoneZero: () => void;
  unlockOutlandGate?: () => void;
  enterOutland?: (x: number, y: number) => void;
  enterTownPreview?: (
    spot: string | null,
    opts?: {
      ui?: string | null;
      mirror?: boolean;
      coins?: number | null;
      rep?: number | null;
      wanted?: number | null;
      vanguard?: string | null;
      dye?: string | null;
      sheathed?: boolean;
      stance?: string | null;
    },
  ) => { x: number; y: number; facing: 1 | -1 } | null;
  setupRoom0ButterflyPreview?: (stance: string) => void;
  spawnMorgaPreview?: (phase2?: boolean, pose?: string | null) => void;
  setElvenGateRoyalState?: () => void;
  startMoonDeerPreview?: (variant?: string | null) => void;
  suppressRoomBanner?: () => void;
  resetFraming: () => void;
  renderHud: () => void;
}

/** Populate a deterministic DEV/verification preview stage from `?scene=...`. */
export function applyPreviewScene(
  preview: string | null,
  target: PreviewSceneTarget,
  ops: PreviewSceneOps,
): boolean {
  if (!preview) return false;
  if (preview === "opening") {
    ops.startFresh();
    return true;
  }
  if (preview === "showcase") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 580;
    target.y = GROUND_Y;
    target.facing = 1;
    target.safe = { x: target.x, y: target.y };
    target.enemies = ([0, 1, 2, 3, 4, 5] as const).map((type, idx) => {
      const ex = 720 + idx * 88;
      return {
        x: ex,
        y: type === 1 || type === 5 ? GROUND_Y - 78 : GROUND_Y,
        home: ex,
        floor: GROUND_Y,
        type,
        hp: creatureTuning({ type }).baseHp,
        maxHp: creatureTuning({ type }).baseHp,
        dir: -1,
        bound: 0,
        warn: 0,
        cool: 999,
        id: `showcase-${idx}`,
        phase: "patrol" as const,
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: -1,
        attackHit: false,
        gait: 0,
        minX: ex - 10,
        maxX: ex + 10,
        edgeMin: 600,
        edgeMax: 1400,
        inRangeAt: undefined,
        seenAt: -999,
      };
    });
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "bosses") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 460;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    const specs: readonly [BossId, number, number][] = [
      ["dew-crown", 0, 640],
      ["twin", -150, 810],
      ["twin", 150, 960],
      ["mirror", 0, 1120],
      ["final", 0, 1290],
    ];
    target.bosses = specs.map(([id, offset, bx]) => {
      const b = createGuardian(false, ops.difficulty, id, offset);
      b.x = bx;
      b.y = GROUND_Y;
      b.arena = { ...b.arena, x: bx, y: GROUND_Y, left: 0, right: 2400 };
      b.phase = "stalk";
      b.phaseAt = target.clock;
      b.until = 999;
      b.facing = -1;
      return b;
    });
    ops.syncGuardianArts(target.bosses.length);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "encounter") {
    ops.startFresh();
    target.x = encounters[0].x;
    target.y = encounters[0].y;
    target.safe = { x: target.x, y: target.y };
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "thunder") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 1280;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    const thunderHp = computeEliteMaxHp(
      creatureTuning({ type: 4 }).baseHp,
      "thunder",
      ops.difficulty,
      2,
    );
    target.enemies = [-240, 240].map((offset, idx) => {
      const ex = 1280 + offset;
      return {
        x: ex,
        y: GROUND_Y,
        home: ex,
        floor: GROUND_Y,
        type: 4,
        hp: thunderHp,
        maxHp: thunderHp,
        elite: "thunder" as const,
        eliteName: ELITES.thunder.name,
        dir: offset < 0 ? 1 : -1,
        bound: 0,
        warn: 0,
        cool: idx * 0.56,
        id: `thunder-preview-${idx}`,
        phase: "engage" as const,
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: offset < 0 ? 1 : -1,
        attackHit: false,
        gait: 0,
        minX: ex - 80,
        maxX: ex + 80,
        edgeMin: 820,
        edgeMax: 1740,
        seenAt: 0,
      };
    });
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "hero") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 1280;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    target.dewShield = 1;
    target.riposteUntil = target.clock + 12;
    target.energy = 100;
    target.hp = Math.max(1, target.maxHp - 1);
    target.enemies = [
      {
        x: 1490,
        y: GROUND_Y,
        home: 1490,
        floor: GROUND_Y,
        type: 0,
        hp: 12,
        maxHp: 12,
        dir: -1,
        bound: 0,
        warn: 0,
        cool: 0.4,
        id: "hero-preview-dummy",
        phase: "engage" as const,
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: -1,
        attackHit: false,
        gait: 0,
        minX: 1380,
        maxX: 1620,
        edgeMin: 1000,
        edgeMax: 1740,
        seenAt: 0,
      },
    ];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "terrain") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const raw =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("mode")
        : null;
    const mode: "steps" | "slope" | "edge" | "wall" =
      raw === "slope" || raw === "edge" || raw === "wall" ? raw : "steps";
    target.terrainPreviewMode = mode;
    target.facing = 1;
    target.vx = 0;
    target.vy = 0;
    target.enemies = [];
    if (mode === "steps") {
      target.x = 817;
      target.y = GROUND_Y;
      target.onGround = true;
      target.wallContact = undefined;
      target.support = {
        id: "preview-steps",
        x: 740,
        y: GROUND_Y,
        left: 690,
        right: 960,
        heightAt: (wx: number) =>
          wx >= 868 ? GROUND_Y - 28 : wx >= 820 ? GROUND_Y - 14 : GROUND_Y,
      };
    } else if (mode === "slope") {
      target.x = 820;
      target.y = GROUND_Y;
      target.onGround = true;
      target.wallContact = undefined;
      target.support = {
        id: "preview-slope",
        x: 820,
        y: GROUND_Y,
        left: 730,
        right: 950,
        slope: -0.32,
        heightAt: (wx: number) => GROUND_Y + (wx - 820) * Math.tan(-0.32),
      };
    } else if (mode === "edge") {
      target.x = 857;
      target.y = GROUND_Y - 18;
      target.onGround = true;
      target.wallContact = undefined;
      target.support = {
        id: "preview-edge",
        x: 730,
        y: GROUND_Y - 18,
        left: 730,
        right: 860,
      };
    } else {
      target.x = 845;
      target.y = GROUND_Y - 96;
      target.facing = -1;
      target.vy = 130;
      target.onGround = false;
      target.support = undefined;
      target.wallContact = { side: 1, x: 860, slideSpeed: 130 };
    }
    target.safe = { x: target.x, y: target.y };
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "lotus") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    const lotusHp = computeEliteMaxHp(
      creatureTuning({ type: 2 }).baseHp,
      "lotus",
      ops.difficulty,
      2,
    );
    if (pose) {
      target.freezePreviewAi = true;
      target.previewLotusPose = pose;
      target.x = 1120;
      target.y = GROUND_Y;
      target.facing = 1;
      target.region = 1;
      target.safe = { x: target.x, y: target.y };
      target.enemies = [
        {
          x: 1390,
          y: GROUND_Y,
          home: 1390,
          floor: GROUND_Y,
          type: 2,
          hp: lotusHp,
          maxHp: lotusHp,
          elite: "lotus" as const,
          eliteName: ELITES.lotus.name,
          dir: -1,
          bound: 0,
          warn: pose.includes("warn") || pose === "snipe-up" ? 0.08 : 0,
          cool: 999,
          id: "lotus-preview-0",
          phase:
            pose === "stagger" || pose === "recover"
              ? "recover"
              : pose === "hop"
                ? "hop"
                : pose === "pass"
                  ? "pass"
                  : pose === "volley" || pose === "snipe"
                    ? "strike"
                    : pose === "volley-warn" ||
                        pose === "snipe-warn" ||
                        pose === "snipe-up"
                      ? "windup"
                      : pose === "alert"
                        ? "alert"
                        : "engage",
          phaseAt: target.clock,
          hurtAt: -999,
          diedAt: -999,
          attackDir: -1,
          attackHit: false,
          gait: 0,
          minX: 1260,
          maxX: 1520,
          edgeMin: 780,
          edgeMax: 1780,
          seenAt: target.clock,
          lotusMode:
            pose === "snipe-warn" || pose === "snipe-up"
              ? "snipe"
              : pose === "volley-warn"
                ? "volley"
                : undefined,
          lotusLastMode: pose === "snipe" ? "snipe" : "volley",
          lotusAimX: 1120,
          lotusAimY: pose === "snipe-up" ? GROUND_Y - 195 : GROUND_Y - 34,
          lotusStaggerUntil: pose === "stagger" ? target.clock + 99 : undefined,
        },
      ];
      ops.resetFraming();
      ops.renderHud();
      return true;
    }
    target.previewLotusPose = null;
    target.x = 1280;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [-310, 310].map((offset, idx) => {
      const ex = 1280 + offset;
      return {
        x: ex,
        y: GROUND_Y,
        home: ex,
        floor: GROUND_Y,
        type: 2,
        hp: lotusHp,
        maxHp: lotusHp,
        elite: "lotus" as const,
        eliteName: ELITES.lotus.name,
        dir: offset < 0 ? 1 : -1,
        bound: 0,
        warn: 0,
        cool: idx * 0.55,
        id: `lotus-preview-${idx}`,
        phase: "engage" as const,
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: offset < 0 ? 1 : -1,
        attackHit: false,
        gait: 0,
        minX: ex - 80,
        maxX: ex + 80,
        edgeMin: 780,
        edgeMax: 1780,
        seenAt: 0,
      };
    });
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "knight") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = 1280;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    const knightHp = computeEliteMaxHp(
      creatureTuning({ type: 3 }).baseHp,
      "knight",
      ops.difficulty,
      3,
    );
    const k: Enemy = {
      x: 1480,
      y: GROUND_Y,
      home: 1480,
      floor: GROUND_Y,
      type: 3,
      hp: knightHp,
      maxHp: knightHp,
      elite: "knight" as const,
      eliteName: ELITES.knight.name,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 0.4,
      id: "knight-preview-0",
      phase: "engage" as const,
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 1360,
      maxX: 1680,
      edgeMin: 820,
      edgeMax: 1740,
      seenAt: 0,
    };
    if (pose) {
      target.freezePreviewAi = true;
      target.x = 640;
      target.region = 0;
      target.safe = { x: target.x, y: target.y };
      k.x = 840;
      k.home = 840;
      k.minX = 720;
      k.maxX = 980;
      k.cool = 999;
      if (pose === "cleave-windup") {
        k.phase = "windup";
        k.knightSkill = "cleave";
        k.phaseAt = -0.62;
        k.warn = 0.78;
      } else if (pose === "cleave-slam") {
        k.phase = "strike";
        k.knightSkill = "cleave";
        k.knightLastSkill = "cleave";
        k.phaseAt = 2.86;
      } else if (pose === "snare-prep") {
        k.phase = "windup";
        k.knightSkill = "snare";
        k.phaseAt = -0.42;
        k.warn = 0.56;
      } else if (pose === "snare-cast") {
        k.phase = "strike";
        k.knightSkill = "snare";
        k.knightLastSkill = "snare";
        k.phaseAt = 2.88;
      } else if (pose === "stagger") {
        k.phase = "recover";
        k.knightStaggerUntil = 999;
      }
    }
    target.enemies = [k];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elf-chanter") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = 640;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    const chanterHp = computeEliteMaxHp(
      creatureTuning({ type: 1 }).baseHp,
      "elf-chanter",
      ops.difficulty,
      5,
    );
    const ch: Enemy = {
      x: 840,
      y: GROUND_Y - 58,
      home: 840,
      floor: GROUND_Y,
      type: 1,
      hp: chanterHp,
      maxHp: chanterHp,
      elite: "elf-chanter",
      eliteName: ELITES["elf-chanter"].name,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 999,
      id: "chanter-preview-0",
      phase: "windup",
      elfChantMode: "orbs",
      phaseAt: -0.5,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 720,
      maxX: 980,
      edgeMin: 680,
      edgeMax: 1020,
      seenAt: 0,
    };
    if (pose === "chant-buff") {
      ch.phase = "windup";
      ch.elfChantMode = "buff";
      ch.phaseAt = -0.55;
    } else if (pose === "cast-release") {
      ch.phase = "strike";
      ch.elfChantLastMode = "orbs";
      ch.phaseAt = -0.09;
    } else if (pose === "backlash") {
      ch.phase = "recover";
      ch.elfChantInterruptedUntil = 999;
    }
    target.enemies = [ch];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elf-shield") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = 640;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    const shieldHp = computeEliteMaxHp(
      creatureTuning({ type: 0 }).baseHp,
      "elf-shield",
      ops.difficulty,
      5,
    );
    const sh: Enemy = {
      x: 840,
      y: GROUND_Y,
      home: 840,
      floor: GROUND_Y,
      type: 0,
      hp: shieldHp,
      maxHp: shieldHp,
      elite: "elf-shield",
      eliteName: ELITES["elf-shield"].name,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 999,
      id: "shield-preview-0",
      phase: "engage",
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 720,
      maxX: 980,
      edgeMin: 680,
      edgeMax: 1020,
      seenAt: 0,
    };
    if (pose === "impact") {
      sh.blockedAt = -0.06;
    } else if (pose === "bash-strike") {
      sh.phase = "strike";
      sh.elfBash = true;
      sh.phaseAt = -0.1;
    } else if (pose === "guard-break") {
      sh.phase = "recover";
      sh.elfShieldBrokenUntil = 999;
    }
    target.enemies = [sh];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elf-showcase") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 33700;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    const specs: readonly {
      elite: "elf-shield" | "elf-archer" | "elf-chanter" | "elf-blade";
      type: number;
      ex: number;
      y: number;
      extra?: Partial<Enemy>;
    }[] = [
      {
        elite: "elf-shield",
        type: 0,
        ex: 33830,
        y: GROUND_Y,
      },
      {
        elite: "elf-archer",
        type: 2,
        ex: 33935,
        y: GROUND_Y,
      },
      {
        elite: "elf-chanter",
        type: 1,
        ex: 34045,
        y: GROUND_Y - 56,
        extra: { phase: "windup", elfChantMode: "buff", warn: 0.6 },
      },
      {
        elite: "elf-blade",
        type: 4,
        ex: 34155,
        y: GROUND_Y,
        extra: { elfEnchant: "arcane", elfEnchantUntil: 999 },
      },
    ];
    target.enemies = specs.map((s, idx) => {
      const hp = computeEliteMaxHp(
        creatureTuning({ type: s.type }).baseHp,
        s.elite,
        ops.difficulty,
        5,
      );
      return {
        x: s.ex,
        y: s.y,
        home: s.ex,
        floor: GROUND_Y,
        type: s.type,
        hp,
        maxHp: hp,
        elite: s.elite,
        eliteName: ELITES[s.elite].name,
        dir: -1,
        bound: 0,
        warn: 0,
        cool: 999,
        id: `elf-showcase-${idx}`,
        phase: "idle" as unknown as Enemy["phase"],
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: -1,
        attackHit: false,
        gait: 0,
        minX: 33580,
        maxX: 34660,
        edgeMin: 33560,
        edgeMax: 34680,
        seenAt: 0,
        ...s.extra,
      };
    });
    // Normalize phase to engage unless explicitly overridden
    for (const e of target.enemies) {
      if ((e.phase as string) === "idle") e.phase = "engage";
    }
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elf-legion") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 33840;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    const legionSpecs: readonly {
      elite: "elf-shield" | "elf-blade" | "elf-archer" | "elf-chanter";
      type: number;
      ex: number;
      y: number;
      cool: number;
    }[] = [
      {
        elite: "elf-shield",
        type: 0,
        ex: 34040,
        y: GROUND_Y,
        cool: 0.45,
      },
      {
        elite: "elf-blade",
        type: 4,
        ex: 34140,
        y: GROUND_Y,
        cool: 0.25,
      },
      {
        elite: "elf-archer",
        type: 2,
        ex: 34250,
        y: GROUND_Y,
        cool: 0.55,
      },
      {
        elite: "elf-chanter",
        type: 1,
        ex: 34360,
        y: GROUND_Y - 62,
        cool: 0.2,
      },
    ];
    target.enemies = legionSpecs.map((s, idx) => {
      const hp = computeEliteMaxHp(
        creatureTuning({ type: s.type }).baseHp,
        s.elite,
        ops.difficulty,
        5,
      );
      return {
        x: s.ex,
        y: s.y,
        home: s.ex,
        floor: GROUND_Y,
        type: s.type,
        hp,
        maxHp: hp,
        elite: s.elite,
        eliteName: ELITES[s.elite].name,
        dir: -1,
        bound: 0,
        warn: 0,
        cool: s.cool,
        id: `elf-legion-preview-${idx}`,
        phase: "engage" as const,
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: -1,
        attackHit: false,
        gait: 0,
        minX: 33600,
        maxX: 34620,
        edgeMin: 33560,
        edgeMax: 34680,
        seenAt: 0,
      };
    });
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elf-blade") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 33920;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    const bladeHp = computeEliteMaxHp(
      creatureTuning({ type: 4 }).baseHp,
      "elf-blade",
      ops.difficulty,
      5,
    );
    target.enemies = [
      {
        x: 34180,
        y: GROUND_Y,
        home: 34180,
        floor: GROUND_Y,
        type: 4,
        hp: bladeHp,
        maxHp: bladeHp,
        elite: "elf-blade" as const,
        eliteName: ELITES["elf-blade"].name,
        dir: -1,
        bound: 0,
        warn: 0,
        cool: 0.25,
        id: "elf-blade-preview-0",
        phase: "engage" as const,
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: -1,
        attackHit: false,
        gait: 0,
        minX: 33900,
        maxX: 34420,
        edgeMin: 33580,
        edgeMax: 34660,
        seenAt: 0,
      },
    ];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "rift-scouts") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = pose ? 5080 : 5240;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    const swordHp = computeEliteMaxHp(
      creatureTuning({ type: 4 }).baseHp,
      "rift-sword",
      ops.difficulty,
      2,
    );
    const saberHp = computeEliteMaxHp(
      creatureTuning({ type: 4 }).baseHp,
      "rift-saber",
      ops.difficulty,
      2,
    );
    const sword: Enemy = {
      x: pose ? 5270 : 5040,
      y: GROUND_Y,
      home: pose ? 5270 : 5060,
      floor: GROUND_Y,
      type: 4,
      hp: swordHp,
      maxHp: swordHp,
      elite: "rift-sword" as const,
      eliteName: ELITES["rift-sword"].name,
      dir: pose ? -1 : 1,
      bound: 0,
      warn: 0,
      cool: 0.3,
      id: "rift-sword-preview-0",
      phase: "engage" as const,
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: pose ? -1 : 1,
      attackHit: false,
      gait: 0,
      minX: 4860,
      maxX: 5720,
      edgeMin: 4840,
      edgeMax: 5760,
      seenAt: 0,
    };
    const saber: Enemy = {
      x: pose ? 5410 : 5500,
      y: GROUND_Y,
      home: pose ? 5410 : 5540,
      floor: GROUND_Y,
      type: 4,
      hp: saberHp,
      maxHp: saberHp,
      elite: "rift-saber" as const,
      eliteName: ELITES["rift-saber"].name,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 0.5,
      id: "rift-saber-preview-1",
      phase: "engage" as const,
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 4860,
      maxX: 5720,
      edgeMin: 4840,
      edgeMax: 5760,
      seenAt: 0,
    };
    if (pose) {
      target.freezePreviewAi = true;
      sword.cool = 999;
      saber.cool = 999;
      if (pose === "guard") {
        sword.phase = "engage";
        sword.riftGuardUntil = 999;
        saber.phase = "windup";
        saber.riftSkill = "iai";
        saber.warn = 0.24;
        saber.phaseAt = -0.34;
        saber.riftToX = 5170;
      } else if (pose === "iai") {
        sword.phase = "windup";
        sword.riftSkill = "lunge";
        sword.warn = 0.22;
        sword.phaseAt = -0.3;
        sword.riftToX = 5090;
        saber.phase = "strike";
        saber.riftSkill = "iai";
        saber.riftLastSkill = "iai";
        saber.phaseAt = -0.1;
      } else if (pose === "leap") {
        sword.phase = "windup";
        sword.riftSkill = "wave";
        sword.warn = 0.25;
        sword.phaseAt = -0.37;
        saber.phase = "strike";
        saber.riftSkill = "leap";
        saber.riftLastSkill = "leap";
        saber.y = GROUND_Y - 76;
        saber.phaseAt = -0.22;
      } else if (pose === "lunge") {
        sword.phase = "strike";
        sword.riftSkill = "lunge";
        sword.riftLastSkill = "lunge";
        sword.phaseAt = -0.1;
        saber.phase = "windup";
        saber.riftSkill = "leap";
        saber.warn = 0.26;
        saber.phaseAt = -0.38;
        saber.riftToX = 5210;
      } else if (pose === "stagger") {
        sword.phase = "recover";
        sword.riftStaggerUntil = 999;
        saber.phase = "recover";
        saber.riftStaggerUntil = 999;
      }
    }
    target.enemies = [sword, saber];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "rift-witch") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = 22480;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.safe = { x: target.x, y: target.y };
    target.witchHazards = [];
    const witchHp = computeEliteMaxHp(1, "rift-witch", ops.difficulty);
    const witch: Enemy = {
      x: 22660,
      y: GROUND_Y - 56,
      home: 22680,
      floor: GROUND_Y,
      type: 1,
      hp: witchHp,
      maxHp: witchHp,
      elite: "rift-witch",
      eliteName: ELITES["rift-witch"].name,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 0.4,
      id: "rift-witch-preview-0",
      phase: "engage",
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 22100,
      maxX: 23200,
      edgeMin: 22060,
      edgeMax: 23240,
      seenAt: 0,
      witchStep: 0,
      witchAegisCharges: 2,
    };
    if (pose) {
      target.freezePreviewAi = true;
      witch.cool = 999;
      if (pose === "aegis") {
        target.x = 22585;
        witch.witchAegisCharges = 1;
        witch.witchAegisDeflectAt = target.clock - 0.06;
        witch.witchAegisDeflectSide = -1;
        witch.witchStep = 1;
        target.deflectedAt = target.clock - 0.08;
        target.deflectedUntil = target.clock + 0.26;
      } else if (pose === "fireball") {
        witch.phase = "windup";
        witch.witchStep = 0;
        witch.witchSpell = "fireball";
        witch.warn = 0.22;
        witch.phaseAt = -0.4;
        witch.witchTargetX = target.x;
        witch.witchTargetY = GROUND_Y;
      } else if (pose === "bind") {
        witch.phase = "windup";
        witch.witchStep = 1;
        witch.witchSpell = "bind";
        witch.warn = 0.26;
        witch.phaseAt = -0.59;
        witch.witchTargetX = target.x;
        witch.witchTargetY = GROUND_Y;
        target.stunnedUntil = target.clock + 2.4;
        target.witchHazards = [
          {
            id: "preview-witch-bind",
            kind: "witch-bind",
            x: target.x,
            y: GROUND_Y,
            radius: 68,
            born: target.clock - 0.55,
            at: target.clock + 0.25,
            end: target.clock + 0.85,
            hit: false,
            sourceId: witch.id,
          },
        ];
      } else if (pose === "explosion") {
        witch.phase = "windup";
        witch.witchStep = 2;
        witch.witchSpell = "explosion";
        witch.warn = 0.35;
        witch.phaseAt = -1.1;
        witch.witchTargetX = target.x;
        witch.witchTargetY = GROUND_Y;
        target.witchHazards = [
          {
            id: "preview-witch-explosion",
            kind: "witch-explosion",
            x: target.x,
            y: GROUND_Y,
            radius: 118,
            born: target.clock - 0.9,
            at: target.clock + 0.35,
            end: target.clock + 1.0,
            hit: false,
            sourceId: witch.id,
          },
        ];
      } else if (pose === "shatter" || pose === "stagger") {
        witch.phase = "recover";
        witch.witchStep = 2;
        witch.witchAegisCharges = 0;
        witch.witchAegisShatterAt = target.clock - 0.08;
        witch.witchAegisCooldownUntil = target.clock + 7.2;
        witch.witchStaggerUntil = target.clock + 1.8;
      }
    }
    target.enemies = [witch];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "frost-warden") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = 7400;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 0;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.safe = { x: target.x, y: target.y };
    target.frostPillars = [];
    const frostHp = computeEliteMaxHp(3, "frost-warden", ops.difficulty);
    const frost: Enemy = {
      x: 7590,
      y: GROUND_Y,
      home: 7590,
      floor: GROUND_Y,
      type: 3,
      hp: frostHp,
      maxHp: frostHp,
      elite: "frost-warden",
      eliteName: ELITES["frost-warden"].name,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 0.4,
      id: "frost-warden-preview-0",
      phase: "engage",
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 7100,
      maxX: 8000,
      edgeMin: 7060,
      edgeMax: 8040,
      seenAt: 0,
    };
    if (pose) {
      target.freezePreviewAi = true;
      frost.cool = 999;
      if (pose === "sweep") {
        frost.phase = "windup";
        frost.frostSkill = "sweep";
        frost.warn = 0.22;
        frost.phaseAt = -0.34;
      } else if (pose === "pillar") {
        frost.phase = "strike";
        frost.frostSkill = "pillar";
        frost.frostLastSkill = "pillar";
        frost.phaseAt = -0.1;
        target.frostPillars = [
          {
            id: "preview-fp-1",
            x: 7490,
            y: GROUND_Y,
            hp: 2,
            maxHp: 2,
            born: target.clock - 0.5,
            expiresAt: target.clock + 7.5,
            state: "standing",
            vx: 0,
            dir: -1,
            sourceId: frost.id,
            hitIds: [],
            hurtAt: -999,
          },
          {
            id: "preview-fp-2",
            x: 7310,
            y: GROUND_Y,
            hp: 1,
            maxHp: 2,
            born: target.clock - 1.2,
            expiresAt: target.clock + 6.8,
            state: "standing",
            vx: 0,
            dir: -1,
            sourceId: frost.id,
            hitIds: [],
            hurtAt: target.clock - 0.06,
          },
        ];
      } else if (pose === "frozen") {
        frost.phase = "windup";
        frost.frostSkill = "slam";
        frost.warn = 0.34;
        frost.phaseAt = -0.48;
        target.frozenUntil = target.clock + 1.8;
        target.freezeStruggleCount = 1;
        target.freezeStruggleAt = target.clock - 0.05;
        target.frostPillars = [
          {
            id: "preview-fp-frozen",
            x: 7690,
            y: GROUND_Y,
            hp: 2,
            maxHp: 2,
            born: target.clock - 1.0,
            expiresAt: target.clock + 7.0,
            state: "standing",
            vx: 0,
            dir: -1,
            sourceId: frost.id,
            hitIds: [],
            hurtAt: -999,
          },
        ];
      } else if (pose === "slide") {
        frost.phase = "recover";
        frost.frostStaggerUntil = target.clock + 1.6;
        frost.hurtAt = target.clock - 0.3;
        target.frostPillars = [
          {
            id: "preview-fp-slide",
            x: 7515,
            y: GROUND_Y,
            hp: 0,
            maxHp: 2,
            born: target.clock - 1.5,
            expiresAt: target.clock + 1.4,
            state: "sliding",
            vx: 560,
            dir: 1,
            sourceId: frost.id,
            hitIds: [],
            hurtAt: target.clock - 0.1,
          },
        ];
      } else if (pose === "slam") {
        frost.phase = "windup";
        frost.frostSkill = "slam";
        frost.warn = 0.28;
        frost.phaseAt = -0.54;
        target.frostPillars = [
          {
            id: "preview-fp-slam-1",
            x: 7490,
            y: GROUND_Y,
            hp: 2,
            maxHp: 2,
            born: target.clock - 1.4,
            expiresAt: target.clock + 6.6,
            state: "standing",
            vx: 0,
            dir: -1,
            sourceId: frost.id,
            hitIds: [],
            hurtAt: -999,
          },
        ];
      } else if (pose === "stagger") {
        frost.phase = "recover";
        frost.frostStaggerUntil = target.clock + 1.7;
        frost.hurtAt = target.clock - 0.35;
      }
    }
    target.enemies = [frost];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "chime-sylph") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.bosses = [];
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = pose === "updraft" ? 26420 : 26300;
    target.y = pose === "updraft" ? GROUND_Y - 115 : GROUND_Y;
    target.onGround = pose !== "updraft";
    target.facing = 1;
    target.region = 2;
    target.safe = { x: 26300, y: GROUND_Y };
    const maxHp = computeEliteMaxHp(
      creatureTuning({ type: 1 }).baseHp,
      "chime-sylph",
      ops.difficulty,
      4,
    );
    const sylph: Enemy = {
      x: 26550,
      y: pose === "crash" ? GROUND_Y : GROUND_Y - 142,
      home: 26550,
      floor: GROUND_Y,
      type: 1,
      hp: pose === "crash" ? maxHp - 2 : maxHp,
      maxHp,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 0.4,
      id: "preview-chime-sylph",
      elite: "chime-sylph",
      eliteName: ELITES["chime-sylph"].name,
      phase: "engage",
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 26080,
      maxX: 27160,
      edgeMin: 26080,
      edgeMax: 27160,
      seenAt: 0,
    };
    if (pose && pose !== "idle") {
      target.freezePreviewAi = true;
      sylph.cool = 999;
      if (pose === "bells") {
        sylph.phase = "windup";
        sylph.chimeSkill = "chime-drop";
        sylph.warn = 0.25;
        sylph.phaseAt = -0.31;
        target.chimeBells = [
          {
            id: "preview-cb-1",
            x: 26390,
            y: GROUND_Y - 132,
            floor: GROUND_Y,
            born: target.clock - 1.2,
            expiresAt: target.clock + 7.8,
            state: "hostile",
            sourceId: sylph.id,
            rungAt: -999,
            chordRingAt: -999,
            chordRadius: 148,
          },
          {
            id: "preview-cb-2",
            x: 26560,
            y: GROUND_Y - 164,
            floor: GROUND_Y,
            born: target.clock - 1.2,
            expiresAt: target.clock + 7.8,
            state: "hostile",
            sourceId: sylph.id,
            rungAt: -999,
            chordRingAt: -999,
            chordRadius: 148,
          },
        ];
      } else if (pose === "dive") {
        sylph.phase = "windup";
        sylph.chimeSkill = "dive";
        sylph.chimeDiveToX = 26270;
        sylph.warn = 0.22;
        sylph.phaseAt = -0.4;
      } else if (pose === "updraft") {
        sylph.phase = "engage";
        target.chimeUpdrafts = [
          {
            id: "preview-cu-1",
            x: 26420,
            floor: GROUND_Y,
            w: 140,
            h: 290,
            lift: 1850,
            born: target.clock - 0.6,
            expiresAt: target.clock + 2.2,
          },
        ];
        target.chimeBells = [
          {
            id: "preview-cb-up",
            x: 26480,
            y: GROUND_Y - 164,
            floor: GROUND_Y,
            born: target.clock - 1.5,
            expiresAt: target.clock + 7.5,
            state: "hostile",
            sourceId: sylph.id,
            rungAt: -999,
            chordRingAt: -999,
            chordRadius: 148,
          },
        ];
      } else if (pose === "chord") {
        sylph.phase = "windup";
        sylph.chimeSkill = "chord";
        sylph.warn = 0.3;
        sylph.phaseAt = -0.48;
        target.chimeBells = [
          {
            id: "preview-cb-chord",
            x: 26400,
            y: GROUND_Y - 140,
            floor: GROUND_Y,
            born: target.clock - 2.0,
            expiresAt: target.clock + 7.0,
            state: "hostile",
            sourceId: sylph.id,
            rungAt: -999,
            chordRingAt: -999,
            chordRadius: 148,
          },
        ];
      } else if (pose === "crash") {
        sylph.phase = "recover";
        sylph.y = GROUND_Y;
        sylph.chimeCrashUntil = target.clock + 1.8;
        sylph.hurtAt = target.clock - 0.35;
      }
    }
    target.enemies = [sylph];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "prism-weaver") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.bosses = [];
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    target.x = 14380;
    target.y = GROUND_Y;
    target.onGround = true;
    target.facing = 1;
    target.region = 1;
    target.safe = { x: 14380, y: GROUND_Y };
    const maxHp = computeEliteMaxHp(
      creatureTuning({ type: 1 }).baseHp,
      "prism-weaver",
      ops.difficulty,
      2,
    );
    const weaver: Enemy = {
      x: 14680,
      y: GROUND_Y - 68,
      home: 14680,
      floor: GROUND_Y,
      type: 1,
      hp: pose === "stagger" ? maxHp - 4 : maxHp,
      maxHp,
      dir: -1,
      bound: 0,
      warn: 0,
      cool: 0.4,
      id: "preview-prism-weaver",
      elite: "prism-weaver",
      eliteName: ELITES["prism-weaver"].name,
      phase: "engage",
      phaseAt: 0,
      hurtAt: -999,
      diedAt: -999,
      attackDir: -1,
      attackHit: false,
      gait: 0,
      minX: 14080,
      maxX: 15220,
      edgeMin: 14080,
      edgeMax: 15220,
      seenAt: 0,
    };
    if (pose && pose !== "idle") {
      target.freezePreviewAi = true;
      weaver.cool = 999;
      if (pose === "mirrors") {
        weaver.phase = "windup";
        weaver.prismSkill = "deploy";
        weaver.warn = 0.24;
        weaver.phaseAt = -0.3;
        target.prismMirrors = [
          {
            id: "preview-pm-1",
            x: 14450,
            y: GROUND_Y - 72,
            floor: GROUND_Y,
            born: target.clock - 1.2,
            expiresAt: target.clock + 8.8,
            state: "hostile",
            sourceId: weaver.id,
            flippedAt: -999,
            hitFlashAt: -999,
          },
          {
            id: "preview-pm-2",
            x: 14600,
            y: GROUND_Y - 112,
            floor: GROUND_Y,
            born: target.clock - 1.2,
            expiresAt: target.clock + 8.8,
            state: "hostile",
            sourceId: weaver.id,
            flippedAt: -999,
            hitFlashAt: -999,
          },
        ];
      } else if (pose === "beam") {
        weaver.phase = "windup";
        weaver.prismSkill = "beam";
        weaver.warn = 0.25;
        weaver.phaseAt = -0.63;
        weaver.prismTargetX = 14380;
        weaver.prismTargetY = GROUND_Y - 32;
        target.prismMirrors = [
          {
            id: "preview-pm-beam-1",
            x: 14580,
            y: GROUND_Y - 96,
            floor: GROUND_Y,
            born: target.clock - 1.4,
            expiresAt: target.clock + 8.6,
            state: "hostile",
            sourceId: weaver.id,
            flippedAt: -999,
            hitFlashAt: -999,
          },
        ];
      } else if (pose === "reflect" || pose === "double") {
        weaver.phase = "windup";
        weaver.prismSkill = "beam";
        weaver.warn = 0.22;
        weaver.phaseAt = -0.66;
        weaver.prismTargetX = 14380;
        weaver.prismTargetY = GROUND_Y - 32;
        target.prismMirrors = [
          {
            id: "preview-pm-refl-1",
            x: 14460,
            y: GROUND_Y - 72,
            floor: GROUND_Y,
            born: target.clock - 2.0,
            expiresAt: target.clock + 6.0,
            state: "reflected",
            sourceId: weaver.id,
            flippedAt: target.clock - 0.15,
            hitFlashAt: target.clock - 0.08,
          },
          ...(pose === "double"
            ? [
                {
                  id: "preview-pm-refl-2",
                  x: 14590,
                  y: GROUND_Y - 116,
                  floor: GROUND_Y,
                  born: target.clock - 2.0,
                  expiresAt: target.clock + 6.0,
                  state: "reflected" as const,
                  sourceId: weaver.id,
                  flippedAt: target.clock - 0.08,
                  hitFlashAt: target.clock - 0.04,
                },
              ]
            : []),
        ];
      } else if (pose === "stagger") {
        weaver.phase = "recover";
        weaver.prismStaggerUntil = target.clock + 2.0;
        weaver.hurtAt = target.clock - 0.35;
      }
    }
    target.enemies = [weaver];
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "porch") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const spot =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("spot")
        : null;
    const x = spot === "wall" ? 1150 : 250;
    target.x = x;
    target.y = GROUND_Y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "brook") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const spot =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("spot")
        : null;
    target.x = spot === "bridge" ? 8950 : 7100;
    target.y = GROUND_Y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "bridge") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const spot =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("spot")
        : null;
    target.x = spot === "pit" ? 13540 : 13850;
    target.y = GROUND_Y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "greenhouse") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const spot =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("spot")
        : null;
    let pos = { x: 19200, y: GROUND_Y };
    if (spot === "pit") {
      pos = { x: 21380, y: GROUND_Y };
    } else if (spot === "leaves") {
      const movingLeaf = platforms.find((p) => p.room === 3 && p.moving);
      if (movingLeaf) {
        pos = {
          x: Math.round(movingLeaf.x + movingLeaf.w * 0.5),
          y: movingLeaf.y,
        };
      }
    }
    target.x = pos.x;
    target.y = pos.y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "canopy") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const spot =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("spot")
        : null;
    const canopyPlatforms = platforms.filter((p) => p.room === 4);
    const snapTo = (targetX: number, maxY: number) => {
      const match = canopyPlatforms
        .filter((p) => p.y <= maxY)
        .sort(
          (a, b) =>
            Math.abs(a.x + a.w * 0.5 - targetX) -
            Math.abs(b.x + b.w * 0.5 - targetX),
        )[0];
      return match
        ? { x: Math.round(match.x + match.w * 0.5), y: match.y }
        : { x: targetX, y: GROUND_Y };
    };
    let pos = { x: 25250, y: GROUND_Y };
    if (spot === "entrance") pos = { x: 24260, y: GROUND_Y };
    else if (spot === "pit") pos = { x: 25540, y: GROUND_Y };
    else if (spot === "elven") pos = snapTo(26650, 760);
    else if (spot === "high") pos = snapTo(27800, 380);
    target.x = pos.x;
    target.y = pos.y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "sanctuary") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const spot =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("spot")
        : null;
    const sanctuaryPlatforms = platforms.filter((p) => p.room === 5);
    const snapTo = (targetX: number, maxY: number) => {
      const match = sanctuaryPlatforms
        .filter((p) => p.y <= maxY)
        .sort(
          (a, b) =>
            Math.abs(a.x + a.w * 0.5 - targetX) -
            Math.abs(b.x + b.w * 0.5 - targetX),
        )[0];
      return match
        ? { x: Math.round(match.x + match.w * 0.5), y: match.y }
        : { x: targetX, y: GROUND_Y };
    };
    let pos = { x: 31420, y: GROUND_Y };
    if (spot === "pit") pos = { x: 31540, y: GROUND_Y };
    else if (spot === "arena") pos = { x: 32700, y: GROUND_Y };
    else if (spot === "high") pos = snapTo(33800, 380);
    target.x = pos.x;
    target.y = pos.y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elf-princess-dialog" || preview === "elf-princess") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    target.x = 34020;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    const pose =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("pose")
        : null;
    const diffParam =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("difficulty")
        : null;
    const previewDifficulty: Difficulty | null =
      diffParam === "challenge"
        ? "challenge"
        : diffParam === "normal"
          ? "normal"
          : null;
    ops.spawnPrincessPreview?.(
      preview === "elf-princess-dialog" ? "dialog" : "combat",
      pose,
      previewDifficulty,
    );
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "twin" || preview === "mirror" || preview === "final") {
    ops.startFresh();
    const profile = BOSSES[preview];
    ops.rematchBoss(preview);
    ops.clearToast();
    for (const b of target.bosses) {
      if (b.bossId === preview) {
        b.phase = "stalk";
        b.phaseAt = target.clock;
        b.until = target.clock + 2.5;
      }
    }
    target.x = profile.x - 240;
    target.y = profile.y;
    target.region = Math.min(2, Math.floor(profile.room / 2));
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "landmarks") {
    ops.startFresh();
    ops.unlockStoneZero();
    target.x = 3540;
    target.y = GROUND_Y;
    target.safe = { x: target.x, y: target.y };
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "outland-gate") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    ops.unlockOutlandGate?.();
    target.x = RIFT_GATE_SURFACE.x - 140;
    target.y = RIFT_GATE_SURFACE.y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 1;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (
    preview === "outland-b1" ||
    preview === "outland-shaft" ||
    preview === "outland-b2" ||
    preview === "outland-boss" ||
    preview === "outland-showcase"
  ) {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    ops.unlockOutlandGate?.();
    const qs =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const spot = qs?.get("spot");
    const phase2 = qs?.get("phase") === "2";
    const pose = qs?.get("pose");
    const px =
      preview === "outland-shaft"
        ? OUTLAND_SHAFT.left - 80
        : preview === "outland-b2"
          ? 43320
          : preview === "outland-boss"
            ? pose === "sleep"
              ? OUTLAND_BOSS_ARENA.bossX + 260
              : OUTLAND_BOSS_ARENA.right - 220
            : spot === "forge" || preview === "outland-showcase"
              ? 42280
              : 40420;
    const py =
      preview === "outland-b2" || preview === "outland-boss"
        ? OUTLAND_B2_Y
        : OUTLAND_B1_Y;
    ops.enterOutland?.(px, py);
    target.facing =
      preview === "outland-shaft" ||
      preview === "outland-b1" ||
      preview === "outland-showcase"
        ? 1
        : -1;
    target.bosses = [];
    if (preview === "outland-showcase") {
      target.freezePreviewAi = true;
      const specs: Array<{
        elite:
          | "abyss-halberdier"
          | "abyss-imp"
          | "abyss-arbalest"
          | "abyss-brute"
          | "abyss-forgemaster";
        type: number;
        dx: number;
        dy: number;
        skill: "thrust" | "firebolt" | "snipe" | "slam" | "prism";
      }> = [
        { elite: "abyss-halberdier", type: 4, dx: 110, dy: 0, skill: "thrust" },
        { elite: "abyss-imp", type: 1, dx: 205, dy: -74, skill: "firebolt" },
        { elite: "abyss-arbalest", type: 2, dx: 300, dy: 0, skill: "snipe" },
        { elite: "abyss-brute", type: 3, dx: 405, dy: 0, skill: "slam" },
        { elite: "abyss-forgemaster", type: 4, dx: 510, dy: -62, skill: "prism" },
      ];
      const phaseMode =
        pose === "windup" || pose === "strike" ? pose : "patrol";
      const ageShift = pose === "windup" ? 0.5 : pose === "strike" ? 0.14 : 0;
      target.enemies = specs.map((s, idx) => {
        const ex = px + s.dx;
        const ey = OUTLAND_B1_Y + s.dy;
        return {
          id: `outland-showcase-${idx}`,
          x: ex,
          y: ey,
          home: ex,
          floor: OUTLAND_B1_Y,
          type: s.type,
          hp: computeEliteMaxHp(
            creatureTuning({ type: s.type }).baseHp,
            s.elite,
            ops.difficulty,
            6,
          ),
          maxHp: computeEliteMaxHp(
            creatureTuning({ type: s.type }).baseHp,
            s.elite,
            ops.difficulty,
            6,
          ),
          dir: -1,
          bound: 0,
          warn: pose === "windup" ? 0.25 : 0,
          cool: 999,
          phase: phaseMode,
          phaseAt: target.clock - ageShift,
          hurtAt: -999,
          diedAt: -999,
          attackDir: -1,
          attackHit: false,
          gait: 0,
          minX: ex - 30,
          maxX: ex + 30,
          edgeMin: px + 40,
          edgeMax: px + 580,
          elite: s.elite,
          eliteName: ELITES[s.elite].name,
          outlandSkill:
            phaseMode === "windup" || phaseMode === "strike"
              ? s.skill
              : undefined,
          outlandLastSkill: phaseMode === "strike" ? s.skill : undefined,
          outlandStaggerUntil: pose === "stagger" ? target.clock + 12 : undefined,
          outlandAimX: px,
          outlandAimY: OUTLAND_B1_Y - 36,
        };
      });
    } else if (preview === "outland-boss") {
      if (pose) target.freezePreviewAi = true;
      target.enemies = [];
      ops.spawnMorgaPreview?.(phase2, pose);
      if (target.abyssPrisms) {
        spawnAbyssPrism(target.abyssPrisms, {
          x: OUTLAND_BOSS_ARENA.bossX + 220,
          y: OUTLAND_B2_Y,
          clock: target.clock,
          source: "morga",
        });
      }
    } else if (preview === "outland-b1" && spot === "forge") {
      target.freezePreviewAi = true;
      target.enemies = [
        {
          id: "preview-halberdier",
          x: 42460,
          y: OUTLAND_B1_Y,
          home: 42460,
          floor: OUTLAND_B1_Y,
          type: 4,
          hp: 14,
          maxHp: 14,
          dir: -1,
          bound: 0,
          warn: 0,
          cool: 999,
          phase: "patrol",
          phaseAt: 0,
          hurtAt: -999,
          diedAt: -999,
          attackDir: -1,
          attackHit: false,
          gait: 0,
          minX: 42360,
          maxX: 42560,
          elite: "abyss-halberdier",
          eliteName: ELITES["abyss-halberdier"].name,
        },
        {
          id: "preview-forgemaster",
          x: 42620,
          y: OUTLAND_B1_Y - 64,
          home: 42620,
          floor: OUTLAND_B1_Y,
          type: 4,
          hp: 21,
          maxHp: 21,
          dir: -1,
          bound: 0,
          warn: 0,
          cool: 999,
          phase: "patrol",
          phaseAt: 0,
          hurtAt: -999,
          diedAt: -999,
          attackDir: -1,
          attackHit: false,
          gait: 0,
          minX: 42500,
          maxX: 42740,
          elite: "abyss-forgemaster",
          eliteName: ELITES["abyss-forgemaster"].name,
        },
      ];
      if (target.abyssPrisms) {
        spawnAbyssPrism(target.abyssPrisms, {
          x: 42540,
          y: OUTLAND_B1_Y,
          clock: target.clock,
          source: "forgemaster",
          ownerId: "preview-forgemaster",
        });
      }
    } else if (preview === "outland-b2") {
      target.freezePreviewAi = true;
      target.enemies = outlandWildSpawns
        .filter((w) => w.y === OUTLAND_B2_Y - 190 || w.y === OUTLAND_B2_Y - 370)
        .slice(0, 2)
        .map((w, idx) => ({
          id: `preview-b2-${idx}`,
          x: 43120 + idx * 140,
          y: OUTLAND_B2_Y,
          home: 43120 + idx * 140,
          floor: OUTLAND_B2_Y,
          type: w.type,
          hp: computeEliteMaxHp(creatureTuning(w).baseHp, w.elite, ops.difficulty, 7),
          maxHp: computeEliteMaxHp(creatureTuning(w).baseHp, w.elite, ops.difficulty, 7),
          dir: 1,
          bound: 0,
          warn: 0,
          cool: 999,
          phase: "patrol" as const,
          phaseAt: 0,
          hurtAt: -999,
          diedAt: -999,
          attackDir: 1,
          attackHit: false,
          gait: 0,
          minX: 43000,
          maxX: 43300,
          elite: idx === 0 ? "abyss-brute" : "abyss-arbalest",
          eliteName: ELITES[idx === 0 ? "abyss-brute" : "abyss-arbalest"].name,
        }));
    }
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "elven-gate") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const qs =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const spot = qs?.get("spot");
    const state = qs?.get("state");
    if (state === "royal") ops.setElvenGateRoyalState?.();
    if (spot === "ground") {
      target.x = ELVEN_SKY_GATE.waystoneX + 24;
      target.y = ELVEN_SKY_GATE.groundY;
      target.facing = 1;
    } else {
      target.x = ELVEN_SKY_GATE.x;
      target.y = ELVEN_SKY_GATE.platformY;
      target.facing = -1;
    }
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.suppressRoomBanner?.();
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "moon-deer") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const variant =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("variant")
        : null;
    target.x = ELVEN_SKY_GATE.x - 95;
    target.y = ELVEN_SKY_GATE.platformY;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.suppressRoomBanner?.();
    ops.resetFraming();
    ops.startMoonDeerPreview?.(variant);
    ops.renderHud();
    return true;
  }
  if (preview === "town-west-assassin") {
    ops.startFresh();
    target.freezePreviewAi = false;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const placed = ops.enterTownPreview?.("west-assassin", {});
    if (placed) {
      target.x = placed.x;
      target.y = placed.y;
      target.facing = placed.facing;
    }
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.suppressRoomBanner?.();
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "town") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const qs =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const spot = qs?.get("spot") ?? null;
    const uiMode = qs?.get("ui") ?? null;
    const mirror = qs?.get("mirror") === "1";
    const coinsRaw = qs?.get("coins");
    const coins = coinsRaw && /^\d+$/.test(coinsRaw) ? Number(coinsRaw) : null;
    const repRaw = qs?.get("rep");
    const rep = repRaw && /^-?\d+$/.test(repRaw) ? Number(repRaw) : null;
    const wantedRaw = qs?.get("wanted");
    const wanted = wantedRaw && /^[123]$/.test(wantedRaw) ? Number(wantedRaw) : null;
    const vanguard = qs?.get("vanguard") ?? null;
    const dye = qs?.get("dye") ?? null;
    const sheathed = qs?.get("sheathed") === "1";
    const stance = qs?.get("stance") ?? null;
    target.freezePreviewAi = !(wanted !== null || uiMode === "duel" || uiMode === "stealth");
    const placed = ops.enterTownPreview?.(spot, {
      ui: uiMode,
      mirror,
      coins,
      rep,
      wanted,
      vanguard,
      dye,
      sheathed,
      stance,
    });
    if (placed) {
      target.x = placed.x;
      target.y = placed.y;
      target.facing = placed.facing;
    }
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.suppressRoomBanner?.();
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "room0-butterfly") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const qs =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const stance = qs?.get("stance") ?? "honest";
    ops.setupRoom0ButterflyPreview?.(stance);
    target.x = stance === "misdirect" ? 40320 : 410;
    target.y = GROUND_Y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.region = 0;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [];
    target.bosses = [];
    ops.syncGuardianArts(0);
    ops.suppressRoomBanner?.();
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  if (preview === "status") {
    ops.startFresh();
    target.freezePreviewAi = true;
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
    const raw =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("mode")
        : null;
    target.x = 890;
    target.y = GROUND_Y;
    target.facing = 1;
    target.onGround = true;
    target.vx = 0;
    target.vy = 0;
    target.enemies = [];
    if (raw === "struggle") {
      target.statusPreview = { kind: "snared", intensity: 1, struggle: 0.9 };
    } else if (raw === "breakout") {
      target.statusPreview = {
        kind: "snared",
        intensity: 0,
        breakoutAge: 0.14,
      };
    } else if (raw === "frozen") {
      target.statusPreview = { kind: "frozen", intensity: 1 };
    } else if (raw === "stunned") {
      target.statusPreview = { kind: "stunned", intensity: 1 };
    } else if (raw === "chilled") {
      target.statusPreview = { kind: "chilled", intensity: 1 };
    } else if (raw === "burned") {
      target.statusPreview = { kind: "burned", intensity: 1 };
    } else {
      target.statusPreview = { kind: "snared", intensity: 1 };
    }
    target.safe = { x: target.x, y: target.y };
    ops.resetFraming();
    ops.renderHud();
    return true;
  }
  return false;
}
