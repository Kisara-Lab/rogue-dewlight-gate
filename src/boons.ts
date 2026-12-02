export type BoonId =
  | "wind-feather"
  | "mirror-riposte"
  | "light-dance"
  | "streak-frenzy"
  | "dew-vitality"
  | "heavy-cleave"
  | "vine-siphon"
  | "prism-echo"
  | "flash-step"
  | "bullet-reflect"
  | "spore-chain"
  | "aerial-grace";

export interface BoonDef {
  id: BoonId;
  name: string;
  tag: string;
  summary: string;
  accent: string;
}

export const BOON_IDS: readonly BoonId[] = [
  "wind-feather",
  "mirror-riposte",
  "light-dance",
  "streak-frenzy",
  "dew-vitality",
  "heavy-cleave",
  "vine-siphon",
  "prism-echo",
  "flash-step",
  "bullet-reflect",
  "spore-chain",
  "aerial-grace",
];

export const BOONS: Record<BoonId, BoonDef> = {
  "wind-feather": {
    id: "wind-feather",
    name: "风羽轻身",
    tag: "机动",
    summary: "冲刺冷却 -30%，空中二段跳更有力",
    accent: "#9fe8f2",
  },
  "mirror-riposte": {
    id: "mirror-riposte",
    name: "霜镜反刃",
    tag: "招架",
    summary: "招架后 3 秒内下次斩击额外 +2 伤害并额外回 15 光能",
    accent: "#fff0b5",
  },
  "light-dance": {
    id: "light-dance",
    name: "嗜光剑舞",
    tag: "技能",
    summary: "Q / E / R 消耗 -25%，技能命中立刻缩减全技能冷却 0.8 秒",
    accent: "#b2eee0",
  },
  "streak-frenzy": {
    id: "streak-frenzy",
    name: "连斩狂潮",
    tag: "连斩",
    summary: "3 连斩以上移速 +15%、光能极速回复；6 连斩普攻直接破荆棘甲",
    accent: "#ffd494",
  },
  "dew-vitality": {
    id: "dew-vitality",
    name: "凝露回春",
    tag: "续航",
    summary: "生命上限 +1，击杀精英或达成 5 连斩自动回复 1 点生命",
    accent: "#a8f0c6",
  },
  "heavy-cleave": {
    id: "heavy-cleave",
    name: "重锋裂地",
    tag: "重击",
    summary: "第三段重斩与二段下落斩释放额外冲击波，对守关者额外 +1 伤害",
    accent: "#f7c59f",
  },
  "vine-siphon": {
    id: "vine-siphon",
    name: "藤影汲能",
    tag: "控制",
    summary: "T 键藤蔓消耗降至 15 光能且冷却更快，命中受缚敌人额外 +10 光能",
    accent: "#c6e8a6",
  },
  "prism-echo": {
    id: "prism-echo",
    name: "碎光共鸣",
    tag: "探索",
    summary: "玻璃珠与风语签大幅强化回能，冲刺结束释放碎光冲击伤敌",
    accent: "#d5e8ff",
  },
  "flash-step": {
    id: "flash-step",
    name: "瞬影再临",
    tag: "极速",
    summary: "击杀敌人或招架成功立刻重置冲刺冷却，并获得短暂爆发移速",
    accent: "#e3d6ff",
  },
  "bullet-reflect": {
    id: "bullet-reflect",
    name: "流光折返",
    tag: "反制",
    summary: "右键招架反弹敌方晶针或 Boss 晶刃伤害 +2，命中引爆小范围光爆",
    accent: "#a6f4e4",
  },
  "spore-chain": {
    id: "spore-chain",
    name: "花爆连锁",
    tag: "群伤",
    summary: "击杀敌人或第三段重斩命中时绽放晨露花爆，对周围敌人造成 1 点伤害",
    accent: "#ffb8d0",
  },
  "aerial-grace": {
    id: "aerial-grace",
    name: "凌风剑意",
    tag: "制空",
    summary: "空中挥剑与空中技能额外 +1 伤害，滞空缓降，轻松压制飞蛾与炮手",
    accent: "#ccebff",
  },
};

