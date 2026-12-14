import {
  BOONS,
  BOON_IDS,
  SYNERGIES,
  SYNERGY_IDS,
  activeSynergies,
  type BoonId,
} from "./boons.ts";
import { BGM_TRACKS, type BgmTrackId } from "./bgm.ts";
import {
  BOSSES,
  BOSS_ORDER,
  gateOpenForSave,
  type BossId,
} from "./content/bosses.ts";
import {
  BOON_DEEP_LORE,
  BOSS_DEEP_LORE,
  CHRONICLE_SPECS,
  CREATURE_DEEP_LORE,
  ELITE_DEEP_LORE,
  GARDEN_DEEP_LORE,
  MONUMENT_DEEP_LORE,
  SKILL_DEEP_LORE,
  SYNERGY_DEEP_LORE,
  TRACK_DEEP_LORE,
  type CodexQuote,
  type LoreSupplement,
} from "./content/codex-lore.ts";
import {
  CREATURES,
  CREATURE_KINDS,
  creatureKind,
  type CreatureKind,
} from "./content/creatures.ts";
import { ELITES, ELITE_KINDS, type EliteKind } from "./content/elites.ts";
import {
  BLINKS,
  PARRY_ENERGY,
  PARRY_WINDOW,
  SKILLS,
  SWORD_ATTACKS,
} from "./content/skills.ts";
import { buildCodexEntriesEn } from "./codex-data-en.ts";
import { getLocale, t } from "./i18n/index.ts";
import {
  combatProps,
  encounters,
  prisms,
  rooms,
  springPads,
  wildSpawns,
} from "./level.ts";
import { names, stories, type Save } from "./state.ts";
import { TOWN_DISCOVERY_KEYS } from "./town/level.ts";
import { hasSiviStarSignet } from "./town/reputation.ts";

export type CodexCategoryId =
  | "creatures"
  | "bosses"
  | "boons"
  | "skills"
  | "world"
  | "music"
  | "chronicles";

export interface CodexCategoryMeta {
  id: CodexCategoryId;
  numeral: string;
  title: string;
  subtitle: string;
}

export const CODEX_CATEGORIES: readonly CodexCategoryMeta[] = [
  {
    id: "creatures",
    numeral: "卷一",
    title: "庭院敌影",
    subtitle: "6 种生态异变与弱点解析",
  },
  {
    id: "bosses",
    numeral: "卷二",
    title: "精英与守关者",
    subtitle: "23 种精英与七位首领对策",
  },
  {
    id: "boons",
    numeral: "卷三",
    title: "祝福与羁绊",
    subtitle: "12 项晨露流派与 6 组双祝福共鸣",
  },
  {
    id: "skills",
    numeral: "卷四",
    title: "剑舞与战技",
    subtitle: "连携招式、招架、束缚与战场机制",
  },
  {
    id: "world",
    numeral: "卷五",
    title: "六园风物志",
    subtitle: "六座庭院、极渊外域、晨雾驿镇与三座石碑",
  },
  {
    id: "music",
    numeral: "卷六",
    title: "庭院原声鉴赏",
    subtitle: `${Object.keys(BGM_TRACKS).length} 首原创配乐 · 支持卷内即时试听`,
  },
  {
    id: "chronicles",
    numeral: "卷七",
    title: "纪元与阵营志",
    subtitle: "25 篇世界起源、阵营与外域考据",
  },
];

export interface CodexStat {
  label: string;
  value: string;
  pct?: number;
  tone?: "gold" | "dew" | "ember" | "violet";
}

export interface CodexAction {
  kind: "rematch" | "warp" | "preview-bgm" | "stop-bgm";
  target: string;
  label: string;
}

export interface CodexEntry {
  id: string;
  category: CodexCategoryId;
  kind:
    | "creature"
    | "elite"
    | "boss"
    | "boon"
    | "synergy"
    | "skill"
    | "garden"
    | "monument"
    | "bgm"
    | "chronicle";
  artKey: string;
  title: string;
  subtitle: string;
  tag: string;
  faction?: string;
  accent: string;
  unlocked: boolean;
  owned?: boolean;
  count?: number;
  summary: string;
  tactics: string;
  lore: string;
  chronicle?: readonly string[];
  quote?: CodexQuote;
  lyrics?: readonly (readonly string[])[];
  stats: CodexStat[];
  relatedIds: string[];
  action?: CodexAction;
  searchText: string;
}

const CREATURE_LORE: Record<
  CreatureKind,
  { summary: string; lore: string; related: string[] }
> = {
  moss: {
    summary:
      "栖息在晨露苔阶间的地面哨兵，擅长稳步逼近，并在多人围攻时穿身包夹后背。",
    lore: "清晨露水最先凝结在它们的叶冠上。单独行动时谨慎试探，同伴受创倒下后则会立刻警觉围拢。",
    related: ["skill:combo", "skill:parry", "elite:thorn"],
  },
  moth: {
    summary:
      "在花影与廊柱间高低错层盘旋的飞影，捕捉到空隙时会斜向俯冲挥翼扑击。",
    lore: "它们喜欢停留在风铃与琉璃灯环之间。多只露蛾同场会自动拉开飞行高度，避开地面盲斩。",
    related: ["skill:rise", "skill:bloom", "boon:aerial-grace"],
  },
  spitter: {
    summary:
      "中远距离游走的棘刺射手，主动作出后跳拉开 240~380px 射界并瞄准发射荆棘晶针。",
    lore: "后期风铃树冠与终幕花庭中的射手会改以双发扇形齐射封路；一旦晶针被你的剑锋弹回，威力反而倍增。",
    related: ["skill:parry", "boon:bullet-reflect", "synergy:mirror-volley"],
  },
  crusher: {
    summary:
      "身披 5 点重甲的石壳重锤手，蓄力锤地期间免疫正面普通轻击打断，并释放双向贴地冲击波。",
    lore: "它们本是修筑温室石台的守护机关，如今只余下沉闷的叩地本能；击败重锤极易震落回血露滴。",
    related: ["skill:combo", "skill:aerial", "boon:heavy-cleave"],
  },
  stalker: {
    summary:
      "擅长潜影背刺的高速刺客，进入警戒后瞬移到你身后留下绯金轨迹，随即发动长距居合突刺。",
    lore: "瞬移落点始终受限于战场封路边界；紧盯绯金预警线并在转身瞬间按下右键弹反，便能反制一切偷袭。",
    related: ["skill:parry", "boon:mirror-riposte", "boon:flash-step"],
  },
  spore: {
    summary:
      "低空浮游的 bioluminescent 孢囊，贴近或阵亡时会点燃红金膨胀引信，随后炸裂并波及敌我双方。",
    lore: "最致命的毒瘤亦是最锋利的炸药：一记重斩或穿枝将其抽飞进怪潮中心，往往能引发壮观的连锁清屏。",
    related: ["skill:branch", "boon:spore-chain", "skill:props"],
  },
};

const ELITE_META: Record<
  EliteKind,
  { accent: string; lore: string; related: string[] }
> = {
  thorn: {
    accent: "#d9b17a",
    lore: "背壳长满角质逆刺，正面承受轻斩时会弹刀火星四溅，逼使旅者学会绕背、重斩破甲或以技破防。",
    related: ["skill:combo", "skill:branch", "boon:streak-frenzy"],
  },
  gale: {
    accent: "#9fe8f2",
    lore: "受花信疾风裹挟的狂躁变体，起手与回收几乎无缝衔接，一旦破防也会慷慨吐出额外光能与微光珠。",
    related: ["skill:parry", "boon:wind-feather", "boon:flash-step"],
  },
  warden: {
    accent: "#ffe7a4",
    lore: "自身不急于近身，而是持续向 420px 内友军编织光盾；切断连线或以藤蔓将其束缚，便是破阵钥匙。",
    related: ["skill:bind", "boon:vine-siphon", "creature:crusher"],
  },
  venom: {
    accent: "#9bf27e",
    lore: "体内淤积了腐败露水，每次出招与倒下都会污染地面；击破后体内纯净精华会凝成回血露滴。",
    related: ["skill:bind", "skill:aerial", "synergy:eternal-dew"],
  },
  mirage: {
    accent: "#8ae8ff",
    lore: "折光镜影在生命过半时从躯壳裂解出一道 1 HP 青蓝残影协同夹击，唯有用锐利爆发直取本体。",
    related: ["skill:bloom", "boon:spore-chain", "garden:3"],
  },
  thunder: {
    accent: "#7ceeff",
    lore: "双雷冠隐者常独行试剑，或结对从左右两侧错峰拔刀发动穿身雷霆斩；唯有迎刃弹反，方能截断其二段折返与落雷余威。",
    related: ["skill:parry", "creature:stalker", "boon:mirror-riposte"],
  },
  lotus: {
    accent: "#ff6b6b",
    lore: "执掌暗金魔弓的炽焰巡猎者，既能以扇形三连魔矢与贯空狙击封锁全场，又会在被近身时踏焰后撤种下红莲业火印；唯有用精准弹反将炽矢返还其身，方能强行打断蓄力。",
    related: ["skill:parry", "creature:spitter", "boon:mirror-riposte"],
  },
  knight: {
    accent: "#c484ff",
    lore: "身披黑曜重甲的黑金魔剑士，以「虚空剑狱·魔链禁锢」封锁对手身法后无缝衔接霸体「暗蚀裂空斩」；连按空格与 Shift 可震松魔链，而原地绝境弹反重劈更能直接震碎禁锢、逆转战局。",
    related: ["skill:parry", "creature:crusher", "skill:bind"],
  },
  "elf-shield": {
    accent: "#7ef5c8",
    lore: "精灵国王城禁卫前排，持银绿叶纹塔盾稳守阵线，能正面格挡轻斩与反弹投射物；唯有以 T 键重斩破甲、弹反其持盾冲撞，或折光绕背，方能瓦解其防线。",
    related: ["skill:bind", "skill:parry", "elite:elf-archer"],
  },
  "elf-archer": {
    accent: "#9cf0c4",
    lore: "常驻盾阵后方的精灵游侠，擅用前置预瞄二连银箭与天降覆地箭雨封锁走位；切忌在预警圈内犹豫，贴近打断其拉弓节奏即可。",
    related: ["skill:branch", "skill:parry", "elite:elf-shield"],
  },
  "elf-chanter": {
    accent: "#f3d67a",
    lore: "浮空游曳于阵尾的星辉咏使，会定期奏响金色赞歌为精灵友军赋予光盾、回复与疾行加速；在她吟唱光环展开的一秒内冲阵击伤打断，便能令其陷入失衡。",
    related: ["skill:aerial", "skill:branch", "elite:elf-blade"],
  },
  "elf-blade": {
    accent: "#ffd578",
    lore: "兼修火、冰、奥三重附魔的精灵魔剑士，随战局轮转灼热火径、寒霜迟缓环与可弹反奥术剑气，并会在连受轻击时瞬步脱身；顺着附魔前摇看破下一式最为关键。",
    related: ["skill:parry", "elite:elf-chanter", "boon:mirror-riposte"],
  },
  "rift-sword": {
    accent: "#a86eff",
    lore: "魔王麾下潜入碎镜长桥的暗渊剑士，持裂隙直剑擅使二段连刺、可弹反的暗渊剑气波，并在中段竖起「暗渊招架架势」格挡轻击、迫近触发反刺；以重斩破甲或迎刃弹反即可令其失衡。",
    related: ["skill:parry", "elite:rift-saber", "garden:2"],
  },
  "rift-saber": {
    accent: "#ff5a7a",
    lore: "与维尔结对潜行的暗蚀刀客，执紫红幽炎长太刀伏身积蓄「暗蚀居合」横斩与「裂隙跃斩」砸地弧波，贴身压迫时则会后跃拉距并挥出追击刀气；抓准红紫刀光闪点弹反即可重创其身法节奏。",
    related: ["skill:parry", "elite:rift-sword", "garden:2"],
  },
  "rift-witch": {
    accent: "#c084fc",
    lore: "外域极渊派出的高阶裂隙术士「莎慕」，悬空游曳于温室与风铃长廊之间，周身悬浮着能弹开寻常轻剑的「固有防卫」六角晶盾；她无法跳跃吟唱，只按「火球术 → 3秒星渊禁锢 → 爆裂魔法」的死序逐一施法。",
    related: ["skill:parry", "skill:branch", "garden:3", "garden:4"],
  },
  "frost-warden": {
    accent: "#7ee8ff",
    lore: "原初庭院旧园丁锻造的控温机偶，因漫长霜眠期温枢冰封而对所有暖源抱持敌意；挥舞霜晶战戟施加「二段叠霜→2.4秒冰封」，并顿戟召出可被旅者斩飞回撞破核的「琉璃冰柱」。",
    related: ["skill:parry", "skill:combo", "garden:1", "garden:3"],
  },
  "chime-sylph": {
    accent: "#8ef7cd",
    lore: "原初庭院旧园丁造于「风铃树冠」的轻敏制空音律构装；盘旋半空悬起可作空中 Pogo 踏板的「共鸣铜铃」，并在裂风俯冲后留下一道 2.8 秒翠金上升风柱。",
    related: ["skill:parry", "skill:air", "garden:4"],
  },
  "prism-weaver": {
    accent: "#ffe48a",
    lore: "校准「碎镜长桥」晨曦倾角的旧园丁光学遗构；贴身会被「折光瞬步」拉开，唯有挥剑反转浮空折光镜打出单镜 2 伤/双镜 4 伤回光激光，或右键极限弹光逆穿破核。",
    related: ["skill:parry", "skill:combo", "garden:2"],
  },
  "abyss-halberdier": {
    accent: "#e94fa8",
    lore: "魔王先遣军重甲长戟兵，正面立戟格挡轻击并以长距突刺压阵；重击或绕背破防，亦可抓取突刺前摇招架。",
    related: ["outland:b1", "skill:parry", "chronicle:abyssal-vanguard"],
  },
  "abyss-imp": {
    accent: "#ff6848",
    lore: "常驻渊铁深井与高架铁梁的空战翼魔，提暗蚀提灯抛投可弹反紫红火弹，借立体链台与升锋追击击落。",
    related: ["outland:b1", "outland:b2", "skill:aerial"],
  },
  "abyss-arbalest": {
    accent: "#d984ff",
    lore: "拆解黑化棱镜装配的渊铁重弩手，蓄力红紫瞄准线射出高速光矢；迎锋右键精准招架即可将光矢逆穿敌阵。",
    related: ["outland:b1", "outland:b2", "skill:parry"],
  },
  "abyss-brute": {
    accent: "#ff7a54",
    lore: "拖拽熔铁链锤的要塞重装卫士，霸体砸地掀出双道熔浆地波，抓起锤前摇招架或高跃绕背皆可破敌。",
    related: ["outland:b2", "skill:aerial", "boss:morga"],
  },
  "abyss-forgemaster": {
    accent: "#ffb3f6",
    lore: "暗蚀工坊督造祭司，悬空凝出「黑化棱镜」给周围魔军叠盾增幅；挥剑斩碎黑化棱镜即可触发紫金过载爆裂反炸全军。",
    related: ["outland:b1", "outland:b2", "boss:morga"],
  },
};

