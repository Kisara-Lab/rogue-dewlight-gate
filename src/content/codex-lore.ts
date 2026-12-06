import type { BgmTrackId } from "../bgm.ts";
import type { BoonId, SynergyId } from "../boons.ts";
import type { BossId } from "./bosses.ts";
import type { CreatureKind } from "./creatures.ts";
import type { EliteKind } from "./elites.ts";

export interface CodexQuote {
  text: string;
  source: string;
}

export interface LoreSupplement {
  faction: string;
  chronicle: readonly string[];
  quote: CodexQuote;
  lore?: string;
  extraRelated?: readonly string[];
}

export interface ChronicleSpec {
  id: string;
  artKey: string;
  title: string;
  subtitle: string;
  tag: string;
  accent: string;
  faction: string;
  summary: string;
  tactics: string;
  lore: string;
  chronicle: readonly string[];
  quote: CodexQuote;
  stats: readonly {
    label: string;
    value: string;
    pct: number;
    tone: "gold" | "dew" | "ember" | "violet";
  }[];
  relatedIds: readonly string[];
}

/** 卷七 · 纪元与阵营志：12 篇深度世界观考据长文 */
export const CHRONICLE_SPECS: readonly ChronicleSpec[] = [
  {
    id: "chronicle:dewlight-gate",
    artKey: "gate",
    title: "晨露之门与荒芜果园",
    subtitle: "WORLD ORIGIN · 停驻在黎明前夕的植物光学圣域",
    tag: "LORE 01",
    accent: "#b8e6d2",
    faction: "晨露纪元 · 世界起源",
    summary:
      "「晨露之门」并非通往凡俗城邦的关隘，而是一座由铁艺门扉、琉璃温室与六重阶梯花园构成的古老光学果园。自从旧园丁离去，这片山坡便长久停驻在霜降与日出之间。",
    tactics:
      "推开铁门踏入「露水门廊」后，沿六座花园依次重调 24 盏晨露棱镜并安抚四位守关者，方能让凝滞的清晨重新越过山脊。",
    lore: "铁门生了锈，三叶草浸湿靴底；可埋在倒塌矮墙下的种子，始终还记得光的方向。",
    chronicle: [
      "在《荒芜果园（Wild Orchard）》的古老歌谣里，这座果园曾是一处供旅人与学徒修剪枝条、收集晨露的静谧山谷。园丁用吹制玻璃与铜框镶嵌出六重立体花庭，让每日第一缕阳光从最底层的门廊一级级折射至云端树冠。",
      "无人知晓最后一次霜冬究竟持续了多少年。门锁生锈、石标倾倒、枝条再无人修剪，可果园并未死去——残存的晨露光能渗入苔藓、琉璃与风铃之中，催生出既野生又执拗的「永驻清晨」。只要光路尚未重新接通，太阳便永远悬在地平线下最后一寸，等待愿意替庭院留住一点温度的人推门而入。",
    ],
    quote: {
      text: "没有人修剪枝桠，丰收却依然在晨雾中垂坠——我们留在身后的万物，原来都还记得如何绽放。",
      source: "《荒芜果园 · 门扉铭歌》",
    },
    stats: [
      { label: "圣域结构", value: "六重立体庭院", pct: 100, tone: "dew" },
      { label: "时间状态", value: "永驻黎明前夕", pct: 86, tone: "gold" },
      { label: "核心枢纽", value: "24 盏折光棱镜", pct: 100, tone: "violet" },
    ],
    relatedIds: [
      "chronicle:old-gardener",
      "chronicle:six-gardens",
      "garden:0",
      "bgm:theme",
    ],
  },
  {
    id: "chronicle:old-gardener",
    artKey: "gardener",
    title: "旧园丁与光路纪元",
    subtitle: "THE GARDENER · 以植物与琉璃驯服晨光的造园者",
    tag: "LORE 02",
    accent: "#f1dfa2",
    faction: "旧日遗脉 · 造园学派",
    summary:
      "在庭院三座石碑与散落手记中屡屡被提及的「旧园丁」，既是温室与棱镜的设计师，也是四位冠冕守卫的缔造者。他相信光不是用来占有，而是用来转弯、传递与彼此照亮的。",
    tactics:
      "每座石碑（晨露碑、折光碑、蔓生碑）都保存着园丁留给后来者的一句箴言，唤醒石碑不仅能满状态休整，也是阅读古园哲学的重要节点。",
    lore: "园丁离开时没有带走剪刀与灯盏，只在三块石碑上刻下关于露水、折射与生长的叮嘱。",
    chronicle: [
      "传闻旧园丁出身于失落的植物光学学派：他们不靠蛮力劈山开路，而是顺应水流、风向与光线的倾角，用藤蔓托住浮台、用棱镜把一束弱光分成千百枚微光珠，再以石壳机关替温室搬运青石。",
      "当高空裂隙初现、外域冷霜逼近山谷时，旧园丁将庭院托付给四位冠冕守卫，并在启程远行前留下三座铭碑。他在手记末页写道：若有一日枝条长过膝盖、守卫也忘了停歇，不必责怪它们——只需用清澈的剑锋与藤蔓，提醒这片土地清晨已经回来。",
    ],
    quote: {
      text: "别把藤蔓只当作锁链。能缠住急躁影子的根须，也同样能温柔地托住摇晃的玻璃台面。",
      source: "《园丁手记 · 温室卷》",
    },
    stats: [
      { label: "遗留铭碑", value: "3 座检查点石碑", pct: 100, tone: "gold" },
      { label: "代表工艺", value: "琉璃光学 × 活体藤蔓", pct: 95, tone: "dew" },
      {
        label: "去向记录",
        value: "越过终末之门后失踪",
        pct: 40,
        tone: "violet",
      },
    ],
    relatedIds: [
      "chronicle:dewlight-gate",
      "chronicle:prisms-and-beads",
      "monument:0",
      "monument:1",
      "monument:2",
    ],
  },
  {
    id: "chronicle:traveler",
    artKey: "traveler",
    title: "持露旅者与剑舞之誓",
    subtitle: "THE TRAVELER · 穿过铁门的无名守光剑士",
    tag: "LORE 03",
    accent: "#a8f0c6",
    faction: "旧日遗脉 · 持露旅者",
    summary:
      "身披青翠披风与微光佩剑的无名旅者，能在战斗中汲取「晨露光能」、以剑锋偏折一切晶刃与晶针，并唤起听命于己的庭院藤蔓。你并非外来的掠夺者，而是应旧歌谣归来的修枝人。",
    tactics:
      "旅者的战斗美学建立在「借力与流转」之上：以右键招架偏折重击、以 Q/E/R 剑舞与二段瞬斩穿行花影，再将余能凝为 V 键回春或 T 键净毒。",
    lore: "兜帽下没有显赫的纹章，唯有一柄能映出清晨微光的细剑，与一双肯为草木停步的眼睛。",
    chronicle: [
      "没有人记得旅者推开铁门前的姓名。行囊里只有一颗沾着咸雨与霜气的脆苹果、一截缠在腕间的青绿丝带，以及一套将园艺修枝手法与折光剑术融为一体的「晨露剑舞」——折光穿枝、藤芽升锋、露华回旋，皆取意于草木破土与光束转折的瞬间。",
      "旅者既不以毁灭为目的，也不畏惧与任何强者交锋：面对失控的庭院守卫，以剑锋为它们卸下经年累月的荆棘；面对高庭巡卫的晨星王女，既可以礼相待，亦能拔剑赴约，让对方见识凡人剑尖同样能托住晨星。",
    ],
    quote: {
      text: "让微小的光，带你向前。",
      source: "《旅者行囊 · 丝带内侧绣文》",
    },
    stats: [
      {
        label: "核心武艺",
        value: "三段剑舞 × 折光招架",
        pct: 100,
        tone: "dew",
      },
      {
        label: "自然共鸣",
        value: "藤蔓束缚 / 凝露回春",
        pct: 92,
        tone: "gold",
      },
      {
        label: "祝福契合",
        value: "12 祝福 · 6 双重羁绊",
        pct: 100,
        tone: "violet",
      },
    ],
    relatedIds: [
      "chronicle:dewlight-gate",
      "skill:combo",
      "skill:parry",
      "skill:bind",
      "bgm:e00",
    ],
  },
  {
    id: "chronicle:six-gardens",
    artKey: "gardens",
    title: "六园阶梯与晨光地理志",
    subtitle: "GEOGRAPHY · 从低地苔阶直抵云端花庭的垂直世界",
    tag: "LORE 04",
    accent: "#bce6ff",
    faction: "原初庭院 · 地理风物",
    summary:
      "整座圣域由西向东逐级抬升，分为「露水门廊」「蕨叶与浅溪」「碎镜长桥」「停驻的温室」「风铃树冠」与「彼此生长的花庭」六座生态迥异的庭院，合称三幕六园。",
    tactics:
      "第一幕偏重低地苔阶与风花支线，第二幕引入碎镜折光与可冻结的温室移动叶台，第三幕与终幕则在高空风道、密集射手与精灵巡庭间迎来全面考验。",
    lore: "越往高处走，泥土越少，玻璃、风铃与星屑越多——直到整座花园悬在清晨的云海之上。",
    chronicle: [
      "六座庭院本是依照水分与日照梯度精心排布的植物生态圈：最底层的露水门廊与蕨叶浅溪蓄积着夜露与山涧水汽，孕育出温润的苔影与弹跳露苞；中段的碎镜长桥与停驻温室则以拱形玻璃与悬空石台承接斜射阳光，是最早因外域震荡而产生镜面裂隙的区域。",
      "继续登高便会踏入风铃树冠——巨大古木的冠层直接与星穹精灵国的高空领地接壤，常年吹拂着八秒一转的花信风；穿过风铃镜坛，便是终幕「彼此生长的花庭」，所有枝条在这里不再各自竞高，而是彼此交缠成拱门，拱卫着通往真正黎明的终末之门。",
    ],
    quote: {
      text: "第一幕学会落脚，第二幕学会看光转弯，第三幕学会把身体交给风，而终幕，你只需记住自己为何而来。",
      source: "《六园风物志 · 总序》",
    },
    stats: [
      { label: "庭院跨度", value: "6 座主题庭院", pct: 100, tone: "dew" },
      { label: "生态分层", value: "苔阶 / 温室 / 云冠", pct: 95, tone: "gold" },
      {
        label: "地标遗迹",
        value: "4 幕竞技场 · 3 铭碑",
        pct: 100,
        tone: "ember",
      },
    ],
    relatedIds: [
      "garden:0",
      "garden:2",
      "garden:4",
      "garden:5",
      "chronicle:dawn-chronology",
    ],
  },
  {
    id: "chronicle:flora-mutations",
    artKey: "ecology",
    title: "庭院生态异变考",
    subtitle: "ECOLOGY · 六种庭院敌影与五类生态词缀的演化",
    tag: "LORE 05",
    accent: "#9ef5b9",
    faction: "原初庭院 · 生态异变",
    summary:
      "园中徘徊的敌影并非凭空诞生的魔物，而是园丁机关、植物孢子、夜露蛾影与折光残像在漫长霜眠期里过度汲取晨露光能后形成的自我防卫生态。",
    tactics:
      "理解生态来源就能直觉看破弱点：石壳重锤笨重但怕重击破霸体，爆裂孢囊是可反利用的活体炸药，腐露毒池可被 T 键藤蔓瞬间净化。",
    lore: "没有园丁照看的温室不会荒芜成沙漠，它只会用刺、毒露与碎镜保护自己不再受伤。",
    chronicle: [
      "博物学者将庭院异变划分为三支：其一是「草木自卫支」，由苔影、棘刺射手与爆裂孢囊组成，它们将夜露凝成晶针与发光毒液，并以荆棘甲、腐露者等词缀抵御外来采摘；其二是「机关遗构支」，如仍在忠实叩击石台的石壳重锤与向同伴投射光盾的护光体，它们不过是在机械重复着早已过时的护园指令。",
      "其三则是「风影折光支」：露蛾、影刃突袭者以及疾风、幻影者词缀，诞生于碎镜长桥折射失衡后的光影残片。当旅者用清脆的招架与破甲击散它们时，滞留其中的纯净光能与微光珠便会重归流动。",
    ],
    quote: {
      text: "它们长出尖刺，并不是为了憎恨清晨，只是等得太久，忘记了轻柔的触碰是什么模样。",
      source: "《晨露博物志 · 生态卷批注》",
    },
    stats: [
      { label: "基础敌种", value: "6 种生态位", pct: 100, tone: "dew" },
      { label: "生态词缀", value: "5 种环境变异", pct: 85, tone: "gold" },
      {
        label: "净化方式",
        value: "破甲 / 招架 / 净毒",
        pct: 95,
        tone: "violet",
      },
    ],
    relatedIds: [
      "creature:moss",
      "creature:crusher",
      "creature:spore",
      "elite:warden",
      "elite:venom",
    ],
  },
  {
    id: "chronicle:crown-wardens",
    artKey: "wardens",
    title: "四幕冠冕守卫编年",
    subtitle: "THE FOUR CROWNS · 镇守四道光门的誓约巨像",
    tag: "LORE 06",
    accent: "#ffae85",
    faction: "原初庭院 · 守关冠冕",
    summary:
      "露冠、双影、破镜、终末四位守关者，曾是旧园丁以露金、琉璃与古木核心铸就的四道门扉誓约。它们各自掌管着一项试炼：节奏、分身、折射与决意。",
    tactics:
      "四位守关者各自对应一套核心动作功课——露冠教招架冲锋，双影考机动切入，破镜考反弹/藤蔓破盾，终末则检验整局构筑的全面成型。",
    lore: "冠冕从来不是荣耀的装饰，而是把守门人钉在门前的沉重誓言。",
    chronicle: [
      "古园落成之日，旧园丁在四处咽喉分别立下冠冕守卫：露冠守卫跪在第一道门廊听风铃，负责筛去鲁莽无备的闯入者；双影守卫曾是完整的一体，却在长桥镜面碎裂时被折射成左右呼应的孪生影；破镜守卫将树冠下的所有倒影锻成双层琉璃盾，唯有面对自己被弹回的锋芒才会俯首。",
      "至于最深处的终末守卫，它见证了最后一次日落与最漫长的寒夜，因此早已不再等待半途觉醒——自苏醒第一秒便以满盈的炽烈辉光迎战，只为确认推门而出的旅者，真有力量把这份温度带向门外的世界。",
    ],
    quote: {
      text: "若连我这具旧日的躯壳都无法越过，门外更凛冽的霜风又岂会替你让路？",
      source: "《终末花庭 · 石门残铭》",
    },
    stats: [
      { label: "誓约数量", value: "4 幕冠冕守卫", pct: 100, tone: "gold" },
      {
        label: "试炼序列",
        value: "破绽 → 双影 → 镜盾 → 终局",
        pct: 100,
        tone: "ember",
      },
      { label: "宿命结局", value: "受安抚后归于沉睡", pct: 80, tone: "dew" },
    ],
    relatedIds: [
      "boss:dew-crown",
      "boss:twin",
      "boss:mirror",
      "boss:final",
      "bgm:b4",
    ],
  },
  {
    id: "chronicle:elven-sovereign",
    artKey: "elven",
    title: "星穹精灵国与高庭界约",
    subtitle: "ELVEN SOVEREIGN · 栖于风铃树冠之上的星辉王庭",
    tag: "LORE 07",
    accent: "#9cf0c4",
    faction: "星穹精灵国 · 高庭巡卫",
    summary:
      "在风铃树冠最高枝桠的云雾尽头，悬浮着古老的「星穹精灵国」。百年前精灵王庭曾与旧园丁缔结界约：高庭不干涉下界花庭的生长，但保留在云冠边界派遣四兵种军团巡守星屑的权力。",
    tactics:
      "精灵军团讲究严密兵种协同：银壁盾士稳守前排、精灵箭手齐射压制、星辉咏使浮空增益、精灵魔剑士元素轮转——优先打断咏使与破盾是瓦解阵型的关键。",
    lore: "凡人仰望风铃时只听见清风，殊不知云层之上，银绿旗帜正静静俯瞰整片果园。",
    chronicle: [
      "精灵国度以星光与风律立国，既不崇尚蛮荒破坏，也极度珍视秩序与仪轨。当晨露之门陷入长久霜眠、裂隙游猎者开始频繁窥伺高空风道时，精灵高庭便派遣由银壁盾士、精灵箭手、星辉咏使与精灵魔剑士组成的四联巡卫队，常驻风铃树冠维持边界肃静。",
      "对精灵禁卫而言，未经通报便持剑踏入高庭领空的旅者固然形同挑衅，但只要对方以堂堂正正的剑技击溃军阵，便会赢得星穹王室的最高注视——甚至引来亲自巡庭的晨星王女降临。",
    ],
    quote: {
      text: "风铃以下归晨露，风铃以上归星穹；越界而无礼者，当以银壁与星矢问剑。",
      source: "《星穹敕令 · 界约第三条》",
    },
    stats: [
      { label: "常驻编制", value: "4 兵种协同军团", pct: 100, tone: "dew" },
      {
        label: "最高统帅",
        value: "晨星王女 · 艾蕾诺亚",
        pct: 100,
        tone: "violet",
      },
      { label: "巡防疆域", value: "风铃树冠云端界线", pct: 90, tone: "gold" },
    ],
    relatedIds: [
      "boss:elf-princess",
      "elite:elf-shield",
      "elite:elf-archer",
      "elite:elf-chanter",
      "elite:elf-blade",
      "chronicle:morning-star-etiquette",
    ],
  },
  {
    id: "chronicle:morning-star-etiquette",
    artKey: "princess",
    title: "晨星王女与决斗古礼",
    subtitle: "ROYAL DUEL · 共享双槽魔剑术与公正之礼",
    tag: "LORE 08",
    accent: "#f4a4d6",
    faction: "星穹精灵国 · 王室秘录",
    summary:
      "艾蕾诺亚是星穹王室当代「晨星魔剑」的继承者，能以右手持剑、左手结印同时维系两枚元素槽位的「双重咏唱」。她虽骄傲，却恪守精灵最古老的决斗礼仪。",
    tactics:
      "降临对峙时她会先替旅者回满生命与光能并净化减益；你可以选择体面致歉退避，若选择拔剑迎战，务必抓住她双掌展开六芒星阵的瞬间以重击打断。",
    lore: "「胜过疲惫的旅人算不得荣耀。」——这正是她在拔剑前为你拂去伤痕的原因。",
    chronicle: [
      "在精灵宫廷的秘传剑谱中，寻常魔剑士一次仅能引导单一元素附魔，唯有佩戴晨星之冠的王女，能以「扶刃注魔」「魔剑合击」「双术共鸣」三种截然不同的双槽仪式，将赤焰、霜华、霆威与星穹编织于剑尖与左掌之间。",
      "尽管她口吻冷冽、不容外客亵渎王冠，但艾蕾诺亚从未真正敌视晨露之门。她独自降临风铃树冠巡视，既是在替年迈的王庭守望边界，也隐隐期待着能有一位真正配得上旧园丁遗脉的剑士，在月光圆舞曲落幕之后与自己痛快一战。",
    ],
    quote: {
      text: "莫以庸剑亵渎晨星之冠。若你执意越过此界，我便先还你全盛之躯，再以王室之剑相迎。",
      source: "晨星王女 · 艾蕾诺亚（对峙语录）",
    },
    stats: [
      {
        label: "秘传流派",
        value: "魔剑士 · 双重咏唱",
        pct: 100,
        tone: "violet",
      },
      {
        label: "掌控元素",
        value: "赤焰 / 霜华 / 霆威 / 星穹",
        pct: 100,
        tone: "ember",
      },
      {
        label: "王室礼仪",
        value: "先愈对手 · 再问去留",
        pct: 96,
        tone: "gold",
      },
    ],
    relatedIds: [
      "boss:elf-princess",
      "chronicle:elven-sovereign",
      "bgm:p1",
      "bgm:p2",
      "garden:4",
    ],
  },
  {
    id: "chronicle:rift-hunters",
    artKey: "rift",
    title: "裂隙三巡猎者异闻录",
    subtitle: "RIFT WANDERERS · 踏足碎镜长桥的三位外域求道客",
    tag: "LORE 09",
    accent: "#c484ff",
    faction: "裂隙巡猎者 · 外域游侠",
    summary:
      "在旅者推开铁门之前，已有三位身怀绝技的外域强者顺着碎镜长桥的裂隙踏入古园：疾雷影刺、红莲魔弓与魔剑骑士。他们既不效忠园丁，也非精灵臣属，只为各自的武道执念徘徊庭院。",
    tactics:
      "三位巡猎者皆拥有极高回报的「绝境反制」机制——弹反疾雷的穿身雷线、反弹红莲的贯空狙击、或挣脱并弹反魔剑骑士的暗蚀裂空斩，皆能瞬间逆转局势。",
    lore: "碎镜不仅折射晨光，也曾把三个迷失在风雷、业火与虚空里的名字留在了桥上。",
    chronicle: [
      "「疾雷影刺」是一对（或独行的）双雷冠剑客，毕生追逐比眨眼更快的居合折返，直到在风道间化作只剩雷光与拔刀声的执影；「红莲魔弓」曾是游猎烬土的炽焰弓手，因迷恋晨露中永不熄灭的火印而滞留于高台，以红莲三矢与贯空狙击试炼一切敢于近身的剑士。",
      "而身披黑曜重甲的「魔剑骑士」，则是一位试图以虚空魔链锁住时间流逝的古老武人。他坚信唯有绝对沉重的一剑才能斩断停滞的宿命——直到遇见能迎着暗紫重劈正面弹刀的持露旅者，那道沉重的剑狱才终于露出裂痕。",
    ],
    quote: {
      text: "能接住我这一剑的人，才配替这座沉睡的花园决定明天。",
      source: "《碎镜桥头 · 无名剑刻》",
    },
    stats: [
      {
        label: "已知游猎者",
        value: "疾雷 / 红莲 / 魔剑骑士",
        pct: 100,
        tone: "violet",
      },
      {
        label: "涉足区域",
        value: "碎镜长桥至终幕花庭",
        pct: 90,
        tone: "ember",
      },
      { label: "共同信条", value: "以险招试真剑", pct: 95, tone: "gold" },
    ],
    relatedIds: [
      "elite:thunder",
      "elite:lotus",
      "elite:knight",
      "garden:2",
      "skill:parry",
    ],
  },
  {
    id: "chronicle:prisms-and-beads",
    artKey: "prisms",
    title: "晨露棱镜、露晶与微光珠",
    subtitle: "ARTIFACTS · 古园光学机关与能量凝结法则",
    tag: "LORE 10",
    accent: "#ffe7b8",
    faction: "旧日遗脉 · 器物考据",
    summary:
      "散落在六座庭院中的 24 盏晨露棱镜、22 枚爆裂露晶与无数玻璃珠，本质上都是同一套「晨露光学网络」的不同形态——用来储存、折射并放大微弱的黎明之光。",
    tactics:
      "每点亮一盏棱镜都会回满状态并永久提升回能效率；每集齐 20 颗玻璃珠会触发「晨露共鸣」强化战力；战场上的菱形爆裂露晶则可用剑锋或弹回的晶针引爆破甲。",
    lore: "一滴露水太轻，留不住阳光；可若把它吹成琉璃珠，就能替整座花园记住清晨。",
    chronicle: [
      "旧园丁在建造六园时发现，未出山的晨光极易在浓雾中散失，于是以琉璃打磨出四种折射棱镜（轻触、转角折光、长驻蓄光与守卫共鸣），每园四盏，串联成横贯全境的光学主脉。",
      "每当棱镜溢出的晨露滴落石阶，便会凝成晶莹的「玻璃珠」；而在遭遇战封路地脉汇聚之处，高压光能则会结晶为不稳定的「爆裂露晶」。旅者收集微光珠并非为了私藏财宝，而是让散落各处的晨光重新回到持剑者的呼吸里。",
    ],
    quote: {
      text: "二十颗珠子连成一串，便足以在最阴沉的温室里点亮一盏不灭的小太阳。",
      source: "《园丁手记 · 光学篇》",
    },
    stats: [
      { label: "折光棱镜", value: "24 盏（6 园 × 4）", pct: 100, tone: "dew" },
      { label: "爆裂露晶", value: "22 枚战场机关", pct: 92, tone: "ember" },
      { label: "共鸣阈值", value: "每 20 颗微光珠", pct: 85, tone: "gold" },
    ],
    relatedIds: [
      "chronicle:old-gardener",
      "skill:props",
      "boon:prism-echo",
      "garden:0",
    ],
  },
  {
    id: "chronicle:vines-and-winds",
    artKey: "winds",
    title: "听命藤蔓与花信风语",
    subtitle: "BOTANY & WIND · 活体根脉、弹跳露苞与风语签",
    tag: "LORE 11",
    accent: "#c6e8a6",
    faction: "原初庭院 · 自然法则",
    summary:
      "在晨露之门，植物与风皆有记忆：听命于旅者的青藤既能束缚敌影、净化腐露，也能稳稳托住滑动叶台；而每隔八秒逆转一次的花信风，则把旅人送往原本不可企及的云端高台。",
    tactics:
      "集齐 3 枚风语签可永久提升生命上限并强化滑翔手感；善用全图 18 处弹跳露苞不仅能迅速占领制空权，还能当场刷新空中跳跃与 E 升锋次数。",
    lore: "风花旋转八秒便会转身，仿佛怕走得太快，落下了还在抬头张望的旅人。",
    chronicle: [
      "停驻温室里的滑动叶台原本由水轮驱动，水渠干涸后便开始失控漂移。好在旧园丁早在藤蔓中种下了共鸣哨音——当旅者以 T 键唤起青藤，藤丝不仅会缠紧失控的敌影与腐败毒池，也会温柔地抱住摇晃的叶台五秒钟，替你搭出通往秘境的阶梯。",
      "而在蕨叶浅溪与风铃树冠之间，十二处风区随花信风牌的指向舒卷流转。那些被风吹落的「弹跳露苞」内里蓄满整夜的弹性露气，足尖轻点便能将剑士抛入半空，配合三枚风语签的庇护，让步履真正与飞鸟同轻。",
    ],
    quote: {
      text: "风从下面托起你的裙摆，只要记得先在风铃旁深吸一口气。",
      source: "《风铃树冠 · 枝头木签》",
    },
    stats: [
      { label: "弹跳露苞", value: "18 处高跃节点", pct: 100, tone: "dew" },
      { label: "花信风区", value: "12 处可转向风道", pct: 90, tone: "violet" },
      {
        label: "风语签赐福",
        value: "3 枚 · +1 上限与滑翔",
        pct: 100,
        tone: "gold",
      },
    ],
    relatedIds: [
      "skill:bind",
      "skill:aerial",
      "garden:1",
      "garden:3",
      "garden:4",
    ],
  },
  {
    id: "chronicle:dawn-chronology",
    artKey: "chronology",
    title: "晨露纪元简史 · 从霜夜到黎明",
    subtitle: "TIMELINE · 串联古园兴衰与旅者归来的五段纪年",
    tag: "LORE 12",
    accent: "#ffd89a",
    faction: "晨露纪元 · 编年档案",
    summary:
      "将散落在歌词、碑文、怪物档案与精灵敕令中的碎片拼合，便能还原晨露之门从兴盛造园到重迎清晨的完整五段历史。",
    tactics:
      "随着旅程推进、棱镜逐一点亮、四幕冠冕逐一安抚，百科中原本沉睡的碎片将汇成完整的黎明终章。",
    lore: "故事结束时没有宏大的凯旋号角，只有一声铁门轻响，与山脊上渐渐散开的晨雾。",
    chronicle: [
      "【第一纪 · 筑园与折光】旧园丁于山谷立下晨露、折光、蔓生三碑，筑起六重阶梯花园与 24 盏折光棱镜，并与云端星穹精灵国订立风铃界约。\n【第二纪 · 霜眠与离别】旧园丁留下四位冠冕守卫后远行未归，果园无人修剪，在漫长霜雾中停驻于黎明前最后一刻；草木与机关逐渐演化出自我防卫的庭院生态。",
      "【第三纪 · 碎镜与裂隙】中段长桥琉璃崩裂，双影守卫一分为二；疾雷、红莲、魔剑骑士三位外域巡猎者循裂隙踏入古园，精灵高庭遂派四兵种军团与晨星王女加紧巡视树冠。\n【第四纪 · 持露归来】无名旅者推开生锈的铁门，以剑舞、招架与听命藤蔓重连光路，在彼此生长的花庭安抚终末守卫——清晨终于越过山脊，整座果园为你一起醒来。",
    ],
    quote: {
      text: "大衣口袋里揣着一颗脆苹果，袖口还沾着咸雨；山脊上的清晨放晴了，我已经足够完整，可以再次出发。",
      source: "《荒芜果园 · 终章尾声》",
    },
    stats: [
      { label: "纪年跨度", value: "四大纪元演变", pct: 100, tone: "gold" },
      {
        label: "核心冲突",
        value: "凝滞霜眠 vs 流动晨光",
        pct: 95,
        tone: "ember",
      },
      {
        label: "最终归宿",
        value: "晨光归位 · 花庭苏醒",
        pct: 100,
        tone: "dew",
      },
    ],
    relatedIds: [
      "chronicle:dewlight-gate",
      "chronicle:crown-wardens",
      "chronicle:elven-sovereign",
      "chronicle:rift-hunters",
      "bgm:e00",
    ],
  },
];

