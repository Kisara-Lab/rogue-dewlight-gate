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
  | "elf-blade"
  | "rift-sword"
  | "rift-saber"
  | "rift-witch"
  | "frost-warden"
  | "chime-sylph"
  | "prism-weaver"
  | "abyss-halberdier"
  | "abyss-imp"
  | "abyss-arbalest"
  | "abyss-brute"
  | "abyss-forgemaster";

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
  "rift-sword",
  "rift-saber",
  "rift-witch",
  "frost-warden",
  "chime-sylph",
  "prism-weaver",
  "abyss-halberdier",
  "abyss-imp",
  "abyss-arbalest",
  "abyss-brute",
  "abyss-forgemaster",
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
  "rift-sword": {
    kind: "rift-sword",
    name: "暗渊剑士 · 维尔",
    summary:
      "魔王先遣斥候干部之一，自碎镜裂隙潜入并向高层测绘光路；擅使可连续回马突进的「暗渊二连迅刺」、中距发射可弹反「裂隙十字暗波」，并能展开「影幕反击架势」格挡轻斩触发闪反。",
    weakness:
      "二连迅刺与影幕反击起手均有清晰紫金闪光，右键精准弹反可打出 1.9 秒重破绽；面对影幕架势切忌连续轻砍，改用重斩第三段、T 束缚或弹回暗波即可直接破防。",
    hp: 19,
    speed: 1.18,
    cooldown: 0.84,
    dropEnergy: 22,
    dropBead: true,
  },
  "rift-saber": {
    kind: "rift-saber",
    name: "暗蚀刀客 · 鸦影",
    summary:
      "魔王先遣斥候另一名核心干部，与维尔同组渗入碎镜长桥；擅使贴地疾驰 240px 的「暗蚀居合」、中距腾空斜劈激起暗红裂地波的「裂空月牙跳劈」以及近身拉开身位的「回身拂尘后撤斩」。",
    weakness:
      "居合前摇时刀鞘会亮起金绯四芒星闪光与地面斩线预警，迎刃弹反可直接截停刀势并造成 2.0 秒大失衡；月牙跳劈激起的裂地波可跳跃越过。",
    hp: 20,
    speed: 1.22,
    cooldown: 0.86,
    dropEnergy: 22,
    dropBead: true,
  },
  "rift-witch": {
    kind: "rift-witch",
    name: "裂隙魔女 · 莎慕",
    summary:
      "游走于中后段花庭的纯法系裂隙巡猎者，周身常驻间歇再生的「星渊虚浮魔盾」弹开轻剑与首次战技并触发主角弹刀；施法严格遵循「Ⅰ 炽焰火球术 → Ⅱ 3s 秘法星牢 → Ⅲ 终焉爆裂魔法」循环。",
    weakness:
      "固有魔盾可无限弹开普通平 A，但连续两次战技、三段重斩、T 束缚或反弹火球即可击碎魔盾、打断吟唱并制造 2.2 秒硬直；秘法星牢与爆裂魔法前摇地面有清晰星阵预警。",
    hp: 24,
    speed: 1.0,
    cooldown: 0.92,
    dropEnergy: 26,
    dropBead: true,
  },
  "frost-warden": {
    kind: "frost-warden",
    name: "霜眠晶卫",
    summary:
      "失控过冷的原初庭院旧园丁控温机偶，持双手霜晶战戟施加「二段叠霜→2.4s 冰封」，并顿戟升起可被玩家击碎抽飞的「琉璃冰柱」，一旦冻结目标即接续 2 点碎冰重砸。",
    weakness:
      "寒戟横扫可精准弹反打出 1.9s 过载硬直；被冰封后连按 空格 / Shift / 攻击 三次即可震碎冰壳爆发；斩碎场上琉璃冰柱抽飞回撞晶卫可直接打断重砸并破核重创！",
    hp: 17,
    speed: 0.96,
    cooldown: 0.94,
    dropEnergy: 22,
    dropBead: true,
  },
  "chime-sylph": {
    kind: "chime-sylph",
    name: "鸣风铃羽",
    summary:
      "游弋在「风铃树冠」上空的旧园丁声律构装，悬垂可充作空中跳板的「共鸣铜铃」并甩出三连风刃；高空斜刺「裂风俯冲」后在地面留下 2.8s 上升气流柱，并以「和鸣震荡」引爆未敲铜铃。",
    weakness:
      "空斩或下劈踩击「共鸣铜铃」可借力升空追击并反震铃羽，连敲两铃或在其咏唱震荡时敲铃可直接「和鸣破翼」坠地 2.2s；迎击「裂风俯冲」弹反或 Pogo 踩头皆可瞬间截停坠地。",
    hp: 18,
    speed: 1.24,
    cooldown: 0.88,
    dropEnergy: 24,
    dropBead: true,
  },
  "prism-weaver": {
    kind: "prism-weaver",
    name: "折镜织光使",
    summary:
      "校准碎镜长桥晨曦倾角的旧园丁光学遗构，布设「浮空折光镜」并蓄力发射折光激光炮；被贴身压制时会触发「折光瞬步」闪现拉距并在原地留下一面折光镜。",
    weakness:
      "一剑斩击浮空折光镜可翻转为「回光态」将激光反折射回本体：单镜回光 2 伤过载 1.8s，双镜串联回光 4 伤 + 2.4s 破核！激光临身时右键精准弹反亦可「极限弹光」逆穿本体 2 伤。",
    hp: 14,
    speed: 1.22,
    cooldown: 0.86,
    dropEnergy: 24,
    dropBead: true,
  },
  "abyss-halberdier": {
    kind: "abyss-halberdier",
    name: "渊铁戟兵",
    summary:
      "魔王先遣大本营的前锋黑曜甲士，列阵前压后发动长距戟刺，正面举戟格挡轻击并迅速反刺。",
    weakness:
      "重斩/战技破防或绕背切入，突刺前摇出现金红闪光时右键精准招架可打出大硬直。",
    hp: 9,
    speed: 1.05,
    cooldown: 0.92,
    dropEnergy: 12,
    dropBead: false,
  },
  "abyss-imp": {
    kind: "abyss-imp",
    name: "裂隙灯翼魔",
    summary:
      "游弋在渊铁深井与高架铁桁间的先遣空战斥候，手提窃光黑灯投掷暗蚀火弹并伺机斜掠。",
    weakness:
      "火弹可被剑锋弹反回击；空中迎击或 Q/E 升锋追斩可迅速打落。",
    hp: 7,
    speed: 1.18,
    cooldown: 0.9,
    dropEnergy: 12,
    dropBead: false,
  },
  "abyss-arbalest": {
    kind: "abyss-arbalest",
    name: "窃光弩手",
    summary:
      "操控黑化折光弩炮的魔王军射手，蓄力红紫瞄准线后射出高速贯通光矢。",
    weakness:
      "蓄力红紫瞄准线期间贴身切入，或在光矢临身一瞬右键精准弹反逆穿敌人。",
    hp: 8,
    speed: 0.96,
    cooldown: 0.95,
    dropEnergy: 14,
    dropBead: false,
  },
  "abyss-brute": {
    kind: "abyss-brute",
    name: "铸渊链锤重铠",
    summary:
      "拖拽熔铁链锤的要塞重装卫士，蓄力起手自带霸体并轰出贴地熔浆冲击波。",
    weakness:
      "高跃跨过熔浆波绕背输出，或抓巨锤下砸前摇右键招架触发失衡硬直。",
    hp: 15,
    speed: 0.84,
    cooldown: 1.04,
    dropEnergy: 18,
    dropBead: true,
  },
  "abyss-forgemaster": {
    kind: "abyss-forgemaster",
    name: "窃光铸司",
    summary:
      "极渊工坊的暗蚀督造精英，悬空召唤被黑化的「窃光棱镜」为周边魔军提供暗紫减伤护盾，并不断增幅同伴攻势。",
    weakness:
      "优先用剑锋斩碎战场中的「黑化棱镜」触发过载紫金爆裂——反炸周围全部魔军与铸司本体并打出 2.2s 破防硬直！",
    hp: 16,
    speed: 1.08,
    cooldown: 0.9,
    dropEnergy: 26,
    dropBead: true,
    auraRadius: 480,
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
  if (
    elite === "thunder" ||
    elite === "lotus" ||
    elite === "knight" ||
    elite === "rift-sword" ||
    elite === "rift-saber" ||
    elite === "rift-witch" ||
    elite === "frost-warden" ||
    elite === "chime-sylph" ||
    elite === "prism-weaver" ||
    elite === "abyss-forgemaster" ||
    elite === "abyss-brute"
  ) {
    return "major";
  }
  if (
    elite === "abyss-halberdier" ||
    elite === "abyss-imp" ||
    elite === "abyss-arbalest"
  ) {
    return "legion";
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
