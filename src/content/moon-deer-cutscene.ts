import { localizeText } from "../i18n/localized-content.ts";
import { activeSynergies } from "../boons.ts";
import { localizeDialogue, type DialogueMood, type DialogueNode } from "../dialogue.ts";
import { ELVEN_SKY_GATE } from "../elven-gate.ts";
import { getLocale, usesChineseSource } from "../i18n/index.ts";
import type { Save } from "../state.ts";
import {
  analyzePlayerDeedsEn,
  buildMoonDeerScriptEn,
} from "./moon-deer-cutscene-en.ts";

export const MOON_PRINCESS_NAME = "月之王女 · 塞蕾娜";
export const MOON_PRINCESS_TITLE = "星穹王室次女 · 月之鹿远程化身";

export const MOON_MIRROR_ITEM = {
  id: "moon-mirror",
  name: "月之镜",
  statusLabel: "暂封 · 不可使用",
  subtitle: "星穹王庭启关信物之一",
  summary:
    "月之王女塞蕾娜悄悄掰下赠予你的银月残镜。镜面流转冷月微光，需待未来集齐其余信物并解除《星穹敕令 · 封关律》后方能于星盘昇空仪启用。",
} as const;

export const MOON_DEER_LOG_ENTRY =
  "垂星界关 · 月之鹿：首次登临星盘昇空仪时遭月之王女塞蕾娜的灵鹿投影以月环硬控。她抱怨过艾蕾诺亚后邀你他日登上精灵王庭，并掷下一片暂封的「月之镜」，随即因察觉姐姐靠近慌张退散。";

/** Trigger once when the player first lands on the Elven Sky-Gate summit astrolabe terrace (y = 160). */
export function shouldTriggerMoonDeerCutscene(
  save: Pick<Save, "moonDeerMet"> & Partial<Pick<Save, "moonMirror">>,
  x: number,
  y: number,
  onGround: boolean,
): boolean {
  if (save.moonDeerMet || save.moonMirror) return false;
  if (!onGround) return false;
  return (
    Math.abs(x - ELVEN_SKY_GATE.x) <= 215 &&
    Math.abs(y - ELVEN_SKY_GATE.platformY) <= 18
  );
}

export interface PlayerDeedInsight {
  featId:
    | "elenora-and-morga"
    | "elenora"
    | "morga"
    | "outland-fled"
    | "final-cleared"
    | "elf-legion"
    | "rift-witch"
    | "rift-duo"
    | "mirror-boss"
    | "ancient-automatons"
    | "rift-hunters"
    | "sivi-default";
  featMood: DialogueMood;
  featText: string;
  habitId:
    | "bead-squirrel"
    | "prism-perfectionist"
    | "wind-poet"
    | "town-wanderer"
    | "rafaerel-note"
    | "stone-keeper"
    | "prism-skipper";
  habitMood: DialogueMood;
  habitText: string;
  styleId:
    | "challenge-masochist"
    | "boon-lantern-tree"
    | "sharp-duelist"
    | "scrappy-survivor"
    | "leisure-stroller"
    | "hasty-runner"
    | "bare-handed";
  styleMood: DialogueMood;
  styleText: string;
}

/**
 * Derive Serena's three-beat qualitative roast from the player's save state
 * (strictly diegetic prose: zero Arabic digits and zero meta/UI jargon).
 */
export function analyzePlayerDeeds(save: Partial<Save>): PlayerDeedInsight {
  const locale = getLocale();
  const insight = usesChineseSource(locale)
    ? analyzePlayerDeedsZh(save)
    : analyzePlayerDeedsEn(save);
  return {
    ...insight,
    featText: localizeText(insight.featText, locale),
    habitText: localizeText(insight.habitText, locale),
    styleText: localizeText(insight.styleText, locale),
  };
}

