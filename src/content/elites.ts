/** Elite modifiers reuse the moss and moth rigs. Only behaviour and accents
 *  change, so the garden keeps its silhouette. */
export type EliteKind = "thorn" | "gale" | "warden";

export interface EliteSpec {
  kind: EliteKind;
  name: string;
  /** Extra hit points on top of the base creature. */
  hp: number;
  /** Movement multiplier. */
  speed: number;
  /** Attack cooldown multiplier. */
  cooldown: number;
  dropEnergy: number;
  dropBead: boolean;
  /** Wardens shield nearby allies. */
  auraRadius?: number;
}

export const ELITES: Record<EliteKind, EliteSpec> = {
  thorn: {
    kind: "thorn",
    name: "荆棘甲",
    hp: 2,
    speed: 0.9,
    cooldown: 1,
    dropEnergy: 0,
    dropBead: false,
  },
  gale: {
    kind: "gale",
    name: "疾风",
    hp: 0,
    speed: 1.35,
    cooldown: 0.55,
    dropEnergy: 10,
    dropBead: true,
  },
  warden: {
    kind: "warden",
    name: "护光体",
    hp: 1,
    speed: 0.8,
    cooldown: 1.15,
    dropEnergy: 12,
    dropBead: true,
    auraRadius: 420,
  },
};
