import type { CivicActorKind } from "../content/civic-registry.ts";
import { localizeDialogue, type DialogueChoice, type DialogueNode } from "../dialogue.ts";
import { localizeText } from "../i18n/localized-content.ts";
import { encodeLog, getLocale, t, usesChineseSource } from "../i18n/index.ts";
import { CAESAR_LOCALE, MIRROR_LOCALE, type Locale } from "../i18n/types.ts";
import type { Save } from "../state.ts";
import {
  buildMoonMirrorScryDialogueEn,
  buildTownNpcDialogueEn,
} from "./dialogue-en.ts";
import {
  getFenceableLoot,
  hasTownItem,
  townCoins,
} from "./economy.ts";
import type { MoonScrySpotId } from "./level.ts";
import {
  pickTownRumor,
  pickTownRumorEntry,
  type TownRumorEntry,
} from "./rumors.ts";
export { pickTownRumor, pickTownRumorEntry, type TownRumorEntry };
import { hasSiviStarSignet, townReputationTier } from "./reputation.ts";
import { resolveVanguardPhase } from "./vanguard-schedule.ts";

export interface TownDialogueBundle {
  npcId: string;
  speaker: string;
  title: string;
  portrait: CivicActorKind | "serena-mirror";
  nodes: DialogueNode[];
}

export function buildTownNpcDialogue(
  npcId: string,
  save: Save,
  wantedLevel = 0,
): TownDialogueBundle {
  const locale = getLocale();
  const dialogue = usesChineseSource(locale)
    ? buildTownNpcDialogueZh(npcId, save, wantedLevel)
    : buildTownNpcDialogueEn(npcId, save, wantedLevel, locale === CAESAR_LOCALE ? "en-US" : locale);
  return localizeTownDialogue(dialogue, locale);
}

function localizeTownDialogue<T extends { speaker: string; title: string; nodes: DialogueNode[] }>(
  dialogue: T,
  locale: Locale,
): T {
  if (locale === "zh-CN" || locale === MIRROR_LOCALE || locale === "en-US") return dialogue;
  return {
    ...dialogue,
    speaker: localizeText(dialogue.speaker, locale),
    title: localizeText(dialogue.title, locale),
    nodes: localizeDialogue(dialogue.nodes, locale),
  };
}

