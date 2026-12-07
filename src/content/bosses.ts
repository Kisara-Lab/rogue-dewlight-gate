/** Authored boss arenas. The art is shared; these profiles decide the fight. */
export type BossId = "dew-crown" | "twin" | "mirror" | "final";

export interface BossProfile {
  id: BossId;
  name: string;
  room: number;
  left: number;
  right: number;
  x: number;
  y: number;
  normalHp: number;
  challengeHp: number;
  /** Multiplies all telegraphs, never below the global 0.6s floor. */
  warningScale: number;
  /** The final fight never waits for half health. */
  alwaysEnraged?: boolean;
  /** Mirror layers that must be broken by parries, reflected blades or T. */
  shield?: number;
  /** Two linked bodies share one encounter. */
  twin?: boolean;
}

export const BOSSES: Record<BossId, BossProfile> = {
  "dew-crown": {
    id: "dew-crown",
    name: "露冠守卫",
    room: 0,
    left: 2380,
    right: 3160,
    x: 2940,
    y: 1100,
    normalHp: 60,
    challengeHp: 80,
    warningScale: 1,
  },
  twin: {
    id: "twin",
    name: "双影守卫",
    room: 2,
    left: 14300,
    right: 15100,
    x: 14700,
    y: 1100,
    normalHp: 30,
    challengeHp: 40,
    warningScale: 1.12,
    twin: true,
  },
  mirror: {
    id: "mirror",
    name: "破镜守卫",
    room: 4,
    left: 26300,
    right: 27100,
    x: 26700,
    y: 1100,
    normalHp: 70,
    challengeHp: 90,
    warningScale: 1,
    shield: 2,
  },
  final: {
    id: "final",
    name: "终末守卫",
    room: 5,
    left: 32300,
    right: 33100,
    x: 32700,
    y: 1100,
    normalHp: 120,
    challengeHp: 150,
    warningScale: 0.92,
    alwaysEnraged: true,
  },
};

export const BOSS_ORDER: BossId[] = ["dew-crown", "twin", "mirror", "final"];

export function gateRequiredBoss(room: number): BossId {
  // Every two gardens form one act; its guardian holds the far gate.
  const required: BossId[] = [
    "dew-crown",
    "dew-crown",
    "twin",
    "twin",
    "mirror",
    "mirror",
  ];
  return required[Math.max(0, Math.min(5, room))];
}

export function gateOpenForSave(
  save: { clearedBosses: readonly BossId[] },
  room: number,
) {
  return save.clearedBosses.includes(gateRequiredBoss(room));
}