function analyzePlayerDeedsZh(save: Partial<Save>): PlayerDeedInsight {
  const bestiary = save.bestiary ?? {};
  const cleared = save.clearedBosses ?? [];
  const boons = save.boons ?? [];
  const beads = save.beads ?? [];
  const lenses = save.lenses ?? [];
  const trials = save.trials ?? [];
  const stones = save.stones ?? [];
  const logs = save.logs ?? [];
  const grades = Object.values(save.bestGrades ?? {});
  const elapsed = save.elapsed ?? 0;

  const metElenora = (bestiary["boss:elf-princess"] ?? 0) > 0;
  const sealedMorga = save.outlandSeal === true;
  const enteredOutland =
    save.outlandVisited === true ||
    (bestiary["elite:abyss-halberdier"] ?? 0) > 0 ||
    (bestiary["elite:abyss-imp"] ?? 0) > 0 ||
    (bestiary["elite:abyss-arbalest"] ?? 0) > 0 ||
    (bestiary["elite:abyss-brute"] ?? 0) > 0 ||
    (bestiary["elite:abyss-forgemaster"] ?? 0) > 0;

  // ── 1. Major Feats & Faction Encounters ──────────────────────────────────
  let featId: PlayerDeedInsight["featId"];
  let featMood: DialogueMood;
  let featText: string;

  if (metElenora && sealedMorga) {
    featId = "elenora-and-morga";
    featMood = "tsundere";
    featText =
      "……等等？！你剑穗上居然同时沾着我那死板姐姐的星辉剑痕，连地底下吵得人耳膜发痛的铸炉锤音也让你按停了？！虽说姐姐巡庭时守着界约，没把王城里那件「宝具」带下来，也压着性子没放足以掀翻花庭的「超位级魔法」——可你能先后应付莫尔加和全神贯注动剑的姐姐，这笔账可够本殿下回王城笑上好一阵子了！";
  } else if (metElenora) {
    featId = "elenora";
    featMood = "tsundere";
    featText =
      "……等等？！你剑穗上怎么沾着我那死板姐姐的星辉剑痕？你竟然真跟艾蕾诺亚动过手，还能全须全尾地站在这儿？！……哦对，差点忘了，姐姐恪守什么破界约，下山巡庭向来只带制式细剑，既没把镇在王城的那件「宝具」带出来，也生怕把你们这片破树冠轰塌、连一丁点「超位级魔法」都没敢起手——不过就算那样，能在双槽魔剑术里赢过她，你也够吓人的了！";
  } else if (sealedMorga) {
    featId = "morga";
    featMood = "tsundere";
    featText =
      "……咦？刚才碎镜桥底下吵得我耳朵直疼的极渊打铁声突然歇了——合着就是你这个浑身冒露水的小家伙干的好事？！";
  } else if (enteredOutland) {
    featId = "outland-fled";
    featMood = "mocking";
    featText =
      "呵……镜面里照出来啦！你刚刚在碎镜长桥底下把那扇黑漆漆的极渊裂隙门撕得大开、吵醒了整窝魔王先遣军——结果铸主莫尔加还活蹦乱跳的，你就先溜上来吹风啦？";
  } else if (cleared.includes("final")) {
    featId = "final-cleared";
    featMood = "tsundere";
    featText =
      "……慢着？！你竟然连终幕花庭那位守门老古董都放倒了、清晨都叫你闹醒了，才慢悠悠想起来爬本殿下这座界关？真把星穹边界当散步消食的后花园啦？！";
  } else if (
    (bestiary["elite:elf-shield"] ?? 0) > 0 ||
    (bestiary["elite:elf-archer"] ?? 0) > 0 ||
    (bestiary["elite:elf-chanter"] ?? 0) > 0 ||
    (bestiary["elite:elf-blade"] ?? 0) > 0
  ) {
    featId = "elf-legion";
    featMood = "mocking";
    featText =
      "哈！胆子真够肥的啊——我那姐姐派驻在风铃树冠站岗的高庭巡卫，居然让你顺手揍得东倒西歪！要是让她看见自家银盾卫队狼狈的模样，非气得把晨星剑鞘捏裂不可！";
  } else if ((bestiary["elite:rift-witch"] ?? 0) > 0) {
    featId = "rift-witch";
    featMood = "smug";
    featText =
      "哦哟？外域那个整天披着六角晶盾念爆裂魔法的疯丫头「莎慕」，竟然也叫你从半空掀翻啦？她平时那股嚣张劲儿，这下总算吃瘪了！";
  } else if (
    (bestiary["elite:rift-sword"] ?? 0) > 0 ||
    (bestiary["elite:rift-saber"] ?? 0) > 0
  ) {
    featId = "rift-duo";
    featMood = "mocking";
    featText =
      "嗯？你靴底还沾着魔王手下那对暗渊剑客刀客的鬼炎灰呢——碎镜长桥上装模作样的双煞「维尔」跟「鸦影」，原来就是被你踢碎架势赶跑的？";
  } else if (cleared.includes("mirror")) {
    featId = "mirror-boss";
    featMood = "smug";
    featText =
      "刚在那边镜坛把破镜守卫的两层琉璃盾砸得稀碎，转头就踩着上升风摸上本殿下的星盘——怎么，手心里的剑风还热乎着呢？";
  } else if (
    (bestiary["elite:frost-warden"] ?? 0) > 0 ||
    (bestiary["elite:chime-sylph"] ?? 0) > 0 ||
    (bestiary["elite:prism-weaver"] ?? 0) > 0
  ) {
    featId = "ancient-automatons";
    featMood = "mocking";
    featText =
      "好家伙，连旧园丁留在庭园里的老古董护园机偶都没逃过你的毒手——拆起前代遗产来倒是半点都不手软嘛！";
  } else if (
    (bestiary["elite:thunder"] ?? 0) > 0 ||
    (bestiary["elite:lotus"] ?? 0) > 0 ||
    (bestiary["elite:knight"] ?? 0) > 0
  ) {
    featId = "rift-hunters";
    featMood = "smug";
    featText =
      "咦？连那群从裂隙钻进来的高傲巡猎者都在你手下栽过跟头？真亏你提着盏小灯剑也能把他们逼退。";
  } else {
    featId = "sivi-default";
    featMood = "mocking";
    featText =
      "该不会又是山下那个叫什么『西维王国』派来偷龙蛋的傻瓜探子吧？哼，听说那帮勇者还在山外官道上慢吞吞爬呢，怎么先冒出来个更寒酸的？";
  }

  // ── 2. Exploration & Collection Habits ───────────────────────────────────
  let habitId: PlayerDeedInsight["habitId"];
  let habitMood: DialogueMood;
  let habitText: string;

  const highTownActivity =
    save.town?.westAssassinDefeated === true ||
    (save.town?.westAssassinEncounters ?? 0) > 0 ||
    (!!save.town?.gateOpened &&
      ((save.town?.wantedPeak ?? 0) >= 2 ||
        save.town?.rolandDuelWon ||
        save.town?.captainRepelled ||
        save.town?.eastSlopeDefended ||
        save.town?.tobyDrunk ||
        (save.town?.stolenLoot?.length ?? 0) > 0 ||
        (save.town?.intelStance !== undefined && save.town.intelStance !== "none")));

  if (highTownActivity) {
    habitId = "town-wanderer";
    const chaos =
      (save.town?.wantedPeak ?? 0) >= 3 ||
      save.town?.captainRepelled === true ||
      save.town?.rolandDuelWon === true;
    habitMood = save.town?.westAssassinDefeated
      ? "tsundere"
      : (save.town?.westAssassinEncounters ?? 0) > 0
        ? "mocking"
        : chaos
          ? "smug"
          : "mocking";
    const slammedGate = (save.town?.gateSlams ?? 0) > 0;
    if (save.town?.westAssassinDefeated) {
      habitText =
        "……等等？！我这面王室月镜往拉法瑞尔山西边古道一照，怎么全是乱码似的灰雾啊？！（大概……？）咳，大概是本源大陆哪个藏头露尾的大人物花大价钱买断的遮蔽暗契吧——或者说不定是哪位嫌往西边继续修路太麻烦的家伙顺手雇了个疯子堵路？……可你居然真把那疯子的二十连穿身斩都接下来了？！";
    } else if ((save.town?.westAssassinEncounters ?? 0) > 0) {
      habitText =
        "噗嗤——我这面王室月镜往西边古道一照全是遮蔽因果的灰雾（大概……？），唯独清清楚楚照出你被一团黑影刷刷二十连斩送回了望风崖！大概是本源大陆哪路大人物雇来堵路的清道夫吧——谁叫你非要往雾尽头钻呢！";
    } else if (chaos && slammedGate) {
      habitText =
        "……等等！你居然在山脚西维驿镇闹到满城戒严，还拔剑跟那个背阔剑的勇者小队长干了一架、最后把生锈铁门咣当一关溜回来啦？！太、太有意思了，真不愧是我看上的闯关笨蛋！";
    } else if (save.town?.eastSlopeDefended) {
      habitText =
        "哇哦！你跑出山门非但没吃瘪，竟然还跟那三个西维先遣笨蛋一块儿把东坡外溢裂隙虫扫平了？连那张毒舌小嘴维娜都对你刮目相看了呢！";
    } else if (save.town?.tobyDrunk || (save.town?.stolenLoot?.length ?? 0) > 0) {
      habitText =
        "啧啧啧，拿烈性黑啤灌醉人家小游侠套秘密、顺手还把执政官二楼王室镀银茶器摸进怀里——你比本王女还像个不守规矩的小坏蛋呢！";
    } else if (chaos) {
      habitText =
        "……等等！你居然在山脚西维驿镇闹到满城戒严，还敢当街拔剑跟那个背阔剑的勇者小队长硬碰硬过招？！太、太有意思了，真不愧是我看上的闯关笨蛋！";
    } else {
      habitText =
        "我可都从月镜里瞧见了！你在山脚边镇又是撞钟又是递交三向情报照会，把执政官跟先遣组牵着鼻子走——真不愧是我看上的小机灵鬼。";
    }
  } else if (beads.length >= 45) {
    habitId = "bead-squirrel";
    habitMood = "mocking";
    habitText =
      "再瞧瞧你那鼓囊囊的衣兜——走一步叮当乱响，塞满了一大把清晨玻璃珠！你是来闯高庭界关的，还是沿着枝干偷攒过冬亮片的小松鼠啊？";
  } else if (lenses.length >= 12) {
    habitId = "prism-perfectionist";
    habitMood = "smug";
    habitText =
      "还有你沿途那股较真劲儿……一座座花园走过来，把指路棱镜点得亮如白昼，强迫症得都快赶上那个已故的老古董园丁了！";
  } else if (trials.filter((t) => t.startsWith("seal-")).length >= 2) {
    habitId = "wind-poet";
    habitMood = "mocking";
    habitText =
      "怀里竟然还仔细收着好几枚「风语玻璃签」……风铃与玻璃风花倒是一个不落地耍了个遍，都火烧眉毛了还这般闲情逸致？";
  } else if (
    save.town?.gateOpened &&
    (save.town?.bellRung || (save.town?.talkedNpcs?.length ?? 0) >= 2)
  ) {
    habitId = "town-wanderer";
    habitMood = "mocking";
    habitText =
      "……慢着，你鞋底沾的红枫叶碎片是怎么回事？趁着门外没人注意，偷摸推开山脚那扇生锈铁门溜去西维边镇撞钟逛酒馆啦？倒挺会找乐子嘛！";
  } else if (
    logs.some(
      (l) =>
        l.includes("拉法瑞尔山前残笺") ||
        l.includes("note.rafaerel") ||
        l.includes("Mount Rafael"),
    )
  ) {
    habitId = "rafaerel-note";
    habitMood = "smug";
    habitText =
      "靴底还粘着拉法瑞尔山前那张褪色残笺的草屑呢——原来你早就在门廊偷听过「西维勇者要借龙门」的风声，这会儿揣着明白装糊涂呀？";
  } else if (stones.length >= 2) {
    habitId = "stone-keeper";
    habitMood = "smug";
    habitText =
      "沿途那些沉睡的老石碑也被你顺手一一唤醒，一路替旧园丁擦拭微光……倒挺像个规矩得过头的乖孩子。";
  } else {
    habitId = "prism-skipper";
    habitMood = "mocking";
    habitText =
      "一路上连几盏指路的晨露棱镜都懒得多点几座，闷着头一味往风铃云端钻……你眼里除了高处就没半点别的风景了吗？";
  }

  // ── 3. Combat Temperament & Build ────────────────────────────────────────
  let styleId: PlayerDeedInsight["styleId"];
  let styleMood: DialogueMood;
  let styleText: string;

  const sCount = grades.filter((g) => g === "S").length;
  const bCount = grades.filter((g) => g === "B").length;

  if (save.difficulty === "challenge") {
    styleId = "challenge-masochist";
    styleMood = "mocking";
    styleText =
      "最叫本殿下好笑的是——明明有平缓的微风路可走，你偏要把界碑拨去最凶险狂躁的苦境死磕！骨子里就是个专门找苦吃的剑痴吧？";
  } else if (boons.length >= 4 || activeSynergies(boons).length >= 1) {
    styleId = "boon-lantern-tree";
    styleMood = "mocking";
    styleText =
      "再看你身上叠得一层又一层的晨露祝福与共鸣流光……叮铃哐啷亮得活像挂满琉璃盏的节庆花架！怎么，生怕云端巡卫看不见你那张脸吗？";
  } else if (sCount >= 2) {
    styleId = "sharp-duelist";
    styleMood = "tsundere";
    styleText =
      "……唔，虽然嘴上不想夸你，但你刚才破那几道藤蔓封阵实在砍得忒干脆了，连衣角都没怎么沾灰——难怪浑身透着股不服管的尖刺劲儿！";
  } else if (bCount >= 2 && sCount === 0) {
    styleId = "scrappy-survivor";
    styleMood = "mocking";
    styleText =
      "噗嗤……你在底下面对着那几道藤蔓围攻可没少挨闷棍吧？连斗篷下摆都被荆棘扯出了毛边，居然还咬着牙一声不吭爬上来啦？";
  } else if (elapsed >= 22 * 60_000) {
    styleId = "leisure-stroller";
    styleMood = "smug";
    styleText =
      "从推开拉法瑞尔山前铁门到现在，你磨磨蹭蹭晃悠了这么久，真把这片六园当自家晒太阳的后院逛呐？";
  } else if (elapsed > 0 && elapsed <= 7 * 60_000 && cleared.length >= 2) {
    styleId = "hasty-runner";
    styleMood = "smug";
    styleText =
      "一路风风火火、片刻不停地从山门口直冲上风铃树冠——赶得这么急躁，莫非云层之上真有谁等着赴约不成？";
  } else {
    styleId = "bare-handed";
    styleMood = "mocking";
    styleText =
      "身上干干净净连像样的晨露祝福都没借几道，就敢提着一把素剑来撞王庭星盘……你是真狂傲呢，还是压根没长心眼？";
  }

  return {
    featId,
    featMood,
    featText,
    habitId,
    habitMood,
    habitText,
    styleId,
    styleMood,
    styleText,
  };
}