export type SynergyId =
  | "mirror-volley"
  | "sky-dancer"
  | "petal-storm"
  | "root-quake"
  | "eternal-dew"
  | "blink-waltz";

export interface SynergyDef {
  id: SynergyId;
  name: string;
  requires: readonly [BoonId, BoonId];
  accent: string;
  summary: string;
}

export const SYNERGY_IDS: readonly SynergyId[] = [
  "mirror-volley",
  "sky-dancer",
  "petal-storm",
  "root-quake",
  "eternal-dew",
  "blink-waltz",
];

export const SYNERGIES: Record<SynergyId, SynergyDef> = {
  "mirror-volley": {
    id: "mirror-volley",
    name: "千镜回响",
    requires: ["mirror-riposte", "bullet-reflect"],
    accent: "#fff0b5",
    summary:
      "每次完美招架额外向左右齐射 2 枚追踪反击晶针，并额外回复 15 光能。",
  },
  "sky-dancer": {
    id: "sky-dancer",
    name: "青空舞者",
    requires: ["wind-feather", "aerial-grace"],
    accent: "#bfefff",
    summary: "解锁空中三段跳，且在空中命中敌人会立刻刷新冲刺冷却。",
  },
  "petal-storm": {
    id: "petal-storm",
    name: "绯花风暴",
    requires: ["streak-frenzy", "spore-chain"],
    accent: "#ffc2cf",
    summary:
      "连斩延至 12 秒，且花爆半径扩至 190 像素、连斩期间击杀稳定连锁绽放。",
  },
  "root-quake": {
    id: "root-quake",
    name: "根脉震颤",
    requires: ["heavy-cleave", "vine-siphon"],
    accent: "#d0f0a8",
    summary:
      "T 键藤蔓束缚立刻造成 1 点破甲伤害，重斩与下落冲击波半径大幅扩大。",
  },
  "eternal-dew": {
    id: "eternal-dew",
    name: "晨露永泉",
    requires: ["dew-vitality", "prism-echo"],
    accent: "#a8f7dc",
    summary:
      "满血拾取回血露滴或点亮棱镜时获得 1 层「晨露护盾」，抵挡一次伤害。",
  },
  "blink-waltz": {
    id: "blink-waltz",
    name: "瞬步剑影",
    requires: ["flash-step", "light-dance"],
    accent: "#e2d4ff",
    summary: "冲刺后 1.2 秒内施放 Q / E / R 技能耗能再减半。",
  },
};

export function activeSynergies(boons: readonly BoonId[]): SynergyDef[] {
  return SYNERGY_IDS.map((id) => SYNERGIES[id]).filter((s) =>
    s.requires.every((req) => boons.includes(req)),
  );
}

export function pendingSynergyFor(
  owned: readonly BoonId[],
  candidate: BoonId,
): SynergyDef | undefined {
  if (owned.includes(candidate)) return undefined;
  return SYNERGY_IDS.map((id) => SYNERGIES[id]).find((s) => {
    const [a, b] = s.requires;
    return (
      (a === candidate && owned.includes(b)) ||
      (b === candidate && owned.includes(a))
    );
  });
}

export interface BoonProgress {
  beads?: number;
  prisms?: number;
  seals?: number;
}

export interface BoonStats {
  maxHp: number;
  maxAirJumps: number;
  dashCooldown: number;
  doubleJumpSpeed: number;
  skillCostScale: number;
  skillHitCooldownRefund: number;
  bindCost: number;
  bindCooldown: number;
  bindHitEnergy: number;
  riposteBonus: number;
  riposteWindow: number;
  riposteParryEnergy: number;
  heavyBonusDamage: number;
  heavyWaveRadius: number;
  streakMoveBonus: number;
  streakEnergyRate: number;
  streakDuration: number;
  streakArmorBreak: boolean;
  healOnEliteOrStreak: boolean;
  dashResetOnKillOrParry: boolean;
  dashBurst: boolean;
  energyRegenMultiplier: number;
  windGlideMultiplier: number;
  reflectBonusDamage: number;
  reflectSplash: boolean;
  sporeExplosionRadius: number;
  aerialBonusDamage: number;
  aerialFallScale: number;
  synergyMirrorVolley: boolean;
  synergySkyDancer: boolean;
  synergyPetalStorm: boolean;
  synergyRootQuake: boolean;
  synergyEternalDew: boolean;
  synergyBlinkWaltz: boolean;
}

