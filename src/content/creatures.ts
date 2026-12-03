/** How each kind of creature senses, moves and fights. Distances in pixels,
 *  times in seconds, speeds in pixels per second. */
export type CreatureKind =
  "moss" | "moth" | "spitter" | "crusher" | "stalker" | "spore";

export type CreatureAttackMode =
  "melee" | "ranged" | "slam" | "lunge" | "explode";

export const CREATURE_KINDS: readonly CreatureKind[] = [
  "moss",
  "moth",
  "spitter",
  "crusher",
  "stalker",
  "spore",
];

export function creatureKind(type: number): CreatureKind {
  return CREATURE_KINDS[type] ?? "moss";
}

export interface CreatureTuning {
  kind: CreatureKind;
  name: string;
  role: string;
  weakness: string;
  baseHp: number;
  attackMode: CreatureAttackMode;
  scale?: number;
  superArmorOnWindup?: boolean;
  projectileSpeed?: number;
  blinkDistance?: number;
  explosionRadius?: number;
  fuseTime?: number;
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

export const CREATURES: Record<CreatureKind, CreatureTuning> = {
  /** Ground brawler: closes in steadily and holds one body length away. */
  moss: {
    kind: "moss",
    name: "苔影",
    role: "巡步近战",
    weakness: "常规三段斩连携与右键招架皆可轻松压制。",
    baseHp: 3,
    attackMode: "melee",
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
    kind: "moth",
    name: "露蛾",
    role: "滞空俯冲",
    weakness: "E 上挑升空后接 R 空中剑舞，或二段跳空中拦截。",
    baseHp: 2,
    attackMode: "melee",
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
    scare: 0.4,
    liftSpeed: 170,
    pass: { speed: 340, time: 0.7, rise: 46, offset: 120, cooldown: 2.4 },
  },
  /** Ranged thorn caster: keeps distance and fires parryable crystal needles. */
  spitter: {
    kind: "spitter",
    name: "刺棘射手",
    role: "远程弹道",
    weakness: "右键招架可直接高速反弹荆棘晶针，反杀自身或穿透敌群。",
    baseHp: 2,
    attackMode: "ranged",
    projectileSpeed: 390,
    flying: false,
    hover: 0,
    bob: 0,
    stack: 0,
    sight: 720,
    sightHeight: 200,
    memory: 6,
    leash: 540,
    alert: 0.22,
    walk: 38,
    chase: 105,
    retreat: 130,
    band: [240, 380],
    strikeRange: 440,
    strikeHeight: 150,
    windup: 0.78,
    strikeSpeed: 0,
    strikeTime: 0.16,
    dive: 0,
    recover: 0.36,
    cooldown: 1.45,
    patience: 0.2,
    lowPatience: 0.4,
    lowCooldown: 0.75,
    reaction: 0.24,
    dodge: 0.75,
    dodgeRange: 210,
    scare: 0.45,
    liftSpeed: 300,
    hop: { speed: 310, time: 0.34, height: 30, cooldown: 1.5 },
    pass: { speed: 300, time: 0.45, rise: 42, offset: 150, cooldown: 3.0 },
  },
  /** Armored heavy: keeps super-armor while winding up a double-sided ground wave. */
  crusher: {
    kind: "crusher",
    name: "石壳重锤",
    role: "霸体震荡",
    weakness: "蓄力期抗轻击；用重斩、技能、招架或 T 藤蔓破霸体，跳跃躲地波。",
    baseHp: 5,
    attackMode: "slam",
    scale: 1.32,
    superArmorOnWindup: true,
    flying: false,
    hover: 0,
    bob: 0,
    stack: 0,
    sight: 620,
    sightHeight: 170,
    memory: 6,
    leash: 500,
    alert: 0.26,
    walk: 30,
    chase: 74,
    retreat: 40,
    band: [65, 130],
    strikeRange: 210,
    strikeHeight: 100,
    windup: 0.86,
    strikeSpeed: 95,
    strikeTime: 0.24,
    dive: 0,
    recover: 0.48,
    cooldown: 1.55,
    patience: 0.35,
    lowPatience: 0.65,
    lowCooldown: 0.8,
    reaction: 0.3,
    dodge: 0,
    dodgeRange: 0,
    scare: 0,
    liftSpeed: 170,
  },
  /** Shadow assassin: blinks behind the player before a fast iaido lunge. */
  stalker: {
    kind: "stalker",
    name: "影刃突袭者",
    role: "背刺瞬移",
    weakness: "瞬移落背留有 0.65 秒绯金轨迹预警，右键弹反可打断并回大量光能。",
    baseHp: 3,
    attackMode: "lunge",
    blinkDistance: 135,
    flying: false,
    hover: 0,
    bob: 0,
    stack: 0,
    sight: 680,
    sightHeight: 180,
    memory: 6,
    leash: 560,
    alert: 0.16,
    walk: 58,
    chase: 175,
    retreat: 110,
    band: [120, 220],
    strikeRange: 340,
    strikeHeight: 96,
    windup: 0.65,
    strikeSpeed: 560,
    strikeTime: 0.22,
    dive: 0,
    recover: 0.38,
    cooldown: 1.2,
    patience: 0.18,
    lowPatience: 0.45,
    lowCooldown: 0.65,
    reaction: 0.16,
    dodge: 0.65,
    dodgeRange: 210,
    scare: 0,
    liftSpeed: 330,
    hop: { speed: 340, time: 0.32, height: 34, cooldown: 1.5 },
  },
  /** Floating spore: swells when close or slain, exploding to hurt both sides. */
  spore: {
    kind: "spore",
    name: "爆裂孢囊",
    role: "连锁自爆",
    weakness: "用击退攻击或重斩把膨胀中的孢囊抽飞进敌群，可连锁炸清周边敌人。",
    baseHp: 2,
    attackMode: "explode",
    explosionRadius: 138,
    fuseTime: 0.75,
    flying: true,
    hover: 36,
    bob: 10,
    stack: 12,
    sight: 660,
    sightHeight: 220,
    memory: 6.5,
    leash: 560,
    alert: 0.16,
    walk: 36,
    chase: 88,
    retreat: 20,
    band: [20, 60],
    strikeRange: 105,
    strikeHeight: 100,
    windup: 0.75,
    strikeSpeed: 0,
    strikeTime: 0.1,
    dive: 0,
    recover: 0.25,
    cooldown: 1,
    patience: 0.1,
    lowPatience: 0.1,
    lowCooldown: 1,
    reaction: 0.25,
    dodge: 0,
    dodgeRange: 0,
    scare: 0,
    liftSpeed: 230,
  },
};
