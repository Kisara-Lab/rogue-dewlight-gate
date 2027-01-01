import { CAESAR_LOCALE, PINYIN_LOCALE, usesChineseSource } from "./types.ts";
import { localizeText } from "./localized-content.ts";
import { getLocale, t, term } from "./engine.ts";
import { GLOSSARY, type GlossaryId } from "./glossary.ts";
import type { Locale, TranslationParams } from "./types.ts";

const ROOM_TERM_IDS: readonly GlossaryId[] = [
  "room-porch",
  "room-brook",
  "room-bridge",
  "room-greenhouse",
  "room-canopy",
  "room-sanctuary",
];

const REGION_TERM_IDS: readonly GlossaryId[] = [
  "dewlight-courtyard",
  "glass-terrace",
  "vine-canopy",
];

const BOON_EN_META: Record<string, { tag: string; summary: string }> = {
  "wind-feather": {
    tag: "Mobility",
    summary: "Faster movement, longer air jump, and smoother gliding.",
  },
  "mirror-riposte": {
    tag: "Parry",
    summary: "Successful parries grant stronger Riposte empowerment and bonus Light Energy.",
  },
  "light-dance": {
    tag: "Blade Art",
    summary: "Blade Arts cost less Light Energy and chain with sharper tempo.",
  },
  "streak-frenzy": {
    tag: "Streak",
    summary: "High kill streaks break enemy armor and extend combo momentum.",
  },
  "dew-vitality": {
    tag: "Vitality",
    summary: "+1 Max Heart immediately and gentler healing recovery.",
  },
  "heavy-cleave": {
    tag: "Heavy",
    summary: "Finisher slashes and rising cleaves deal bonus damage with a shockwave.",
  },
  "vine-siphon": {
    tag: "Bind",
    summary: "Lower Vine Bind cost; striking bound foes restores Light Energy.",
  },
  "prism-echo": {
    tag: "Echo",
    summary: "Shattering shields or landing heavy arts emits a resonant light pulse.",
  },
  "flash-step": {
    tag: "Dash",
    summary: "Shorter Dash cooldown with brief post-dash swiftness.",
  },
  "bullet-reflect": {
    tag: "Deflect",
    summary: "Reflected projectiles travel faster and deal bonus impact damage.",
  },
  "spore-chain": {
    tag: "Detonate",
    summary: "Defeating foes triggers a petal burst that damages nearby enemies.",
  },
  "aerial-grace": {
    tag: "Aerial",
    summary: "Midair attacks and skills deal bonus damage with lighter hangtime.",
  },
};

const SYNERGY_EN_SUMMARY: Record<string, string> = {
  "mirror-volley": "Parried projectiles split into resonant counter-volleys.",
  "sky-dancer": "Unlocks Triple Jump and empowers every aerial blade art.",
  "petal-storm": "Kill streaks ignite cascading blossom shockwaves.",
  "root-quake": "Vine Bind triggers ground-rending shockwaves on impact.",
  "eternal-dew": "Healing and binding periodically refresh a protective Dew Shield.",
  "blink-waltz": "Dashing through strikes weaves rapid blink-step follow-ups.",
};

const CREATURE_EN_META: Record<string, { role: string; weakness: string }> = {
  moss: {
    role: "Patrol",
    weakness: "Heavy 3rd slash or Vine Bind interrupts its lunge cleanly.",
  },
  moth: {
    role: "Aerial",
    weakness: "Rising Tendril (E) or Dewbloom Whirl (R) clips its flight.",
  },
  spitter: {
    role: "Ranged",
    weakness: "Parry (RMB) sends its thorn needles straight back.",
  },
  crusher: {
    role: "Heavy",
    weakness: "Jump over its ground shockwave and punish recovery with heavy hits.",
  },
  stalker: {
    role: "Assassin",
    weakness: "Parry its blink-slash to stagger it wide open.",
  },
  spore: {
    role: "Volatile",
    weakness: "Dash out of the blast ring or knock it into nearby foes.",
  },
};