const BOSS_META: Record<
  BossId,
  {
    accent: string;
    trackId: BgmTrackId;
    titleSub: string;
    summary: string;
    tactics: string;
    lore: string;
  }
> = {
  "dew-crown": {
    accent: "#a8e6c6",
    trackId: "b1",
    titleSub: "第一幕 · 露水门廊决斗",
    summary:
      "被荆棘旧梦包裹的首席冠冕守卫，拥有 60 / 80 点生命与清晰的 0.6s 蓄力预警，承担战斗教学职责。",
    tactics:
      "开场必定先手直线冲锋，右键招架可直接打出长达 2 秒以上的失衡双倍窗口；半血进入狂怒后会加快震地根浪与跃击频率，用空格或二段跳越过根浪即可。",
    lore: "它曾跪守在晨露碑前聆听第一声风铃，直到藤蔓盖住了眼帘。",
  },
  twin: {
    accent: "#a8d8ff",
    trackId: "b2",
    titleSub: "第二幕 · 双体共斗竞技场",
    summary:
      "一分为二的折光双影（各 30 / 40 HP），左右交替施压、飞跃换位，倒下一体后另一体仍会狂怒追击。",
    tactics:
      "利用 Q 折光穿枝二段瞬斩拉开距离各个击破；招架单影冲锋后立刻用上挑 E + R 空中回旋爆发，优先削减同侧一只的血量避免双狂怒。",
    lore: "破碎的镜桥把同一份忠诚折射成两道身影，彼此呼应却忘了停歇。",
  },
  mirror: {
    accent: "#c9f4ea",
    trackId: "b3",
    titleSub: "第三幕 · 双层镜盾试炼",
    summary:
      "70 / 90 点生命，开场自带 2 层琉璃镜盾，期间正面直斩会被镜面折射弹开。",
    tactics:
      "破盾三法：右键弹反它射出的晶刃使其原路飞回砸碎镜盾；按 T 键用藤蔓直接绞碎一层镜盾；或用「根脉震颤」羁绊打穿防御。",
    lore: "风铃树冠下无人能藏身——唯独面对真实迎击它自己的倒影，镜壳才会碎裂。",
  },
  final: {
    accent: "#ffae85",
    trackId: "b4",
    titleSub: "终幕 · 开场即狂怒的终局试炼",
    summary:
      "120 / 150 点生命且 `alwaysEnraged: true`：从苏醒第 1 秒起便以满速率衔接放射辉光、跃击与扫荡。",
    tactics:
      "携带成型双祝福羁绊迎战！善用「青空舞者」三段跳躲避横扫与地波，「千镜回响」借高频招架倾泻追踪晶针，低血量保持 45 光能随时用 V 凝露回春。",
    lore: "在清晨真正醒来之前，它挡在门前问出最后的问题——你是否仍愿意替这片庭院留住一点温度。",
  },
};

const GARDEN_META = [
  {
    sub: "ACT 01 · 安全起步与初战",
    summary:
      "长着嫩芽的小门廊，分布教学矮台、4 盏晨露棱镜、首场庭院遭遇战与露冠守卫。",
    lore: "第一束清晨微光在这里落下，教会你跳跃、招架、藤蔓与接住祝福。",
  },
  {
    sub: "ACT 01 可选支线 · 风语试验",
    summary:
      "横跨浅溪的双场遭遇战支线，密布玻璃风花与高跳露苞，藏有前期最丰厚的祝福与风语签。",
    lore: "风花旋转八秒便会逆转方向；愿意多走这一程的人，往往早已备好面对双影的羽翼。",
  },
  {
    sub: "ACT 02 · 碎光与重锤之桥",
    summary:
      "悬空碎镜走廊与光路折返谜题，石壳重锤与爆裂孢囊开始巡逻，深处坐落着双影守卫。",
    lore: "破碎并非终结，而是光学会转弯的起点。",
  },
  {
    sub: "ACT 02 · 温室叶台秘境",
    summary:
      "需要用 T 键固定滑动叶台的停驻温室，影刃突袭者与幻影精英频繁在这里利用地形埋伏。",
    lore: "藤蔓若能缠住急躁的影子，也同样能温柔地托住摇晃的玻璃台面。",
  },
  {
    sub: "ACT 03 · 高空风道试炼",
    summary:
      "风铃共鸣的高空木冠带，射手密集、守卫持盾，登顶后将在镜坛迎战两层镜盾的破镜守卫。",
    lore: "风从下面托起你的裙摆，只要记得先在风铃旁深吸一口气。",
  },
  {
    sub: "FINALE · 晨光归位之地",
    summary:
      "全六种敌影与五种精英齐聚的终极花庭，穿过最后两场激战与高能露晶阵，直面终末守卫。",
    lore: "生长不必独行；当你推开最后的门，整座花园都会为你一起醒来。",
  },
];

const THEME_CHORUS_LINES: readonly string[] = [
  "No one pruned the branches",
  "Still the harvest came",
  "Heavy through the morning mist",
  "Wild and unashamed",
  "Tart upon a quiet tongue",
  "Sweet beneath the bruise",
  "Everything we left behind",
  "Still knew how to bloom",
  "(Oooooh, ooooh)",
];

const THEME_LYRICS: readonly (readonly string[])[] = [
  [
    "Rust along the iron garden gate",
    "Clover soaking through my boots",
    "Years ago we left this field to frost",
    "Left the orchard to its tangled roots",
  ],
  THEME_CHORUS_LINES,
  [
    "Small hands used to reach the lowest limb",
    "Basket swinging in the shade",
    "Now the grass is taller than my knees",
    "All our old stone markers fell away",
  ],
  THEME_CHORUS_LINES,
  [
    "I thought loss would leave the hillside bare",
    "Thought the winter took it all",
    "Funny how a seed remembers light",
    "Even buried by a fallen wall",
  ],
  THEME_CHORUS_LINES,
  [
    "One crisp apple in my coat",
    "Salt and rain upon my sleeve",
    "Morning clears across the ridge",
    "I am whole enough to leave",
    "(Oooooh, mmm)",
  ],
];

const TRACK_DETAILS: Record<
  BgmTrackId,
  {
    bpm: number;
    cue: string;
    palette: string;
    lore: string;
    lyrics?: readonly (readonly string[])[];
  }
