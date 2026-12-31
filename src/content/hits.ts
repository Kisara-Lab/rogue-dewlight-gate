import type { DollHitProfile, HitContext } from "@kisara-lab/action-a";

export type HitKind = "ground" | "flying" | "charge" | "wave" | "defeat";
export type Hit = HitContext<HitKind>;
/** How hard each kind of hit throws a body. */
export const HIT_PROFILES: Record<HitKind, DollHitProfile> = {
  ground: {
    horizontal: 195,
    upward: 125,
    lock: 0.11,
    bounces: 0,
    spin: 2,
    restitution: [0.25, 0.15],
    lie: false,
  },
  flying: {
    horizontal: 310,
    upward: 225,
    lock: 0.19,
    bounces: 1,
    spin: 6.5,
    restitution: [0.3, 0.16],
    lie: false,
  },
  charge: {
    horizontal: 580,
    upward: 360,
    lock: 0.24,
    bounces: 2,
    spin: 12,
    restitution: [0.34, 0.18],
    lie: true,
  },
  wave: {
    horizontal: 320,
    upward: 490,
    lock: 0.24,
    bounces: 2,
    spin: 11,
    restitution: [0.3, 0.16],
    lie: true,
  },
  /** A creature knocked out of the fight. */
  defeat: {
    horizontal: 440,
    upward: 400,
    lock: 0.3,
    bounces: 2,
    spin: 13,
    restitution: [0.3, 0.15],
    lie: true,
  },
};