/** 卷一 · 6 种基础敌影深度世界观 */
export const CREATURE_DEEP_LORE: Record<CreatureKind, LoreSupplement> = {
  moss: {
    faction: "原初庭院 · 草木自卫支",
    chronicle: [
      "苔影原本是露水门廊石阶缝隙里最温顺的聚露苔团。霜眠期拉长后，它们将夜间凝结在叶冠上的晨露化作柔软躯壳，本能地驱赶所有可能踩碎新芽的脚步。",
      "单只苔影胆小谨慎，会反复试探距离；可一旦察觉同伴的露珠碎裂，整片苔阶的哨兵都会立刻苏醒并尝试绕至旅者背后夹击。",
    ],
    quote: {
      text: "别嫌它们烦人——能把整夜露水都顶在头上的小家伙，从来都是好园子的兆头。",
      source: "《园丁手记 · 门廊篇》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:six-gardens"],
  },
  moth: {
    faction: "原初庭院 · 风影折光支",
    chronicle: [
      "露蛾诞生于琉璃灯环与花影交错的微尘之间，双翼覆盖着能折射微光的细鳞。每当花信风拂过廊柱，它们便如漂浮的琉璃碎片般错层盘旋。",
      "与盲目扑火的凡蛾不同，庭院露蛾懂得借助高度差轮番俯冲；唯有用升空剑舞或制空横斩打破它们的飞行节拍，才能让微光重新落回地面。",
    ],
    quote: {
      text: "风铃一响，它们就在灯环上换一次阵型，像在跳一支无人指挥的夜舞。",
      source: "《六园风物志 · 浅溪观察录》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:vines-and-winds"],
  },
  spitter: {
    faction: "原初庭院 · 草木自卫支",
    chronicle: [
      "棘刺射手原本是温室高架上用来驱散害鸟的喷露花苞，经过多年无人修剪，花萼硬化为翠绿晶管，能将浓缩露液凝成高速射出的荆棘晶针。",
      "越靠近风铃树冠与终幕花庭，它们越习惯在高台边缘拉开安全距离，甚至演化出双发扇形齐射；可它们忘了，所有由晨露凝成的晶针，都会顺从更清澈的剑锋折返。",
    ],
    quote: {
      text: "荆棘射出的不是恶意，而是把光压得太紧的倔强——替它偏斜一寸，它便会自己回到源头。",
      source: "《晨露剑谱 · 折光卷》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:prisms-and-beads"],
  },
  crusher: {
    faction: "原初庭院 · 机关遗构支",
    chronicle: [
      "石壳重锤最初并非战士，而是旧园丁造来夯实碎镜长桥与搬运温室青石的石壳傀儡。厚重的岩甲能轻松弹开寻常枝条与轻剑，令它在霜眠期成了最难缠的巡逻者。",
      "如今青石早已铺好，它却仍一遍遍抬起巨锤叩击地面，只为确认脚下的石台没有塌陷。击碎它厚重外壳时往往会滚落纯净的回血露滴——那是旧日用来润滑机关核心的晨露。",
    ],
    quote: {
      text: "咚、咚、咚——只要温室的石头还在响，它就以为园丁明天一定会回来验收。",
      source: "《停驻温室 · 铭牌背面刻字》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:old-gardener"],
  },
  stalker: {
    faction: "原初庭院 · 风影折光支",
    chronicle: [
      "影刃突袭者是碎镜长桥崩裂后诞生的折光暗影。它借由碎镜间残留的绯金光轨瞬间折叠身位，悄无声息地切入旅者背后的盲区。",
      "即便化作了凌厉的刺客，影刃仍遵循着古园的光学铁律：瞬移之前必会在空气中留下一道清晰的绯金预警线，且绝不会越过藤蔓封路之外。",
    ],
    quote: {
      text: "不要用眼睛去追它的影子，去看空气里亮起的那一线绯金。",
      source: "《碎镜长桥 · 旅者备忘》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:rift-hunters"],
  },
  spore: {
    faction: "原初庭院 · 草木自卫支",
    chronicle: [
      "爆裂孢囊是温室深处过度蓄积光能的荧光菌球。当外力逼近或外壳破裂时，内部高密度的红金露气会迅速膨胀并在数息后剧烈炸裂。",
      "老练的旅者从不把孢囊视作单纯的威胁——看准引信亮起的瞬间将其抽飞进重甲敌阵，往往能借古园自身的爆发力一举清出一条通途。",
    ],
    quote: {
      text: "盛得太满的灯盏迟早要炸，聪明的修枝人会提前把它推向荆棘最密的地方。",
      source: "《园丁手记 · 菌圃杂记》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:prisms-and-beads"],
  },
};