> = {
  theme: {
    bpm: 92,
    cue: "标题页面 · 启程主题曲",
    palette: "独奏钢琴、竖琴拨弦与温暖弦乐层叠出Wild Orchard意象。",
    lore: "未曾醒来的果园主题旋律，将在结局《晨光尽头》中重新回归。",
    lyrics: THEME_LYRICS,
  },
  s1: {
    bpm: 88,
    cue: "第一幕 · 露水门廊与蕨叶浅溪",
    palette: "毛毡钢琴 + 竖琴 + 露珠般清脆钢片琴，伴随轻柔大提琴铺底。",
    lore: "为晨雾中的安全起点定下温柔又略带微光的呼吸感。",
  },
  s2: {
    bpm: 104,
    cue: "第二幕 · 碎镜长桥与停驻温室",
    palette: "晶莹马林巴与玻璃琴突显冷冽反光与空灵回响。",
    lore: "空间变奏提示地形更加立体，破镜与影刃开始潜伏。",
  },
  s3: {
    bpm: 114,
    cue: "第三幕 / 终幕 · 风铃树冠与花庭",
    palette: "通透长笛旋律、风铃摇曳与流动弦乐群。",
    lore: "带着高空风区的飘逸，以及迈向最终决战前的庄严孤寂。",
  },
  s4: {
    bpm: 138,
    cue: "全幕通用 · 藤蔓封路遭遇战",
    palette: "框架鼓与太鼓节奏推动高频清晰的断奏弦乐与灵动长笛。",
    lore: "故意留空低频混响，让每一声弹刀与连线断裂清清楚楚。",
  },
  b1: {
    bpm: 126,
    cue: "第一幕 Boss · 露冠守卫决斗",
    palette: "仪式感大小提琴固定节奏型，狂怒后叠入高频打击与提升响度。",
    lore: "规整而压迫的拍点，替初学者留出清晰的 0.6s 冲锋听音辨位。",
  },
  b2: {
    bpm: 134,
    cue: "第二幕 Boss · 双影守卫共斗",
    palette: "小提琴与大提琴双声部卡农式追逐对话。",
    lore: "用两把主奏乐器的交替应答还原双体左右夹击的节奏拉扯。",
  },
  b3: {
    bpm: 132,
    cue: "第三幕 Boss · 破镜守卫对决",
    palette: "脆亮羽管键琴、钟琴与切分强拍弦乐。",
    lore: "节拍像镜面一样对称清晰，天然引导玩家抓右键弹反晶刃。",
  },
  b4: {
    bpm: 150,
    cue: "终幕 Boss · 终末守卫决战",
    palette: "开场即狂怒：铜管齐奏、疾速弦乐、重太鼓定音鼓与高音晨露变奏。",
    lore: "不再等待半血转阶段，从第 1 秒便把全部命运写进音符。",
  },
  p1: {
    bpm: 92,
    cue: "隐藏对峙 · 晨星王女降临二选一",
    palette: "月光圆舞曲：水晶竖琴、钟琴、温润大提琴与空灵女声轻吟。",
    lore: "在决定致歉退避还是拔剑迎战的静默片刻里，优雅之中暗藏不容冒犯的王室威压。",
  },
  p2: {
    bpm: 148,
    cue: "隐藏首领战 · 晨星王女艾蕾诺亚决斗",
    palette:
      "空灵史诗女高音圣咏、疾速小提琴连奏、星光竖琴琶音、哥特管风琴与重太鼓冲击。",
    lore: "双声部圣咏与星辉琶音交织出「双重咏唱」的窒息节奏，半血晨星觉醒时动态推升至最高能级。",
  },
  e00: {
    bpm: 80,
    cue: "结局 · 击败终末守卫后触发",
    palette: "卸下全部打击乐，仅剩温暖独奏钢琴与室内弦乐四重奏。",
    lore: "回收第一首《晨露门廊》与主题旋律，宣告清晨终于真正醒来。",
  },
  d1: {
    bpm: 112,
    cue: "外域 B1 · 渊铁前哨探索",
    palette:
      "冷硬重铁打击乐、低音提琴阴沉长音、黑曜钟鸣与窃光共鸣交织出压抑的地下哨戒感。",
    lore: "穿过风铃深谷井底之后响起的前哨战备旋律，沉重铁链与幽紫余烬在黑暗中低鸣回荡。",
  },
  d2: {
    bpm: 120,
    cue: "外域 B2 · 极渊铸心殿",
    palette:
      "深层熔炉工业律动、沉厚铜管暗涌、铁砧重敲与滚烫低频熔岩固定音型。",
    lore: "沿渊铁深井垂直下潜至地下二层铸心殿时自动接管播放，步步逼近灼热铸炉核心。",
  },
  db1: {
    bpm: 146,
    cue: "外域 Boss · 烬渊铸主莫尔加",
    palette:
      "巨型链锤战鼓、锋锐交响铜管、暗渊圣咏与弦乐齐奏，并在二阶段「裂隙熔核暴走」推升爆发。",
    lore: "为镇守极渊的铸主莫尔加谱写的泰坦决战曲，呼应沉重锁链重劈与熔核射线轰鸣。",
  },
  t1: {
    bpm: 96,
    cue: "西维边镇 · 外街与望风崖和平探索",
    palette:
      "尼龙弦原声吉他、鲁特琴分解和弦、法式民谣手风琴、竹哨与轻柔大提琴拨弦织就秋日红枫暖调。",
    lore: "推开生锈铁门步入拉法瑞尔山前晨雾驿镇时奏响，将西维古道的落叶与铁匠炉火收拢进舒缓乡愁。",
  },
  t2: {
    bpm: 112,
    cue: "晨雾酒馆 · 麦酒壁炉与先遣勇者组",
    palette:
      "欢快凯尔特小提琴主奏、暖炉吉他与曼陀林扫弦、俏皮手风琴与轻敲铃鼓共同烘托热汤麦酒氛围。",
    lore: "推门踏进晨雾酒馆即刻流淌而出的暖黄小调，罗兰三人组正是在这片麦香笑语里等候大部队。",
  },
  t3: {
    bpm: 104,
    cue: "执政官府邸 · 暗渠黑市潜行刺探",
    palette:
      "踮脚式断奏提琴拨弦、低音单簧管与巴松管潜行主音、羽管键琴与木琴微响勾勒烛火暗影。",
    lore: "潜入府邸二楼绕开打盹书记官、或掀开铸铁井盖钻进黑市暗渠时悄然接管的狡黠潜行室内乐。",
  },
  t4: {
    bpm: 142,
    cue: "西维通缉 ★2~★3 · 望风崖罗兰单挑",
    palette:
      "铜钟警报急起、疾走小提琴与军鼓滚奏、高亢骑士号角和铁甲兵刃节拍交锋出堂正战意。",
    lore: "戒严钟敲响、屋顶长弓手与重剑领队罗兰迎击之际瞬间点燃的人类王国正统战歌。",
  },
  m1: {
    bpm: 108,
    cue: "第 5 关星盘 · 月之鹿塞蕾娜过场",
    palette:
      "轻量八音盒钢片琴与竖琴三拍子圆舞曲，佐以银笛清音与俏皮拨弦（过场自动柔声衬底以突出台词与镜音）。",
    lore: "登顶垂星界关撞见银月灵鹿降临时轻盈荡漾的三拍子华尔兹，折射月之镜与毒舌王女的傲娇神采。",
  },
};

function creatureGardens(typeIndex: number): string[] {
  const found = new Set<number>();
  for (const s of wildSpawns) {
    if (s.type === typeIndex) found.add(s.room);
  }
  for (const a of encounters) {
    if ([...a.wave, ...a.wave2].some((w) => w.type === typeIndex)) {
      found.add(a.room);
    }
  }
  return [...found].sort((a, b) => a - b).map((r) => rooms[r].name);
}

function buildSearchText(parts: readonly (string | undefined)[]): string {
  return parts.filter(Boolean).join(" ").toLowerCase();
}

function enrichEntry(
  entry: CodexEntry,
  supplement?: LoreSupplement,
): CodexEntry {
  if (!supplement) return entry;
  const lore = supplement.lore ?? entry.lore;
  const relatedIds = supplement.extraRelated?.length
    ? [...new Set([...entry.relatedIds, ...supplement.extraRelated])]
    : entry.relatedIds;
  return {
    ...entry,
    faction: supplement.faction,
    lore,
    chronicle: supplement.chronicle,
    quote: supplement.quote,
    relatedIds,
    searchText: buildSearchText([
      entry.searchText,
      supplement.faction,
      lore,
      ...supplement.chronicle,
      supplement.quote.text,
      supplement.quote.source,
    ]),
  };
}

