/** Elite modifiers reuse the base rigs while adding tactical affixes and visual accents. */
export type EliteKind = "thorn" | "gale" | "warden" | "venom" | "mirage";

export interface EliteSpec {
  kind: EliteKind;
  name: string;
  summary: string;
  weakness: string;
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

export const ELITE_KINDS: readonly EliteKind[] = [
  "thorn",
  "gale",
  "warden",
  "venom",
  "mirage",
];

export const ELITES: Record<EliteKind, EliteSpec> = {
  thorn: {
    kind: "thorn",
    name: "荆棘甲",
    summary: "正面覆有硬刺护甲，会弹开正面普通轻击。",
    weakness: "绕后攻击、重斩第三段、剑舞技能或反击势能均可直接破甲。",
    hp: 2,
    speed: 0.9,
    cooldown: 1,
    dropEnergy: 0,
    dropBead: false,
  },
  gale: {
    kind: "gale",
    name: "疾风",
    summary: "移动速度与出招频率大幅提升，压迫走位节奏。",
    weakness: "身板较脆，抓其前摇右键招架可直接打出大硬直。",
    hp: 0,
    speed: 1.35,
    cooldown: 0.55,
    dropEnergy: 10,
    dropBead: true,
  },
  warden: {
    kind: "warden",
    name: "护光体",
    summary: "持续向周围友军投射光盾，抵挡一次伤害。",
    weakness: "优先集火击破护光体或用 T 藤蔓切断其连线。",
    hp: 1,
    speed: 0.8,
    cooldown: 1.15,
    dropEnergy: 12,
    dropBead: true,
    auraRadius: 420,
  },
  venom: {
    kind: "venom",
    name: "腐露者",
    summary: "出招或倒下时在地面留下一摊持续 4 秒的腐露毒池。",
    weakness: "按 T 施放藤蔓可瞬间净化范围内毒池；击败必掉回血露滴。",
    hp: 1,
    speed: 0.95,
    cooldown: 1.05,
    dropEnergy: 12,
    dropBead: true,
  },
  mirage: {
    kind: "mirage",
    name: "幻影者",
    summary: "生命降至一半时在侧翼分裂出 1 只 1 HP 青蓝幻影分身。",
    weakness: "集中火力击杀本体后，幻影分身会立刻消散。",
    hp: 1,
    speed: 1.15,
    cooldown: 0.85,
    dropEnergy: 15,
    dropBead: true,
  },
};