/** Build Moon Princess Serena's omniscient 3-beat progressive script. */
export function buildMoonDeerScript(save: Partial<Save>): DialogueNode[] {
  const locale = getLocale();
  if (!usesChineseSource(locale)) return localizeDialogue(buildMoonDeerScriptEn(save), locale);
  const insight = analyzePlayerDeedsZh(save);

  return localizeDialogue([
    {
      id: "complain-1",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "annoyed",
      cue: "bind",
      text: "啧——总算有人踩上这破台子了！艾蕾诺亚那个死板姐姐，天天板着脸念什么《星穹敕令》，把整座星盘锁得跟铁棺材似的，害得本殿下连偷偷溜下去听风铃都办不到！",
      nextId: "complain-2",
    },
    {
      id: "complain-2",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "annoyed",
      cue: "complain",
      text: "整天不是端着她那把晨星破剑巡逻，就是在云顶摆出一副「王室威严不容亵渎」的石像脸……整个王庭都快让她闷发霉了！",
      nextId: "mock-1",
    },
    {
      id: "mock-1",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "smug",
      cue: "mock",
      text: "……喂，底下那个被我一发月环定成木头桩的小家伙，你连躲都不带躲一下的？浑身沾满晨露泥点子，提着盏小灯剑就敢乘王庭星屑气流乱闯——",
      nextId: "mirror-scan",
    },
    {
      id: "mirror-scan",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "smug",
      cue: "mirror-scan",
      text: "别瞪着那双眼睛怀疑呀——只要月光和微风掠过拉法瑞尔山后，你在底下干过的每一件破事，全都清清楚楚映在本殿下的「月之镜」里！",
      nextId: "deed-feat",
    },
    {
      id: "deed-feat",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: insight.featMood,
      cue: "interest",
      text: insight.featText,
      nextId: "deed-habit",
    },
    {
      id: "deed-habit",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: insight.habitMood,
      cue: "mock",
      text: insight.habitText,
      nextId: "deed-style",
    },
    {
      id: "deed-style",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: insight.styleMood,
      cue: "mock",
      text: insight.styleText,
      choices: [
        {
          id: "choice-glare",
          label: "（握紧灯剑，冷眼回望月之鹿）",
          hint: "沉默对峙",
          nextId: "reply-glare",
        },
        {
          id: "choice-point",
          label: "（仰头指了指上方封停的底部关口）",
          hint: "示意登天",
          nextId: "reply-point",
        },
      ],
    },
    {
      id: "reply-glare",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "smug",
      cue: "mock",
      text: "呵……被本殿下的银月环捆着，还敢拿那种眼神瞪过来？胆子倒是不小嘛！",
      nextId: "tsundere-flip",
    },
    {
      id: "reply-point",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "smug",
      cue: "interest",
      text: "哦？原来是冲着云层上面那座王城关口来的嘛——哼，算你这瞎闯的小家伙还有点眼光！",
      nextId: "tsundere-flip",
    },
    {
      id: "tsundere-flip",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "tsundere",
      cue: "interest",
      text: "……切，真没劲。先说清楚啊，本殿下可不是看上你了！只是难得见到一个不像那些油腻凡界使者、身上居然带着旧园丁微光的怪人，放着不管实在太无聊了。",
      nextId: "invite-mirror",
    },
    {
      id: "invite-mirror",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "tsundere",
      cue: "bestow-mirror",
      text: "听好了，如果你真有本事一路活到把这座闷死人的界关撬开——就上来星穹王庭找本殿下玩吧。接稳了，别弄脏！",
      nextId: "mirror-warning",
    },
    {
      id: "mirror-warning",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "smug",
      cue: "mock",
      text: "这片「月之镜」可是日后重开云上通路的信物之一——虽然现在还缺别的东西、星盘也还封着，你拿着暂时也用不了！但要是敢弄丢，我非把你冻成风铃挂在树梢上！",
      nextId: "sister-panic",
    },
    {
      id: "sister-panic",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "panicked",
      cue: "sister-warn",
      text: "——糟、糟了！！不好，我感觉到姐姐的星辉探过来了！她要是发现我偷偷往界关下面投化身、还顺手把王室月镜抛出去，非罚我抄一百遍《封关律》不可！",
      nextId: "vanish-line",
    },
    {
      id: "vanish-line",
      speaker: MOON_PRINCESS_NAME,
      title: MOON_PRINCESS_TITLE,
      mood: "panicked",
      cue: "vanish",
      text: "记住了，今天上面什么都没发生！本殿下先溜了——你可别死在半路上啊，笨蛋！",
      nextId: null,
    },
  ], locale);
}