export function buildCodexEntries(
  save: Save,
  options: {
    started?: boolean;
    previewTrack?: BgmTrackId | null;
    maxAirJumps?: number;
  } = {},
): CodexEntry[] {
  if (getLocale() === "en-US") return buildCodexEntriesEn(save, options);
  const entries: CodexEntry[] = [];
  const unlockedSynergies = new Set(
    activeSynergies(save.boons).map((s) => s.id),
  );
  const started = !!options.started;
  const maxAirJumps = options.maxAirJumps ?? 1;

  // 1. Volume I: 6 Enemy Archetypes
  CREATURE_KINDS.forEach((kind, idx) => {
    const spec = CREATURES[kind];
    const meta = CREATURE_LORE[kind];
    const count = save.bestiary[kind] ?? 0;
    const habitats = creatureGardens(idx);
    const unlocked = count > 0;
    const related = [
      ...meta.related,
      ...rooms
        .map((r, ri) => (habitats.includes(r.name) ? `garden:${ri}` : ""))
        .filter(Boolean)
        .slice(0, 2),
    ];
    entries.push(
      enrichEntry(
        {
          id: `creature:${kind}`,
          category: "creatures",
          kind: "creature",
          artKey: kind,
          title: spec.name,
          subtitle: `${spec.role} · 出没于 ${habitats.join(" / ") || "各庭院"}`,
          tag: `ENEMY 0${idx + 1}`,
          accent:
            kind === "spitter"
              ? "#9ef5b9"
              : kind === "crusher"
                ? "#f7c59f"
                : kind === "stalker"
                  ? "#ff94b8"
                  : kind === "spore"
                    ? "#d6ff9e"
                    : "#b8e6d2",
          unlocked,
          count,
          summary: meta.summary,
          tactics: unlocked
            ? spec.weakness
            : `尚未记录击败档案：前往 ${habitats.slice(0, 2).join(" 或 ")} 击败 1 只即可解锁弱点剖析。`,
          lore: meta.lore,
          stats: [
            {
              label: "基础生命",
              value: `${spec.baseHp} HP`,
              pct: Math.round((spec.baseHp / 5) * 100),
              tone: "dew",
            },
            {
              label: "追击移速",
              value: `${spec.chase} px/s`,
              pct: Math.min(100, Math.round((spec.chase / 180) * 100)),
              tone: "violet",
            },
            {
              label: "攻击距离",
              value: `${spec.strikeRange} px`,
              pct: Math.min(100, Math.round((spec.strikeRange / 450) * 100)),
              tone: "gold",
            },
            {
              label: "预警前摇",
              value: `${spec.windup.toFixed(2)}s`,
              pct: Math.min(100, Math.round((spec.windup / 1) * 100)),
              tone: "ember",
            },
          ],
          relatedIds: related,
          searchText: buildSearchText([
            spec.name,
            spec.role,
            spec.weakness,
            meta.summary,
            meta.lore,
            ...habitats,
            kind,
          ]),
        },
        CREATURE_DEEP_LORE[kind],
      ),
    );
  });

  // 2. Volume II: 12 Elites + 5 Bosses
  ELITE_KINDS.forEach((ek) => {
    const el = ELITES[ek];
    const em = ELITE_META[ek];
    const count = save.bestiary[`elite:${ek}`] ?? 0;
    const unlocked = count > 0;
    entries.push(
      enrichEntry(
        {
          id: `elite:${ek}`,
          category: "bosses",
          kind: "elite",
          artKey: ek,
          title: `精英 · ${el.name}`,
          subtitle: `词缀强化 · +${el.hp} HP（挑战 1.3×） · 击破奖励 ${el.dropEnergy} 光能`,
          tag: "ELITE AFFIX",
          accent: em.accent,
          unlocked,
          count,
          summary: el.summary,
          tactics: unlocked
            ? el.weakness
            : "尚未正面击破此精英词缀：击败携带该词缀的敌人一次后解锁对策详注。",
          lore: em.lore,
          stats: [
            {
              label: "额外生命",
              value: `+${el.hp} HP（挑战 1.3×）`,
              pct: Math.min(100, Math.round((el.hp / 27) * 100)),
              tone: "gold",
            },
            {
              label: "移速倍率",
              value: `${Math.round(el.speed * 100)}%`,
              pct: Math.min(100, Math.round((el.speed / 1.4) * 100)),
              tone: "dew",
            },
            {
              label: "冷却间隔",
              value: `${Math.round(el.cooldown * 100)}%`,
              pct: Math.min(100, Math.round((el.cooldown / 1.2) * 100)),
              tone: "ember",
            },
            {
              label: "击败掉落",
              value: el.dropBead ? `+${el.dropEnergy}光 · 微光珠` : "高阶护甲",
              pct: 80,
              tone: "violet",
            },
          ],
          relatedIds: em.related,
          searchText: buildSearchText([
            el.name,
            el.summary,
            el.weakness,
            em.lore,
            "精英",
            ek,
          ]),
        },
        ELITE_DEEP_LORE[ek],
      ),
    );
  });

  BOSS_ORDER.forEach((id, idx) => {
    const boss = BOSSES[id];
    const bm = BOSS_META[id];
    const cleared = save.clearedBosses.includes(id);
    const count = save.bestiary[`boss:${id}`] ?? (cleared ? 1 : 0);
    const unlocked = cleared || count > 0;
    entries.push(
      enrichEntry(
        {
          id: `boss:${id}`,
          category: "bosses",
          kind: "boss",
          artKey: id,
          title: boss.name,
          subtitle: `${bm.titleSub} · ${rooms[boss.room].name}`,
          tag: `ACT 0${idx + 1} BOSS`,
          accent: bm.accent,
          unlocked,
          owned: cleared,
          count,
          summary: bm.summary,
          tactics: unlocked
            ? bm.tactics
            : `前往第 ${idx + 1} 幕（${rooms[boss.room].name}）唤醒并击败「${boss.name}」后解锁完整对策并开启再战入口。`,
          lore: bm.lore,
          stats: [
            {
              label: "普通 / 挑战",
              value: `${boss.normalHp} / ${boss.challengeHp} HP`,
              pct: Math.round((boss.challengeHp / 150) * 100),
              tone: "gold",
            },
            {
              label: "形态机制",
              value: boss.twin
                ? "双体共斗"
                : boss.shield
                  ? `${boss.shield} 层镜盾`
                  : boss.alwaysEnraged
                    ? "全程狂怒"
                    : "半血狂怒",
              pct: 100,
              tone: boss.alwaysEnraged ? "ember" : "dew",
            },
            {
              label: "前摇节奏",
              value: `${Math.round(boss.warningScale * 100)}%`,
              pct: Math.round(boss.warningScale * 85),
              tone: "violet",
            },
            {
              label: "讨伐状态",
              value: unlocked ? `已击败 ${count} 次` : "守护中",
              pct: unlocked ? 100 : 18,
              tone: "gold",
            },
          ],
          relatedIds: [
            `garden:${boss.room}`,
            `bgm:${bm.trackId}`,
            "skill:parry",
            "skill:bind",
          ],
          action:
            started && cleared
              ? { kind: "rematch", target: id, label: "立刻再次挑战" }
              : undefined,
          searchText: buildSearchText([
            boss.name,
            bm.titleSub,
            bm.summary,
            bm.tactics,
            bm.lore,
            rooms[boss.room].name,
            id,
          ]),
        },
        BOSS_DEEP_LORE[id],
      ),
    );
  });

  const princessCount = save.bestiary["boss:elf-princess"] ?? 0;
  const princessUnlocked = princessCount > 0;
  entries.push(
    enrichEntry(
      {
        id: "boss:elf-princess",
        category: "bosses",
        kind: "boss",
        artKey: "elf-princess",
        title: "晨星王女 · 艾蕾诺亚",
        subtitle: "ELVEN SOVEREIGN · 精灵国隐藏首领",
        tag: "SECRET BOSS",
        accent: "#f4a4d6",
        unlocked: princessUnlocked,
        owned: princessUnlocked,
        count: princessCount,
        summary:
          "击溃精灵国军团后以 50% 概率降临庭院的隐藏王女。为示公正，她会在对峙前为你回满生命与光能并净化减益——你可以选择「诚恳道歉」体面退避，亦可「挑衅开战」直面游戏最极限的高速双咏唱决斗。",
        tactics: princessUnlocked
          ? "【共享双槽 · 双重咏唱】每次咏唱（普通 0.95s/0.80s · 挑战 0.85s/0.72s）可同时填入双附魔、附魔+法术或双法术（赤焰/霜华/霆威/星穹），附带雷霆加速、星辉护盾与一次星穹回血。对策：趁双手展开六芒星阵时用重击（三段/T/技能）直接打断并造成 1.8s 失衡；高频疾斩前摇留有 0.52s 金色闪光可供右键招架，打出 2.2s 破盾大硬直；轻击连砍 3 次会触发瞬步反击，注意留力收招。挑战模式下开启「星冠战术」：依战况智能选阵、单槽保留热切换、近身瞬步咏唱与错峰预判合击，有盾期间重击不打断咏唱（须先破盾或以 T 束缚强断），连遭招架还会触发闪现假动作或延迟变拍。"
          : "击败第 5 关精灵军团后有 50% 概率触发王女降临。选择「2 挑衅开战」并将其击败后解锁完整档案与再战入口。",
        lore: "「莫以庸剑亵渎晨星之冠。」她并未敌视晨露门扉，只是巡视高庭时不容任何外客未致礼便踏过星屑。",
        stats: [
          {
            label: "普通 / 挑战",
            value: "90 / 115 HP",
            pct: 86,
            tone: "gold",
          },
          {
            label: "机制体系",
            value: "共享双槽 · 力速双 A",
            pct: 100,
            tone: "ember",
          },
          {
            label: "触发与礼仪",
            value: "50% 降临 · 道歉或开战",
            pct: 92,
            tone: "violet",
          },
          {
            label: "讨伐状态",
            value: princessUnlocked
              ? `已战胜 ${princessCount} 次`
              : "隐秘巡庭中",
            pct: princessUnlocked ? 100 : 18,
            tone: "dew",
          },
        ],
        relatedIds: [
          "elite:elf-blade",
          "elite:elf-chanter",
          "garden:4",
          "bgm:p1",
          "bgm:p2",
          "skill:parry",
          "skill:bind",
        ],
        action:
          started && princessUnlocked
            ? { kind: "rematch", target: "elf-princess", label: "再次挑衅王女" }
            : undefined,
        searchText: buildSearchText([
          "晨星王女 艾蕾诺亚 精灵公主 隐藏首领 双重咏唱 双槽 力速双A",
          "超位级魔法 宝具 巡庭细剑 星冠战术",
          "elf-princess",
          "风铃树冠",
        ]),
      },
      BOSS_DEEP_LORE["elf-princess"],
    ),
  );

  entries.push(
    enrichEntry(
      {
        id: "boss:morga",
        category: "bosses",
        kind: "boss",
        artKey: "morga",
        title: "烬渊铸主 · 莫尔加",
        subtitle: "FORGE LORD MORGA · 极渊外域地下二层镇殿 Boss",
        tag: "OUTLAND BOSS",
        accent: "#ff704d",
        unlocked: (save.bestiary["boss:morga"] ?? 0) > 0 || save.outlandSeal === true,
        owned: save.outlandSeal === true,
        count: save.bestiary["boss:morga"] ?? (save.outlandSeal ? 1 : 0),
        summary:
          "坐镇地下二层「极渊铸心殿」的魔王先遣元帅与维尔/鸦影之父。双肩悬链连接岩顶，以渊铁链锤砸地熔脉火浪、大范围断链横扫与二阶段「裂隙熔核暴走」压迫全殿。",
        tactics:
          "链锤横扫出现金色闪光时右键精准招架触发「断链破核」2.6 秒大硬直；挥剑斩碎其召出的「暗蚀炉晶」触发 10 点过载反噬并强断扫射光束，高跃链台亦可规避光束。",
        lore: "莫尔加守候在长桥下方千尺的铁砧前，直到你带着表层的剑光垂直破门而入。",
        stats: [
          { label: "普通 / 挑战", value: "90 / 120 HP", pct: 92, tone: "ember" },
          { label: "二阶段暴走", value: "裂隙熔核 + 扫射光束", pct: 100, tone: "violet" },
          { label: "破核要诀", value: "招架断链 / 斩晶反噬", pct: 95, tone: "gold" },
        ],
        relatedIds: ["outland:b2", "elite:abyss-forgemaster", "bgm:db1", "skill:parry"],
        searchText: buildSearchText([
          "烬渊铸主",
          "莫尔加",
          "Morga",
          "极渊",
          "魔王先遣",
          "地下二层",
          "铸心殿",
        ]),
      },
      BOSS_DEEP_LORE.morga,
    ),
  );

  const assassinEncountered =
    (save.town?.westAssassinEncounters ?? 0) > 0 ||
    save.town?.westAssassinDefeated === true ||
    (save.bestiary["boss:west-assassin"] ?? 0) > 0;
  const assassinDefeated =
    save.town?.westAssassinDefeated === true ||
    (save.bestiary["boss:west-assassin"] ?? 0) > 0;
  entries.push(
    enrichEntry(
      {
        id: "boss:west-assassin",
        category: "bosses",
        kind: "boss",
        artKey: "west-assassin",
        title: "？？？ · 雾隙无影客",
        subtitle: "NAMELESS BOUNDARY BLADE · 雇主不明的西道伏击者",
        tag: "MYSTERY ???",
        accent: "#ff5c7a",
        unlocked: assassinEncountered,
        owned: assassinDefeated,
        count: save.bestiary["boss:west-assassin"] ?? (assassinDefeated ? 1 : 0),
        summary: assassinEncountered
          ? "潜伏于「西维古驿断道」西侧浓雾中的无面高速刺客。大概……是被本源大陆某位不知姓名的大人物雇来拦截西行者的境界清道夫，出招极快且专克贪刀与逃避。"
          : "越过晨雾驿镇望风崖西侧那块「断截旧界碑」继续往深雾试探……传闻那儿禁止任何外客再向西多走半步。",
        tactics: assassinDefeated
          ? "【宫崎式快慢刀 · 二十连穿身斩】每场中段从多套变招池随机抽签：混编 0.19s 极速快刀、高举太刀拉红线的 0.50~0.78s 延迟慢刀，以及亮假红闪换侧的虚晃假闪。须硬忍诱招红线、待最后 0.12s 纯白十字真闪再以 0.14s 紧窗迎刃格挡——漏挡快刀 -2 血，慢刀/假闪期间提前空挥会遭「看破空挥 -3」，第 20 刀绝命慢刀漏挡直接秒杀！"
          : "见红线切勿条件反射抬手！区分「拉红线高举慢刀」「亮假闪换侧虚晃」与最后 0.12s 爆出的「纯白真刀闪」，仅在真闪瞬间右键格挡方能连弹生存。",
        lore: "大概……是本源大陆哪位讳莫如深的雇主签下的暗契吧——总之，连名字与委托人一并隐在了无解的灰雾里。",
        stats: [
          {
            label: "斩击数 / 节奏",
            value: "20 连 · 变速交替拍",
            pct: 100,
            tone: "ember",
          },
          {
            label: "雇主署名",
            value: "？？？ · 大概来自大陆腹地",
            pct: 12,
            tone: "violet",
          },
          {
            label: "最高连弹记录",
            value: assassinDefeated
              ? `${save.town?.westAssassinBestParries ?? 0} / 20 弹反`
              : assassinEncountered
                ? "曾遭斩醒于望风崖"
                : "尚未踏足断道雾线",
            pct: assassinDefeated
              ? Math.max(15, Math.round(((save.town?.westAssassinBestParries ?? 0) / 20) * 100))
              : 10,
            tone: "gold",
          },
        ],
        relatedIds: [
          "skill:parry",
          "landmark:morning-mist-town",
          "chronicle:sivi-frontier-town",
          "chronicle:moon-princess-serena",
        ],
        searchText: buildSearchText([
          "无名刺客 雾隙无影客 雇主不明 大概 二十连穿身斩 无名暗契残片 西维古驿断道 ???",
          "west-assassin",
          "暗契",
          "断截旧界碑",
        ]),
      },
      BOSS_DEEP_LORE["west-assassin"],
    ),
  );

  // 3. Volume III: 12 Boons + 6 Synergies
  for (const id of BOON_IDS) {
    const b = BOONS[id];
    const owned = save.boons.includes(id);
    const matchingSyn = SYNERGY_IDS.map((sid) => SYNERGIES[sid]).filter((s) =>
      s.requires.includes(id),
    );
    const partnerIds = matchingSyn.flatMap((s) =>
      s.requires.filter((req) => req !== id).map((p) => `boon:${p}`),
    );
    const related = [
      ...matchingSyn.map((s) => `synergy:${s.id}`),
      ...partnerIds,
    ];
    entries.push(
      enrichEntry(
        {
          id: `boon:${id}`,
          category: "boons",
          kind: "boon",
          artKey: id,
          title: b.name,
          subtitle: `${b.tag}流派祝福 · ${owned ? "本局已融入" : "可通过三选一获取"}`,
          tag: `BOON · ${b.tag}`,
          accent: b.accent,
          unlocked: true,
          owned,
          summary: b.summary,
          tactics: matchingSyn.length
            ? `与「${matchingSyn.map((s) => BOONS[s.requires.find((r) => r !== id)!].name).join(" / ")}」同时拥有时，将自动觉醒共鸣羁绊「${matchingSyn.map((s) => s.name).join(" / ")}」。`
            : "每次肃清遭遇战或首次击败守关者均会弹出三选一祝福界面。",
          lore: `晨露从剑锋滴落时凝成的微光契约，赋予旅者「${b.tag}」维度的崭新本能。`,
          stats: [
            {
              label: "构筑流派",
              value: b.tag,
              pct: 100,
              tone: "dew",
            },
            {
              label: "本局状态",
              value: owned ? "✦ 已获取" : "未获取",
              pct: owned ? 100 : 20,
              tone: owned ? "gold" : "violet",
            },
            {
              label: "联动羁绊",
              value: matchingSyn.map((s) => s.name).join(" / ") || "独立强化",
              pct: matchingSyn.length ? 100 : 50,
              tone: "ember",
            },
          ],
          relatedIds: related,
          searchText: buildSearchText([
            b.name,
            b.tag,
            b.summary,
            ...matchingSyn.map((s) => `${s.name} ${s.summary}`),
            id,
          ]),
        },
        BOON_DEEP_LORE[id],
      ),
    );
  }

  for (const sid of SYNERGY_IDS) {
    const s = SYNERGIES[sid];
    const awakened = unlockedSynergies.has(sid);
    const reqNames = s.requires.map((r) => BOONS[r].name).join(" + ");
    entries.push(
      enrichEntry(
        {
          id: `synergy:${sid}`,
          category: "boons",
          kind: "synergy",
          artKey: sid,
          title: `羁绊 · ${s.name}`,
          subtitle: `前置组合：${reqNames}`,
          tag: "DUAL SYNERGY",
          accent: s.accent,
          unlocked: true,
          owned: awakened,
          summary: s.summary,
          tactics: `集齐「${reqNames}」两项祝福后无需额外操作，立刻在全身流光中自动觉醒并持续生效。选卡界面中会有金色羁绊提示条提醒你凑齐。`,
          lore: "当两道同源微光在同一位旅者手中交汇，清晨便能改写原本的规则。",
          stats: s.requires.map((req) => ({
            label: BOONS[req].name,
            value: save.boons.includes(req) ? "✧ 已就位" : "待选取",
            pct: save.boons.includes(req) ? 100 : 15,
            tone: save.boons.includes(req) ? "gold" : "dew",
          })),
          relatedIds: s.requires.map((r) => `boon:${r}`),
          searchText: buildSearchText([
            s.name,
            s.summary,
            reqNames,
            "羁绊",
            sid,
          ]),
        },
        SYNERGY_DEEP_LORE[sid],
      ),
    );
  }

  // 4. Volume IV: 10 Combat Techniques & Mechanics
  const skillEntries: Omit<
    CodexEntry,
    "category" | "unlocked" | "searchText"
  >[] = [
    {
      id: "skill:combo",
      kind: "skill",
      artKey: "combo",
      title: "三段轻重剑斩",
      subtitle: "左键 · 地面连携基础招式",
      tag: "COMBAT 01",
      accent: "#e8d79d",
      summary: `连续点击左键打出平斩、上挑与「重斩第三段」；第三段向前突进 ${SWORD_ATTACKS.slash3.movement?.distance ?? 78}px 并直接击破荆棘甲与重锤霸体。`,
      tactics:
        "任何一斩命中敌人后都允许立刻取消后摇，衔接下一段斩击、冲刺、跳跃、招架或 Q / E / R 剑舞。",
      lore: "简单而干脆的三记挥剑，是所有复杂剑舞的节拍根基。",
      stats: [
        {
          label: "三段挥砍半径",
          value: `${SWORD_ATTACKS.slash3.hits[0].reach} px`,
          pct: 75,
          tone: "gold",
        },
        {
          label: "单次命中回能",
          value: `+${SWORD_ATTACKS.slash1.feel.energy} / +${SWORD_ATTACKS.slash3.feel.energy}`,
          pct: 60,
          tone: "dew",
        },
        { label: "第三段破甲", value: "✧ 是", pct: 100, tone: "ember" },
      ],
      relatedIds: ["elite:thorn", "creature:crusher", "boon:heavy-cleave"],
    },
    {
      id: "skill:air",
      kind: "skill",
      artKey: "air",
      title: "滞空横斩",
      subtitle: "空中左键 · 制空截击",
      tag: "COMBAT 02",
      accent: "#bfefff",
      summary:
        "离地状态下点击左键挥出横扫空斩，命中空中目标后可顺势接续 R 露华回旋或二/三段跳。",
      tactics:
        "配合「凌风剑意」可获得额外制空伤害与缓降滞空手感，对露蛾与炮手高台极有优势。",
      lore: "风从足底托起时，剑刃不再受泥土束缚。",
      stats: [
        {
          label: "攻击范围",
          value: `${SWORD_ATTACKS.air.hits[0].reach} px`,
          pct: 68,
          tone: "dew",
        },
        {
          label: "命中回能",
          value: `+${SWORD_ATTACKS.air.feel.energy}`,
          pct: 45,
          tone: "gold",
        },
        { label: "空战流派", value: "凌风剑意强化", pct: 85, tone: "violet" },
      ],
      relatedIds: ["creature:moth", "boon:aerial-grace", "skill:bloom"],
    },
    {
      id: "skill:branch",
      kind: "skill",
      artKey: "branch",
      title: `Q · ${SKILLS.branch.name}`,
      subtitle: `突进剑舞 · 含免费二段「瞬影穿刺」`,
      tag: "SKILL Q",
      accent: "#b2eee0",
      summary: `消耗 ${SKILLS.branch.cost} 光能向前突进 ${SKILLS.branch.movement?.distance ?? 215}px 挥斩；${BLINKS.branch2.follows?.window ?? 1.2} 秒内再次按下 Q 可免费瞬移贯穿沿途所有敌人！`,
      tactics:
        "二段瞬刺期间角色处于短暂无敌穿梭状态，能直接穿越弹幕、毒池或双影守卫夹击。",
      lore: "正如新枝穿过冬日栅栏那样利落，光芒总会在狭缝间自己找路。",
      stats: [
        {
          label: "基础耗能",
          value: `${SKILLS.branch.cost} 光能`,
          pct: 55,
          tone: "dew",
        },
        {
          label: "基础冷却",
          value: `${SKILLS.branch.cooldown}s`,
          pct: 45,
          tone: "gold",
        },
        {
          label: "二段瞬刺",
          value: `${BLINKS.branch2.blink?.dx ?? 260} px 免费`,
          pct: 100,
          tone: "violet",
        },
      ],
      relatedIds: ["boon:light-dance", "synergy:blink-waltz", "creature:spore"],
    },
    {
      id: "skill:rise",
      kind: "skill",
      artKey: "rise",
      title: `E · ${SKILLS.rise.name}`,
      subtitle: "升空挑飞 · 含二段「坠斩震地」",
      tag: "SKILL E",
      accent: "#d5ecb5",
      summary: `消耗 ${SKILLS.rise.cost} 光能将近身敌人一起挑飞升空，随后再次按 E 可瞬间前跃并化作高速下落震地斩！`,
      tactics:
        "每次离地最多施放一次升锋，但落地或踩踏「弹跳露苞」即刷新；二段坠斩会破除荆棘甲与重锤霸体。",
      lore: "先把阴影送往阳光够得到的高度，再让重力替你落锤。",
      stats: [
        {
          label: "基础耗能",
          value: `${SKILLS.rise.cost} 光能`,
          pct: 68,
          tone: "dew",
        },
        {
          label: "基础冷却",
          value: `${SKILLS.rise.cooldown}s`,
          pct: 63,
          tone: "gold",
        },
        {
          label: "升空初速",
          value: `${Math.abs(SKILLS.rise.launch?.speed ?? 560)}`,
          pct: 88,
          tone: "ember",
        },
      ],
      relatedIds: ["skill:bloom", "boon:heavy-cleave", "creature:moth"],
    },
    {
      id: "skill:bloom",
      kind: "skill",
      artKey: "bloom",
      title: `R · ${SKILLS.bloom.name}`,
      subtitle: "仅限空中 · 三段双向牵引旋舞",
      tag: "SKILL R",
      accent: "#ffe7b8",
      summary: `消耗 ${SKILLS.bloom.cost} 光能在空中绽放前后双侧 ${SKILLS.bloom.hits[0].reach}px 剑花，牵引并连续打击 3 次，且前 0.48s 大幅减缓下落重力。`,
      tactics: "完美衔接 E 升锋或二段跳起手，兼具聚怪与爆发破盾效果。",
      lore: "三瓣旋开的花锋把风铃间的微尘尽数收进中心。",
      stats: [
        {
          label: "基础耗能",
          value: `${SKILLS.bloom.cost} 光能`,
          pct: 95,
          tone: "gold",
        },
        {
          label: "基础冷却",
          value: `${SKILLS.bloom.cooldown}s`,
          pct: 100,
          tone: "ember",
        },
        {
          label: "多段攻击",
          value: `${SKILLS.bloom.hits.length} 次双向斩击`,
          pct: 100,
          tone: "dew",
        },
      ],
      relatedIds: ["skill:rise", "boon:aerial-grace", "elite:mirage"],
    },
    {
      id: "skill:parry",
      kind: "skill",
      artKey: "parry",
      title: "右键 · 剑锋招架",
      subtitle: `${PARRY_WINDOW}s 完美弹反窗口 · 反弹一切晶刃与晶针`,
      tag: "DEFENSE",
      accent: "#fff0b5",
      summary: `举剑迎击来袭攻势：成功招架回复 ${PARRY_ENERGY} 光能、刷新空中跳跃次数、开启「反击势能」，并将射手晶针与破镜晶刃原路高速反弹！`,
      tactics:
        "招架守关者冲锋可使其立刻大硬直并受双倍伤害；注：地面腐露毒池属于持续环境毒雾，不可靠招架刷资源。",
      lore: "最沉重的力量往往不需要抵挡，只需轻轻偏斜一度角。",
      stats: [
        {
          label: "弹反判定",
          value: `${PARRY_WINDOW} 秒`,
          pct: 80,
          tone: "gold",
        },
        {
          label: "基础回能",
          value: `+${PARRY_ENERGY} 光能`,
          pct: 70,
          tone: "dew",
        },
        {
          label: "反击强化",
          value: "霜镜反刃 / 千镜回响",
          pct: 100,
          tone: "violet",
        },
      ],
      relatedIds: [
        "creature:spitter",
        "creature:stalker",
        "boss:mirror",
        "synergy:mirror-volley",
      ],
    },
    {
      id: "skill:bind",
      kind: "skill",
      artKey: "bind",
      title: "T · 藤蔓束缚与净毒",
      subtitle: "25 光能（汲能降为 15）· 控场、破盾、定台与清毒",
      tag: "UTILITY T",
      accent: "#c6e8a6",
      summary:
        "呼唤藤蔓缠绕前方 330px 内最近的敌人（3 秒禁锢）、冻结移动叶台（5 秒）、撕开破镜守卫镜盾，并一键净化 260px 内腐露毒池。",
      tactics:
        "配合「根脉震颤」羁绊，束缚同时可直接对目标与 Boss 造成 1 点破甲伤害。",
      lore: "园丁的手记写道：藤蔓不仅会缠住不速之客，也能替迷途者托起一片屋檐。",
      stats: [
        { label: "基础消耗", value: "25 光能", pct: 50, tone: "dew" },
        { label: "敌人禁锢", value: "3.0 秒", pct: 75, tone: "gold" },
        {
          label: "毒池净化",
          value: "260 px 一键清除",
          pct: 100,
          tone: "violet",
        },
      ],
      relatedIds: [
        "elite:warden",
        "elite:venom",
        "boss:mirror",
        "synergy:root-quake",
      ],
    },
    {
      id: "skill:heal",
      kind: "skill",
      artKey: "heal",
      title: "V · 凝露回春",
      subtitle: "主动续航技能 · 45 光能回复 1 点生命",
      tag: "SURVIVAL V",
      accent: "#a8f0c6",
      summary:
        "当生命不满且持有至少 45 点光能时，按下 V 即可随时凝聚露水回复 1 ♥；低血量且可用时底部第 4 技能槽会亮起呼吸提示。",
      tactics:
        "留好光能在 Boss 破绽或掩体后喘息回血，比盲目用尽能量抢输出更能赢下持久战。",
      lore: "露水从不吝惜回头救起跌倒的人。",
      stats: [
        { label: "光能消耗", value: "45 光能", pct: 45, tone: "dew" },
        { label: "单次治疗", value: "+1 ♥", pct: 100, tone: "gold" },
        { label: "冷却间隔", value: "0.70 秒", pct: 35, tone: "violet" },
      ],
      relatedIds: ["boon:dew-vitality", "synergy:eternal-dew", "skill:props"],
    },
    {
      id: "skill:aerial",
      kind: "skill",
      artKey: "aerial",
      title: "跳跃 / 二段跳与弹跳露苞",
      subtitle: `当前空中跳跃上限：${maxAirJumps} 次（不含基础起跳）`,
      tag: "MOBILITY",
      accent: "#9fe8f2",
      summary: `全庭院分布 ${springPads.length} 处发光「弹跳露苞」，踩踏直接高跃并重置空中跳跃与升锋次数；激活「青空舞者」羁绊可解锁空中三段跳。`,
      tactics: "面对石壳重锤贴地波或终末守卫横扫时，轻点空格即可跨波反击。",
      lore: "清晨的露苞还攒着整夜的弹性，只需足尖轻轻一点。",
      stats: [
        {
          label: "弹跳露苞数",
          value: `${springPads.length} 处`,
          pct: 100,
          tone: "dew",
        },
        {
          label: "空中二段跳",
          value: `${maxAirJumps} 次`,
          pct: maxAirJumps > 1 ? 100 : 65,
          tone: "gold",
        },
        {
          label: "躲避目标",
          value: "贴地冲击波 / 根浪",
          pct: 90,
          tone: "ember",
        },
      ],
      relatedIds: [
        "creature:crusher",
        "boon:wind-feather",
        "synergy:sky-dancer",
      ],
    },
    {
      id: "skill:props",
      kind: "skill",
      artKey: "props",
      title: "爆裂露晶 · 战利品与评级",
      subtitle: `战场分布 ${combatProps.length} 枚可破坏爆裂露晶 · RANK S / A / B`,
      tag: "ARENA SYS",
      accent: "#ffd494",
      summary:
        "遭遇战场地内亮起的菱形「爆裂露晶」可被剑锋或反弹晶针击碎，引爆 170px 破甲震荡波并掉落光核；击杀精英必掉回血露滴或炽金光核。",
      tactics:
        "无伤清场、或 1 伤内快攻/多弹反即可赢得 RANK S，额外嘉奖 +15 光能与 +3 玻璃珠。",
      lore: "连战场本身都偏爱干净利落的剑风。",
      stats: [
        {
          label: "爆裂露晶总数",
          value: `${combatProps.length} 枚`,
          pct: 100,
          tone: "gold",
        },
        { label: "露滴 / 光核", value: "+1 ♥ / +25 光", pct: 95, tone: "dew" },
        {
          label: "RANK S 嘉奖",
          value: "+15 光 · +3 珠",
          pct: 100,
          tone: "ember",
        },
      ],
      relatedIds: ["creature:spore", "elite:venom", "garden:0"],
    },
  ];

  for (const se of skillEntries) {
    entries.push(
      enrichEntry(
        {
          ...se,
          category: "skills",
          unlocked: true,
          searchText: buildSearchText([
            se.title,
            se.subtitle,
            se.summary,
            se.tactics,
            se.lore,
          ]),
        },
        SKILL_DEEP_LORE[se.id],
      ),
    );
  }

  // 5. Volume V: 6 Gardens + 3 Monuments
  rooms.forEach((r, i) => {
    const gm = GARDEN_META[i];
    const prismCount = prisms.filter(
      (p) => p.room === i && save.lenses.includes(p.id),
    ).length;
    const roomEncounters = encounters.filter((e) => e.room === i);
    const gradesText =
      roomEncounters
        .map((e) => save.bestGrades[e.id])
        .filter(Boolean)
        .join(" / ") || "未评级";
    const roomBoss = BOSS_ORDER.find((id) => BOSSES[id].room === i);
    const canWarp = started && (i === 0 || gateOpenForSave(save, i - 1));
    const typesHere = [
      ...new Set([
        ...wildSpawns.filter((w) => w.room === i).map((w) => w.type),
        ...roomEncounters
          .flatMap((e) => [...e.wave, ...e.wave2])
          .map((w) => w.type),
      ]),
    ].map((t) => CREATURES[creatureKind(t)]);
    const related = [
      ...typesHere.map((c) => `creature:${c.kind}`),
      ...(roomBoss ? [`boss:${roomBoss}`] : []),
      `bgm:${i < 2 ? "s1" : i < 4 ? "s2" : "s3"}`,
    ];
    entries.push(
      enrichEntry(
        {
          id: `garden:${i}`,
          category: "world",
          kind: "garden",
          artKey: `garden-${i}`,
          title: `0${i + 1} · ${r.name}`,
          subtitle: gm.sub,
          tag: `GARDEN 0${i + 1}`,
          accent: i < 2 ? "#a8e6c6" : i < 4 ? "#bce6ff" : "#ffe2aa",
          unlocked: true,
          owned: prismCount === 4,
          summary: gm.summary,
          tactics: `本园出没敌影：${typesHere.map((c) => c.name).join("、")}${roomBoss ? `；深处镇守者为「${BOSSES[roomBoss].name}」` : ""}。遭遇战最佳评级：${gradesText}。`,
          lore: gm.lore,
          stats: [
            {
              label: "棱镜点亮",
              value: `${prismCount} / 4`,
              pct: Math.round((prismCount / 4) * 100),
              tone: "dew",
            },
            {
              label: "庭院遭遇战",
              value: `${roomEncounters.length} 场`,
              pct: 100,
              tone: "gold",
            },
            {
              label: "最佳评级",
              value: gradesText,
              pct: gradesText.includes("S")
                ? 100
                : gradesText === "未评级"
                  ? 20
                  : 75,
              tone: "ember",
            },
          ],
          relatedIds: related,
          action: canWarp
            ? { kind: "warp", target: String(i), label: `传送至 ${r.name}` }
            : undefined,
          searchText: buildSearchText([
            r.name,
            gm.sub,
            gm.summary,
            gm.lore,
            ...typesHere.map((c) => c.name),
          ]),
        },
        GARDEN_DEEP_LORE[i],
      ),
    );
  });

  const townDiscoveredCount = TOWN_DISCOVERY_KEYS.filter((k) =>
    save.town?.discoveredSpots.includes(k),
  ).length;
  entries.push(
    {
      id: "outland:b1",
      category: "world",
      kind: "garden",
      artKey: "outland-b1",
      title: "B1 · 渊铁前哨",
      subtitle: "OUTLAND LEVEL 1 · 魔王先遣外域上层要塞",
      tag: "OUTLAND B1",
      accent: "#d984ff",
      unlocked: save.outlandGateUnlocked === true || save.outlandSeal === true,
      owned: save.outlandGateUnlocked === true,
      summary:
        "于「碎镜长桥」击败暗渊双斥候后撕开裂隙门踏入的地下一层魔工要塞，铺设多层铆钉钢架、黑化窃光镜塔，右侧连通千尺垂直「渊铁深井」。",
      tactics:
        "入口常驻可随时退回碎镜长桥的归返锚点；向右清剿渊铁戟兵、灯翼魔与窃光铸司防线后，跃入右侧渊铁深井垂直下降 1200px 进入地下二层。",
      lore: "碎镜裂隙背后藏着的并非荒野，而是正日夜运转的魔王先遣铁砧。",
      faction: "魔王先遣外域 · 地下一层",
      chronicle: [
        "上层「渊铁前哨」是魔王军紧贴碎镜长桥裂隙建立的后勤工坊与重弩阵地，悬链钢架上日夜搬运着窃自表层的黑化棱镜碎片。",
      ],
      quote: {
        text: "穿过紫暗裂隙的那一刻，花香与晨雾瞬间被机油、硫磺和冰冷的渊铁取代。",
        source: "《极渊探勘录 · 上层篇》",
      },
      stats: [
        { label: "立体入口", value: "碎镜长桥裂隙门", pct: 100, tone: "violet" },
        { label: "垂直通道", value: "1200px 渊铁深井 ↓", pct: 100, tone: "ember" },
      ],
      relatedIds: [
        "garden:2",
        "outland:b2",
        "elite:abyss-halberdier",
        "elite:abyss-forgemaster",
        "bgm:d1",
      ],
      searchText: buildSearchText(["渊铁前哨", "B1", "极渊", "外域", "深井", "裂隙门"]),
    },
    {
      id: "outland:b2",
      category: "world",
      kind: "garden",
      artKey: "outland-b2",
      title: "B2 · 极渊铸心殿",
      subtitle: "OUTLAND LEVEL 2 · 垂落铁链的千尺熔炉 Boss 殿",
      tag: "OUTLAND B2",
      accent: "#ff704d",
      unlocked: save.outlandGateUnlocked === true || save.outlandSeal === true,
      owned: save.outlandSeal === true,
      summary:
        "自渊铁深井无黑屏垂直下潜 1200px 抵达的地下二层核心铸造巨窟，向左深入高炉防线并在主祭坛迎战「烬渊铸主 · 莫尔加」；击败他后左侧上升裂隙电梯启动直通 B1 出口。",
      tactics:
        "殿内左右保留两座悬吊链台，可跃上规避莫尔加的熔核扫射光束，并伺机斩爆暗蚀炉晶打出高额反噬；战后获得「极渊锻印」强化。",
      lore: "在最深的地底巨窟里，沸腾的熔炉光火与悬吊铁链替魔王守护着这座外域。",
      faction: "魔王先遣外域 · 地下二层",
      chronicle: [
        "由巨型高炉与熔渊坩埚构成的地下二层铸心殿，通过千斤铁链悬吊于岩顶隔层之下，正是莫尔加锻造双生斥候与黑化棱镜的终极工厂。",
      ],
      quote: {
        text: "垂直落入炽热井底之时，所有退路都只剩前方那尊连着锁链的铸主巨像。",
        source: "《极渊探勘录 · 下层篇》",
      },
      stats: [
        { label: "高程落差", value: "B2 (-1200px)", pct: 100, tone: "ember" },
        { label: "镇殿首领", value: "烬渊铸主 · 莫尔加", pct: 100, tone: "gold" },
      ],
      relatedIds: ["outland:b1", "boss:morga", "elite:abyss-brute", "bgm:d2", "bgm:db1"],
      searchText: buildSearchText(["极渊铸心殿", "B2", "莫尔加", "极渊锻印", "上升电梯", "Boss"]),
    },
    {
      id: "landmark:elven-sky-gate",
      category: "world",
      kind: "garden",
      artKey: "elven-sky-gate",
      title: "界关 · 垂星界关与星盘昇空仪",
      subtitle: "CELESTIAL BOUNDARY · 风铃树冠云巅之上的精灵国入口",
      tag: "SKY GATE",
      accent: "#9ef6e0",
      unlocked: true,
      owned:
        (save.bestiary["boss:elf-princess"] ?? 0) > 0 &&
        save.outlandSeal === true,
      summary:
        "矗立于第 5 关「风铃树冠」东侧边界的垂直巨构：地面「垂星锚座」与双柱星轨直贯云霄，中段为四链锁死的「星盘昇空仪」，正上方云雾之上即是「星穹精灵国 · 底部关口」。",
      tactics:
        "在地面界碑按 F 可抬头远眺全塔，随后跳入双柱间的星屑上升气流直抵顶层主台；击败晨星王女艾蕾诺亚或封印极渊外域莫尔加后，查验星盘会触发王庭双印共鸣铭文。",
      lore: "风铃以下归晨露，风铃以上归星穹——一道尚未解封、正静候云上新篇的通天门扉。",
      faction: "星穹精灵国 · 边境界关",
      chronicle: [
        "由旧园丁与星穹高庭共筑的垂直界关，是晨露山谷与悬空精灵王城之间唯一的正式往返通道；如今因《星穹敕令 · 封关律》而四链封停。",
      ],
      quote: {
        text: "抬头望向双柱星轨尽头的人，迟早会问起云层之上藏着怎样的国度。",
        source: "《风铃树冠 · 边疆旅人记》",
      },
      stats: [
        { label: "垂直结构", value: "地面锚座 → 星盘仪 → 底部关口", pct: 100, tone: "dew" },
        {
          label: "共鸣印记",
          value:
            (save.bestiary["boss:elf-princess"] ?? 0) > 0 && save.outlandSeal
              ? "✧ 双印已共鸣"
              : (save.bestiary["boss:elf-princess"] ?? 0) > 0 || save.outlandSeal
                ? "◇ 单印微鸣"
                : "封停沉睡中",
          pct:
            (save.bestiary["boss:elf-princess"] ?? 0) > 0 && save.outlandSeal
              ? 100
              : 45,
          tone: "gold",
        },
      ],
      relatedIds: [
        "garden:4",
        "boss:elf-princess",
        "chronicle:elven-sky-gate",
        "chronicle:elven-sovereign",
        "bgm:s3",
      ],
      searchText: buildSearchText([
        "垂星界关",
        "星盘昇空仪",
        "星穹精灵国",
        "底部关口",
        "风铃树冠",
        "星屑上升气流",
      ]),
    },
    {
      id: "landmark:morning-mist-town",
      category: "world",
      kind: "garden",
      artKey: "morning-mist-town",
      title: "边镇 · 晨雾驿镇与四处暗渠入口",
      subtitle: "SIVI FRONTIER · 门外山麓红枫与五段三层立体边镇",
      tag: "TOWN",
      accent: "#f2a964",
      unlocked:
        !!save.town?.gateOpened ||
        (save.town?.discoveredSpots?.length ?? 0) > 0 ||
        (save.town?.gateSlams ?? 0) > 0,
      owned: !!save.town?.discoveredSpots.includes("town-explorer-done"),
      summary:
        "推开第 1 关生锈铁门踏入 x = 0 → -5,600 px 的西维北境边镇：上层飞檐钟楼、中层市集酒馆与执政官府邸纵剖面、下层酒窖排水暗渠共 4 处双向连通口交织而成。",
      tactics:
        "踩市集遮阳棚可跃上钟楼高台；街角铸铁井盖可劈砍砸开，暗渠西尽头锈铁栅可用藤蔓扯断潜入府邸地下密库。",
      lore: "停滞百年的冷翠晨雾在门槛处止步，门外吹拂着西维秋晨红枫与炉火烟气。",
      faction: "西维王国 · 北境边镇",
      chronicle: [
        "自露水门廊向外延续五段街区，既有正店与兵站哨所，也藏着不经官府抽税的水路暗网。",
      ],
      quote: {
        text: "从古门里出来的持灯剑士，最好先把刃口擦亮再进镇逛市集。",
        source: "山麓老铁匠 · 乌尔夫",
      },
      stats: [
        { label: "空间层次", value: "三层立体 · 四处垂直暗口", pct: 100, tone: "gold" },
        {
          label: "踏遍进度",
          value: save.town?.discoveredSpots.includes("town-explorer-done")
            ? "✦ 六处街区与暗渠全探明"
            : `已探明 ${townDiscoveredCount}/${TOWN_DISCOVERY_KEYS.length}`,
          pct: Math.min(100, (townDiscoveredCount / TOWN_DISCOVERY_KEYS.length) * 100),
          tone: "dew",
        },
      ],
      relatedIds: [
        "garden:0",
        "chronicle:sivi-frontier-town",
        "chronicle:origin-continent-sivi",
        "chronicle:sivi-heroes-dispatch",
      ],
      searchText: buildSearchText([
        "晨雾驿镇",
        "西维北境",
        "酒馆",
        "钟楼",
        "下水道",
        "望风崖",
      ]),
    },
    {
      id: "landmark:sivi-star-signet",
      category: "world",
      kind: "garden",
      artKey: "sivi-star-signet",
      title: "信物 · 西维北境星徽与双面情报网",
      subtitle: "STAR SIGNET · 声望蝴蝶效应、双面密报与最高礼遇",
      tag: "RELIC",
      accent: "#8ec6f8",
      unlocked:
        hasSiviStarSignet(save) ||
        (save.town?.reputation ?? 0) >= 10 ||
        (save.town?.intelItems.length ?? 0) + (save.town?.soldIntel.length ?? 0) >
          0,
      owned: hasSiviStarSignet(save),
      summary:
        "在晨雾驿镇收集密档或借《月之镜》刺探所得的双面情报，可卖往暗渠黑市谋取高额珠币与黑市折价，也可上交执政官累积北境声望；声望达至「北境星勋」时获授「西维北境星徽」(+1 生命上限)。",
      tactics:
        "累计声望 ≥ 25 即刻获授「西维北境星徽」，同时正店享 75 折且晨雾麦酒免费；若声望 ≤ -10 沦为「暗影恶名」，暗渠黑市全场 8 折且情报加价。",
      lore: "一枚镌刻西维双星纹章的银质通行印信——它既能撬开官府档案抽屉，也能令哨兵立正敬礼。",
      faction: "西维执政官府邸 · 荣耀礼遇",
      chronicle: [
        "只有极少数真正赢得边镇官民敬重的外来旅者，才会从奥尔登书记官手里接过这枚北境星徽。",
      ],
      quote: {
        text: "珠币买得来货架上的锻钢，声望却决定整座驿镇为你敞开几扇门。",
        source: "《西维边疆风物录》",
      },
      stats: [
        { label: "携带加护", value: "生命上限永久 +1 · 哨所免查", pct: 100, tone: "gold" },
        {
          label: "当前印信",
          value: hasSiviStarSignet(save) ? "✦ 已佩戴西维北境星徽" : "待声望达北境星勋",
          pct: hasSiviStarSignet(save) ? 100 : 35,
          tone: "violet",
        },
      ],
      relatedIds: [
        "landmark:morning-mist-town",
        "chronicle:sivi-frontier-town",
        "chronicle:moon-princess-serena",
      ],
      searchText: buildSearchText([
        "西维北境星徽",
        "北境星勋",
        "暗影恶名",
        "黑市",
        "月之镜刺探",
        "情报",
      ]),
    },
    {
      id: "landmark:sivi-vanguard-duel",
      category: "world",
      kind: "garden",
      artKey: "sivi-vanguard-duel",
      title: "战局 · 望风崖剑约与驿镇戒严律",
      subtitle: "FRONTIER DUEL · 三星追逃、望风崖切磋与三向表态",
      tag: "DUEL",
      accent: "#7ec0ff",
      unlocked:
        !!save.town?.rolandDuelWon ||
        !!save.town?.captainRepelled ||
        (save.town?.wantedPeak ?? 0) > 0 ||
        (save.town?.intelStance !== undefined && save.town.intelStance !== "none"),
      owned: !!save.town?.rolandDuelWon,
      summary:
        "晨雾驿镇街面设有 ★1~★3 递进戒严与三向情报立场；玩家亦可于晨雾酒馆应邀重剑士罗兰，前往望风崖上演一场点到即止的公平单挑切磋。",
      tactics:
        "在 ★1 可向卫兵交涉赔款（北境星勋豁免）；遇险可退回 x=0 铁门触发物理落锁、跳入暗渠潜遁 5 秒，或正面压低罗兰血量至认输吹哨罢兵。",
      lore: "风从西维大公路吹上望风崖时，两个原本分属门内与门外的剑客只在剑锋上互相试探斤两。",
      faction: "西维先遣组 · 望风崖",
      chronicle: [
        "无论是街头误伤掀起的戒严追逃，还是望风崖畔坦荡的剑约切磋，罗兰那柄蓝银阔剑都从未把路人逼入死局。",
      ],
      quote: {
        text: "想试试西维先遣队长的分量？望风崖见。",
        source: "先遣重剑士 · 罗兰",
      },
      stats: [
        {
          label: "切磋战绩",
          value: save.town?.rolandDuelWon ? "✦ 已在望风崖胜出" : "待应战",
          pct: save.town?.rolandDuelWon ? 100 : 25,
          tone: "gold",
        },
        {
          label: "历史最高戒备",
          value: `★${save.town?.wantedPeak ?? 0}`,
          pct: Math.min(100, ((save.town?.wantedPeak ?? 0) / 3) * 100),
          tone: "ember",
        },
      ],
      relatedIds: [
        "landmark:morning-mist-town",
        "chronicle:sivi-wanted-chaos",
        "chronicle:sivi-heroes-dispatch",
      ],
      searchText: buildSearchText([
        "望风崖切磋",
        "三星通缉",
        "罗兰",
        "落锁",
        "先遣队",
      ]),
    },
  );

  names.forEach((name, idx) => {
    const awake = save.stones.includes(idx);
    entries.push(
      enrichEntry(
        {
          id: `monument:${idx}`,
          category: "world",
          kind: "monument",
          artKey: `monument-${idx}`,
          title: `石碑 · ${name}`,
          subtitle: `第 ${idx + 1} 幕休息与存档检查点`,
          tag: `MONUMENT 0${idx + 1}`,
          accent: "#f1dfa2",
          unlocked: true,
          owned: awake,
          summary: `位于第 ${idx === 0 ? 1 : idx * 2} 花园末端的古老石碑，按 F 唤醒或休憩可立即回复全部生命与光能，并将当前位置写入安全检查点。`,
          tactics:
            "战败时会自动在最近唤醒的石碑苏醒，玻璃珠、祝福、图鉴与已击败守关者全部完整保留。",
          lore: stories[idx],
          stats: [
            {
              label: "石碑状态",
              value: awake ? "✧ 已唤醒" : "沉睡中",
              pct: awake ? 100 : 25,
              tone: "gold",
            },
            {
              label: "碑文铭言",
              value: `序章 0${idx + 1}`,
              pct: 100,
              tone: "dew",
            },
          ],
          relatedIds: [
            `garden:${idx * 2 === 0 ? 0 : idx * 2 - 1}`,
            "skill:heal",
          ],
          searchText: buildSearchText([name, stories[idx], "石碑", "检查点"]),
        },
        MONUMENT_DEEP_LORE[idx],
      ),
    );
  });

  // 6. Volume VI: 12 Original BGM Tracks
  (Object.keys(BGM_TRACKS) as BgmTrackId[]).forEach((trackId, idx) => {
    const meta = BGM_TRACKS[trackId];
    const det = TRACK_DETAILS[trackId];
    const isPlayingThis = options.previewTrack === trackId;
    entries.push(
      enrichEntry(
        {
          id: `bgm:${trackId}`,
          category: "music",
          kind: "bgm",
          artKey: trackId,
          title: meta.title,
          subtitle: `${det.cue} · ${det.bpm} BPM${det.lyrics?.length ? " · 含原声歌词" : ""}`,
          tag: `TRACK ${(idx + 1).toString().padStart(2, "0")}`,
          accent: trackId.startsWith("p")
            ? "#f4a4d6"
            : trackId === "m1"
              ? "#9ee8ff"
              : trackId === "t4"
                ? "#ff8d70"
                : trackId === "t3"
                  ? "#b69cff"
                  : trackId.startsWith("t")
                    ? "#f0b678"
                    : trackId === "db1"
                      ? "#ff7a54"
                      : trackId.startsWith("d")
                        ? "#c882ff"
                        : trackId.startsWith("b")
                          ? "#ffba94"
                          : trackId === "s4"
                            ? "#ffd89a"
                            : "#b5f0d8",
          unlocked: true,
          owned: isPlayingThis,
          summary: det.palette,
          tactics: `点击下方留声机按钮即可直接在百科内全音量试听《${meta.title}》；合上博物志后自动平滑淡回当前游戏场景音乐。`,
          lore: det.lore,
          ...(det.lyrics ? { lyrics: det.lyrics } : {}),
          stats: [
            {
              label: "节拍速率",
              value: `${det.bpm} BPM`,
              pct: Math.min(100, Math.round((det.bpm / 155) * 100)),
              tone: "gold",
            },
            {
              label: "触发状态",
              value: det.cue,
              pct: 100,
              tone: "dew",
            },
            {
              label: "循环方式",
              value: meta.loop ? "无缝循环" : "单次演奏",
              pct: 90,
              tone: "violet",
            },
          ],
          relatedIds:
            trackId === "p1" || trackId === "p2"
              ? ["boss:elf-princess", "garden:4"]
              : trackId === "b1"
                ? ["boss:dew-crown"]
                : trackId === "b2"
                  ? ["boss:twin"]
                  : trackId === "b3"
                    ? ["boss:mirror"]
                    : trackId === "b4"
                      ? ["boss:final"]
                      : trackId === "s1"
                        ? ["garden:0", "garden:1"]
                        : trackId === "s2"
                          ? ["garden:2", "garden:3"]
                          : trackId === "s3"
                            ? ["garden:4", "garden:5"]
                            : trackId === "s4"
                              ? ["skill:props", "creature:spitter"]
                              : trackId === "d1"
                                ? ["outland:b1"]
                                : trackId === "d2"
                                  ? ["outland:b2"]
                                  : trackId === "db1"
                                    ? ["boss:morga"]
                                    : trackId === "t1"
                                      ? ["landmark:morning-mist-town", "chronicle:sivi-frontier-town"]
                                      : trackId === "t2"
                                        ? ["landmark:morning-mist-town", "chronicle:sivi-heroes-dispatch"]
                                        : trackId === "t3"
                                          ? ["landmark:morning-mist-town", "chronicle:sivi-frontier-town"]
                                          : trackId === "t4"
                                            ? ["landmark:sivi-vanguard-duel", "chronicle:sivi-wanted-chaos"]
                                            : trackId === "m1"
                                              ? ["chronicle:moon-princess-serena", "landmark:elven-sky-gate"]
                                              : ["monument:0"],
          action: isPlayingThis
            ? {
                kind: "stop-bgm",
                target: trackId,
                label: "停止试听（切回当前曲目）",
              }
            : {
                kind: "preview-bgm",
                target: trackId,
                label: `试听《${meta.title}》`,
              },
          searchText: buildSearchText([
            meta.title,
            det.cue,
            det.palette,
            det.lore,
            det.lyrics?.length ? "歌词 lyrics" : undefined,
            ...(det.lyrics?.flat() ?? []),
            `${det.bpm}`,
            trackId,
          ]),
        },
        TRACK_DEEP_LORE[trackId],
      ),
    );
  });

  // 7. Volume VII: 12 World Chronicles & Faction Archives
  for (const ch of CHRONICLE_SPECS) {
    entries.push({
      id: ch.id,
      category: "chronicles",
      kind: "chronicle",
      artKey: ch.artKey,
      title: ch.title,
      subtitle: ch.subtitle,
      tag: ch.tag,
      faction: ch.faction,
      accent: ch.accent,
      unlocked: true,
      summary: ch.summary,
      tactics: ch.tactics,
      lore: ch.lore,
      chronicle: ch.chronicle,
      quote: ch.quote,
      stats: ch.stats.map((st) => ({ ...st })),
      relatedIds: [...ch.relatedIds],
      searchText: buildSearchText([
        ch.title,
        ch.subtitle,
        ch.tag,
        ch.faction,
        ch.summary,
        ch.tactics,
        ch.lore,
        ...ch.chronicle,
        ch.quote.text,
        ch.quote.source,
        "世界观",
        "编年史",
        ch.artKey,
      ]),
    });
  }

  return entries;
}

