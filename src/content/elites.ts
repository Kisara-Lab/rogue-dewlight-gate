/** Elite modifiers reuse the base rigs while adding tactical affixes and visual accents. */
export type EliteKind =
  | "thorn"
  | "gale"
  | "warden"
  | "venom"
  | "mirage"
  | "thunder"
  | "lotus"
  | "knight";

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
  "thunder",
  "lotus",
  "knight",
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
  thunder: {
    kind: "thunder",
    name: "疾雷影刺",
    summary:
      "刺客型高压精英，蓄雷发动穿身雷霆斩；未弹反时立即折返二斩并引爆延迟雷柱，常单只或双只结对夹击。",
    weakness:
      "盯紧雷线与刀柄金白四芒闪光右键精准弹反，可瞬间截停穿身、取消二段折返并打出 2 秒重失衡。",
    hp: 2,
    speed: 1.25,
    cooldown: 0.78,
    dropEnergy: 18,
    dropBead: true,
  },
  lotus: {
    kind: "lotus",
    name: "红莲魔弓",
    summary:
      "高机动远程控场精英，交替施放扇形三连红莲魔矢与超高速贯空红莲狙击；近身时会踏焰后撤并在地面布下延迟爆裂的红莲业火印。",
    weakness:
      "所有红莲魔矢与激光狙击箭均可右键精准弹反回射，命中本体可强行打断蓄力并打出重硬直；红莲业火印不可弹反，需以冲刺、跳跃或 T 束缚破局。",
    hp: 3,
    speed: 1.18,
    cooldown: 0.82,
    dropEnergy: 20,
    dropBead: true,
  },
  knight: {
    kind: "knight",
    name: "魔剑骑士",
    summary:
      "重甲霸体控杀型精英，先以「虚空剑狱·魔链禁锢」封锁玩家移动、跳跃与位移技能，随后无缝衔接 2 点高伤「魔剑断岳·暗蚀裂空斩」与暗紫裂波。",
    weakness:
      "受控时连按空格/Shift 可快速挣脱，或沉着迎着巨剑落下的金紫四芒闪光右键精准弹反——直接震碎自身魔链、取消裂波并打出 2.1 秒重失衡破防。",
    hp: 2,
    speed: 1.15,
    cooldown: 0.88,
    dropEnergy: 24,
    dropBead: true,
  },
};
