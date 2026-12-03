import { createGuardian, type DewGuardian, type Difficulty } from "../boss.ts";
import { BOSSES, type BossId } from "../content/bosses.ts";
import { ELITES } from "../content/elites.ts";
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
  enemies: Enemy[];
  bosses: DewGuardian[];
}

export interface PreviewSceneOps {
  difficulty: Difficulty;
  startFresh: () => void;
  clearToast: () => void;
  syncGuardianArts: (count: number) => void;
  rematchBoss: (id: BossId) => void;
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
    target.enemies = [-240, 240].map((offset, idx) => {
      const ex = 1280 + offset;
      return {
        x: ex,
        y: GROUND_Y,
        home: ex,
        floor: GROUND_Y,
        type: 4,
        hp: 5,
        maxHp: 5,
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
  if (preview === "lotus") {
    ops.startFresh();
    target.training = false;
    target.guideEnabled = false;
    ops.clearToast();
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
        hp: 5,
        maxHp: 5,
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
    target.x = 1280;
    target.y = GROUND_Y;
    target.facing = 1;
    target.region = 2;
    target.safe = { x: target.x, y: target.y };
    target.enemies = [
      {
        x: 1520,
        y: GROUND_Y,
        home: 1520,
        floor: GROUND_Y,
        type: 3,
        hp: 7,
        maxHp: 7,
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
        minX: 1400,
        maxX: 1680,
        edgeMin: 820,
        edgeMax: 1740,
        seenAt: 0,
      },
    ];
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
  return false;
}
