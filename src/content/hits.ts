import type { DollHitProfile, HitContext } from "@dewlight/action-a";

export type HitKind = "ground" | "flying" | "charge" | "wave" | "defeat";
export type Hit = HitContext<HitKind>;
/** How hard each kind of hit throws a body. */
export const HIT_PROFILES: Record<HitKind, DollHitProfile> = {
  ground: {
    horizontal: 290,
    upward: 210,
    lock: 0.18,
    bounces: 1,
    spin: 5,
    restitution: [0.32, 0.18],
    lie: false,
  },
  flying: {
    horizontal: 430,
    upward: 320,
    lock: 0.3,
    bounces: 2,
    spin: 9,
    restitution: [0.34, 0.18],
    lie: true,
  },
  charge: {
    horizontal: 760,
    upward: 470,
    lock: 0.3,
    bounces: 3,
    spin: 17,
    restitution: [0.36, 0.2],
    lie: true,
  },
  wave: {
    horizontal: 360,
    upward: 660,
    lock: 0.3,
    bounces: 3,
    spin: 14,
    restitution: [0.32, 0.18],
    lie: true,
  },
  /** A creature knocked out of the fight. */
  defeat: {
    horizontal: 420,
    upward: 420,
    lock: 0.3,
    bounces: 2,
    spin: 13,
    restitution: [0.3, 0.15],
    lie: true,
  },
};