const ELITE_EN_META: Record<string, { summary: string; weakness: string }> = {
  thorn: {
    summary: "Front bramble carapace blocks light frontal swings.",
    weakness: "Break with 3rd heavy cleave, aerial arts, or Vine Bind.",
  },
  gale: {
    summary: "Wind-blessed pursuer with rapid flank lunges.",
    weakness: "Parry its rush to halt momentum.",
  },
  warden: {
    summary: "Projects protective Light shields onto nearby allies.",
    weakness: "Focus the Warden first or strip shields with Vine Bind.",
  },
  venom: {
    summary: "Leaves corrosive dew pools across the floor.",
    weakness: "Purify pools with Vine Bind (T) or fight from ledges.",
  },
  mirage: {
    summary: "Splits into fragile illusory clones when damaged.",
    weakness: "Sweep illusions with wide arts or track the real caster.",
  },
  thunder: {
    summary: "Chains lightning blink-slashes in rapid succession.",
    weakness: "Time consecutive parries on the flash glint.",
  },
  lotus: {
    summary: "Acrobatic marksman firing crimson snipe arrows and mines.",
    weakness: "Parry arrows back and clear lotus mines with heavy slashes.",
  },
  knight: {
    summary: "Armored greatsword duelist with snare chains and cleaves.",
    weakness: "Parry cleaves for double damage; Vine Bind breaks stance.",
  },
  "elf-shield": {
    summary: "Tower-shield vanguard deflecting frontal light attacks.",
    weakness: "Break guard with 2 Blade Arts, heavy cleave, or deflected fireballs.",
  },
  "elf-archer": {
    summary: "High-precision elven archer firing arrow rain volleys.",
    weakness: "Close distance with Dash or deflect straight arrows.",
  },
  "elf-chanter": {
    summary: "Channels starlight buffs and heals nearby legion allies.",
    weakness: "Interrupt the chant with heavy hits or Vine Bind.",
  },
  "elf-blade": {
    summary: "Swift elven spellblade combining thrusts and arcane arcs.",
    weakness: "Parry the lunging thrust to open a riposte window.",
  },
  "rift-sword": {
    summary: "Rift vanguard swordsman guarding the Shattered Mirror Bridge.",
    weakness: "Parry his sweeping arc and break poise with Blade Arts.",
  },
  "rift-saber": {
    summary: "Swift eclipse-saber assassin partnering with Veil.",
    weakness: "Watch the dash-slash telegraph and counter with RMB Parry.",
  },
  "rift-witch": {
    summary: "Cycles fireball, arcane snare bind, and floor detonation behind an Aegis.",
    weakness: "Shatter her Aegis with reflected fireballs or Vine Bind.",
  },
  "frost-warden": {
    summary: "Summons sliding frost pillars and chilling halberd slams.",
    weakness: "Vault over frost pillars and punish after the slam.",
  },
  "chime-sylph": {
    summary: "Airborne wind-lance spirit summoning resonant updraft bells.",
    weakness: "Ride the updrafts and intercept with Rising Tendril (E).",
  },
  "prism-weaver": {
    summary: "Deploys optical mirrors to refract sweeping prism beams.",
    weakness: "Shatter mirrors early or dash through the beam recovery.",
  },
  "abyss-halberdier": {
    summary: "Outland vanguard spearman with long-reach abyssal thrusts.",
    weakness: "Parry the thrust glint to open an immediate counter.",
  },
  "abyss-imp": {
    summary: "Floating lantern imp firing predictive abyssal fireballs.",
    weakness: "Deflect fireballs back or intercept with aerial Blade Arts.",
  },
  "abyss-arbalest": {
    summary: "Long-range bolt sniper aiming with predictive lead.",
    weakness: "Watch the crimson sightline and deflect the bolt.",
  },
  "abyss-brute": {
    summary: "Heavy foundry juggernaut unleashing magma shockwaves.",
    weakness: "Jump the magma wave or parry the overhead slam.",
  },
  "abyss-forgemaster": {
    summary: "Deploys Dark Prisms that shield allies and fires abyssal bolts.",
    weakness: "Destroy the Dark Prism first to strip nearby shields.",
  },
};

export function tRoomName(roomIndex: number, loc: Locale = getLocale()): string {
  const idx = Math.max(0, Math.min(ROOM_TERM_IDS.length - 1, roomIndex));
  const base = term(ROOM_TERM_IDS[idx], loc);
  if (idx === 1) {
    return localizeText(usesChineseSource(loc) ? "{p0} · 可选" : "{p0} · Optional", loc, { p0: base });
  }
  return base;
}

export function tRegionName(regionIndex: number, loc: Locale = getLocale()): string {
  const idx = Math.max(0, Math.min(REGION_TERM_IDS.length - 1, regionIndex));
  return term(REGION_TERM_IDS[idx], loc);
}

