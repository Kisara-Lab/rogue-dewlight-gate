import type { HeroPose } from "../hero-aura.ts";
import { createGuardian, type DewGuardian, type Difficulty } from "../boss.ts";
import { BOSSES, type BossId } from "../content/bosses.ts";
import { ELITES, computeEliteMaxHp } from "../content/elites.ts";
import { creatureTuning, type Enemy } from "../creature.ts";
import { encounters, GROUND_Y } from "../level.ts";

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
  statusPreview?: import("@dewlight/action-a").StatusInput;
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
  ) => void;
  unlockStoneZero: () => void;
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
    ops.spawnPrincessPreview?.(
      preview === "elf-princess-dialog" ? "dialog" : "combat",
      pose,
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
