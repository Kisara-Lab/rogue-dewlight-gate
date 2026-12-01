/** How each kind of creature senses, moves and fights. Distances in pixels,
 *  times in seconds, speeds in pixels per second. */
export interface CreatureTuning {
  /** Hovers instead of walking. */
  flying: boolean;
  /** Hover height above its floor, the bob around it, and the altitude step
   *  between moths that share a fight. */
  hover: number;
  bob: number;
  stack: number;
  /** Notices the player inside this box around its floor. */
  sight: number;
  sightHeight: number;
  /** Keeps looking this long after losing sight. */
  memory: number;
  /** Never strays further than this from where it lives. */
  leash: number;
  /** The pause between noticing and acting. */
  alert: number;
  walk: number;
  chase: number;
  retreat: number;
  /** The distance it likes to keep while fighting: nearest and farthest. */
  band: readonly [number, number];
  /** May start an attack inside this box. */
  strikeRange: number;
  strikeHeight: number;
  /** The telegraph. Never shorter than the attack it announces deserves. */
  windup: number;
  strikeSpeed: number;
  strikeTime: number;
  /** A moth dips this far during its dive. */
  dive: number;
  recover: number;
  cooldown: number;
  /** Waits this long for an opening before attacking a busy player anyway;
   *  the factor applies on its last hit point. */
  patience: number;
  lowPatience: number;
  /** Cooldown factor on its last hit point. */
  lowCooldown: number;
  /** Seconds to react to a wound-up skill, the odds of reacting at all, and
   *  how close the skill must be. */
  reaction: number;
  dodge: number;
  dodgeRange: number;
  /** Backs off this long after a companion falls. */
  scare: number;
  /** Launch speed when tossed by a rising hit. */
  liftSpeed: number;
  /** A backward hop out of pressure. Not invulnerable. */
  hop?: { speed: number; time: number; height: number; cooldown: number };
  /** A harmless flight over the player to the other side. */
  pass?: {
    speed: number;
    time: number;
    rise: number;
    offset: number;
    cooldown: number;
  };
}
export const CREATURES: Record<"moss" | "moth", CreatureTuning> = {
  /** Ground brawler: closes in steadily and holds one body length away. */
  moss: {
    flying: false,
    hover: 0,
    bob: 0,
    stack: 0,
    sight: 620,
    sightHeight: 170,
    memory: 5.5,
    leash: 520,
    alert: 0.2,
    walk: 44,
    chase: 120,
    retreat: 70,
    band: [48, 88],
    strikeRange: 150,
    strikeHeight: 87,
    windup: 0.6,
    strikeSpeed: 380,
    strikeTime: 0.22,
    dive: 0,
    recover: 0.32,
    cooldown: 0.85,
    patience: 0.25,
    lowPatience: 0.6,
    lowCooldown: 0.6,
    reaction: 0.22,
    dodge: 0.7,
    dodgeRange: 190,
    scare: 0,
    liftSpeed: 340,
    hop: { speed: 300, time: 0.36, height: 38, cooldown: 1.6 },
    // Waiting walkers lunge through the player to threaten the other side.
    pass: { speed: 280, time: 0.6, rise: 0, offset: 70, cooldown: 2.6 },
  },
  /** Skirmisher: circles at a distance, dives, and climbs away. */
  moth: {
    flying: true,
    hover: 44,
    bob: 14,
    stack: 16,
    sight: 680,
    sightHeight: 230,
    memory: 6,
    leash: 560,
    alert: 0.18,
    walk: 52,
    chase: 150,
    retreat: 95,
    band: [84, 126],
    strikeRange: 165,
    strikeHeight: 87,
    windup: 0.7,
    strikeSpeed: 440,
    strikeTime: 0.22,
    dive: 30,
    recover: 0.3,
    cooldown: 0.8,
    patience: 0.22,
    lowPatience: 0.4,
    lowCooldown: 0.45,
    reaction: 0.18,
    dodge: 0.7,
    dodgeRange: 210,
    scare: 0,
    liftSpeed: 170,
    pass: { speed: 340, time: 0.7, rise: 46, offset: 120, cooldown: 2.4 },
  },
};