export function tBossName(bossId: string, loc: Locale = getLocale()): string {
  const gid = `boss-${bossId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return bossId;
}

export function tCreatureName(kind: string, loc: Locale = getLocale()): string {
  const gid = `creature-${kind}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return kind;
}

export function tCreatureRole(kind: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : CREATURE_EN_META[kind]?.role ?? fallbackZh, loc);
}

export function tCreatureWeakness(kind: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : CREATURE_EN_META[kind]?.weakness ?? fallbackZh, loc);
}

export function tEliteName(eliteId: string, loc: Locale = getLocale()): string {
  const gid = `elite-${eliteId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return eliteId;
}

export function tEliteSummary(eliteId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : ELITE_EN_META[eliteId]?.summary ?? fallbackZh, loc);
}

export function tEliteWeakness(eliteId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : ELITE_EN_META[eliteId]?.weakness ?? fallbackZh, loc);
}

export function tSkillName(skillId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `skill-${skillId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return localizeText(fallbackZh, loc);
}

export function tBoonName(boonId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `boon-${boonId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return localizeText(fallbackZh, loc);
}

export function tBoonTag(boonId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : BOON_EN_META[boonId]?.tag ?? fallbackZh, loc);
}

export function tBoonSummary(boonId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : BOON_EN_META[boonId]?.summary ?? fallbackZh, loc);
}

export function tSynergyName(synId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `synergy-${synId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return localizeText(fallbackZh, loc);
}

export function tSynergySummary(synId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return localizeText(usesChineseSource(loc) ? fallbackZh : SYNERGY_EN_SUMMARY[synId] ?? fallbackZh, loc);
}

export function tTownDistrictName(districtId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `district-${districtId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return localizeText(fallbackZh, loc);
}

export function tRepTierLabel(tier: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `rep-${tier}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return localizeText(fallbackZh, loc);
}

export function tPrismName(
  prismId: string | undefined,
  room: number,
  order: number | undefined,
  loc: Locale = getLocale(),
): string {
  const m = typeof prismId === "string" ? /^lens-(\d+)-(\d+)$/.exec(prismId) : null;
  const r = m ? Number(m[1]) : room;
  const o = m ? Number(m[2]) : typeof order === "number" ? order : -1;
  if (o >= 0 && o <= 3) {
    const key = r === 0 ? `note.prismName.0.${o}` : `note.prismName.std.${o}`;
    return t(key, undefined, loc);
  }
  return term("dew-prism", loc);
}

const LOG_PREFIX = "i18n:";

/** Encode a structured i18n log entry into Save.logs while staying a plain string. */
export function encodeLog(key: string, params?: TranslationParams): string {
  return params
    ? `${LOG_PREFIX}${JSON.stringify([key, params])}`
    : `${LOG_PREFIX}${JSON.stringify([key])}`;
}

const LEGACY_LOG_MAP: Record<string, string> = {
  "你穿过 GATE，来到晨露尚未散去的庭院。": "log.start",
  "晨星王女 · 艾蕾诺亚：你敛剑致礼退避，王女冷哼离去，高庭恢复宁静。":
    "log.princessApologize",
  "晨星王女 · 艾蕾诺亚：双槽共鸣在晨露剑舞前崩散，王女收起巡庭细剑轻叹：「未借宝具、亦未逾界约之限，单以剑与双咏而论，今夜是你胜了——他日若登云巅王城，再见我真正之锋。」":
    "log.princessDefeated",
  "碎镜长桥暗蚀裂隙：击败维尔与鸦影后，桥心撕开了一道通往魔王先遣外域的隐蔽裂隙门。":
    "log.outlandGate",
  "垂星界关 · 月之鹿：首次登临星盘昇空仪时遭月之王女塞蕾娜的灵鹿投影以月环硬控。她抱怨过艾蕾诺亚后邀你他日登上精灵王庭，并掷下一片暂封的「月之镜」，随即因察觉姐姐靠近慌张退散。":
    "log.moonDeer",
  "酒馆二楼客栈暗号残页：先遣队长罗兰写着『主车队尚滞于大公路东段，若见门后持灯者勿轻易交锋』。":
    "log.tavernInnStash",
  "风的手记：跳起借蒲苇上升风登高；花信风延长顺风跳跃。按住 S / ↓ 收身下降；Tab 查看可选的风之邀约。":
    "wind.guideToast",
  "晨露庭院：踏着微光与露珠，重返最初的门廊。": "toast.region0",
  "玻璃阶地：左键攻击，Shift 冲刺；留意敌人的金红色预警。": "toast.region1",
  "藤冠高台：用T 键束缚影子，也能固定带叶片的平台。": "toast.region2",
  "A / D 移动，空格跳跃，F 接住微光。沿右侧三个矮台前进，门廊里没有敌人，也没有深坑。":
    "note.room0Intro",
  "拉法瑞尔山前残笺：铁门立于西维王国拉法瑞尔山前，六重庭园隐于山后；传闻王都已遣勇者一行启程奔赴此山，意图借云上精灵国唯一通往海外龙之国的古门再寻龙蛋……他们此刻仍在来路上。":
    "note.rafaerel",
  "沿溪向前，四点微光会唤醒露冠守卫。它曾守护晨露碑，如今被困在荆棘梦中。用左键敲碎荆壳，Shift 避开冲锋，T 键能让它短暂停下。":
    "note.room0Boss",
  "浅溪让光有了方向。带刻痕的镜面可用 F 旋转；让明亮指针与浅金刻痕重合，灯环就会亮起。":
    "note.room1",
  "玻璃阶地出现了苔影。左键挥击，Shift 冲刺，右键招架，T 键束缚。暖红色圆环是攻击预警，光能会自动恢复。":
    "note.room2",
  "温室的露水镜需要安静的落脚处。站在它旁边，按T 键固定带叶片的玻璃平台，再按 F 引光。":
    "note.room3",
  "风铃里住着飞行的影子。守卫灯环可以在影子被T 键束缚时接通；也可以用左键将它送回苔藓里。":
    "note.room4",
  "最后一座花庭记得你学过的每件事：转动镜面、固定叶台、让守卫安静下来。每次成功的引光都会保存。":
    "note.room5",
  "极渊外域 · 渊铁前哨：碎镜长桥的暗蚀裂隙正直通此处。向东穿越钢架防线，沿「渊铁深井」垂直下潜至地下二层铸心殿。":
    "note.outlandB1",
  "渊铁深井：井底即地下二层极渊铸心殿。顺悬链平台逐阶下潜或直接跃入深井——先遣元帅莫尔加正在西侧铸心祭坛等候。":
    "note.outlandShaft",
  "极渊铸心殿：已抵达地下二层。向西突破窃光铸司防线与镇殿 Boss 莫尔加；击败他后左侧上升裂隙电梯将解锁直通出口。":
    "note.outlandB2",
  "镇上传言：先遣队长罗兰前阵子亲自破门封街，连宫廷法师维娜都出了手。":
    "town.rumor.wanted3",
  "镇上传言：望风钟楼那口百年大铜钟日前忽然自鸣，执政官府邸正打听是谁登顶试音。":
    "town.rumor.bell",
  "镇上传言：夜里总有人影从巷口铁井与东坡排洪暗口进出，灰鼠黑市的木栈台热闹得很。":
    "town.rumor.sewer",
  "镇上传言：山门深处传来极渊锻火熄灭的余震，老铁匠乌尔夫整夜守着炉台打听门内动静。":
    "town.rumor.outland",
  "镇上传言：望风崖王室马车与酒馆二楼南窗近来常掠过一缕银蓝月影，车夫以为是星穹回光。":
    "town.rumor.mirror",
  "镇上传言：晨雾酒馆角落那三位西维先遣骑士只是前哨，大部队仪仗还在西维大公路上慢行。":
    "town.rumor.vanguard",
  "镇上传言：酒馆后厨活板门直通排水暗渠，东坡矮灌木后头其实还藏着一处无人把守的排洪暗口。":
    "town.rumor.kitchen",
  "Town Rumor: Captain Roland himself burst out of the tavern during the lockdown, and even Court Mage Vena cast spells in the street.":
    "town.rumor.wanted3",
  "Town Rumor: The century-old bronze bell in the clocktower rang out on its own; Archon Manor is asking who climbed up to test it.":
    "town.rumor.bell",
  "Town Rumor: Shadows have been slipping through the street manhole and east floodgate at night—Grayrat's sewer dock is booming.":
    "town.rumor.sewer",
  "Town Rumor: Tremors stopped beneath Mount Rafael as an abyssal forge fell silent; Blacksmith Ulf stayed up all night asking for news.":
    "town.rumor.outland",
  "Town Rumor: A silver-blue crescent glint has been seen near the Windwatch carriage and tavern upper window—the coachman swears it's Celestial light.":
    "town.rumor.mirror",
  "Town Rumor: The three Sivi Vanguard knights in the tavern are only outriders; the main royal column still marches down the Sivi Highroad.":
    "town.rumor.vanguard",
  "Town Rumor: The tavern kitchen trapdoor drops into the drainage sewer, and an unguarded floodgate hides behind the east-slope shrubs.":
    "town.rumor.kitchen",
  "极渊铸主 · 莫尔加：铸心铁链断裂，魔王先遣锻炉陷入沉寂，旅者获赐「极渊锻印」。":
    "log.morgaDefeated",
  "西维古驿断道：硬生生接下雾隙无影客的二十连变速穿身斩，迫使不知受谁雇佣的清道夫遁入西雾。":
    "log.westAssassinClear",
  "西维古驿断道：越过断截旧界碑后遭雾中无名刺客高速二十连穿身斩伏击，冷汗涔涔地在望风崖惊醒。":
    "log.westAssassinSlain",
  "垂星界关 · 底层界碑：风铃以下归晨露，风铃以上归星穹。循双柱星轨乘风而上，可抵停摆的星盘昇空仪。":
    "elvenGate.groundLog",
  "Elven Sky-Gate · Ground Waystone: Below the windchimes belongs to morning dew; above belongs to the stars. Ride the starlight updraft to reach the halted Astrolabe Lift.":
    "elvenGate.groundLog",
  "垂星界关 · 月镜回响：你怀中的「月之镜」与星盘昇空仪产生银蓝共鸣，但星盘仍缺其余信物与高庭解封，暂不可用。":
    "elvenGate.summitLog.mirror",
  "Elven Sky-Gate · Lunar Echo: Your Moon Mirror resonated with the Astrolabe Lift, yet the remaining tokens and High Court decree are still required.":
    "elvenGate.summitLog.mirror",
  "垂星界关 · 双印共鸣：艾蕾诺亚之认可与极渊平息之证同照星盘，唯有星穹高庭新敕方可重启通天之阶。":
    "elvenGate.summitLog.all",
  "Elven Sky-Gate · Twin Resonance: Both Elenoa's mark and the Abyssal Forge Seal lit the astrolabe, awaiting a new High Court decree.":
    "elvenGate.summitLog.all",
  "垂星界关 · 晨星回响：星盘记住了你与艾蕾诺亚的交锋，仍因高庭封关敕令而静默封停。":
    "elvenGate.summitLog.princess",
  "Elven Sky-Gate · Morningstar Echo: The astrolabe recalled your bout with Elenoa, though the Seal Edict still holds it dormant.":
    "elvenGate.summitLog.princess",
  "垂星界关 · 异动息止：地底极渊震颤消散，但精灵高庭封关星锁依旧沉睡。":
    "elvenGate.summitLog.morga",
  "Elven Sky-Gate · Stilled Foundry: Subterranean tremors have faded, but the High Court star-locks remain asleep.":
    "elvenGate.summitLog.morga",
  "垂星界关 · 星穹敕令：地底裂隙与凡界窥伺迫使精灵高庭依古约封停昇空仪，严守云上星龙古门，仅余巡卫留守风铃树冠。":
    "elvenGate.summitLog.noMirror",
  "Elven Sky-Gate · Celestial Edict: Subterranean rifts and mortal schemes compelled the High Court to seal the Astrolabe Lift.":
    "elvenGate.summitLog.noMirror",
};

const LEGACY_STONE_INDEX: Record<string, number> = {
  "晨露碑：愿你记得，微小的露珠也能托住整个清晨。": 0,
  "折光碑：光会在破碎的地方转弯，而旅程仍会继续。": 1,
  "蔓生碑：生长并不总要向上，也可以是朝彼此伸出枝条。": 2,
};

const LEGACY_PRISM_BODY_KEYS: Record<string, string> = {
  "露珠会把清晨完整地交给愿意停下来的人。": "note.prism0",
  "破碎的玻璃，也能为远方留下一个方向。": "note.prism1",
  "藤蔓向彼此伸展，孤独的高处也就有了归途。": "note.prism2",
};

const LEGACY_ZH_PRISM_ORDER_BY_NAME: Record<string, { room0?: number; std?: number }> = {
  门廊微光: { room0: 0 },
  蕨叶露珠: { room0: 1 },
  溪畔回声: { room0: 2 },
  守卫的灯种: { room0: 3 },
  晨光金镜: { std: 0 },
  回声青镜: { std: 1 },
  露水棱镜: { std: 2 },
  根脉灯座: { std: 3 },
};

const LEGACY_ZH_BOSS_IDS: Record<string, string> = {
  "露冠守卫": "dew-crown",
  "双影守卫": "twin",
  "折镜守卫": "mirror",
  "终幕花庭守卫": "final",
};

/** Render either a structured i18n log entry or a legacy Chinese log string in the target locale. */
export function formatLogEntry(raw: string, loc: Locale = getLocale()): string {
  if (raw.startsWith(LOG_PREFIX)) {
    try {
      const parsed = JSON.parse(raw.slice(LOG_PREFIX.length));
      if (Array.isArray(parsed) && typeof parsed[0] === "string") {
        const key = parsed[0];
        const params =
          parsed[1] && typeof parsed[1] === "object"
            ? (parsed[1] as TranslationParams)
            : undefined;
        // Resolve localized boon/synergy names when stored by id
        if (key === "log.boon" && params && typeof params.boonId === "string") {
          const id = String(params.boonId);
          return t(
            key,
            {
              name: tBoonName(id, String(params.name ?? id), loc),
              summary: tBoonSummary(id, String(params.summary ?? ""), loc),
            },
            loc,
          );
        }
        if (key === "log.synergy" && params && typeof params.synId === "string") {
          const id = String(params.synId);
          return t(
            key,
            {
              names: tSynergyName(id, String(params.names ?? id), loc),
              summary: tSynergySummary(id, String(params.summary ?? ""), loc),
            },
            loc,
          );
        }
        if (key === "log.stone" && params && typeof params.index === "number") {
          const idx = Math.trunc(params.index);
          return t(
            key,
            {
              name: t(`monument.${idx}.name`, undefined, loc),
              story: t(`stone.story.${idx}`, undefined, loc),
            },
            loc,
          );
        }
        if (key === "log.prismLit" && params && typeof params.room === "number") {
          const prismId =
            typeof params.prismId === "string" ? String(params.prismId) : undefined;
          const order =
            typeof params.order === "number" ? Number(params.order) : undefined;
          const prism =
            prismId !== undefined || order !== undefined
              ? tPrismName(prismId, params.room, order, loc)
              : term("dew-prism", loc);
          return t(
            key,
            {
              room: tRoomName(params.room, loc),
              prism,
            },
            loc,
          );
        }
        if (
          key === "log.notePrism" &&
          params &&
          typeof params.room === "number" &&
          typeof params.bodyKey === "string"
        ) {
          const prismId =
            typeof params.prismId === "string" ? String(params.prismId) : undefined;
          const order =
            typeof params.order === "number" ? Number(params.order) : undefined;
          const prism =
            prismId !== undefined || order !== undefined
              ? tPrismName(prismId, params.room, order, loc)
              : term("dew-prism", loc);
          return t(
            key,
            {
              room: tRoomName(params.room, loc),
              prism,
              body: t(String(params.bodyKey), undefined, loc),
            },
            loc,
          );
        }
        if (
          (key === "log.guardianAwake" ||
            key === "log.guardianClearedSword" ||
            key === "log.guardianClearedLight") &&
          params &&
          typeof params.bossId === "string"
        ) {
          return t(key, { name: tBossName(String(params.bossId), loc) }, loc);
        }
        if (
          key === "log.windTrial" &&
          params &&
          typeof params.room === "number"
        ) {
          return t(key, { room: tRoomName(params.room, loc) }, loc);
        }
        return t(key, params, loc);
      }
    } catch {
      return loc === PINYIN_LOCALE || loc === CAESAR_LOCALE ? localizeText(raw, loc) : raw;
    }
  }
  const mappedKey = LEGACY_LOG_MAP[raw];
  if (mappedKey) return t(mappedKey, undefined, loc);
  if (raw in LEGACY_STONE_INDEX) {
    const idx = LEGACY_STONE_INDEX[raw];
    return t(
      "log.stone",
      {
        name: t(`monument.${idx}.name`, undefined, loc),
        story: t(`stone.story.${idx}`, undefined, loc),
      },
      loc,
    );
  }
  const litMatch = /^(.+?) · (.+)已点亮。$/.exec(raw);
  if (litMatch) {
    const roomNameZh = litMatch[1];
    const roomIdx = ROOM_TERM_IDS.findIndex((gid) => {
      const zh = term(gid, "zh-CN");
      return roomNameZh === zh || roomNameZh.startsWith(zh);
    });
    if (roomIdx >= 0) {
      const prismMeta = LEGACY_ZH_PRISM_ORDER_BY_NAME[litMatch[2]];
      const order = roomIdx === 0 ? prismMeta?.room0 : prismMeta?.std;
      const prism =
        order !== undefined
          ? tPrismName(undefined, roomIdx, order, loc)
          : term("dew-prism", loc);
      return t(
        "log.prismLit",
        {
          room: tRoomName(roomIdx, loc),
          prism,
        },
        loc,
      );
    }
  }
  const prismMatch = /^(.+?) · ([^：]+)：(.+)$/.exec(raw);
  if (prismMatch && prismMatch[3] in LEGACY_PRISM_BODY_KEYS) {
    const roomNameZh = prismMatch[1];
    const roomIdx = ROOM_TERM_IDS.findIndex((gid) => {
      const zh = term(gid, "zh-CN");
      return roomNameZh === zh || roomNameZh.startsWith(zh);
    });
    if (roomIdx >= 0) {
      const prismMeta = LEGACY_ZH_PRISM_ORDER_BY_NAME[prismMatch[2]];
      const order =
        roomIdx === 0 ? prismMeta?.room0 : prismMeta?.std;
      const prism =
        order !== undefined
          ? tPrismName(undefined, roomIdx, order, loc)
          : term("dew-prism", loc);
      return t(
        "log.notePrism",
        {
          room: tRoomName(roomIdx, loc),
          prism,
          body: t(LEGACY_PRISM_BODY_KEYS[prismMatch[3]], undefined, loc),
        },
        loc,
      );
    }
  }
  const awakeMatch =
    /^(.+?)：守关者从沉睡中醒来。读懂冠冕的预警，在破绽时反击。招架能打断冲锋，藤蔓能撕开防御。$/.exec(
      raw,
    );
  if (awakeMatch && awakeMatch[1] in LEGACY_ZH_BOSS_IDS) {
    return t(
      "log.guardianAwake",
      { name: tBossName(LEGACY_ZH_BOSS_IDS[awakeMatch[1]], loc) },
      loc,
    );
  }
  const clearSwordMatch =
    /^(.+?)(?:：剑锋击碎了守关的壳，庭院重新听见了晨光。| 在露光与剑舞之间安息，前往下一幕的门敞开了。)$/.exec(
      raw,
    );
  if (clearSwordMatch && clearSwordMatch[1] in LEGACY_ZH_BOSS_IDS) {
    return t(
      "log.guardianClearedSword",
      { name: tBossName(LEGACY_ZH_BOSS_IDS[clearSwordMatch[1]], loc) },
      loc,
    );
  }
  const clearLightMatch =
    /^(.+?)(?:：冠冕认出了你的灯，战斗庭院安静下来。| 被清晨的微光留在门后。)$/.exec(
      raw,
    );
  if (clearLightMatch && clearLightMatch[1] in LEGACY_ZH_BOSS_IDS) {
    return t(
      "log.guardianClearedLight",
      { name: tBossName(LEGACY_ZH_BOSS_IDS[clearLightMatch[1]], loc) },
      loc,
    );
  }
  const trialMatch =
    /^(?:风之邀约 · (.+?)：已学会乘风与转向，获得一枚风语玻璃签。|风之邀约：在(.+?)完成乘风与转风花，获得风语玻璃签（\d+\/6）。)$/.exec(
      raw,
    );
  if (trialMatch) {
    const rName = trialMatch[1] ?? trialMatch[2];
    const rIdx = ROOM_TERM_IDS.findIndex((gid) => term(gid, "zh-CN") === rName);
    if (rIdx >= 0) {
      return t("log.windTrial", { room: tRoomName(rIdx, loc) }, loc);
    }
  }
  return loc === PINYIN_LOCALE || loc === CAESAR_LOCALE ? localizeText(raw, loc) : raw;
}