/** 卷二 · 12 种精英深度世界观 */
export const ELITE_DEEP_LORE: Record<EliteKind, LoreSupplement> = {
  thorn: {
    faction: "原初庭院 · 生态词缀",
    chronicle: [
      "在无人修剪的漫长岁月里，部分敌影的背壳与前胸覆上了层层角质化老刺。正面仓促挥出的轻斩只会在硬刺上擦出火星，反震持剑者的虎口。",
      "唯有蓄满势能的重斩第三段、破甲剑舞或绕至背侧的巧劲，方能剥开这层固执的冬日外壳。",
    ],
    quote: {
      text: "硬刺只朝向最急躁的正面，绕过半步便处处是柔软的新叶。",
      source: "《修枝要诀 · 卷一》",
    },
    extraRelated: ["chronicle:flora-mutations"],
  },
  gale: {
    faction: "原初庭院 · 生态词缀",
    chronicle: [
      "常年栖息在花信风口处的敌影，久而久之将疾风裹进了自己的羽翼与步法。它们的攻势几乎不留喘息间隙，宛如被一阵失控的狂风推着向前。",
      "疾风赋予了它们速度，却也削薄了护甲——只要迎着风势稳稳招架一击，狂风便会反过来成为它们的破绽。",
    ],
    quote: {
      text: "风越急，折返时越收不住脚。",
      source: "《风铃树冠 · 枝头木签》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  warden: {
    faction: "原初庭院 · 机关遗构支",
    chronicle: [
      "护光体承袭了旧园丁「彼此照亮」的最初构想：它很少亲自冲锋，而是安静地退在阵后，不断向周围同伴编织能抵挡一次伤害的柔金光盾。",
      "正因这份执着的守护，它在混战中往往是最棘手的支点。用藤蔓切断它的光丝或率先近身击破，整支敌群的防线便会迎刃而解。",
    ],
    quote: {
      text: "哪怕忘了自己为何而守，它依然记得先替身旁的同伴撑起一片微光。",
      source: "《晨露博物志 · 机关考》",
    },
    extraRelated: ["chronicle:flora-mutations", "chronicle:prisms-and-beads"],
  },
  venom: {
    faction: "原初庭院 · 生态词缀",
    chronicle: [
      "当低洼处的晨露长年不流、又混入腐叶与孢子，便会淤积为酸涩发绿的「腐露」。承载腐露的敌影每挥动一次肢体，都会在石阶上泼洒出灼人的毒池。",
      "奇妙的是，一旦外层污浊被剑锋击散，它核心深处封存的纯净精华仍会重新凝作一颗能疗愈伤痛的回血露滴。",
    ],
    quote: {
      text: "腐败只是停滞太久的露水；让藤蔓吸走浊气，剩下的依然清甜。",
      source: "《园丁手记 · 净水篇》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  mirage: {
    faction: "原初庭院 · 风影折光支",
    chronicle: [
      "停驻温室与碎镜长桥的玻璃墙面会悄悄记住经过者的轮廓。受到重创时，幻影者便会借镜面折光从自身剥离出一道仅存 1 点生命、却同样锋利的青蓝残影。",
      "残影没有独立的根脉，全靠本体的微光维系——别被双面夹击扰乱视线，斩断本体，镜影自散。",
    ],
    quote: {
      text: "镜子里的影子挥剑再快，也快不过照出它的那盏灯熄灭的一瞬。",
      source: "《碎镜残碑 · 断句》",
    },
    extraRelated: ["chronicle:flora-mutations", "boss:twin"],
  },
  thunder: {
    faction: "裂隙巡猎者 · 雷光剑客",
    chronicle: [
      "疾雷影刺并非庭院原生生物，而是从高空裂隙踏入古园的双雷冠剑客。他们痴迷于将居合拔刀压缩进雷电闪烁的一瞬，常独行试剑，亦常两两错峰夹击。",
      "穿身雷霆斩之后紧接的折返二斩与延迟雷柱，令无数冒进者饮恨；但那道亮在刀柄上的金白四芒闪光，亦是他们留给真正剑士的堂堂正正的邀约。",
    ],
    quote: {
      text: "听见雷声才举剑的人，早就输在上一瞬的光里了。",
      source: "疾雷影刺 · 佩剑铭文",
    },
    extraRelated: ["chronicle:rift-hunters"],
  },
  lotus: {
    faction: "裂隙巡猎者 · 炽焰游侠",
    chronicle: [
      "红莲魔弓是一位来自烬土裂隙的巡猎游侠，身披黑曜绯红披风与五瓣火冠。她发现晨露之门的冷雾能让红莲业火燃得更加澄澈，于是留守在长桥与高台之间。",
      "她从不与人纠缠近身：一旦对手逼近，便踏焰腾跃并在原地种下延迟绽放的红莲业火印，再以扇形三连魔矢与贯空红莲狙击封锁全场——唯有将她的炽矢原路弹回，才能让她收起傲气。",
    ],
    quote: {
      text: "在满是露水的地方点起一朵不会熄灭的莲火，这难道不是世上最美的事吗？",
      source: "红莲魔弓 · 烬土箭囊手书",
    },
    extraRelated: ["chronicle:rift-hunters"],
  },
  knight: {
    faction: "裂隙巡猎者 · 虚空重剑士",
    chronicle: [
      "身披暗紫鎏金重甲的魔剑骑士，曾是某座失落王城最后的守誓人。跨越裂隙来到晨露之门后，他把「虚空剑狱」的禁锢魔链与双手巨剑的霸体断岳融为一体，以此考验一切途经的旅者。",
      "他先以魔链锁死逃避与侥幸，再堂堂正正地举起巨剑劈下——连按身法震碎锁链是求生之法，而原地迎着金紫闪光弹开断岳重劈，则是他最渴望见到的绝境剑意。",
    ],
    quote: {
      text: "若锁链能困住你的脚步，就用剑锋证明它困不住你的心。",
      source: "魔剑骑士 · 黑曜护手刻铭",
    },
    extraRelated: ["chronicle:rift-hunters"],
  },
  "elf-shield": {
    faction: "星穹精灵国 · 高庭巡卫",
    chronicle: [
      "银壁盾士是星穹精灵王庭最可靠的盾墙。他们手持镌刻银绿叶纹的秘银塔盾，永远稳稳立在箭手与星辉咏使身前，将正面飞来的轻剑与晶针悉数震开。",
      "在精灵古训里，盾牌不是为了退缩，而是为了让身后的箭羽与圣咏有时间奏响。唯有以重斩破甲、藤蔓束缚或精准弹反其盾击冲撞，才能撕开这道移动银壁。",
    ],
    quote: {
      text: "银壁不倒，星咏不绝。",
      source: "《精灵高庭禁卫军歌》",
    },
    extraRelated: ["chronicle:elven-sovereign", "boss:elf-princess"],
  },
  "elf-archer": {
    faction: "星穹精灵国 · 高庭巡卫",
    chronicle: [
      "精灵箭手习惯隐于银壁盾阵之后或高耸枝桠之间，以极其克制的呼吸拉动月桂长弓。无论前置预瞄的二连银箭，还是覆盖走位的天降箭雨，皆出自严苛的云冠射艺。",
      "他们仰赖距离与盾阵保护，一旦被旅者折光切入近身打断拉弓节拍，便不得不仓促后撤重整队形。",
    ],
    quote: {
      text: "风铃摇动第三声时松弦，银矢便会顺着风道落进目标的影子里。",
      source: "《高庭游侠射艺录》",
    },
    extraRelated: ["chronicle:elven-sovereign", "chronicle:vines-and-winds"],
  },
  "elf-chanter": {
    faction: "星穹精灵国 · 高庭巡卫",
    chronicle: [
      "星辉咏使是精灵军团的灵魂所在。她们凌空悬浮在阵尾，手持星晶法杖轻咏金色赞歌，源源不断地为前排同袍覆上星辉光盾、疗愈伤势并赐予疾行律动。",
      "高庭秘术讲究心神合一，因此咏唱光环展开的一瞬亦是她最无防备的时刻——果断腾空切入打断圣咏，便能令整支精灵小队失去庇护。",
    ],
    quote: {
      text: "愿星穹垂目，令每一面银盾都如初生月光般无瑕。",
      source: "《星辉咏使 · 战前祝祷》",
    },
    extraRelated: ["chronicle:elven-sovereign", "boss:elf-princess"],
  },
  "elf-blade": {
    faction: "星穹精灵国 · 高庭巡卫",
    chronicle: [
      "精灵魔剑士是晨星王女亲手遴选的近卫精英，兼修赤焰、寒霜与奥术三重附魔。他们随战局自如切换灼热火径、迟缓冰环与凌厉奥术剑气，并在连受轻击时以瞬步优雅脱身。",
      "虽然尚未掌握王女那般双槽齐发的「双重咏唱」，但每一次单槽附魔前的剑诀起手，皆已显露出星穹王室剑派的森严法度。",
    ],
    quote: {
      text: "剑为骨，咏为魂；三色轮转之间，便是高庭的锋芒。",
      source: "《晨星近卫剑典》",
    },
    extraRelated: [
      "chronicle:elven-sovereign",
      "chronicle:morning-star-etiquette",
      "boss:elf-princess",
    ],
  },
};

/** 卷二 · 4 守关者 + 晨星王女深度人物志 */
export const BOSS_DEEP_LORE: Record<BossId | "elf-princess", LoreSupplement> = {
  "dew-crown": {
    faction: "原初庭院 · 第一幕守关冠冕",
    chronicle: [
      "露冠守卫是四位守关者中最古老的一位。当年旧园丁亲手将第一枚清晨凝成的露珠镶进它的头冠，命它跪守在露水门廊尽头，迎候第一位愿意重启光路的旅人。",
      "漫长岁月里荆棘攀上了它的肩甲，遮住了它的双眼，可它依然保留着最规整、最堂正的起手节奏——那 0.6 秒的清晰预警，既是威严的宣告，也是老园丁托它教给后来者的第一课。",
    ],
    quote: {
      text: "先站稳，看清来势，再把锋芒轻轻拨向一旁——这便是门廊的第一道礼节。",
      source: "《晨露碑 · 底座隐刻》",
    },
    extraRelated: ["chronicle:crown-wardens", "chronicle:old-gardener"],
  },
  twin: {
    faction: "原初庭院 · 第二幕守关冠冕",
    chronicle: [
      "在碎镜长桥尚未崩裂之前，双影守卫原是一尊独守镜廊的银白巨像。某次外域震荡击碎了桥面主镜，将它体内澎湃的光能与忠诚一分为二，化作彼此呼应的孪生折影。",
      "它们不再记得自己曾经合二为一，只记得若另一道身影先一步倒下，留存的那一道便必须燃尽余光，替彼此守住最后的桥头。",
    ],
    quote: {
      text: "碎成两半的镜子照不出完整的清晨，却仍固执地替彼此挡着风。",
      source: "《折光碑 · 旁注》",
    },
    extraRelated: ["chronicle:crown-wardens", "elite:mirage"],
  },
  mirror: {
    faction: "原初庭院 · 第三幕守关冠冕",
    chronicle: [
      "破镜守卫矗立在风铃树冠之巅的镜坛中央，以两层厚重无瑕的琉璃镜盾隔绝世间一切直来直往的剑锋。无数冒失闯入者曾在这里被自己的蛮力弹得步步后退。",
      "然而镜盾虽能折射外力，却惧怕两样东西：一是被旅者原路弹回的自身晶刃，二是听命于园丁遗脉的活体藤蔓。当镜壳轰然碎裂之时，它终于得以透过裂口重新望见头顶的云海。",
    ],
    quote: {
      text: "最坚固的镜子，永远只碎在它自己的倒影手里。",
      source: "《风铃镜坛 · 残简》",
    },
    extraRelated: ["chronicle:crown-wardens", "chronicle:prisms-and-beads"],
  },
  final: {
    faction: "原初庭院 · 终幕守关冠冕",
    chronicle: [
      "终末守卫是旧园丁离去前亲手点燃的最后一座灯塔。与前三位守卫不同，它从未陷入半眠，而是怀着整个漫长冬夜积攒的炽热辉光，日复一日地守望在「彼此生长的花庭」尽头。",
      "它开场便以满盈的狂怒姿态迎战，并非出于怨憎，而是想用最毫无保留的一战确认：即将推开大门走向山脊之外的你，是否真能替这片果园留住那一点微弱却不熄的温度。",
    ],
    quote: {
      text: "来吧，把你一路上拾起的光、风与祝福全都交给我看看——让我安心合上眼。",
      source: "《彼此生长的花庭 · 门扉终铭》",
    },
    extraRelated: ["chronicle:crown-wardens", "chronicle:dawn-chronology"],
  },
  "elf-princess": {
    faction: "星穹精灵国 · 晨星王女",
    chronicle: [
      "艾蕾诺亚乃星穹精灵国当代王女，号「晨星」。她身披暮紫与月银交织的宫廷礼袍，背生半透明星纱双翼，以右手细剑、左手结印施展王室不传之秘「双重咏唱」，能在一息间为长剑同时灌注双系附魔，或借星图连携呼唤星穹牢笼与落雷箭雨。",
      "当旅者在风铃树冠击溃精灵军团，她便有半数机缘亲临庭院审视来客。出于王室最骄傲的决斗古礼，她会先替疲惫的旅者恢复全盛状态，再任你抉择是诚恳致礼退避，还是拔剑共赴一场力速双 A 的月下决斗。",
    ],
    quote: {
      text: "星辉不欺弱者，王冠不避真剑。既然你已收下我的礼数，便让我见识晨露之剑的极限吧。",
      source: "晨星王女 · 艾蕾诺亚",
    },
    extraRelated: [
      "chronicle:morning-star-etiquette",
      "chronicle:elven-sovereign",
    ],
  },
};

/** 卷三 · 12 项祝福独立背景（彻底替换原通用模板） */
export const BOON_DEEP_LORE: Record<BoonId, LoreSupplement> = {
  "wind-feather": {
    faction: "晨露祝福 · 机动系契约",
    lore: "拾自风铃树冠的第一根轻羽，令步履在霜雾间如燕掠水。",
    chronicle: [
      "相传旧园丁曾在浅溪风花旁拾得一只云雀褪下的尾羽，以晨露封入铜环。佩戴它的旅者冲刺时不再受泥土牵绊，连二次腾空也仿佛有一阵温柔托风相送。",
    ],
    quote: {
      text: "脚步轻到惊不醒叶片上的露珠，风自然愿意替你多托一程。",
      source: "《园丁手记 · 风羽注》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  "mirror-riposte": {
    faction: "晨露祝福 · 招架系契约",
    lore: "碎镜长桥的冷冽微光凝于剑脊，令每一次偏折都蓄满反击锋芒。",
    chronicle: [
      "长桥琉璃碎裂后，最澄澈的几片残镜被晨露包裹，化作附着在剑锋上的霜镜印记。当你稳稳接住敌人最凌厉的一击，镜面便会将那份冲势加倍奉还。",
    ],
    quote: {
      text: "招架不是防守的终点，而是最锋利那一剑的起手式。",
      source: "《晨露剑谱 · 霜镜篇》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
  "light-dance": {
    faction: "晨露祝福 · 剑舞系契约",
    lore: "把光能当成乐句而非柴薪，剑舞便能如流水般绵延不绝。",
    chronicle: [
      "旧园丁的学徒们曾把穿枝、升锋与回旋三式编作晨间修枝舞。领悟此契约后，每一记命中的剑舞都会反哺自身节拍，让光能在招式之间循环往复。",
    ],
    quote: {
      text: "别让剑停在半空，光本来就喜欢连成一条线。",
      source: "《晨露剑谱 · 舞律篇》",
    },
    extraRelated: ["chronicle:traveler"],
  },
  "streak-frenzy": {
    faction: "晨露祝福 · 连斩系契约",
    lore: "节拍一旦越过三声清响，连最固执的冬日老刺也会为之让路。",
    chronicle: [
      "连续不断的清脆击打会让剑刃与庭院里的风铃产生共鸣，令旅者的身法越战越疾；待势头攀升至六连之境，寻常轻剑亦能劈开荆棘硬甲。",
    ],
    quote: {
      text: "一斩试风，三斩起势，六斩之下再无顽枝。",
      source: "《修枝要诀 · 卷二》",
    },
    extraRelated: ["chronicle:flora-mutations"],
  },
  "dew-vitality": {
    faction: "晨露祝福 · 续航系契约",
    lore: "清晨第一滴落入掌心的净露，能把疲惫的血脉重新润成新绿。",
    chronicle: [
      "露水门廊最深处的古苔每年只凝结一滴「初露」。饮下它的人不仅体魄更为充盈，每当击败强敌或连斩成势时，散落的微光也会化作暖意回到心口。",
    ],
    quote: {
      text: "愿意替花园留住清晨的人，花园也会替他留住心跳。",
      source: "《晨露碑 · 附记》",
    },
    extraRelated: ["chronicle:dewlight-gate"],
  },
  "heavy-cleave": {
    faction: "晨露祝福 · 重击系契约",
    lore: "效法石壳重锤叩击青石的沉稳劲力，一剑落处自有回响震地。",
    chronicle: [
      "旅者在观察温室石壳傀儡的叩地动作后悟出此式：将全身重心沉入三段重斩与二段坠斩之中，剑锋触地的刹那便会激起向四周扩散的碎岩光波。",
    ],
    quote: {
      text: "温柔不等于软弱，修剪粗枝时同样需要干脆利落的一斧。",
      source: "《修枝要诀 · 重锋篇》",
    },
    extraRelated: ["creature:crusher"],
  },
  "vine-siphon": {
    faction: "晨露祝福 · 控场系契约",
    lore: "青藤不仅替你留住敌影，还悄悄将对方逸散的微光引回掌心。",
    chronicle: [
      "停驻温室的活体藤蔓懂得在霜夜里互相输送养分。缔结此契约后，旅者唤出青藤的代价大幅减轻，斩击受缚之敌时更能借根须汲取源源不断的光能。",
    ],
    quote: {
      text: "根脉相连之处，从来没有白费的力气。",
      source: "《蔓生碑 · 侧铭》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  "prism-echo": {
    faction: "晨露祝福 · 探索系契约",
    lore: "行囊里叮当作响的每一颗玻璃珠，都会在冲刺刹那替你齐声应和。",
    chronicle: [
      "散落在六园角落的玻璃珠与风语签本是同一套光学网络的碎片。当你学会倾听它们的共振，每一次冲刺收势都会绽放出清亮的碎光冲击。",
    ],
    quote: {
      text: "多走的那几步弯路，最后都会化作照亮前路的回声。",
      source: "《园丁手记 · 光学篇》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
  "flash-step": {
    faction: "晨露祝福 · 极速系契约",
    lore: "借影刃折光之法化作瞬步，破敌或弹刀之后立刻再踏新程。",
    chronicle: [
      "观察影刃突袭者与疾雷影刺的残影后凝炼出的步法契约：每当剑锋斩断敌影或精准弹开来袭攻势，足底的晨露便会瞬间重聚，令冲刺再无迟滞。",
    ],
    quote: {
      text: "真正的快不是匆忙逃离，而是每一次出手都恰在光影交替的缝隙里。",
      source: "《碎镜长桥 · 旅者备忘》",
    },
    extraRelated: ["chronicle:rift-hunters"],
  },
  "bullet-reflect": {
    faction: "晨露祝福 · 反制系契约",
    lore: "经剑脊二次折射的晶针与晶刃，飞回原主身前时比来时更烈。",
    chronicle: [
      "旧园丁曾用双面棱镜将微弱晨光聚焦成火。将这门光学原理融入剑锋招架后，所有被弹回的棘刺晶针、红莲魔矢与破镜晶刃都会在命中刹那炸开灼亮光爆。",
    ],
    quote: {
      text: "镜子不会偏心，你掷向它多重的锋芒，它便还你多亮的光爆。",
      source: "《折光碑 · 铭文补遗》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
  "spore-chain": {
    faction: "晨露祝福 · 群伤系契约",
    lore: "将菌圃里躁动的孢囊之力驯化为花爆，一瓣既开，百花齐鸣。",
    chronicle: [
      "原本危险的爆裂孢囊在纯净晨露的调和下化作了可控的花爆印记。每当重斩落定或敌影消散，逸出的光粉便会如盛夏烟花般绽开，波及整片怪潮。",
    ],
    quote: {
      text: "只要掌握分寸，最烈的菌火也能开出最干净的花。",
      source: "《园丁手记 · 菌圃杂记》",
    },
    extraRelated: ["creature:spore"],
  },
  "aerial-grace": {
    faction: "晨露祝福 · 制空系契约",
    lore: "学着风铃与云雀的模样把身体交给上升气流，在半空从容落剑。",
    chronicle: [
      "在高空风铃树冠中，地面往往只是短暂借力的踏板。此契约让旅者在离地挥剑时获得如羽翼般的缓降浮力，将露蛾与高台射手尽数纳入剑圈。",
    ],
    quote: {
      text: "抬起头看树冠的人，迟早会在云风里走出自己的路。",
      source: "《高庭游侠射艺录 · 附页》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
};

/** 卷三 · 6 组双祝福羁绊独立背景 */
export const SYNERGY_DEEP_LORE: Record<SynergyId, LoreSupplement> = {
  "mirror-volley": {
    faction: "晨露共鸣 · 招架终极羁绊",
    lore: "当霜镜与折返之光同辉，一次清脆弹刀便能唤来千面回响。",
    chronicle: [
      "霜镜反刃蓄势，流光折返增幅——两股光学契约在剑脊交叠的刹那，每一次完美招架都会折射出向两侧齐射的追踪晶针，宛如整座碎镜长桥为你一同还击。",
    ],
    quote: {
      text: "一镜映一剑，千镜映晨星。",
      source: "《晨露剑谱 · 秘奥卷》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
  "sky-dancer": {
    faction: "晨露共鸣 · 制空终极羁绊",
    lore: "轻羽与凌风在足底交织，令旅者得以在风铃树冠间三度踏空而行。",
    chronicle: [
      "风羽轻身赋予腾跃之力，凌风剑意化去坠落之重。两者共鸣时，旅者甚至能借空气中看不见的晨露微尘完成空中三段跳，令贴地根浪与横扫再难触及衣角。",
    ],
    quote: {
      text: "风托起第一步，羽托起第二步，而第三步，是你自己学会了飞。",
      source: "《风铃树冠 · 枝头木签》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  "petal-storm": {
    faction: "晨露共鸣 · 群攻终极羁绊",
    lore: "连斩的节拍点燃花爆，每一步剑锋所至皆如绯花风暴席卷庭院。",
    chronicle: [
      "当连斩狂潮的疾速律动遇上花爆连锁的群伤光粉，战场上散落的微光便不再熄灭，而是随连击层层叠加，将围攻的敌阵化作漫天飞旋的晨露花雨。",
    ],
    quote: {
      text: "别数落了多少花瓣，只管跟着剑风一直跳下去。",
      source: "《彼此生长的花庭 · 歌谣》",
    },
    extraRelated: ["chronicle:flora-mutations"],
  },
  "root-quake": {
    faction: "晨露共鸣 · 破甲终极羁绊",
    lore: "重锋之势沿青藤直贯地脉，连最顽固的镜盾与岩甲亦随之震裂。",
    chronicle: [
      "重锋裂地的沉稳冲击经由藤影汲能的根脉传导，使原本温柔的束缚之藤拥有了破甲碎盾的撼地之力——根须所缠之处，石壳与琉璃皆难保全。",
    ],
    quote: {
      text: "别小看石缝里钻出来的那根细藤，它曾把整座旧墙温柔地撑开过。",
      source: "《蔓生碑 · 底座铭文》",
    },
    extraRelated: ["chronicle:old-gardener"],
  },
  "eternal-dew": {
    faction: "晨露共鸣 · 守护终极羁绊",
    lore: "露珠与碎光在身周织出薄如蝉翼的晨露护盾，替你挡下第一缕寒霜。",
    chronicle: [
      "凝露回春的生机与碎光共鸣的折射结合，化作一层能够自我再生的晨露微光盾。哪怕身陷终末守卫的炽烈辉光之中，旅者依然握有一份从容容错的底气。",
    ],
    quote: {
      text: "只要晨露还在流转，这具身躯便永远留有再站起来的余温。",
      source: "《晨露碑 · 铭文补遗》",
    },
    extraRelated: ["chronicle:dewlight-gate"],
  },
  "blink-waltz": {
    faction: "晨露共鸣 · 极速终极羁绊",
    lore: "冲刺之后光能减半，剑舞与瞬步合奏出一曲令敌影目不暇接的华尔兹。",
    chronicle: [
      "嗜光剑舞的流转律动与瞬影再临的极速折跃合而为一，令旅者在冲刺收势的刹那得以半价施放 Q / E / R 剑舞——身形未落，下一道折光已然贯穿全场。",
    ],
    quote: {
      text: "星穹精灵擅长月光圆舞曲，而晨露旅者，有属于自己的瞬步剑舞。",
      source: "《晨露博物志 · 剑舞考》",
    },
    extraRelated: ["chronicle:traveler"],
  },
};

/** 卷四 · 10 项战技与机制深度世界观 */
export const SKILL_DEEP_LORE: Record<string, LoreSupplement> = {
  "skill:combo": {
    faction: "晨露剑舞 · 基础剑术",
    chronicle: [
      "三段轻重剑斩脱胎于旧园丁日常修剪果枝的动作：平挥拂去枯叶、上挑理顺新梢、第三段沉步重劈则专断顽固老荆。",
      "因招式极简，每一斩命中后都能顺滑化去余劲，无缝转入冲刺、招架或高阶剑舞。",
    ],
    quote: {
      text: "所有花哨的剑招，最后都得回到稳稳当当的三剑上。",
      source: "《晨露剑谱 · 启蒙卷》",
    },
    extraRelated: ["chronicle:traveler"],
  },
  "skill:air": {
    faction: "晨露剑舞 · 制空剑术",
    chronicle: [
      "面对盘旋在琉璃灯环间的露蛾与占据高台的棘刺射手，仅靠地面剑路远远不够。滞空横斩以手腕轻抖借风出剑，在半空画出一道干净的弧光。",
    ],
    quote: {
      text: "离地三尺，便轮到剑锋替双脚说话。",
      source: "《晨露剑谱 · 凌风篇》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  "skill:branch": {
    faction: "晨露剑舞 · 折光秘技",
    chronicle: [
      "「折光穿枝」取意于晨光斜穿果树枝桠的轨迹：第一段聚光前突，若在光轨尚未消散的刹那再度催动，旅者便能化作一道无敌光束瞬间贯穿整列敌阵。",
    ],
    quote: {
      text: "光从不绕开荆棘墙，它只挑最细的那一道缝穿过去。",
      source: "《晨露剑谱 · 穿枝篇》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
  "skill:rise": {
    faction: "晨露剑舞 · 升锋秘技",
    chronicle: [
      "「藤芽升锋」模拟春芽破土而出的爆发之势，挑飞近敌直入半空；随后的二段坠斩则顺应重力轰然落锤，既能破除霸体，也能迅速回到地面抢占先机。",
    ],
    quote: {
      text: "起如春芽破霜，落如熟果归土。",
      source: "《晨露剑谱 · 升锋篇》",
    },
    extraRelated: ["chronicle:traveler"],
  },
  "skill:bloom": {
    faction: "晨露剑舞 · 回旋秘技",
    chronicle: [
      "「露华回旋」是唯有在空中才能完全舒展的三瓣剑花。旋转产生的微弱气流既会短暂托住身形，也会把前后两侧的敌影一同牵进锋芒中心。",
    ],
    quote: {
      text: "三瓣旋开之际，风铃与花瓣都静止了半秒。",
      source: "《晨露剑谱 · 露华篇》",
    },
    extraRelated: ["chronicle:traveler"],
  },
  "skill:parry": {
    faction: "晨露剑舞 · 折光御艺",
    chronicle: [
      "右键招架是持露旅者最核心的光学技艺：以细剑剑脊充当一面随身棱镜，在千钧一发之际将重锤冲锋、荆棘晶针、红莲魔矢乃至破镜晶刃尽数偏折回敬。",
    ],
    quote: {
      text: "不要和山石硬碰，把它的力气借来照亮你的下一剑。",
      source: "《折光碑 · 铭文》",
    },
    extraRelated: ["chronicle:prisms-and-beads", "chronicle:rift-hunters"],
  },
  "skill:bind": {
    faction: "旧日遗脉 · 自然呼唤",
    chronicle: [
      "旅者腕间的青绿丝带编织着旧园丁留下的植物哨纹。吹响心音之时，沉睡在石缝与温室底部的活体藤蔓便会应声而出——既能锁住暴躁的敌影与护光体，也能净化腐露毒池并稳稳托住飘移叶台。",
    ],
    quote: {
      text: "花庭里的每一根藤，都还记得轻声唤它名字的人。",
      source: "《园丁手记 · 温室卷》",
    },
    extraRelated: ["chronicle:vines-and-winds", "chronicle:old-gardener"],
  },
  "skill:heal": {
    faction: "旧日遗脉 · 晨露疗愈",
    chronicle: [
      "光能不止能化作杀伐剑舞。将盈余的晨露收归掌心轻按胸口，清冽的露气便会抚平外伤——这正是旧园丁教给守光人的保命底牌。",
    ],
    quote: {
      text: "别把所有光都挥霍在剑尖上，记得替明天的自己留一口露水。",
      source: "《园丁手记 · 门廊篇》",
    },
    extraRelated: ["chronicle:old-gardener"],
  },
  "skill:aerial": {
    faction: "原初庭院 · 立体身法",
    chronicle: [
      "六座庭院本就是层叠向上的立体建筑。借助二段跳、18 处弹性十足的弹跳露苞与贴墙蹬跃，旅者得以在断桥、温室高架与风铃云冠间自由穿梭。",
    ],
    quote: {
      text: "在垂直生长的花园里，向上的路永远比平坦的路更近。",
      source: "《六园风物志 · 总序》",
    },
    extraRelated: ["chronicle:vines-and-winds", "chronicle:six-gardens"],
  },
  "skill:props": {
    faction: "原初庭院 · 战场光学",
    chronicle: [
      "藤蔓封路启动时，庭院地脉里积聚的光能会在战场两翼凝结为菱形爆裂露晶。干脆利落地击碎露晶、精妙招架并减少受创，庭院便会以 RANK S 的清越回响赠予旅者丰厚嘉奖。",
    ],
    quote: {
      text: "连脚下的青石与露晶，都会为一场干净漂亮的剑舞喝彩。",
      source: "《晨露博物志 · 战场考》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
};

/** 卷五 · 6 座庭院深度地理志 */
export const GARDEN_DEEP_LORE: readonly LoreSupplement[] = [
  {
    faction: "第一幕 · 低地门庭",
    chronicle: [
      "生锈的铁艺拱门之后便是露水门廊。这里的石阶宽厚平缓，夜露顺着爬藤一滴滴坠入青苔，四盏入门棱镜静静等待第一道轻触与折光。",
      "走过门廊尽头，跪守在晨露碑前的露冠守卫会起身相迎——唯有证明自己听得懂招架与节奏，铁门之后更广阔的庭院才会向你敞开。",
    ],
    quote: {
      text: "铁门生了锈，可门廊里的青苔依然柔软得像昨天才刚落过雨。",
      source: "《六园风物志 · 卷一》",
    },
    extraRelated: ["chronicle:dewlight-gate", "chronicle:six-gardens"],
  },
  {
    faction: "第一幕 · 可选风语支线",
    chronicle: [
      "穿过门廊侧畔的矮拱，便能听见蕨叶与浅溪的潺潺水声。这里是旧园丁试验花信风花与高跳露苞的秘密河谷，并非必经之路，却藏着前期最丰厚的祝福与风语签。",
      "许多急于赶路的旅者会错过这片溪谷；可愿意在此多驻足片刻的人，往往在踏上碎镜长桥之前，就已经备好了乘风而起的羽翼。",
    ],
    quote: {
      text: "不必总挑最短的那条直线，浅溪边藏着风写给耐心的旅人的信。",
      source: "《六园风物志 · 浅溪观察录》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  {
    faction: "第二幕 · 碎镜悬廊",
    chronicle: [
      "离开湿润的低地，脚下化作悬于雾谷之上的碎镜长桥。当年外域震荡震碎了整条琉璃拱廊，不仅让光路四散折返，也撕开了引来疾雷影刺与红莲魔弓的细微裂隙。",
      "石壳重锤仍在桥面执着巡逻，而长桥深处的双影竞技场中，一分为二的双影守卫正默默守候着下一位能看穿折光残影的剑士。",
    ],
    quote: {
      text: "镜桥裂开的那一夜，桥上所有的光都学会了转弯。",
      source: "《折光碑 · 侧铭》",
    },
    extraRelated: ["chronicle:rift-hunters", "chronicle:six-gardens"],
  },
  {
    faction: "第二幕 · 玻璃温室秘境",
    chronicle: [
      "停驻的温室曾是旧园丁培育珍稀露花与调校滑动叶台的心脏地带。水轮停转后，满室叶台便在半空无休止地来回漂移，唯有唤起青藤才能令其安稳停驻五秒。",
      "柔和的玻璃穹顶之下暗藏杀机：影刃突袭者与幻影精英借着层层镜壁往来伏击，考验旅者在立面空间中的定台、净毒与破影之功。",
    ],
    quote: {
      text: "温室里的时间并没有坏掉，它只是在等一根藤蔓轻轻按住摆钟。",
      source: "《园丁手记 · 温室卷》",
    },
    extraRelated: ["chronicle:old-gardener", "chronicle:vines-and-winds"],
  },
  {
    faction: "第三幕 · 云冠与精灵界线",
    chronicle: [
      "攀上古木纠缠的风铃树冠，整片果园的雾海已尽收足底。枝头悬挂的铜质风铃随八秒一转的花信风齐鸣，这里同时也是原初庭院与星穹精灵国的高空交界。",
      "精灵国四兵种巡卫军团常驻于此，若你击溃军阵，甚至可能引来晨星王女艾蕾诺亚亲临问剑；而树冠最高处的镜坛，则由双层镜盾的破镜守卫静静镇守。",
    ],
    quote: {
      text: "风铃之上便是星穹的疆土，每一步都踏在清风与星屑之间。",
      source: "《星穹敕令 · 边疆记》",
    },
    extraRelated: [
      "chronicle:elven-sovereign",
      "chronicle:morning-star-etiquette",
      "boss:elf-princess",
    ],
  },
  {
    faction: "终幕 · 黎明归位圣庭",
    chronicle: [
      "穿过风铃镜坛，眼前豁然展开「彼此生长的花庭」。这里的枝条不再争夺阳光，而是相互交织成辽阔的穹顶，六种敌影与强悍精英齐聚于最后的试炼长廊。",
      "花庭尽头矗立着终末守卫与真正通往清晨的最后之门。当你带着一路凝聚的祝福与羁绊安抚它之后，积蓄整夜的晨光终于将漫过山脊。",
    ],
    quote: {
      text: "生长不必独行；当你推开最后的门，整座花园都会为你一起醒来。",
      source: "《彼此生长的花庭 · 门扉终铭》",
    },
    extraRelated: ["chronicle:dawn-chronology", "chronicle:crown-wardens"],
  },
];

/** 卷五 · 3 座石碑深度考据 */
export const MONUMENT_DEEP_LORE: readonly LoreSupplement[] = [
  {
    faction: "旧日遗脉 · 第一幕铭碑",
    chronicle: [
      "晨露碑立于第一幕尽头，碑身以吸露青石凿成。每当有旅者伸手轻触，碑面刻痕便会泛起柔和露光，将旅途中的疲惫与创伤一并洗去。",
      "它是旧园丁写给初入果园者的第一封信：不必畏惧微小，因为整场清晨本就是由无数微小的露珠托起来的。",
    ],
    quote: {
      text: "愿你记得，微小的露珠也能托住整个清晨。",
      source: "晨露碑 · 碑文原文",
    },
    extraRelated: ["chronicle:old-gardener", "chronicle:dewlight-gate"],
  },
  {
    faction: "旧日遗脉 · 第二幕铭碑",
    chronicle: [
      "折光碑镶嵌着三枚斜切琉璃，即便在碎镜长桥最晦暗的雾色里，也能将零星光点折成清晰的路标。",
      "旧园丁在长桥初现裂痕时立下此碑，提醒后来者：破碎并不可怕，它只是光线学会转弯的起点。",
    ],
    quote: {
      text: "光会在破碎的地方转弯，而旅程仍会继续。",
      source: "折光碑 · 碑文原文",
    },
    extraRelated: ["chronicle:old-gardener", "chronicle:prisms-and-beads"],
  },
  {
    faction: "旧日遗脉 · 第三幕铭碑",
    chronicle: [
      "蔓生碑已被盘旋的常春藤半抱在怀中，枝叶间挂满细小风铃。它是通往终幕花庭前最后的歇脚处，见证过精灵巡卫的脚步，也守候着归来的持露剑士。",
      "石碑上的话语道破了整座果园的终极秘密：真正的生长从不是孤高独行，而是朝彼此伸出枝条。",
    ],
    quote: {
      text: "生长并不总要向上，也可以是朝彼此伸出枝条。",
      source: "蔓生碑 · 碑文原文",
    },
    extraRelated: ["chronicle:old-gardener", "chronicle:dawn-chronology"],
  },
];

/** 卷六 · 12 首原创配乐深度乐评与叙事注脚 */
export const TRACK_DEEP_LORE: Record<BgmTrackId, LoreSupplement> = {
  theme: {
    faction: "庭院原声 · 序章主题曲",
    chronicle: [
      "《Wild Orchard》是整座晨露之门的精神锚点：独奏钢琴与竖琴勾勒出铁门生锈、草木荒芜却依然结出甜果的山谷意象，预示着这场旅程并非毁灭，而是归来与和解。",
    ],
    quote: {
      text: "Funny how a seed remembers light, even buried by a fallen wall.",
      source: "《Wild Orchard》主题歌词",
    },
    extraRelated: ["chronicle:dewlight-gate", "chronicle:dawn-chronology"],
  },
  s1: {
    faction: "庭院原声 · 第一幕探索",
    chronicle: [
      "毛毡钢琴的温润触键与钢片琴清脆的露珠音色交织，伴随浅溪与嫩芽的呼吸感，让初入果园的旅者在安全感中听见清晨苏醒的微弱脉搏。",
    ],
    quote: {
      text: "第一声钢片琴落下时，门廊叶尖上的露珠刚好坠入青苔。",
      source: "《庭院留声机 · 乐谱手记》",
    },
    extraRelated: ["chronicle:six-gardens"],
  },
  s2: {
    faction: "庭院原声 · 第二幕探索",
    chronicle: [
      "步入碎镜长桥与停驻温室后，音色转为冷冽晶莹的马林巴与玻璃琴，仿佛无数悬空玻璃幕墙正在折射旅者的脚步与影刃的暗光。",
    ],
    quote: {
      text: "玻璃琴的余韵越长，镜子里藏着的影子就越清晰。",
      source: "《庭院留声机 · 乐谱手记》",
    },
    extraRelated: ["chronicle:prisms-and-beads"],
  },
  s3: {
    faction: "庭院原声 · 高空与终庭探索",
    chronicle: [
      "通透长笛乘着风铃声滑过高空木冠，流动的弦乐既承载着云端漂浮的自由，也透出迈向终幕花庭前特有的庄严与孤寂。",
    ],
    quote: {
      text: "越靠近云端，风铃的声音越像来自很远的地方的告别。",
      source: "《庭院留声机 · 乐谱手记》",
    },
    extraRelated: ["chronicle:vines-and-winds"],
  },
  s4: {
    faction: "庭院原声 · 遭遇战交锋",
    chronicle: [
      "藤蔓封路落下的瞬间，框架鼓与太鼓立刻收紧拍点，刻意削减低频混响，让每一次弹刀火星、护盾碎裂与露晶引爆都拥有极高辨识度。",
    ],
    quote: {
      text: "把低音让给刀剑相击的清响，战场的节拍便自己活了过来。",
      source: "《庭院留声机 · 乐谱手记》",
    },
    extraRelated: ["chronicle:flora-mutations"],
  },
  b1: {
    faction: "庭院原声 · 第一幕首领战",
    chronicle: [
      "规整而富有仪式感的弦乐固定音型，映衬着露冠守卫堂正稳重的冲锋节拍；半血狂怒后打击乐骤然叠入，宣告守门人彻底睁开荆棘覆蔽的双眼。",
    ],
    quote: {
      text: "听懂了这首曲子的重拍，就听懂了露冠守卫的每一次俯冲。",
      source: "《庭院留声机 · 首领篇》",
    },
    extraRelated: ["chronicle:crown-wardens"],
  },
  b2: {
    faction: "庭院原声 · 第二幕首领战",
    chronicle: [
      "小提琴与大提琴以卡农式双声部你追我赶，宛如碎镜折射出的两道孪生身影在桥头左右夹击；当其中一声骤歇，另一声便化作更为炽烈的独奏。",
    ],
    quote: {
      text: "两把琴弓交替落下的瞬间，镜桥上的双影也正好换了位置。",
      source: "《庭院留声机 · 首领篇》",
    },
    extraRelated: ["chronicle:crown-wardens"],
  },
  b3: {
    faction: "庭院原声 · 第三幕首领战",
    chronicle: [
      "羽管键琴与钟琴敲出如镜面般严丝合缝的切分强拍，清脆而冷傲，天然引导旅者在晶刃飞来的刹那迎锋弹反，听琉璃镜盾应声碎裂。",
    ],
    quote: {
      text: "每一次切分重音，都是一面镜子在等你敲出裂纹。",
      source: "《庭院留声机 · 首领篇》",
    },
    extraRelated: ["chronicle:crown-wardens"],
  },
  b4: {
    faction: "庭院原声 · 终幕首领战",
    chronicle: [
      "铜管齐奏、疾速弦乐与定音鼓自第 1 秒便轰然拉满，将《晨露门廊》的温柔动机改写为燃烧命运的终局变奏，呼应终末守卫开场即狂怒的无悔誓约。",
    ],
    quote: {
      text: "不再留有试探的序奏——这一战，本身就是黎明前的最后一声钟鸣。",
      source: "《庭院留声机 · 首领篇》",
    },
    extraRelated: ["chronicle:dawn-chronology"],
  },
  p1: {
    faction: "庭院原声 · 精灵王女对峙",
    chronicle: [
      "水晶竖琴、钟琴与空灵女声编织出三拍子月光圆舞曲：在决定诚恳致礼还是拔剑挑衅的静默片刻里，优雅与王室威压如星纱般轻轻垂落。",
    ],
    quote: {
      text: "一曲圆舞曲的时间，足够一位王女丈量来客的礼数与胆识。",
      source: "《星穹宫廷乐录》",
    },
    extraRelated: ["chronicle:morning-star-etiquette"],
  },
  p2: {
    faction: "庭院原声 · 精灵王女决斗",
    chronicle: [
      "史诗女高音双声部圣咏与疾速小提琴、哥特管风琴交锋，精准还原晨星王女「双重咏唱」双槽并行的压迫美感；半血晨星觉醒时，整支管弦将推向星辉满溢的最高潮。",
    ],
    quote: {
      text: "当双声部圣咏在树冠之上响起，整片夜空的星辰都在注视这场剑舞。",
      source: "《星穹宫廷乐录》",
    },
    extraRelated: [
      "chronicle:morning-star-etiquette",
      "chronicle:elven-sovereign",
    ],
  },
  e00: {
    faction: "庭院原声 · 晨光终章",
    chronicle: [
      "卸下所有鼓点与锋芒，仅余温暖独奏钢琴与室内弦乐四重奏，将序曲《Wild Orchard》与《晨露门廊》的旋律温柔合流，宣告漫长霜眠终结、真正的清晨已经醒来。",
    ],
    quote: {
      text: "所有走过的路、弹开的剑与点亮的棱镜，最后都化作了这一刻安静的晨光。",
      source: "《庭院留声机 · 尾声》",
    },
    extraRelated: ["chronicle:dawn-chronology"],
  },
};
