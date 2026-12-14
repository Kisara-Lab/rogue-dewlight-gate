import type { LocaleDictionary } from "../../types.ts";

export const TOWN_ZH_CN: LocaleDictionary = {
  // === Cinema Dialog Chrome ===
  "cinema.mood.annoyed": "抱怨",
  "cinema.mood.smug": "嚣张",
  "cinema.mood.mocking": "毒舌",
  "cinema.mood.tsundere": "傲娇",
  "cinema.mood.panicked": "慌乱",
  "cinema.mood.neutral": "投影",
  "cinema.skipDefault": "跳过演出 (Esc) ⏭",
  "cinema.skipDialog": "结束对话 (Esc) ✕",
  "cinema.mirrorEyebrow": "KEY RELIC · 星穹信物入手",
  "cinema.mirrorTitle": "✦ 获得关键信物 · {{term:relic-moon-mirror}}（暂封）",
  "cinema.mirrorSub": "尚缺其余启关信物与《封关律》解除 · 暂不可使用",
  "cinema.hintContinue": "Space / Enter / F / 点击继续 ▸",
  "cinema.hintReveal": "点击或按 Space 显示整句…",

  // === Town Modal Chrome ===
  "townModal.eyebrow": "MORNING MIST TOWN · {{term:sivi}}边镇",
  "townModal.coinsLabel": "{{term:bead-coins}}",
  "townModal.repFallback": "{{term:sivi}}声望",
  "townModal.close": "关闭 (Esc)",
  "townModal.tagPermanent": "永久",
  "townModal.tagConsumable": "消耗",
  "townModal.tagStolen": "失窃赃物",
  "townModal.owned": "已持有",
  "townModal.vipFree": "贵宾免费",
  "townModal.buy": "购置 · {price} {{term:bead-coins}}",
  "townModal.bountyCond": "条件：{hint} · 悬赏 ◈ {coins} {{term:bead-coins}}",
  "townModal.bountyDone": "已结赏",
  "townModal.bountyClaim": "领取 ◈ {coins} {{term:bead-coins}}",
  "townModal.bountyActive": "进行中",
  "townModal.bountyAccept": "揭榜接取",
  "townModal.repDelta": "声望变化：{delta}",
  "townModal.sellIntel": "出货 · +{payout} {{term:bead-coins}}",
  "townModal.emptyIntel":
    "随身暂未持有未售出的密报。可凭{{term:relic-moon-mirror}}在酒馆二楼、望风崖马车旁、府邸屋檐或钟楼俯瞰台刺探，或通过潜入/灌醉托比/通行牌取得。",
  "townModal.fenceLoot": "销赃 · +{coins} {{term:bead-coins}}",
  "townModal.emptyFence":
    "随身暂未携带可销赃的王室器物。执政官府邸二楼陈列柜藏着上等银器。",

  // === Town Panel Titles & Subtitles ===
  "townPanel.shop.blacksmith.title": "山麓铁匠铺 · 乌尔夫",
  "townPanel.shop.blacksmith.sub": "炉火淬剑、祝福引信、剑首配重与披风剑光染色",
  "townPanel.shop.tavern.title": "晨雾酒馆 · 布伦",
  "townPanel.shop.tavern.sub": "热汤麦酒补给、便携酒壶与二楼客房铜钥",
  "townPanel.shop.mage.title": "宫廷法师随行药箱 · 维娜",
  "townPanel.shop.mage.sub": "星穹以太回响魔药与折光星尘擦镜粉",
  "townPanel.shop.blackmarket.title": "酒窖暗渠黑市 · 灰鼠",
  "townPanel.shop.blackmarket.sub": "走私晶瓶、万能细丝匙与暗印",
  "townPanel.bounties.title": "{{term:morning-mist-town}} · 悬赏告示板",
  "townPanel.bounties.sub": "接取王庭招贤、执政官巡检与角落那张银蓝火漆私活",
  "townPanel.intel.manor.title": "执政官府邸 · 官府密档呈报",
  "townPanel.intel.manor.sub": "向书记官奥尔登交还密档：稳步提升{{term:sivi}}声望，换取正规薄酬",
  "townPanel.intel.mage.title": "宫廷法师 · 高价以太密报收购",
  "townPanel.intel.mage.sub": "向维娜私下兜售机密：收购价最高，并额外小幅提升声望 (+2)",
  "townPanel.intel.blackmarket.title": "暗渠黑市 · 匿名密报收购",
  "townPanel.intel.blackmarket.sub": "向黑市掮客灰鼠脱手情报：回报丰厚，但会引来执政官猜忌",
  "townPanel.fence.title": "暗渠黑市 · 赃物销赃",
  "townPanel.fence.sub": "灰鼠专收王室银器与私藏孤品，现金结清但会影响官府声望",

  // === Town Economy / Price Notes / Errors ===
  "town.price.blackmarketDiscount": "黑市暗誉 -20%",
  "town.price.notoriousMarkup": "戒备加价 +20%",
  "town.price.honoredFree": "星勋礼敬 · 免费",
  "town.price.honoredDiscount": "星勋优待 -25%",
  "town.price.trustedDiscount": "贵客礼遇 -15%",
  "town.err.noItem": "商品不存在",
  "town.err.alreadyOwned": "你已经拥有该永久器物",
  "town.err.temperActive": "「精钢淬剑」效果已在身，进门挥剑消耗后再来补淬",
  "town.err.boonFuseActive": "「{{term:item-boon-fuse}}」已在囊中，触发下次祝福抉择后再购",
  "town.err.allBoonsOwned": "已集齐全部 12 项{{term:dew-blessing}}，无需再购置{{term:item-boon-fuse}}。",
  "town.err.boonFuseNoPool": "剩余未拥有祝福已不足以替换，无需再购置{{term:item-boon-fuse}}。",
  "town.err.dyeAlreadyActive": "当前已是该配色，无需重复染色。",
  "town.err.flaskMax": "{{term:item-ale-flask}}已达携带上限（2 壶）",
  "town.err.notEnoughCoins": "{{term:bead-coins}}不足（需要 {price} 枚，当前 {have} 枚）",
  "town.err.noLoot": "未知赃物",
  "town.err.missingLoot": "身上暂无该赃物",
  "town.err.noIntel": "未知情报",
  "town.err.missingIntel": "尚未取得此情报",
  "town.err.soldIntel": "该情报已完成交易",
  "town.err.noBounty": "未知悬赏",
  "town.err.bountyDone": "已完成领赏",
  "town.err.bountyNotActive": "请先在悬赏告示板揭榜接取该委托",
  "town.err.bountyNotReady": "尚未满足委托条件",

  // === Etiquette ===
  "town.etiquette.autoSheathed":
    "进入{{term:sivi}}边镇 · 自动切换为收剑漫步态（双击或长按左键即可拔剑）",
  "town.etiquette.doubleDraw":
    "拔剑出鞘！街坊惊退，{{term:sivi}}哨兵按剑喝止——再挥剑将触发通缉！",
  "town.etiquette.walkHint": "收剑漫步态 · 双击或长按左键拔剑，按 F 与人交谈",
  "town.etiquette.holdDraw":
    "长按拔剑出鞘！路边行人惊呼退避，{{term:sivi}}哨兵进入戒备！",
  "town.etiquette.sheathedCalm": "收剑入鞘 · 街坊气氛恢复平静",

  // === Stealth / Cellar / East Assist ===
  "town.stealth.alarm": "疑心条涨满！书记官惊叫呼卫，执政官府邸立刻拉响戒备！",
  "town.cellar.cleared": "酒窖暗渠蚀苔鼠群已肃清！可回悬赏告示板领赏或向布伦报喜。",
  "town.assist.wonSignet":
    "与{{term:sivi}}勇者三人组并肩击退东坡外溢裂隙魔物！获赏 8 {{term:bead-coins}} · {{term:sivi}}声望 +8 · ✦ 获颁「{{term:relic-sivi-star-signet}}」：最大生命 +1！",
  "town.assist.won":
    "与{{term:sivi}}勇者三人组并肩击退东坡外溢裂隙魔物！获赏 8 {{term:bead-coins}} · {{term:sivi}}声望 +8",

  // === Wanted & Combat ===
  "town.wanted.unitGuard": "{{term:sivi}}盾兵",
  "town.wanted.unitArcher": "屋顶长弓手",
  "town.wanted.unitCaptain": "{{term:sivi}}重剑领队 · 罗兰",
  "town.wanted.unitMage": "{{term:npc-hero-vena}}",
  "town.wanted.lv1":
    "镇东卫兵吹响铜哨！★1 戒备（可向卫兵按 F 赔款 {cost} {{term:bead-coins}}消星，继续挥剑将封街！）",
  "town.wanted.lv2Street": "★★ 全镇封街打烊！屋顶长弓手与{{term:sivi}}盾兵包夹街面！",
  "town.wanted.lv2Guard": "打伤执勤哨兵！★★ 镇长敲响戒严钟，长弓手上屋檐封街！",
  "town.wanted.lv3":
    "★★★ 通缉飙升！酒馆轰开、罗兰与维娜杀出，镇东哨塔「{{term:sivi}}重型巨弩」已上弦激活！",
  "town.wanted.noCase": "当前并无通缉悬案",
  "town.wanted.tooHigh":
    "★★ 以上重案无法直接交涉赔款，请躲入暗渠、退回铁门或正面击退领队！",
  "town.wanted.fineNoCoins": "{{term:bead-coins}}不足（交涉赔款需 {cost} {{term:bead-coins}}）",
  "town.wanted.fineNeedNear": "需靠近执勤{{term:sivi}}卫兵才能交涉赔款",
  "town.wanted.duelWinSignet":
    "望风崖切磋胜出！罗兰收剑拱手：获胜彩头 +{stake} {{term:bead-coins}} · 声望 +8 · ✦ 获颁「{{term:relic-sivi-star-signet}}」！",
  "town.wanted.duelWin":
    "望风崖切磋胜出！罗兰收剑拱手：获胜彩头 +{stake} {{term:bead-coins}} · {{term:sivi}}声望 +8",
  "town.wanted.captainRepelled":
    "重剑领队罗兰单膝点地认输并吹哨罢兵！★★★ 通缉瓦解 · 捡得战利赏金 +8 {{term:bead-coins}}",
  "town.wanted.ballistaBroken":
    "✦ 斩毁镇东哨塔「{{term:sivi}}重型巨弩」！本轮 ★3 通缉不再复射！",
  "town.wanted.ballistaParried":
    "✦ 完美招架回轰重弩巨矢！镇东哨塔「{{term:sivi}}重型巨弩」已被彻底瘫痪！",
  "town.wanted.shieldBlock":
    "{{term:sivi}}塔盾格挡正面轻击！重斩、战技、弹反或绕背破盾！",
  "town.wanted.gateSlam":
    "铁门在身后轰然撞合落锁！追兵与箭矢被彻底隔绝在拉法瑞尔山外。",
  "town.wanted.sewerEvade": "借排水暗渠甩开镇卫眼线，通缉星级已悄然消退！",

  // === West Assassin (Mistveil Shadow) ===
  "town.assassin.disengage": "退回断截旧界碑东侧，{{term:west-assassin}}收刃隐入红枫深雾。",
  "town.assassin.retreatPerfect":
    "「……二十连影斩一刀未漏？雇主给的价码可没算这一出……今日之约作罢。」",
  "town.assassin.retreatClear":
    "「……竟能撑过二十连穿身斩？这单暗契，暂且封刃。」",
  "town.assassin.toastFirst":
    "✦ 熬过二十连穿身斩（格挡 {parries}/20）！无名刺客收刃遁雾 · 获「{{term:relic-assassin-shard}}」+ 20 {{term:bead-coins}}",
  "town.assassin.toastPerfect":
    "✦ 完美二十连弹！{{term:west-assassin}}惊愕退散（已持{{term:relic-assassin-shard}}）",
  "town.assassin.toastClear":
    "✦ 接下二十连穿身斩（格挡 {parries}/20）！无名刺客收刃退入雾中",
  "town.assassin.wakeup":
    "白刃掠雾！你甚至没看清那道黑影的来路……冷汗涔涔地在望风崖栏杆旁惊醒（零损失）",

  // === Town Prompts & Interactions ===
  "town.prompt.openGate": "按 F 推开生锈铁门 · 踏入{{term:morning-mist-town}}",
  "town.prompt.payFine": "按 F 交涉赔款消星（{cost} {{term:bead-coins}}）",
  "town.prompt.talkNpc": "按 F 对话 · {name}",
  "town.prompt.scry": "按 F · {label}",
  "town.prompt.scryNoMirror": "按 S / F · {spot}（尚缺{{term:relic-moon-mirror}}折射）",
  "town.prompt.manholeExt": "按 F 检视 · 巷口铸铁井盖（挥剑重劈砸开或用铁梃撬开）",
  "town.prompt.manholeSewer": "按 F 检视 · 巷口铸铁井盖（上方井盖锁死，需铁梃撬开）",
  "town.prompt.grate": "按 F 检视 · 府邸锈铁栅（T 藤蔓扯开或用铁梃撬开）",
  "town.prompt.portalEnter": "按 F 进入 · {label}",
  "town.prompt.portalReturn": "按 F 返回 · {label}",
  "town.prompt.archiveLocked":
    "按 F 查看 · 执政官密档书桌（需打盹/鸣钟/缚官潜入，或万能匙/通行牌/醉酒暗号/强闯）",
  "town.prompt.vaultLocked":
    "按 F 查看 · 地下密库封存铁箱（需万能匙/通行牌/醉酒暗号/强闯）",
  "town.prompt.landmark": "按 F 查看 · {title}",

  "town.interact.gateOpen": "生锈铁门缓缓敞开，山外温暖的晨风与红枫迎面拂来。",
  "town.interact.curfewTitle": "全镇封街戒严",
  "town.interact.curfewMsg": "戒严钟尚未解除，商贩与店面皆已落锁避险！先脱战消星吧。",
  "town.interact.overlookTitle": "望风钟楼俯瞰台",
  "town.interact.overlookMirror":
    "持「{{term:relic-moon-mirror}}」持续按住 F 或 S / ↓ 蓄满银蓝扇形光束，即可隔空偷听酒馆密谈。",
  "town.interact.overlookNoMirror":
    "从钟楼正好俯瞰整座酒馆庭院，隐约听见先遣队低语……可惜随身尚缺一面能折射星月余光的宝镜（待门内获「{{term:relic-moon-mirror}}」后可隔空偷听）。",
  "town.interact.duelTitle": "望风崖切磋",
  "town.interact.duelMsg": "切磋尚未分出胜负，暂不可经由出入口离场！",
  "town.interact.manholeTitle": "巷口铸铁井盖",
  "town.interact.manholeExtMsg":
    "井盖沉重锁死。挥剑向下劈砍可砸开井口，或向铁匠铺购置锻钢撬铁梃无声撬开。",
  "town.interact.manholeSewerMsg":
    "上方巷口铸铁井盖仍处于锁死状态，需由地面砸开或持锻钢撬铁梃撬开。",
  "town.interact.grateTitle": "府邸地底锈铁栅",
  "town.interact.grateMsg":
    "铁栅锈死在暗渠与密库之间。按 T 用微光藤蔓硬生生扯断，或使用锻钢撬铁梃潜入。",
  "town.interact.archiveTitle": "执政官二楼密档室",
  "town.interact.archiveGain":
    "趁机翻检红木档案抽屉——同时抄录了{{term:intel-manor-tariff}}与{{term:intel-vanguard-route}}！",
  "town.interact.archiveGainLedgerOnly":
    "趁机翻检红木档案抽屉——抄录了{{term:intel-manor-tariff}}！",
  "town.interact.archiveGainRouteOnly":
    "趁机翻检红木档案抽屉——补抄了{{term:intel-vanguard-route}}！",
  "town.interact.archiveDone": "红木密档柜里的关税暗账与先遣密笺已被你收齐。",
  "town.interact.archiveBlocked":
    "书记官奥尔登正紧盯书案！可待他打盹、上楼敲响铜钟引开、隔窗用 T 藤蔓束缚，或凭万能匙/通行牌/醉酒暗号/强闯打开。",
  "town.interact.silverGain":
    "顺手牵羊摸走了「{{term:loot-royal-silverware}}」！可去暗渠黑市向灰鼠高价销赃。",
  "town.interact.silverDone": "银器陈列柜已经被搬空了。",
  "town.interact.vaultGain":
    "开启沉重铜锁铁箱——在夹层摸到了{{term:intel-dragon-edict}}与{{term:intel-vanguard-route}}！",
  "town.interact.vaultGainEdictOnly":
    "开启沉重铜锁铁箱——在夹层摸到了{{term:intel-dragon-edict}}！",
  "town.interact.vaultGainRouteOnly":
    "开启沉重铜锁铁箱——在夹层补获了{{term:intel-vanguard-route}}！",
  "town.interact.vaultDone": "铁箱中的{{term:intel-dragon-edict}}已被你收好。",
  "town.interact.vaultBlocked":
    "铁箱挂着双环王庭暗锁，需万能匙、修钟通行牌、灌醉托比拿暗号、贵客声望(≥10)或强闯镇压守卫破锁。",
  "town.interact.innRestFirst":
    "用客栈铜钥打开客房并整备一番（生命与光能全满），顺手从抽屉角捡到先遣队落下的 2 枚{{term:bead-coins}}与暗号手记！",
  "town.interact.innRest":
    "用「{{term:item-inn-key}}」在灯桌旁略作整备，生命与光能已恢复全满。",
  "town.interact.innLockedFirst":
    "你在书案抽屉角翻到先遣队落下的 2 枚{{term:bead-coins}}与暗号手记！若想在二楼客房歇息回满，需向酒馆老板布伦购置「{{term:item-inn-key}}」。",
  "town.interact.innLocked":
    "靠窗书案旁的客房门锁着——需向一楼酒馆老板布伦购置「{{term:item-inn-key}}」后，方可在此免费整备回满。",
  "town.interact.sewerStashFirst":
    "拨开潮湿石砖后的生锈铁盒，翻出走私客留下的 5 枚玻璃{{term:bead-coins}}！",
  "town.interact.sewerStashDone": "东段排水渠暗格铁盒已经空空如也。",
  "town.interact.bellRung":
    "「咚——！」百年古钟鸣响，金橙音波震散全镇薄雾，奥尔登书记官也探头观望（潜入零疑心空窗开启 22 秒）！",

  // === Main.ts Town & Sky-Gate Toasts / World Prompts ===
  "town.toast.mirrorGot":
    "已获得关键信物「{{term:relic-moon-mirror}}」（暂封）· 塞蕾娜已隐去身形",
  "town.toast.scryDone":
    "{{term:relic-moon-mirror}}隔空刺探完毕 · 新密报已收入行囊，可前往暗渠黑市或府邸出售。",
  "town.toast.shopCurfew":
    "全镇封街戒严中，正店暂闭打烊！请先脱战消星或前往暗渠黑市。",
  "town.toast.fineWaived":
    "凭借「{{term:relic-sivi-star-signet}}」豁免罚金，★1 哨所戒备已解除！",
  "town.toast.finePaid":
    "向{{term:sivi}}卫兵交涉赔款 {paid} {{term:bead-coins}}，★1 戒备已解除。",
  "town.toast.beerNeedCoins":
    "请托比喝晨雾黑啤需要 4 枚{{term:bead-coins}}（当前 {have} 枚）",
  "town.toast.tobyBribed":
    "托比豪饮两大杯黑麦啤，醉醺醺交出了{{term:intel-vanguard-route}}与府邸密库暗锁暗号！",
  "town.toast.bellPass":
    "执政官瓦伦丁授予「修钟通行牌」：府邸二楼与钟楼区域对你免疑敞开！",
  "town.toast.innRested": "在晨雾酒馆二楼暖屋小憩片刻，生命与{{term:light-energy}}全满。",
  "town.toast.duelStart": "望风崖切磋开始！与{{term:sivi}}重剑队长罗兰点到即止一决高下！",
  "town.toast.duelWantedBlocked":
    "镇上戒备未解（★通缉中）！先交涉赔款或甩开追兵消星，罗兰才愿同上望风崖切磋。",
  "town.toast.stanceHonestSignet":
    "已如实呈报星穹实情（声望 +6），东坡立起{{term:sivi}}勘探旗 · ✦ 获颁「{{term:relic-sivi-star-signet}}」！",
  "town.toast.stanceHonest":
    "已如实呈报星穹实情（{{term:sivi}}声望 +6），东坡立起{{term:sivi}}蓝银勘探旗。",
  "town.toast.stanceConceal":
    "你选择守口如瓶，仅称门后皆为百年冷雾（声望不变）。",
  "town.toast.stanceMisdirect":
    "祸水东引宣称门内皆是极渊魔族（声望 -4）：{{term:sivi}}哨所转入戒备封山。",
  "town.toast.bellSwing": "「咚——！」望风钟楼大铜钟鸣响，音波震荡全镇。",
  "town.toast.bellWave": "「咚——！」剑气遥击望风钟楼大铜钟，音波震荡全镇。",
  "town.toast.manholeSmash": "一剑劈开巷口铸铁井盖！按 F 或跨入井口可直接跃入地下暗渠。",
  "town.toast.manholeNeedHeavy": "铸铁井盖纹丝不动——需用重斩/下劈或撬铁梃！",
  "town.toast.grateYank": "微光藤蔓扯断府邸地底锈铁栅！按 F 可跃入排水暗渠。",
  "town.toast.manholeJump": "纵身跃入开启的巷口井洞 · 落入排水暗渠！",
  "town.toast.exploreAllSignet":
    "✦ {{term:morning-mist-town}}六区踏破 (6/6 · 含暗渠，不含西侧禁行断道)！获赏 5 {{term:bead-coins}} · {{term:sivi}}声望 +5 · 获颁「{{term:relic-sivi-star-signet}}」！",
  "town.toast.exploreAll":
    "✦ {{term:morning-mist-town}}六区踏破 (6/6 · 含暗渠，不含西侧禁行断道)！获赏 5 {{term:bead-coins}} · {{term:sivi}}声望 +5",
  "town.toast.surveyFlag":
    "{{term:sivi}}北境蓝银勘探旗：执政官已按你的如实密报记录星穹实情，暂缓盲目发兵。",
  "town.toast.warningOrb":
    "震碎「双倍预警结界法球」：截断{{term:sivi}}先遣警讯并夺回 20 {{term:light-energy}}与一层露盾！",
  "town.toast.missingMirror":
    "{spot}：可借「{{term:relic-moon-mirror}}」捕捉此处残影密谈……（需先取得{{term:relic-moon-mirror}}）",
  "town.toast.eastAssistSignet":
    "东坡外溢裂隙虫肃清！获赏 {coins} {{term:bead-coins}} · {{term:sivi}}声望 +{rep} · ✦ 获颁「{{term:relic-sivi-star-signet}}」：最大生命 +1！",
  "town.toast.eastAssist":
    "东坡外溢裂隙虫肃清！先遣队致谢并赠予 {coins} {{term:bead-coins}} · {{term:sivi}}声望 +{rep}",
  "town.toast.bailoutPaid":
    "不敌{{term:sivi}}守军，被押出铁门并缴付保释金 {paid} {{term:bead-coins}}（保留全部旅途进度）。",
  "town.toast.bailoutFree":
    "不敌{{term:sivi}}守军，被押出铁门暂歇（凭借星徽免缴保释金 · 保留全部进度）。",
  "town.toast.bailoutBroke":
    "不敌{{term:sivi}}守军，被押出铁门暂歇（身无余{{term:bead-coins}} · 保留全部旅途进度）。",
  "town.toast.cellarRescue":
    "在昏暗处失去意识……镇上旅人将你搀回门廊暂歇（零损失 · 保留全部旅途进度）。",
  "town.toast.duelLost":
    "望风崖切磋惜败！罗兰收剑扶你起身（零损失，随时可再战）。",
  "town.rumor.wanted3":
    "镇上传言：先遣队长罗兰前阵子亲自破门封街，连宫廷法师维娜都出了手。",
  "town.rumor.bell":
    "镇上传言：望风钟楼那口百年大铜钟日前忽然自鸣，执政官府邸正打听是谁登顶试音。",
  "town.rumor.sewer":
    "镇上传言：夜里总有人影从巷口铁井与东坡排洪暗口进出，灰鼠黑市的木栈台热闹得很。",
  "town.rumor.outland":
    "镇上传言：山门深处传来极渊锻火熄灭的余震，老铁匠乌尔夫整夜守着炉台打听门内动静。",
  "town.rumor.mirror":
    "镇上传言：望风崖王室马车与酒馆二楼南窗近来常掠过一缕银蓝月影，车夫以为是星穹回光。",
  "town.rumor.vanguard":
    "镇上传言：晨雾酒馆角落那三位西维先遣骑士只是前哨，大部队仪仗还在西维大公路上慢行。",
  "town.rumor.kitchen":
    "镇上传言：酒馆后厨活板门直通排水暗渠，东坡矮灌木后头其实还藏着一处无人把守的排洪暗口。",
  "town.toast.purchased": "已购置「{name}」",
  "town.toast.bountyAccepted": "已揭榜接取「{title}」",
  "town.toast.bountyClaimedSignet":
    "已结赏「{title}」(+{coins} {{term:bead-coins}}) · ✦ 获颁「{{term:relic-sivi-star-signet}}」：最大生命 +1！",
  "town.toast.bountyClaimed": "已结赏「{title}」(+{coins} {{term:bead-coins}})",
  "town.toast.intelSoldSignet":
    "已向{buyer}交割{title}(+{payout} {{term:bead-coins}}) · ✦ 获颁「{{term:relic-sivi-star-signet}}」：最大生命 +1！",
  "town.toast.intelSold": "已向{buyer}交割{title}(+{payout} {{term:bead-coins}})",
  "town.toast.lootFenced": "已向灰鼠销赃「{title}」(+{payout} {{term:bead-coins}})",
  "town.buyer.manor": "执政官府邸",
  "town.buyer.mage": "宫廷法师维娜",
  "town.buyer.blackmarket": "暗渠黑市",

  // === Elven Sky-Gate World Prompts ===
  "elvenGate.promptAstrolabe": "F · 查验星盘昇空仪（封停中）",
  "elvenGate.promptWaystone": "F · 仰望垂星界关",
  "elvenGate.promptSurveyFlag": "F · 查验{{term:sivi}}北境勘探旗",
};
