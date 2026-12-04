/** Elite modifiers reuse the base rigs while adding tactical affixes and visual accents. */
export type EliteKind =
  | "thorn"
  | "gale"
  | "warden"
  | "venom"
  | "mirage"
  | "thunder"
  | "lotus"
  | "knight"
  | "elf-shield"
  | "elf-archer"
  | "elf-chanter"
  | "elf-blade";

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
  "elf-shield",
  "elf-archer",
  "elf-chanter",
  "elf-blade",
];

export const ELITES: Record<EliteKind, EliteSpec> = {
  thorn: {
    kind: "thorn",
    name: "荆棘甲",
    summary: "正面覆有硬刺护甲，会弹开正面普通轻击。",
    weakness: "绕后攻击、重斩第三段、剑舞技能或反击势能均可直接破甲。",
    hp: 9,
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
    hp: 6,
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
    hp: 8,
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
    hp: 8,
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
    hp: 9,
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
    hp: 15,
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
    hp: 16,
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
    hp: 21,
    speed: 1.15,
    cooldown: 0.88,
    dropEnergy: 24,
    dropBead: true,
  },
  "elf-shield": {
    kind: "elf-shield",
    name: "银壁盾士",
    summary:
      "精灵国前排重装盾卫，主动护在弓手与咏使身前并以巨型银翠塔盾弹开正面轻击与反击弹道，蓄力发动高击退盾击冲撞。",
    weakness:
      "三段重斩、剑舞技能、空中下劈或 T 束缚可直接震碎塔盾造成 1.8 秒破防；抓准盾击金白闪光右键弹反可直接打出 2.0 秒大失衡。",
    hp: 21,
    speed: 0.92,
    cooldown: 1.0,
    dropEnergy: 18,
    dropBead: true,
  },
  "elf-archer": {
    kind: "elf-archer",
    name: "精灵箭手",
    summary:
      "精灵国长弓游侠，背靠盾士防线交替施放高速二连银月速射与覆盖高台/脚底的三发「星落箭雨」，迫使对手不停机动。",
    weakness:
      "二连银月箭皆可右键连续弹反回射；看到地面红金星落圈立刻冲刺或跃出范围并切入后排。",
    hp: 14,
    speed: 1.16,
    cooldown: 0.85,
    dropEnergy: 16,
    dropBead: true,
  },
  "elf-chanter": {
    kind: "elf-chanter",
    name: "星辉咏使",
    summary:
      "精灵国浮空神官，高悬战阵最后方咏唱「星辉圣咏」为友军施加精灵魔盾、攻速鼓舞与急救回春，并召唤缓追踪奥术星弹协同施压。",
    weakness:
      "1.0 秒金色圣咏蓄力期被任何攻击或 T 束缚打断都会引发法术反噬硬直并掉落光能；弹反追踪星弹亦可反飞砸断咏唱。",
    hp: 14,
    speed: 1.08,
    cooldown: 0.95,
    dropEnergy: 20,
    dropBead: true,
    auraRadius: 480,
  },
  "elf-blade": {
    kind: "elf-blade",
    name: "精灵魔剑士",
    summary:
      "精灵军团全能指挥官，可切换火「烈焰（地火痕）」、冰「霜雷（攻速暴涨+减速寒环）」、秘「星辉（斩击迸发月牙剑气）」三系自附魔，施展二连流光突刺与星月升龙裂波。",
    weakness:
      "附魔圣咏起手带短霸体但惧怕重斩与 T 束缚打断；二连突刺与升龙起手皆带金白闪光，精准弹反可打出 2.0 秒重破绽，星辉月牙气波亦可借力弹反。",
    hp: 27,
    speed: 1.2,
    cooldown: 0.8,
    dropEnergy: 28,
    dropBead: true,
  },
};

export type EliteTier = "classic" | "major" | "legion";

export function eliteTier(elite?: EliteKind): EliteTier | undefined {
  if (!elite) return undefined;
  if (
    elite === "elf-shield" ||
    elite === "elf-archer" ||
    elite === "elf-chanter" ||
    elite === "elf-blade"
  ) {
    return "legion";
  }
  if (elite === "thunder" || elite === "lotus" || elite === "knight") {
    return "major";
  }
  return "classic";
}

export function isMajorOrLegionElite(elite?: EliteKind): boolean {
  const tier = eliteTier(elite);
  return tier === "major" || tier === "legion";
}

/** Scale elite max HP by affix tier, late-game rooms (4-5), and game difficulty. */
export function computeEliteMaxHp(
  baseHp: number,
  elite: EliteKind | undefined,
  difficulty: "normal" | "challenge" = "normal",
  room = 0,
): number {
  if (!elite) return baseHp;
  let raw = baseHp + ELITES[elite].hp;
  if (eliteTier(elite) === "classic" && room >= 4) {
    raw = Math.round(raw * 1.2);
  }
  if (difficulty === "challenge") {
    raw = Math.round(raw * 1.3);
  }
  return raw;
}