function buildTownNpcDialogueZh(
  npcId: string,
  save: Save,
  wantedLevel: number,
): TownDialogueBundle {
  const rep = save.town?.reputation ?? 0;
  const bellRung = save.town?.bellRung === true;
  const hasMirror = save.moonMirror === true;
  const hasSeal = save.outlandSeal === true;
  const clearedCount = save.clearedBosses.length;
  const coins = townCoins(save);
  const hasInnKey = !!save.town?.purchasedItems.includes("inn-key");
  const tier = townReputationTier(rep);
  const hasSignet = hasSiviStarSignet(save);

  switch (npcId) {
    case "guard-east-1":
      return {
        npcId,
        speaker: "守村盾兵 · 艾伦",
        title: "镇东哨所 · 西维戍卫",
        portrait: "sivi-guard",
        nodes: [
          {
            id: "start",
            speaker: "守村盾兵 · 艾伦",
            title: "镇东哨所",
            mood: tier === "notorious" ? "annoyed" : tier === "honored" ? "smug" : "neutral",
            text:
              tier === "honored"
                ? "敬礼！持有「西维北境星徽」的阁下可以随时自由出入各处哨卡，连执政官都下令豁免盘查。"
                : tier === "notorious"
                  ? "站住——最近暗渠和黑市风声紧得很，听说东坡草丛排洪口也有人钻进钻出。手里的灯剑收紧些，少惹巡卫盯梢！"
                  : "站住——哦，原来是从生锈铁门里出来的行旅。按西维北境规矩，入镇收剑归鞘，别惊动街上的马车。",
            nextId: hasMirror ? "mirror-note" : "second",
          },
          {
            id: "mirror-note",
            speaker: "守村盾兵 · 艾伦",
            title: "镇东哨所",
            mood: "annoyed",
            text: "咦，你腰间那面银蓝色小镜子看着倒怪稀罕的……莫非是天空精灵那边的物件？别对着哨所玻璃晃眼啊！",
            nextId: null,
          },
          {
            id: "second",
            speaker: "守村盾兵 · 艾伦",
            title: "镇东哨所",
            mood: "neutral",
            text: "前面山麓市集和铁匠铺都能置办行装；想看西维王室的招募悬赏，就在市集当中的木榜上看吧。",
            nextId: null,
          },
        ],
      };

    case "guard-east-2":
      return {
        npcId,
        speaker: "守村盾兵 · 马尔科",
        title: "镇东哨所 · 西维戍卫",
        portrait: "sivi-guard",
        nodes: [
          {
            id: "start",
            speaker: "守村盾兵 · 马尔科",
            title: "镇东哨所",
            mood: "neutral",
            text: bellRung
              ? "方才钟楼一声洪钟差点把我手里的麦饼震掉！看来执政官订的巡检活儿是你替跑的吧？"
              : "悄悄跟你说，前几日有三名王庭先遣骑士趁夜溜进了晨雾酒馆包角落桌，说是等大公路上的主队伍汇合呢。",
            nextId: "more",
          },
          {
            id: "more",
            speaker: "守村盾兵 · 马尔科",
            title: "镇东哨所",
            mood: "smug",
            text: "失龙整整三十五年，王都连古门都算计上了。咱们小小驿镇守兵哪敢多问，看好铁门就是了。",
            nextId: null,
          },
        ],
      };

    case "archer-watch":
      return {
        npcId,
        speaker: "哨塔长弓手 · 琳",
        title: "上层瞭望台 · 天际巡视",
        portrait: "sivi-archer",
        nodes: [
          {
            id: "start",
            speaker: "哨塔长弓手 · 琳",
            title: "哨塔瞭望台",
            mood: "neutral",
            text: "你竟然一路跳上木瞭望台来了？这边的市集遮阳棚很有弹性，踩一脚能直接荡去酒馆斜顶。",
            nextId: hasMirror ? "scry-tip" : null,
          },
          {
            id: "scry-tip",
            speaker: "哨塔长弓手 · 琳",
            title: "哨塔瞭望台",
            mood: "smug",
            text: "站在屋檐高处视野最好——要是怀里真揣了什么星穹视镜，往酒馆二楼南窗或钟楼西檐瞄过去，多半有意想不到的收获。",
            nextId: null,
          },
        ],
      };

    case "blacksmith-ulf": {
      const choices: DialogueChoice[] = [
        {
          id: "action:open-shop:blacksmith",
          label: "查看铁匠铺货架",
          hint: `随身 ${coins} 珠币`,
          nextId: "after-shop",
        },
        {
          id: "chat",
          label: "询问锻剑与暗渠",
          nextId: "forge-lore",
        },
      ];
      return {
        npcId,
        speaker: "老铁匠 · 乌尔夫",
        title: "山麓铁匠铺 · 锻造师",
        portrait: "blacksmith",
        nodes: [
          {
            id: "start",
            speaker: "老铁匠 · 乌尔夫",
            title: "山麓铁匠铺",
            mood: "neutral",
            text: hasSeal
              ? "嚯！你这把微光灯剑上缠着一股极渊锻火的余温——居然把地底那头大铁匠留下的熔核印记带出来了？"
              : "叮当——从拉法瑞尔山门缝里钻出来的小家伙？你手里的微光灯剑倒有意思，刃脊轻、收放脆。",
            choices,
          },
          {
            id: "forge-lore",
            speaker: "老铁匠 · 乌尔夫",
            title: "山麓铁匠铺",
            mood: "smug",
            text: "街角那块铸铁井盖死沉，不过真想钻下水道也不用硬砸——我打了一把锻钢撬铁梃，或者你嫌麻烦自己一记重斩也能敲开。",
            nextId: null,
          },
          {
            id: "after-shop",
            speaker: "老铁匠 · 乌尔夫",
            title: "山麓铁匠铺",
            mood: "neutral",
            text: "挑中哪件尽管开口，真珠在门内，珠币在这里。",
            nextId: null,
          },
        ],
      };
    }

    case "villager-mira":
      return {
        npcId,
        speaker: "果干摊主 · 米拉",
        title: "山麓市集 · 热心商贩",
        portrait: "villager",
        nodes: [
          {
            id: "start",
            speaker: "果干摊主 · 米拉",
            title: "山麓市集",
            mood: rep <= -10 ? "annoyed" : "neutral",
            text:
              rep <= -10
                ? "哎呀，你收好那柄发光的铁剑，别在摊前晃来晃去嘛！真有货要买赶紧说完好收摊。"
                : "刚晒好的北境秋苹果干儿！悬赏板右下角那张银蓝蜡封条可不是执政官发的，据说风里透着山门那头神仙姑娘的语气呢。",
            choices: [
              { id: "canopy-tip", label: "打听跳上市集遮阳棚的技巧", nextId: "canopy" },
              { id: "bye", label: "先逛逛集市", nextId: "bye-node" },
            ],
          },
          {
            id: "canopy",
            speaker: "果干摊主 · 米拉",
            title: "山麓市集",
            mood: "smug",
            text: "看见铁匠铺旁边那堆叠木箱没？踩上去二段跳就能借红白遮阳棚一口气弹上酒馆房檐和钟楼！平时记得收剑走，镇上卫兵眼神尖得很。",
            nextId: null,
          },
          {
            id: "bye-node",
            speaker: "果干摊主 · 米拉",
            title: "山麓市集",
            mood: "neutral",
            text: "逛完集市也别忘了尝尝布伦大叔的热汤。",
            nextId: null,
          },
        ],
      };

    case "guard-plaza":
      return {
        npcId,
        speaker: "府前卫兵 · 凯因",
        title: "执政官府邸 · 广场哨卫",
        portrait: "sivi-guard",
        nodes: [
          {
            id: "start",
            speaker: "府前卫兵 · 凯因",
            title: "钟楼广场",
            mood:
              save.town?.bellRepairPass || rep >= 10
                ? "smug"
                : rep <= -10
                  ? "annoyed"
                  : "neutral",
            text:
              save.town?.bellRepairPass || rep >= 10
                ? "有执政官大人发的「修钟通行牌」或贵客礼遇在身，整栋府邸正门与双马车驾广场任君通行，楼上奥尔登书记官也不再起疑。"
                : rep <= -10
                  ? "警告你！你在暗渠的黑市浑名已经传到府邸了——从正门往里走只会让奥尔登书记官疑心暴涨，趁早安分点！"
                  : "前头便是执政官府邸与王室停靠的双马驿车。二楼密档室由奥尔登书记官值守，想走正规门路就多帮执政官办事，或者去修一下望风钟楼。",
            choices: [
              { id: "bell-tip", label: "询问钟楼大铜钟与暗格消息", nextId: "bell" },
            ],
          },
          {
            id: "bell",
            speaker: "府前卫兵 · 凯因",
            title: "钟楼广场",
            mood: "neutral",
            text: "那口青铜钟久未试音，一响全府人都会出来仰头查看；不过真要是执政官委托的好汉撞响它，瓦伦丁大人倒会爽快发一张修钟通行牌。",
            nextId: null,
          },
        ],
      };

    case "bartender-bren": {
      const vPhase = resolveVanguardPhase(save);
      const trioText =
        vPhase === "tavern"
          ? "右边那桌三位穿蓝袍披斗篷的可不是普通冒险者——他们自称奉西维王命先来探路的先锋，大部队马车如今还在大公路上啃土呢。"
          : vPhase === "waystone"
            ? "平时坐右边墙角那桌的三位西维先锋刚结完账出去，说是往北境界碑与望风崖那头勘察异动去了。"
            : "刚才还坐这儿的三位西维先锋听见东坡外溢裂隙虫的动静，拎起长剑和法杖就往镇东下山坡赶去迎敌了！";
      const shopClosed = wantedLevel >= 2;
      const choices: DialogueChoice[] = [
        ...(shopClosed
          ? []
          : [
              {
                id: "action:open-shop:tavern",
                label: "点单 / 购置二楼钥匙",
                hint: `随身 ${coins} 珠币`,
                nextId: "end-line",
              } satisfies DialogueChoice,
            ]),
        ...(hasInnKey
          ? [
              {
                id: "action:inn-rest",
                label: "回二楼房间免费歇息整备",
                hint: "生命与光能全满",
                nextId: "rested",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "rumor",
          label: "打听墙角三人桌的来历",
          nextId: "trio-hint",
        },
      ];
      return {
        npcId,
        speaker: "酒馆老板 · 布伦",
        title: "晨雾驿馆主",
        portrait: "bartender",
        nodes: [
          {
            id: "start",
            speaker: "酒馆老板 · 布伦",
            title: "晨雾酒馆吧台",
            mood: shopClosed ? "annoyed" : "neutral",
            text: shopClosed
              ? "外头戒严钟响得震天，按西维边镇行规，我这正式柜台也得先封账打烊避险！先脱战消了通缉再做买卖吧。"
              : "欢迎光临晨雾酒馆！麦酒、炖汤和二楼客栈钥匙全都在这儿结账。吧台后厨地板那扇活板门，平时锁着通地下酒窖呢。",
            choices,
          },
          {
            id: "trio-hint",
            speaker: "酒馆老板 · 布伦",
            title: "晨雾酒馆吧台",
            mood: "mocking",
            text: trioText,
            nextId: null,
          },
          {
            id: "rested",
            speaker: "酒馆老板 · 布伦",
            title: "晨雾酒馆",
            mood: "smug",
            text: "二楼被褥已经烘暖了，好好睡一觉，身骨松快多了吧？",
            nextId: null,
          },
          {
            id: "end-line",
            speaker: "酒馆老板 · 布伦",
            title: "晨雾酒馆",
            mood: "neutral",
            text: "随时欢迎再来添杯热汤。",
            nextId: null,
          },
        ],
      };
    }

    case "hero-captain": {
      const wonDuel = save.town?.rolandDuelWon === true;
      const repelled = save.town?.captainRepelled === true;
      const peakWanted = save.town?.wantedPeak ?? 0;
      const stance = save.town?.intelStance ?? "none";
      const choices: DialogueChoice[] = [
        ...(wantedLevel === 0
          ? [
              {
                id: "action:start-duel",
                label: wonDuel
                  ? "再去望风崖切磋一局（彩头 12 珠币）"
                  : "应战 · 前往望风崖切磋赌斗（胜出获 12 珠币 + 8 声望）",
                hint: "不死不休仅切磋，点到即止",
                nextId: "done",
              },
            ]
          : []),
        ...(stance === "none"
          ? [
              {
                id: "stance-branch",
                label: "谈论拉法瑞尔山门内的情报立场",
                hint: "影响西维边镇东坡布置与声望",
                nextId: "stance-pick",
              },
            ]
          : []),
        {
          id: "advice",
          label: "只是聊聊门内的见闻",
          nextId: "second",
        },
      ];
      return {
        npcId,
        speaker: "先遣重剑士 · 罗兰",
        title: "西维勇者先遣组 · 队长",
        portrait: "sivi-captain",
        nodes: [
          {
            id: "start",
            speaker: "先遣重剑士 · 罗兰",
            title: "晨雾酒馆角落",
            mood: repelled || wonDuel ? "smug" : clearedCount > 0 ? "smug" : "neutral",
            text:
              wantedLevel > 0
                ? "街面上戒备钟正响着，眼下不是私下切磋的时候——先把通缉风波平息再来找我。"
                : repelled
                  ? "你那手剑术……真是我生平罕见的劲敌。既然上次在街上被你逼退，这回我可不会随便挥剑，要战便去西边望风崖正大光明切磋！"
                  : wonDuel
                    ? "上次在望风崖输得心服口服！什么时候想再舒活筋骨，我罗兰随时奉陪。"
                    : peakWanted >= 2
                      ? "听说你在外头街上和卫兵动过手？少惹麻烦，不过你要是手痒想找个像样的对手，望风崖空地正合适。"
                      : clearedCount > 0
                        ? "你竟已亲手斩落过门内守关者？……真不敢信。我们接到的密令只说主队还在大公路慢行，让我们先摸清拉法瑞尔山门虚实。"
                        : "嘘，小声点。勇者主队还在西维大公路按仪仗徐行，国王却密令我等三人轻装先抵晨雾驿镇，探听进山穿过古门前往星穹国度的捷径。",
            choices,
          },
          {
            id: "stance-pick",
            speaker: "先遣重剑士 · 罗兰",
            title: "情报立场抉择",
            mood: "neutral",
            text: "老实说，你打算把山门背后的真实境况怎么回报给外面的西维王国？",
            choices: [
              {
                id: "action:stance:honest",
                label: "【如实呈报】告知星穹王庭尚存，促请外军在东坡勘线驻守",
                hint: "声望 +6 · 东坡立起西维勘探蓝银旗",
                nextId: "stance-done",
              },
              {
                id: "action:stance:conceal",
                label: "【隐瞒真相】只称门内尽是百年冷雾，守口如瓶",
                hint: "声望不变 · 避免王庭大军强闯",
                nextId: "stance-done",
              },
              {
                id: "action:stance:misdirect",
                label: "【祸水东引】宣称里头只有极渊魔影肆虐，趁机大发横财",
                hint: "声望 -4 · 西维官府转入谨慎戒备",
                nextId: "stance-done",
              },
            ],
          },
          {
            id: "stance-done",
            speaker: "先遣重剑士 · 罗兰",
            title: "西维勇者先遣组",
            mood: "neutral",
            text: "你的决断我记下了，这会传进驿镇哨所与执政官耳里。",
            nextId: null,
          },
          {
            id: "second",
            speaker: "先遣重剑士 · 罗兰",
            title: "西维勇者先遣组",
            mood: "neutral",
            text: "既然门内危险重重，若你在里头见过那位星穹王女或者什么古代机关，可千万别声张给府邸那群官僚听。",
            nextId: null,
          },
          {
            id: "done",
            speaker: "先遣重剑士 · 罗兰",
            title: "望风崖",
            mood: "smug",
            text: "走！我们去望风崖空地拔剑过招。",
            nextId: null,
          },
        ],
      };
    }

    case "hero-mage": {
      const stance = save.town?.intelStance ?? "none";
      const mageChoices: DialogueChoice[] = [
        {
          id: "action:open-shop:mage",
          label: "选购维娜调制的星穹以太药剂 / 拭镜粉",
          hint: `随身 ${coins} 珠币`,
          nextId: "second",
        },
        {
          id: "action:open-intel:mage",
          label: "向宫廷法师高价兜售门内密报",
          hint: "高于官府且+2声望",
          nextId: "second",
        },
      ];
      return {
        npcId,
        speaker: "宫廷法师 · 维娜",
        title: "西维勇者先遣组 · 第四家秘密货摊",
        portrait: "sivi-mage",
        nodes: [
          {
            id: "start",
            speaker: "宫廷法师 · 维娜",
            title: "宫廷术师随行药箱",
            mood: stance === "conceal" ? "annoyed" : hasMirror ? "smug" : "neutral",
            text:
              stance === "conceal"
                ? "哼，你先前一口咬定门后只有百年冷雾……可我仪盘里的以太读数明明在微微发颤。算了，买卖照做，但我会盯着门缝。"
                : hasMirror
                  ? "你衣襟里的魔力折射率非常诡异……那绝不是西维工坊烧出的镜片，倒像是高空星穹王族随手凝结的月影。我这儿恰巧有些提炼晶露与高价收密报的专项经费。"
                  : "拉法瑞尔山门外虽飘红枫，门后却凝滞着百年前星穹精灵洒下的冷露结界。王庭给了我专款向知情者采购以太密报。",
            choices: mageChoices,
          },
          {
            id: "second",
            speaker: "宫廷法师 · 维娜",
            title: "西维勇者先遣组",
            mood: "neutral",
            text: "西维失去护国火龙三十五年了……哪怕只是星龙古门的一丝线索，王庭也势在必得。",
            nextId: null,
          },
        ],
      };
    }

    case "hero-scout": {
      const hasBeer = !!save.town?.purchasedItems.includes("black-stout");
      const tobyDrunk = save.town?.tobyDrunk === true;
      const scoutChoices: DialogueChoice[] = [
        ...(hasBeer && !tobyDrunk
          ? [
              {
                id: "action:bribe-scout-beer",
                label: "递上「北境烈性黑麦啤」请托比痛饮两杯",
                hint: "无前置灌醉套话：立得先遣密笺 + 密库暗锁暗号",
                nextId: "drunk-reveal",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "tip-node",
          label: "打听暗渠与府邸密道传闻",
          nextId: "tip",
        },
      ];
      return {
        npcId,
        speaker: "年轻游侠 · 托比",
        title: "西维勇者先遣组 · 斥候",
        portrait: "sivi-scout",
        nodes: [
          {
            id: "start",
            speaker: "年轻游侠 · 托比",
            title: "先遣队斥候",
            mood: tobyDrunk ? "tsundere" : "neutral",
            text: tobyDrunk
              ? "嗝……那桶黑麦啤后劲真足！刚才跟你说的密库暗号跟路线密笺，千万别告诉罗兰队长是我漏出去的啊！"
              : "我绕山脚转了半圈！东坡矮灌木后头其实藏着条能溜进镇子排水暗渠的铁格栅……呃，好想喝口布伦大叔桶里那款劲足的黑麦烈啤啊！",
            choices: scoutChoices,
          },
          {
            id: "drunk-reveal",
            speaker: "年轻游侠 · 托比",
            title: "醉酒失言",
            mood: "panicked",
            text: "哇哈哈好烈！痛快——实话告诉你吧！主车队还在大公路慢吞吞压轴呢，我们三个奉命探路的密令跟府邸密库暗锁口诀（左三右七）我都抄给你，可别出卖我！",
            nextId: null,
          },
          {
            id: "tip",
            speaker: "年轻游侠 · 托比",
            title: "先遣队斥候",
            mood: "smug",
            text: "要是地下水道西尽头的锈铁栅推不开……听说你们这种持灯剑士能用藤蔓硬生生扯垮，二楼彩窗全速冲刺也能直接撞碎滑过屋顶！",
            nextId: null,
          },
        ],
      };
    }

    case "archon-valentin": {
      const canPass =
        !save.town?.bellRepairPass && (bellRung || rep >= 10);
      const stance = save.town?.intelStance ?? "none";
      const archonChoices: DialogueChoice[] = [
        ...(canPass
          ? [
              {
                id: "action:grant-bell-pass",
                label: "领取执政官亲签「修钟通行牌」",
                hint: "免疑心 · 免锁畅行府邸二楼密档与地下密库",
                nextId: "pass-ok",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "action:open-intel:manor",
          label: "直接向执政官呈交情报",
          hint: `当前声望 ${rep}`,
          nextId: "lore",
        },
        ...(stance === "none"
          ? [
              {
                id: "stance-pick-node",
                label: "正式禀明拉法瑞尔山门真相（三向立场）",
                hint: "如实 / 隐瞒 / 祸水东引",
                nextId: "stance-pick",
              } satisfies DialogueChoice,
            ]
          : []),
      ];
      return {
        npcId,
        speaker: "西维北境执政官 · 瓦伦丁",
        title: "执政官府邸 · 一楼政务厅",
        portrait: "archon",
        nodes: [
          {
            id: "start",
            speaker: "西维北境执政官 · 瓦伦丁",
            title: "执政官政务厅",
            mood:
              stance === "conceal"
                ? "annoyed"
                : tier === "honored"
                  ? "smug"
                  : tier === "notorious"
                    ? "annoyed"
                    : "neutral",
            text:
              stance === "conceal"
                ? "你对外宣称门内只是空雾……本官虽暂不追问，可望风崖上的王室马车不会只听一面之词。"
                : tier === "honored"
                  ? "晨雾驿镇能有北境星勋贵客坐镇，是西维边疆之幸。府邸上下卷宗库房悉听尊便！"
                  : tier === "notorious"
                    ? "你的行事风评在暗渠传得沸沸扬扬！进我府邸最好循规蹈矩，楼上奥尔登紧盯着呢。"
                    : "欢迎来到执政官府邸。若阁下替镇上校响了望风钟楼、或在驿镇积累足够威望，本官便签发「修钟通行牌」，准许调阅三十五年前的失龙古档。",
            choices: archonChoices,
          },
          {
            id: "pass-ok",
            speaker: "西维北境执政官 · 瓦伦丁",
            title: "获颁 · 修钟通行牌",
            mood: "smug",
            text: "拿着这枚印着双钟纹的铜牌吧——从此府邸楼上与地下铁箱对你敞开，卫兵与奥尔登绝不再起疑心。",
            nextId: null,
          },
          {
            id: "stance-pick",
            speaker: "西维北境执政官 · 瓦伦丁",
            title: "边疆情势照会",
            mood: "neutral",
            text: "说吧，生锈铁门背后到底是星穹精灵的六重古园，还是危及西维的灾祸？",
            choices: [
              {
                id: "action:stance:honest",
                label: "【如实呈报】星穹六园尚存，请于门内门外协防勘探（声望 +6）",
                nextId: "lore",
              },
              {
                id: "action:stance:conceal",
                label: "【隐瞒真相】仅称晨雾封山无异常",
                nextId: "lore",
              },
              {
                id: "action:stance:misdirect",
                label: "【祸水东引】称尽数被极渊魔影占据（声望 -4）",
                nextId: "lore",
              },
            ],
          },
          {
            id: "lore",
            speaker: "西维北境执政官 · 瓦伦丁",
            title: "执政官政务厅",
            mood: "neutral",
            text: "驿镇虽小，却系着西维大公路与山后古门的咽喉。且行且慎。",
            nextId: null,
          },
        ],
      };
    }

    case "manor-clerk": {
      const choices: DialogueChoice[] = [
        {
          id: "action:open-intel:manor",
          label: "向执政官呈交 / 兜售情报",
          hint: `当前声望 ${rep}`,
          nextId: "done",
        },
        {
          id: "talk",
          label: "打听府邸密档与双马车驾",
          nextId: "lore",
        },
        ...(save.town?.intelStance === "none"
          ? [
              {
                id: "stance-branch",
                label: "递交正式口头照会（星门真伪立场）",
                hint: "如实 / 隐瞒 / 祸水东引",
                nextId: "stance-pick",
              },
            ]
          : []),
      ];
      return {
        npcId,
        speaker: "府邸书记官 · 奥尔登",
        title: "执政官府邸 · 二楼档案官",
        portrait: "clerk",
        nodes: [
          {
            id: "start",
            speaker: "府邸书记官 · 奥尔登",
            title: "执政官二楼档案室",
            mood: tier === "notorious" ? "annoyed" : tier === "honored" ? "smug" : "neutral",
            text:
              tier === "honored"
                ? "呦，北境星勋贵客大驾光临！今天执政官特意发话，整间府邸二楼和密库都不妨请阁下过目——密函官府厚收。"
                : tier === "notorious"
                  ? "咳……近来暗渠风声不佳，执政官大人让我留神黑市掮客的眼线。若阁下愿改邪归正呈交密件，倒还来得及。"
                  : "咳……你是从正门通报进来的吧？执政官阁下正在整理北境关税卷宗。若阁下拾得什么来路不明的密函手稿，官府愿意出价回收封存。",
            choices,
          },
          {
            id: "stance-pick",
            speaker: "府邸书记官 · 奥尔登",
            title: "执政官正式照会",
            mood: "neutral",
            text: "执政官阁下想请教：拉法瑞尔生锈铁门背后，究竟藏着星穹精灵古国，还是只有无边危机？",
            choices: [
              {
                id: "action:stance:honest",
                label: "【如实呈报】门后确系星穹六园与垂星界关（声望 +6）",
                hint: "东坡树起西维勘探蓝银旗",
                nextId: "done",
              },
              {
                id: "action:stance:conceal",
                label: "【隐瞒真相】仅言晨露漫漫，无路可寻（声望不变）",
                nextId: "done",
              },
              {
                id: "action:stance:misdirect",
                label: "【祸水东引】称门内全被裂隙魔怪占据（声望 -4）",
                nextId: "done",
              },
            ],
          },
          {
            id: "lore",
            speaker: "府邸书记官 · 奥尔登",
            title: "执政官二楼档案室",
            mood: "neutral",
            text: "西崖那辆双马王室驿车挂的是白银星徽，连我们执政官都无权过问车内贵客身份；阁下行事最好分寸得当。",
            nextId: null,
          },
          {
            id: "done",
            speaker: "府邸书记官 · 奥尔登",
            title: "执政官二楼档案室",
            mood: "neutral",
            text: "若另获新密件，官府随时备有薄酬。",
            nextId: null,
          },
        ],
      };
    }

    case "sewer-broker":
    default: {
      const fenceable = getFenceableLoot(save);
      const choices: DialogueChoice[] = [
        {
          id: "action:open-shop:blackmarket",
          label: "翻看黑市走私货箱",
          hint: `随身 ${coins} 珠币`,
          nextId: "after",
        },
        ...(fenceable.length > 0
          ? [
              {
                id: "action:open-fence",
                label: `暗渠销赃（随身 ${fenceable.length} 件王室赃物）`,
                hint: "高价出手 · 降声望",
                nextId: "after",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "action:open-intel:blackmarket",
          label: "倒卖窃听来的密报",
          hint: "高价 · 略降官府声望",
          nextId: "after",
        },
      ];
      return {
        npcId,
        speaker: "暗渠黑市商 · 灰鼠",
        title: "酒窖排水暗渠 · 地下掮客",
        portrait: "smuggler",
        nodes: [
          {
            id: "start",
            speaker: "暗渠黑市商 · 灰鼠",
            title: "暗渠黑市栈台",
            mood: "smug",
            text:
              tier === "notorious"
                ? "哇，全镇都传开你的浑名了！真对胃口——在我灰鼠这儿买货一律八折，搞到王庭密诏或关税暗账也能给你多塞两枚珠币！"
                : hasSignet
                  ? "哟，胸前晃着西维北境星徽的体面人也肯下水沟逛逛？放心，灰鼠我做买卖只认珠币不认印章，照样公平。"
                  : "嘿嘿，能摸到水路底下找我的客人，一般都不爱走正门吧？上面那些官老爷和先遣骑士的秘密，在这块木栈台上可都是硬通货。",
            choices,
          },
          {
            id: "after",
            speaker: "暗渠黑市商 · 灰鼠",
            title: "暗渠黑市栈台",
            mood: "neutral",
            text: "只要东西够劲爆，珠币少不了你的——记得擦干净鞋底再上去逛街啊。",
            nextId: null,
          },
        ],
      };
    }
  }
}

type MoonScryDialogue = Pick<TownDialogueBundle, "title" | "speaker" | "nodes"> & {
  intelId: string;
};

export function buildMoonMirrorScryDialogue(
  spotId: MoonScrySpotId,
  save: Save,
  intelAdded = true,
): MoonScryDialogue {
  const locale = getLocale();
  const dialogue = usesChineseSource(locale)
    ? buildMoonMirrorScryDialogueZh(spotId, save, intelAdded)
    : buildMoonMirrorScryDialogueEn(spotId, save, intelAdded);
  return localizeTownDialogue(dialogue, locale);
}

function buildMoonMirrorScryDialogueZh(
  spotId: MoonScrySpotId,
  save: Save,
  intelAdded: boolean,
): MoonScryDialogue {
  const metDeer = save.moonDeerMet === true;
  const repeatTitle = (id: string) =>
    save.town?.soldIntel.includes(id) ? "已交割 · 秘闻回放" : "已留档 · 情报重温";
  const repeatText = (id: string) =>
    save.town?.soldIntel.includes(id)
      ? "『这份秘闻你先前早已出手交割过了，行囊与买主那儿都有账可查；这次算陪你重温一段星月回声。』"
      : "『这份密报你行囊里早就妥妥留着一份了，无需重复记录，直接找府邸或暗渠灰鼠交割就好。』";
  if (spotId === "tavern-eavesdrop" || spotId === "clocktower-overlook") {
    const intelId = "vanguard-route-memo";
    return {
      title: spotId === "clocktower-overlook" ? "钟楼高台 · 扇形月镜偷听" : "月之镜 · 隔窗偷听",
      speaker: "塞蕾娜（月镜远程投影）",
      intelId,
      nodes: [
        {
          id: "scry-1",
          speaker: "塞蕾娜（月镜远程投影）",
          title: spotId === "clocktower-overlook" ? "钟楼俯瞰银月折射" : "酒馆二楼回声",
          mood: "mocking",
          cue: "mirror-scan",
          text: metDeer
            ? "『喂，笨蛋探子，爬上钟楼拿本殿下的月之镜拉出整道银蓝扇形光束偷听人家酒馆说话？……行吧，楼下那三个先遣蠢材的底细全给你折映出来了。』"
            : "『哼，居然摸出了月之镜的折射用法——楼下那桌西维先遣骑士以为自己很隐秘，其实连主部队还在大公路啃干粮都被照得清清楚楚呢！』",
          nextId: "scry-2",
        },
        {
          id: "scry-2",
          speaker: "塞蕾娜（月镜远程投影）",
          title: intelAdded ? "获得情报 · 先遣密笺" : repeatTitle(intelId),
          mood: "tsundere",
          cue: "interest",
          text: intelAdded
            ? "『记下了？这页《西维先遣三人行动密笺》无论丢给下面那个尖鼻子书记官还是暗渠灰鼠，都够换一把好珠币啦——别谢我！』"
            : repeatText(intelId),
          nextId: null,
        },
      ],
    };
  }
  if (spotId === "carriage-scry") {
    const intelId = "moon-mirror-carriage-whisper";
    return {
      title: "月之镜 · 透帘映影",
      speaker: "塞蕾娜（月镜远程投影）",
      intelId,
      nodes: [
        {
          id: "scry-1",
          speaker: "塞蕾娜（月镜远程投影）",
          title: "望风崖双马驿车",
          mood: "smug",
          cue: "mirror-scan",
          text: "『哦~ 拿月之镜对准停在崖边的王室马车帘幕？银月波能穿透三重天鹅绒呢——里头果然藏着西维议长送来的古门密函。』",
          nextId: "scry-2",
        },
        {
          id: "scry-2",
          speaker: "塞蕾娜（月镜远程投影）",
          title: intelAdded ? "获得情报 · 车驾秘闻" : repeatTitle(intelId),
          mood: "mocking",
          cue: "interest",
          text: intelAdded
            ? "『哼，这帮凡人还惦记着海外龙之国三十五年前断掉的蛋壳啊……拿好《王室双马车驾隔空秘闻》，屋顶和崖边的风替你收着呢。』"
            : repeatText(intelId),
          nextId: null,
        },
      ],
    };
  }
  const intelId = "archon-smuggling-seal";
  return {
    title: "月之镜 · 高檐俯瞰",
    speaker: "塞蕾娜（月镜远程投影）",
    intelId,
    nodes: [
      {
        id: "scry-1",
        speaker: "塞蕾娜（月镜远程投影）",
        title: "执政官屋檐秘影",
        mood: "annoyed",
        cue: "mirror-scan",
        text: "『哇哦，你居然爬上执政官屋檐看下面运货？那个满脸正经的府邸书记官，半夜竟然派人用暗渠火漆放私盐和云晶砂！』",
        nextId: "scry-2",
      },
      {
        id: "scry-2",
        speaker: "塞蕾娜（月镜远程投影）",
        title: intelAdded ? "获得情报 · 暗渡火漆印" : repeatTitle(intelId),
        mood: "tsundere",
        cue: "interest",
        text: intelAdded
          ? "『已收进《钟楼屋檐暗渡火漆印》里了。下次去逛街记得给我多攒点热闹看，笨蛋！』"
          : repeatText(intelId),
        nextId: null,
      },
    ],
  };
}