export function filterCodexEntries(
  entries: readonly CodexEntry[],
  opts: {
    category?: CodexCategoryId | "all";
    query?: string;
    unlockedOnly?: boolean;
  } = {},
): CodexEntry[] {
  const q = (opts.query ?? "").trim().toLowerCase();
  const cat = opts.category ?? "all";
  return entries.filter((entry) => {
    if (opts.unlockedOnly && !entry.unlocked) return false;
    if (q) {
      return (
        entry.searchText.includes(q) || entry.title.toLowerCase().includes(q)
      );
    }
    return cat === "all" || entry.category === cat;
  });
}

export function codexCompletion(save: Save): {
  unlocked: number;
  total: number;
  pct: number;
  breakdown: { label: string; done: number; total: number }[];
} {
  const synDone = activeSynergies(save.boons).length;
  const hiddenDone =
    Number((save.bestiary["boss:elf-princess"] ?? 0) > 0) +
    Number(save.outlandSeal === true || (save.bestiary["boss:morga"] ?? 0) > 0) +
    Number(
      save.town?.westAssassinDefeated === true ||
        (save.bestiary["boss:west-assassin"] ?? 0) > 0,
    );
  const breakdown = [
    {
      label: t("codex.comp.creatures"),
      done: CREATURE_KINDS.filter((k) => (save.bestiary[k] ?? 0) > 0).length,
      total: CREATURE_KINDS.length,
    },
    {
      label: t("codex.comp.elites"),
      done: ELITE_KINDS.filter((k) => (save.bestiary[`elite:${k}`] ?? 0) > 0)
        .length,
      total: ELITE_KINDS.length,
    },
    {
      label: t("codex.comp.guardians"),
      done: BOSS_ORDER.filter(
        (id) =>
          save.clearedBosses.includes(id) ||
          (save.bestiary[`boss:${id}`] ?? 0) > 0,
      ).length,
      total: BOSS_ORDER.length,
    },
    { label: t("codex.comp.hiddenBosses"), done: hiddenDone, total: 3 },
    { label: t("codex.comp.boons"), done: save.boons.length, total: BOON_IDS.length },
    { label: t("codex.comp.synergies"), done: synDone, total: SYNERGY_IDS.length },
    { label: t("codex.comp.lenses"), done: save.lenses.length, total: prisms.length },
    { label: t("codex.comp.stones"), done: save.stones.length, total: names.length },
  ];
  const unlocked = breakdown.reduce((sum, item) => sum + item.done, 0);
  const total = breakdown.reduce((sum, item) => sum + item.total, 0);
  return {
    unlocked,
    total,
    pct: total > 0 ? Math.round((unlocked / total) * 100) : 0,
    breakdown,
  };
}