/** Reactive SVG portrait of Moon Princess Serena's silver-blue Lunar-Stag projection. */
export function serenaPortraitSvg(mood: DialogueMood): string {
  const glow =
    mood === "panicked"
      ? "#ffaad8"
      : mood === "tsundere"
        ? "#b6e8ff"
        : mood === "annoyed"
          ? "#8dc8ff"
          : "#9ae4ff";

  const eyes =
    mood === "annoyed"
      ? `<line x1="53" y1="68" x2="62" y2="71" stroke="#eef9ff" stroke-width="2" stroke-linecap="round"/>
         <line x1="79" y1="68" x2="70" y2="71" stroke="#eef9ff" stroke-width="2" stroke-linecap="round"/>
         <circle cx="57" cy="74" r="2.2" fill="#e6f9ff"/>
         <circle cx="75" cy="74" r="2.2" fill="#e6f9ff"/>`
      : mood === "smug" || mood === "mocking"
        ? `<path d="M52 72Q58 68 62 72" fill="none" stroke="#eef9ff" stroke-width="1.9" stroke-linecap="round"/>
           <path d="M70 72Q74 68 80 72" fill="none" stroke="#eef9ff" stroke-width="1.9" stroke-linecap="round"/>
           <circle cx="58" cy="74" r="2.4" fill="#9cf5ff"/>
           <circle cx="74" cy="74" r="2.4" fill="#9cf5ff"/>`
        : mood === "tsundere"
          ? `<line x1="52" y1="71" x2="61" y2="69" stroke="#eef9ff" stroke-width="1.9" stroke-linecap="round"/>
             <line x1="80" y1="71" x2="71" y2="69" stroke="#eef9ff" stroke-width="1.9" stroke-linecap="round"/>
             <circle cx="55" cy="74" r="2.3" fill="#ffffff"/>
             <circle cx="73" cy="74" r="2.3" fill="#ffffff"/>
             <ellipse cx="52" cy="80" rx="5.5" ry="2.4" fill="#ff9bd2" opacity=".48"/>
             <ellipse cx="80" cy="80" rx="5.5" ry="2.4" fill="#ff9bd2" opacity=".48"/>`
          : `<circle cx="57" cy="73" r="3.4" fill="#ffffff" stroke="#8cd6ff" stroke-width="1.2"/>
             <circle cx="75" cy="73" r="3.4" fill="#ffffff" stroke="#8cd6ff" stroke-width="1.2"/>
             <circle cx="57" cy="73" r="1.4" fill="#1b395e"/>
             <circle cx="75" cy="73" r="1.4" fill="#1b395e"/>
             <path d="M90 58Q94 64 90 68Q86 64 90 58Z" fill="#a8e8ff"/>`;

  const mouth =
    mood === "annoyed"
      ? `<path d="M62 85Q66 82 70 85" fill="none" stroke="#d8f2ff" stroke-width="1.6" stroke-linecap="round"/>`
      : mood === "smug" || mood === "mocking"
        ? `<path d="M61 84Q67 88 73 82" fill="none" stroke="#fff6d8" stroke-width="1.7" stroke-linecap="round"/>`
        : mood === "tsundere"
          ? `<path d="M63 85L66 83L69 85" fill="none" stroke="#ffe6f4" stroke-width="1.6" stroke-linecap="round"/>`
          : mood === "panicked"
            ? `<ellipse cx="66" cy="85" rx="3.4" ry="4.2" fill="#152b48" stroke="#ffd8ef" stroke-width="1.4"/>`
            : `<line x1="63" y1="84" x2="69" y2="84" stroke="#d8f2ff" stroke-width="1.6"/>`;

  return `<svg class="serena-portrait-svg" viewBox="0 0 132 132" aria-hidden="true">
    <defs>
      <radialGradient id="serenaMoonBg" cx="50%" cy="46%" r="54%">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0.34"/>
        <stop offset="68%" stop-color="#173252" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#0b182c" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect x="3" y="3" width="126" height="126" rx="14" fill="url(#serenaMoonBg)" stroke="${glow}" stroke-opacity="0.65" stroke-width="1.6"/>
    <circle cx="66" cy="64" r="46" fill="none" stroke="#e4f4ff" stroke-opacity="0.22" stroke-dasharray="4 4"/>
    <!-- Suspended Crescent Between Antlers -->
    <path d="M66 13A13 13 0 1 0 77 31A10 10 0 1 1 66 13Z" fill="#eef9ff" stroke="#fff3c8" stroke-width="0.9"/>
    <!-- Twin Crystalline Lunar Antlers -->
    <g fill="none" stroke="#d9f4ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M55 56Q43 44 36 22M43 41L30 37M46 32L52 20"/>
      <path d="M77 56Q89 44 96 22M89 41L102 37M86 32L80 20"/>
    </g>
    <!-- Expressive Spirit-Stag Ears -->
    <path d="M51 60L33 52L46 66Z" fill="#7cbce8" fill-opacity="0.45" stroke="#dff5ff" stroke-width="1.3"/>
    <path d="M81 60L99 52L86 66Z" fill="#7cbce8" fill-opacity="0.45" stroke="#dff5ff" stroke-width="1.3"/>
    <!-- Spirit Neck & Chest Crest -->
    <path d="M54 90Q66 96 78 90L88 122H44Z" fill="#63a8db" fill-opacity="0.32" stroke="#b6e8ff" stroke-width="1.4"/>
    <polygon points="66,94 72,104 66,114 60,104" fill="#e6f9ff" fill-opacity="0.72"/>
    <!-- Regal Lunar-Stag Visage -->
    <path d="M49 65Q66 52 83 65L76 89Q66 95 56 89Z" fill="#234b74" fill-opacity="0.92" stroke="#dcf4ff" stroke-width="1.7"/>
    <polygon points="66,58 69,63 66,68 63,63" fill="#fff5ca"/>
    ${eyes}
    ${mouth}
    <!-- Orbiting Lunar Mirror Shards -->
    <polygon points="22,84 28,74 32,84 27,93" fill="#b8ebff" fill-opacity="0.46" stroke="#ffffff" stroke-width="1"/>
    <polygon points="104,76 110,67 114,77 109,86" fill="#b8ebff" fill-opacity="0.46" stroke="#ffffff" stroke-width="1"/>
  </svg>`;
}