export function computeBoonStats(
  boons: readonly BoonId[],
  progress: BoonProgress = {},
): BoonStats {
  const has = (id: BoonId) => boons.includes(id);
  const syn = (id: SynergyId) =>
    SYNERGIES[id].requires.every((req) => boons.includes(req));
  const beads = Math.max(0, progress.beads ?? 0);
  const prisms = Math.max(0, progress.prisms ?? 0);
  const seals = Math.max(0, progress.seals ?? 0);
  const maxHp = Math.min(
    7,
    5 + (has("dew-vitality") ? 1 : 0) + (seals >= 3 ? 1 : 0),
  );
  const rootQuake = syn("root-quake");
  const petalStorm = syn("petal-storm");
  const skyDancer = syn("sky-dancer");
  return {
    maxHp,
    maxAirJumps: skyDancer ? 2 : 1,
    dashCooldown: has("wind-feather") ? 0.49 : 0.7,
    doubleJumpSpeed: has("wind-feather") ? -540 : -475,
    skillCostScale: has("light-dance") ? 0.75 : 1,
    skillHitCooldownRefund: has("light-dance") ? 0.8 : 0,
    bindCost: has("vine-siphon") ? 15 : 25,
    bindCooldown: has("vine-siphon") ? 0.3 : 0.45,
    bindHitEnergy: has("vine-siphon") ? 10 : 0,
    riposteBonus: has("mirror-riposte") ? 2 : 1,
    riposteWindow: has("mirror-riposte") ? 3.0 : 2.4,
    riposteParryEnergy: has("mirror-riposte") ? 15 : 0,
    heavyBonusDamage: has("heavy-cleave") ? 1 : 0,
    heavyWaveRadius: has("heavy-cleave") ? (rootQuake ? 230 : 185) : 0,
    streakMoveBonus: has("streak-frenzy") ? 1.15 : 1.08,
    streakEnergyRate: has("streak-frenzy") ? 28 : 20,
    streakDuration: petalStorm ? 12 : 10,
    streakArmorBreak: has("streak-frenzy"),
    healOnEliteOrStreak: has("dew-vitality"),
    dashResetOnKillOrParry: has("flash-step"),
    dashBurst: has("prism-echo"),
    energyRegenMultiplier:
      1 +
      prisms * 0.02 +
      Math.floor(beads / 20) * 0.05 +
      (has("prism-echo") ? Math.floor(beads / 15) * 0.08 + seals * 0.1 : 0),
    windGlideMultiplier: 1 + seals * 0.04,
    reflectBonusDamage: has("bullet-reflect") ? 2 : 0,
    reflectSplash: has("bullet-reflect"),
    sporeExplosionRadius: has("spore-chain") ? (petalStorm ? 190 : 140) : 0,
    aerialBonusDamage: has("aerial-grace") ? 1 : 0,
    aerialFallScale: has("aerial-grace") ? 0.78 : 1,
    synergyMirrorVolley: syn("mirror-volley"),
    synergySkyDancer: skyDancer,
    synergyPetalStorm: petalStorm,
    synergyRootQuake: rootQuake,
    synergyEternalDew: syn("eternal-dew"),
    synergyBlinkWaltz: syn("blink-waltz"),
  };
}

/** Pick up to `count` distinct unowned boons using a deterministic seeded shuffle. */
export function pickBoonChoices(
  owned: readonly BoonId[],
  seed: number,
  count = 3,
): BoonDef[] {
  const pool = BOON_IDS.filter((id) => !owned.includes(id));
  if (!pool.length) return [];
  let state = (Math.abs(Math.floor(seed)) + 0x9e3779b9) >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled
    .slice(0, Math.min(count, shuffled.length))
    .map((id) => BOONS[id]);
}
