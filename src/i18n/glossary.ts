import type { GlossaryEntry, Locale } from "./types.ts";

/**
 * Frozen single-source-of-truth terminology table for Dewlight Gate.
 *
 * Rules:
 * 1. Every canonical proper noun, mechanic, relic, NPC, boss, creature, elite,
 *    skill, boon, synergy, and Codex chapter title lives here.
 * 2. Translations across all locale files MUST reference these terms via
 *    `{{term:<id>}}` (or match them verbatim) and MUST NEVER use `forbiddenAliases`.
 * 3. `docs/GLOSSARY.md` mirrors this table and is verified by `tests/i18n-glossary.test.ts`.
 */
const RAW_GLOSSARY = {
  // === World, Realms & Locations ===
  "dewlight-gate": {
    domain: "world",
    "zh-CN": "晨露之门",
    "en-US": "Dewlight Gate",
    forbiddenAliases: ["Morning Dew Door", "Dew Door", "Gate of Morning Dew"],
    notes: "Game title and central relic gate.",
  },
  "origin-continent": {
    domain: "world",
    "zh-CN": "本源大陆",
    "en-US": "Origin Continent",
    forbiddenAliases: ["Source Continent", "Root Continent"],
  },
  "sivi-kingdom": {
    domain: "world",
    "zh-CN": "西维王国",
    "en-US": "Sivi Kingdom",
    forbiddenAliases: ["Xivi Kingdom", "Xiwei Kingdom", "Civi Kingdom"],
  },
  sivi: {
    domain: "world",
    "zh-CN": "西维",
    "en-US": "Sivi",
    forbiddenAliases: ["Xivi", "Xiwei", "Civi"],
  },
  "dewlight-courtyard": {
    domain: "world",
    "zh-CN": "晨露庭院",
    "en-US": "Dewlight Courtyard",
    forbiddenAliases: ["Morning Dew Yard"],
  },
  "glass-terrace": {
    domain: "world",
    "zh-CN": "玻璃阶地",
    "en-US": "Glass Terrace",
  },
  "vine-canopy": {
    domain: "world",
    "zh-CN": "藤冠高台",
    "en-US": "Vine Canopy",
  },
  "room-porch": {
    domain: "world",
    "zh-CN": "露水门廊",
    "en-US": "Dewdrop Porch",
  },
  "room-brook": {
    domain: "world",
    "zh-CN": "蕨叶与浅溪",
    "en-US": "Fern & Shallow Brook",
  },
  "room-bridge": {
    domain: "world",
    "zh-CN": "碎镜长桥",
    "en-US": "Shattered Mirror Bridge",
  },
  "room-greenhouse": {
    domain: "world",
    "zh-CN": "停驻的温室",
    "en-US": "Stilled Conservatory",
  },
  "room-canopy": {
    domain: "world",
    "zh-CN": "风铃树冠",
    "en-US": "Windchime Canopy",
  },
  "room-sanctuary": {
    domain: "world",
    "zh-CN": "彼此生长的花庭",
    "en-US": "Garden of Intertwined Bloom",
  },
  "elven-sky-gate": {
    domain: "world",
    "zh-CN": "精灵天门",
    "en-US": "Elven Sky-Gate",
    forbiddenAliases: ["Elf Heaven Door", "Sky Door"],
  },
  "abyssal-outland": {
    domain: "world",
    "zh-CN": "极渊外域",
    "en-US": "Abyssal Outland",
    forbiddenAliases: ["Deep Abyss Outside", "Abyss World", "Extreme Abyss"],
  },
  "abyssal-outpost": {
    domain: "world",
    "zh-CN": "渊铁前哨",
    "en-US": "Abyssal Outpost",
  },
  "abyssal-foundry": {
    domain: "world",
    "zh-CN": "极渊铸心殿",
    "en-US": "Abyssal Foundry",
  },
  "morning-mist-town": {
    domain: "world",
    "zh-CN": "晨雾驿镇",
    "en-US": "Morning Mist Town",
    forbiddenAliases: ["Dawn Fog Town", "Morning Fog Village", "Mist Post Town"],
  },
  "district-gate-road": {
    domain: "world",
    "zh-CN": "下山古道 · 北境界碑",
    "en-US": "Descent Road · Northern Stele",
  },
  "district-outpost-market": {
    domain: "world",
    "zh-CN": "镇东哨所 · 山麓市集",
    "en-US": "East Outpost · Foothill Market",
  },
  "district-tavern-quarter": {
    domain: "world",
    "zh-CN": "晨雾酒馆 · 二楼客栈",
    "en-US": "Morning Mist Tavern · Upper Inn",
  },
  "district-manor-plaza": {
    domain: "world",
    "zh-CN": "执政官府邸 · 钟楼广场",
    "en-US": "Archon Manor · Clocktower Plaza",
  },
  "district-windwatch-cliff": {
    domain: "world",
    "zh-CN": "望风崖 · 王室马车停靠区",
    "en-US": "Windwatch Cliff · Royal Carriage",
  },
  "district-west-broken-road": {
    domain: "world",
    "zh-CN": "西维古驿断道 · 雾线尽头",
    "en-US": "Broken Sivi Post Road · Mist's Edge",
  },

  // === Characters & Factions ===
  "elven-sovereign": {
    domain: "character",
    "zh-CN": "晨星王女 · 艾蕾诺亚",
    "en-US": "Morningstar Princess Elenoa",
    forbiddenAliases: ["Eleanor", "Elenora", "Elven Queen"],
  },
  "moon-princess-serena": {
    domain: "character",
    "zh-CN": "月之鹿 · 塞蕾娜",
    "en-US": "Moon-Stag Serena",
    forbiddenAliases: ["Selena", "Celena", "Deer Princess"],
  },
  "west-assassin": {
    domain: "character",
    "zh-CN": "雾隙无影客",
    "en-US": "Mistveil Shadow",
    forbiddenAliases: ["Fog Gap Ninja", "Shadowless Man"],
  },
  "npc-guard-allen": {
    domain: "character",
    "zh-CN": "守村盾兵 · 艾伦",
    "en-US": "Watchman Allen",
  },
  "npc-guard-marco": {
    domain: "character",
    "zh-CN": "守村盾兵 · 马尔科",
    "en-US": "Watchman Marco",
  },
  "npc-archer-lin": {
    domain: "character",
    "zh-CN": "哨塔长弓手 · 琳",
    "en-US": "Tower Archer Lin",
  },
  "npc-blacksmith-ulf": {
    domain: "character",
    "zh-CN": "老铁匠 · 乌尔夫",
    "en-US": "Blacksmith Ulf",
  },
  "npc-villager-mira": {
    domain: "character",
    "zh-CN": "果干摊主 · 米拉",
    "en-US": "Peddler Mira",
  },
  "npc-guard-kain": {
    domain: "character",
    "zh-CN": "府前卫兵 · 凯因",
    "en-US": "Plaza Guard Kain",
  },
  "npc-bartender-bren": {
    domain: "character",
    "zh-CN": "酒馆老板 · 布伦",
    "en-US": "Innkeeper Bren",
  },
  "npc-hero-roland": {
    domain: "character",
    "zh-CN": "先遣重剑士 · 罗兰",
    "en-US": "Vanguard Greatsword Roland",
  },
  "npc-hero-vena": {
    domain: "character",
    "zh-CN": "宫廷法师 · 维娜",
    "en-US": "Court Mage Vena",
  },
  "npc-hero-toby": {
    domain: "character",
    "zh-CN": "年轻游侠 · 托比",
    "en-US": "Young Scout Toby",
  },
  "npc-clerk-alden": {
    domain: "character",
    "zh-CN": "府邸书记官 · 奥尔登",
    "en-US": "Archon's Clerk Alden",
  },
  "npc-archon-valentin": {
    domain: "character",
    "zh-CN": "西维北境执政官 · 瓦伦丁",
    "en-US": "Northern Archon Valentin",
  },
  "npc-broker-grayrat": {
    domain: "character",
    "zh-CN": "暗渠黑市商 · 灰鼠",
    "en-US": "Sewer Broker Grayrat",
  },

  // === Bosses ===
  "boss-dew-crown": {
    domain: "boss",
    "zh-CN": "露冠守卫",
    "en-US": "Dew-Crown Guardian",
  },
  "boss-twin": {
    domain: "boss",
    "zh-CN": "双影守卫",
    "en-US": "Twin-Shade Guardians",
  },
  "boss-mirror": {
    domain: "boss",
    "zh-CN": "破镜守卫",
    "en-US": "Mirror-Breaker Guardian",
  },
  "boss-final": {
    domain: "boss",
    "zh-CN": "终末守卫",
    "en-US": "Final-Bloom Guardian",
  },
  "boss-morga": {
    domain: "boss",
    "zh-CN": "烬渊铸主 · 莫尔加",
    "en-US": "Forge Lord Morga",
    forbiddenAliases: ["Morgan", "Molga", "Abyss Smith"],
  },

  // === Base Creatures ===
  "creature-moss": {
    domain: "creature",
    "zh-CN": "苔影",
    "en-US": "Moss Shade",
  },
  "creature-moth": {
    domain: "creature",
    "zh-CN": "露蛾",
    "en-US": "Dew Moth",
  },
  "creature-spitter": {
    domain: "creature",
    "zh-CN": "刺棘射手",
    "en-US": "Thorn Spitter",
  },
  "creature-crusher": {
    domain: "creature",
    "zh-CN": "石壳重锤",
    "en-US": "Stone-Shell Crusher",
  },
  "creature-stalker": {
    domain: "creature",
    "zh-CN": "影刃突袭者",
    "en-US": "Shadowblade Stalker",
  },
  "creature-spore": {
    domain: "creature",
    "zh-CN": "爆裂孢囊",
    "en-US": "Burst Spore",
  },

  // === Elites ===
  "elite-thorn": {
    domain: "elite",
    "zh-CN": "荆棘甲",
    "en-US": "Bramble Carapace",
  },
  "elite-gale": {
    domain: "elite",
    "zh-CN": "疾风",
    "en-US": "Galeborn",
  },
  "elite-warden": {
    domain: "elite",
    "zh-CN": "护光体",
    "en-US": "Light Warden",
  },
  "elite-venom": {
    domain: "elite",
    "zh-CN": "腐露者",
    "en-US": "Blight-Dew",
  },
  "elite-mirage": {
    domain: "elite",
    "zh-CN": "幻影者",
    "en-US": "Mirage Weaver",
  },
  "elite-thunder": {
    domain: "elite",
    "zh-CN": "疾雷影刺",
    "en-US": "Stormflash Assassin",
  },
  "elite-lotus": {
    domain: "elite",
    "zh-CN": "红莲魔弓",
    "en-US": "Crimson-Lotus Archer",
  },
  "elite-knight": {
    domain: "elite",
    "zh-CN": "魔剑骑士",
    "en-US": "Runeblade Knight",
  },
  "elite-elf-shield": {
    domain: "elite",
    "zh-CN": "银壁盾士",
    "en-US": "Silverwall Shieldbearer",
  },
  "elite-elf-archer": {
    domain: "elite",
    "zh-CN": "精灵箭手",
    "en-US": "Elven Marksman",
  },
  "elite-elf-chanter": {
    domain: "elite",
    "zh-CN": "星辉咏使",
    "en-US": "Starlight Chanter",
  },
  "elite-elf-blade": {
    domain: "elite",
    "zh-CN": "精灵魔剑士",
    "en-US": "Elven Spellblade",
  },
  "elite-rift-sword": {
    domain: "elite",
    "zh-CN": "暗渊剑士 · 维尔",
    "en-US": "Rift Swordsman Veil",
  },
  "elite-rift-saber": {
    domain: "elite",
    "zh-CN": "暗蚀刀客 · 鸦影",
    "en-US": "Eclipse Saber Crowshade",
  },
  "elite-rift-witch": {
    domain: "elite",
    "zh-CN": "裂隙魔女 · 莎慕",
    "en-US": "Rift Witch Shamu",
  },
  "elite-frost-warden": {
    domain: "elite",
    "zh-CN": "霜眠晶卫",
    "en-US": "Frost-Slumber Warden",
  },
  "elite-chime-sylph": {
    domain: "elite",
    "zh-CN": "鸣风铃羽",
    "en-US": "Chime Sylph",
  },
  "elite-prism-weaver": {
    domain: "elite",
    "zh-CN": "折镜织光使",
    "en-US": "Prism Weaver",
  },
  "elite-abyss-halberdier": {
    domain: "elite",
    "zh-CN": "渊铁戟兵",
    "en-US": "Abyss-Iron Halberdier",
  },
  "elite-abyss-imp": {
    domain: "elite",
    "zh-CN": "裂隙灯翼魔",
    "en-US": "Rift Lantern Imp",
  },
  "elite-abyss-arbalest": {
    domain: "elite",
    "zh-CN": "窃光弩手",
    "en-US": "Light-Thief Arbalest",
  },
  "elite-abyss-brute": {
    domain: "elite",
    "zh-CN": "铸渊链锤重铠",
    "en-US": "Foundry Flail Juggernaut",
  },
  "elite-abyss-forgemaster": {
    domain: "elite",
    "zh-CN": "窃光铸司",
    "en-US": "Light-Thief Forgemaster",
  },

  // === Core Mechanics & Resources ===
  "light-energy": {
    domain: "mechanic",
    "zh-CN": "光能",
    "en-US": "Light Energy",
    forbiddenAliases: ["Mana", "MP", "Magic Power"],
  },
  "glass-beads": {
    domain: "mechanic",
    "zh-CN": "玻璃珠",
    "en-US": "Glass Beads",
    forbiddenAliases: ["Marbles", "Crystal Balls"],
  },
  "bead-coins": {
    domain: "mechanic",
    "zh-CN": "珠币",
    "en-US": "Bead Coins",
    forbiddenAliases: ["Glass Money", "Pearl Coins", "Gold Coins"],
  },
  "dew-shield": {
    domain: "mechanic",
    "zh-CN": "晨露护盾",
    "en-US": "Dew Shield",
  },
  parry: {
    domain: "mechanic",
    "zh-CN": "招架",
    "en-US": "Parry",
  },
  riposte: {
    domain: "mechanic",
    "zh-CN": "反击势能",
    "en-US": "Riposte",
  },
  "vine-bind": {
    domain: "mechanic",
    "zh-CN": "藤蔓束缚",
    "en-US": "Vine Bind",
    forbiddenAliases: ["Grass Trap", "Vine Lock"],
  },
  "dew-blessing": {
    domain: "mechanic",
    "zh-CN": "晨露祝福",
    "en-US": "Dewlight Blessing",
  },
  "synergy-resonance": {
    domain: "mechanic",
    "zh-CN": "共鸣羁绊",
    "en-US": "Resonance Synergy",
  },
  "wind-seal": {
    domain: "mechanic",
    "zh-CN": "风语玻璃签",
    "en-US": "Wind-Whisper Seal",
  },
  "dew-prism": {
    domain: "mechanic",
    "zh-CN": "晨露棱镜",
    "en-US": "Dewlight Prism",
  },

  // === Skills ===
  "skill-branch": {
    domain: "skill",
    "zh-CN": "折光穿枝",
    "en-US": "Refracting Bough",
  },
  "skill-rise": {
    domain: "skill",
    "zh-CN": "藤芽升锋",
    "en-US": "Rising Tendril",
  },
  "skill-bloom": {
    domain: "skill",
    "zh-CN": "露华回旋",
    "en-US": "Dewbloom Whirl",
  },

  // === Boons (12) ===
  "boon-wind-feather": {
    domain: "boon",
    "zh-CN": "风羽轻身",
    "en-US": "Windfeather Grace",
  },
  "boon-mirror-riposte": {
    domain: "boon",
    "zh-CN": "霜镜反刃",
    "en-US": "Frostmirror Riposte",
  },
  "boon-light-dance": {
    domain: "boon",
    "zh-CN": "嗜光剑舞",
    "en-US": "Light-Thirst Waltz",
  },
  "boon-streak-frenzy": {
    domain: "boon",
    "zh-CN": "连斩狂潮",
    "en-US": "Crescendo Flurry",
  },
  "boon-dew-vitality": {
    domain: "boon",
    "zh-CN": "凝露回春",
    "en-US": "Dewdrop Vitality",
  },
  "boon-heavy-cleave": {
    domain: "boon",
    "zh-CN": "重锋裂地",
    "en-US": "Earth-Sundering Cleave",
  },
  "boon-vine-siphon": {
    domain: "boon",
    "zh-CN": "藤影汲能",
    "en-US": "Vineshade Siphon",
  },
  "boon-prism-echo": {
    domain: "boon",
    "zh-CN": "碎光共鸣",
    "en-US": "Shattered-Light Echo",
  },
  "boon-flash-step": {
    domain: "boon",
    "zh-CN": "瞬影再临",
    "en-US": "Flashstep Return",
  },
  "boon-bullet-reflect": {
    domain: "boon",
    "zh-CN": "流光折返",
    "en-US": "Radiant Deflection",
  },
  "boon-spore-chain": {
    domain: "boon",
    "zh-CN": "花爆连锁",
    "en-US": "Blossom Chain",
  },
  "boon-aerial-grace": {
    domain: "boon",
    "zh-CN": "凌风剑意",
    "en-US": "Skyborne Edge",
  },

  // === Synergies (6) ===
  "synergy-mirror-volley": {
    domain: "synergy",
    "zh-CN": "千镜回响",
    "en-US": "Thousand-Mirror Volley",
  },
  "synergy-sky-dancer": {
    domain: "synergy",
    "zh-CN": "青空舞者",
    "en-US": "Azure Sky Dancer",
  },
  "synergy-petal-storm": {
    domain: "synergy",
    "zh-CN": "绯花风暴",
    "en-US": "Crimson Petal Storm",
  },
  "synergy-root-quake": {
    domain: "synergy",
    "zh-CN": "根脉震颤",
    "en-US": "Root-Vein Tremor",
  },
  "synergy-eternal-dew": {
    domain: "synergy",
    "zh-CN": "晨露永泉",
    "en-US": "Eternal Dewspring",
  },
  "synergy-blink-waltz": {
    domain: "synergy",
    "zh-CN": "瞬步剑影",
    "en-US": "Blinkstep Waltz",
  },

  // === Key Relics ===
  "relic-moon-mirror": {
    domain: "relic",
    "zh-CN": "月之镜",
    "en-US": "Moon Mirror",
    forbiddenAliases: ["Lunar Glass", "Mirror of Moon"],
  },
  "relic-outland-seal": {
    domain: "relic",
    "zh-CN": "极渊锻印",
    "en-US": "Abyssal Forge Seal",
  },
  "relic-sivi-star-signet": {
    domain: "relic",
    "zh-CN": "西维北境星徽",
    "en-US": "Sivi Star Signet",
  },
  "relic-assassin-shard": {
    domain: "relic",
    "zh-CN": "无名暗契残片",
    "en-US": "Nameless Pact Shard",
  },

  // === Town Shop Items & Loot ===
  "item-whetstone-oil": {
    domain: "town-item",
    "zh-CN": "西维磨剑油",
    "en-US": "Sivi Whetstone Oil",
  },
  "item-iron-grate-crowbar": {
    domain: "town-item",
    "zh-CN": "锻钢撬锁铁梃",
    "en-US": "Forged Iron Crowbar",
  },
  "item-sivi-pommel": {
    domain: "town-item",
    "zh-CN": "蓝银剑首配重",
    "en-US": "Blue-Silver Pommel",
  },
  "item-forge-temper": {
    domain: "town-item",
    "zh-CN": "北境精钢炉火淬剑",
    "en-US": "Northern Forge Tempering",
  },
  "item-boon-fuse": {
    domain: "town-item",
    "zh-CN": "露灵祝福引信",
    "en-US": "Dew-Spirit Boon Fuse",
  },
  "item-dye-crimson": {
    domain: "town-item",
    "zh-CN": "红枫绯披风 · 琥珀剑光染剂",
    "en-US": "Crimson Maple Cloak & Amber Edge Dye",
  },
  "item-dye-sivi": {
    domain: "town-item",
    "zh-CN": "西维蓝银披风 · 霜青剑光染剂",
    "en-US": "Sivi Blue-Silver Cloak & Frost Edge Dye",
  },
  "item-dye-default": {
    domain: "town-item",
    "zh-CN": "晨露清泉洗染布",
    "en-US": "Dewspring Cleansing Cloth",
  },
  "item-mist-ale": {
    domain: "town-item",
    "zh-CN": "晨雾麦芽蜜酒",
    "en-US": "Morning Mist Honey Ale",
  },
  "item-black-stout": {
    domain: "town-item",
    "zh-CN": "北境烈性黑麦啤",
    "en-US": "Northern Dark Rye Stout",
  },
  "item-traveler-stew": {
    domain: "town-item",
    "zh-CN": "山麓炖肉浓汤",
    "en-US": "Foothill Venison Stew",
  },
  "item-ale-flask": {
    domain: "town-item",
    "zh-CN": "外带麦酒暖身皮壶",
    "en-US": "Traveler's Warm Ale Flask",
  },
  "item-inn-key": {
    domain: "town-item",
    "zh-CN": "二楼客栈备用铜钥",
    "en-US": "Upper Inn Spare Brass Key",
  },
  "item-star-tincture": {
    domain: "town-item",
    "zh-CN": "维娜 · 星咏回响魔药",
    "en-US": "Vena's Star-Echo Tincture",
  },
  "item-arcane-lens-polish": {
    domain: "town-item",
    "zh-CN": "折光星尘擦镜粉",
    "en-US": "Stardust Lens Polish",
  },
  "item-smuggled-crystal": {
    domain: "town-item",
    "zh-CN": "走私云晶微粒瓶",
    "en-US": "Smuggled Cloud-Crystal Phial",
  },
  "item-shadow-lockpick": {
    domain: "town-item",
    "zh-CN": "暗渠细丝万能匙",
    "en-US": "Sewer Filigree Skeleton Key",
  },
  "item-smuggler-pass": {
    domain: "town-item",
    "zh-CN": "灰鼠黑市暗印",
    "en-US": "Grayrat's Black-Market Signet",
  },
  "loot-royal-silverware": {
    domain: "town-item",
    "zh-CN": "西维王室镀银茶器匣",
    "en-US": "Sivi Royal Silver Tea Set",
  },

  // === Town Intel ===
  "intel-manor-tariff": {
    domain: "town-intel",
    "zh-CN": "《北境封山关税暗账》",
    "en-US": "Northern Seal Tariff Ledger",
  },
  "intel-vanguard-route": {
    domain: "town-intel",
    "zh-CN": "《西维先遣三人行动密笺》",
    "en-US": "Sivi Vanguard Route Dispatch",
  },
  "intel-carriage-whisper": {
    domain: "town-intel",
    "zh-CN": "《王室双马车驾隔空秘闻》",
    "en-US": "Royal Carriage Overheard Secret",
  },
  "intel-archon-seal": {
    domain: "town-intel",
    "zh-CN": "《钟楼屋檐暗渡火漆印》",
    "en-US": "Clocktower Eaves Wax Seal",
  },
  "intel-dragon-edict": {
    domain: "town-intel",
    "zh-CN": "《失龙三十五年王庭密诏副本》",
    "en-US": "Copy of the Lost-Dragon Royal Edict",
  },

  // === Reputation Tiers ===
  "rep-notorious": {
    domain: "reputation",
    "zh-CN": "暗影恶名",
    "en-US": "Shadow Notorious",
  },
  "rep-neutral": {
    domain: "reputation",
    "zh-CN": "寻常行旅",
    "en-US": "Passing Wayfarer",
  },
  "rep-trusted": {
    domain: "reputation",
    "zh-CN": "驿镇贵客",
    "en-US": "Honored Guest",
  },
  "rep-honored": {
    domain: "reputation",
    "zh-CN": "北境星勋",
    "en-US": "Northern Star Laureate",
  },

  // === Codex ===
  "codex-title": {
    domain: "codex",
    "zh-CN": "晨露博物志",
    "en-US": "Dewlight Compendium",
    forbiddenAliases: ["Dewlight Encyclopedia", "Morning Dew Wiki"],
  },
  "codex-creatures": {
    domain: "codex",
    "zh-CN": "庭院敌影",
    "en-US": "Garden Denizens",
  },
  "codex-bosses": {
    domain: "codex",
    "zh-CN": "精英与守关者",
    "en-US": "Elites & Guardians",
  },
  "codex-boons": {
    domain: "codex",
    "zh-CN": "祝福与羁绊",
    "en-US": "Blessings & Synergies",
  },
  "codex-skills": {
    domain: "codex",
    "zh-CN": "剑舞与战技",
    "en-US": "Blade Arts & Skills",
  },
  "codex-world": {
    domain: "codex",
    "zh-CN": "六园风物志",
    "en-US": "Atlas of the Six Gardens",
  },
  "codex-music": {
    domain: "codex",
    "zh-CN": "庭院原声鉴赏",
    "en-US": "Original Soundtrack",
  },
  "codex-chronicles": {
    domain: "codex",
    "zh-CN": "纪元与阵营志",
    "en-US": "Chronicles & Factions",
  },
} as const satisfies Record<string, GlossaryEntry>;

export type GlossaryId = keyof typeof RAW_GLOSSARY;

function deepFreezeGlossary<T extends Record<string, GlossaryEntry>>(obj: T): Readonly<T> {
  for (const entry of Object.values(obj)) {
    if (entry.forbiddenAliases) Object.freeze(entry.forbiddenAliases);
    Object.freeze(entry);
  }
  return Object.freeze(obj);
}

export const GLOSSARY: Readonly<typeof RAW_GLOSSARY> = deepFreezeGlossary(RAW_GLOSSARY);

export const GLOSSARY_IDS = Object.freeze(
  Object.keys(GLOSSARY) as GlossaryId[],
);

export function lookupTerm(id: GlossaryId, locale: Locale): string {
  return GLOSSARY[id][locale];
}
