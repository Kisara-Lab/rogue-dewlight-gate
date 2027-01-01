import { GLOSSARY_IDS, lookupTerm } from "../../glossary.ts";
import { PLAIN_LOCALE } from "../../types.ts";
import { CODEX } from "./codex.ts";
import { DIALOGUE } from "./dialogue.ts";
import { LABELS } from "./labels.ts";
import { WORLD } from "./world.ts";

const phrases: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    GLOSSARY_IDS.map((id) => [
      lookupTerm(id, "zh-CN"),
      lookupTerm(id, PLAIN_LOCALE),
    ]),
  ),
  ...DIALOGUE,
  ...CODEX,
  ...LABELS,
  ...WORLD,
  GATE: "大门",
  GARDEN: "园子",
  "FIRST GARDEN": "头一个园子",
  "SECOND GARDEN": "第二个园子",
  "GLASS TERRACE": "玻璃台阶",
  CONSERVATORY: "暖房",
  "BELL CANOPY": "挂风铃的树顶",
  "FINAL BLOOM": "最后那朵花",
  "ABYSSAL OUTPOST": "地底下头一层",
  "ABYSSAL FOUNDRY": "地底下第二层",
  UNRECORDED: "还没见着",
  "UNRECORDED SOVEREIGN": "还没碰上大公主",
  "蕨叶与浅溪 · 可选": "{{term:room-brook}} · 可不去",
  "{p0} · 可选": "{p0} · 可不去",
  剑舞: "出招",
  控场: "按住不让动",
  双重咏唱: "{{term:dual-cast}}",
  精灵军团: "{{term:elf-patrol}}",
  精灵国军团: "{{term:elf-patrol}}",
  星穹精灵军团: "{{term:elf-patrol}}",
  曾遭斩醒于望风崖: "给人砍回大风崖，醒了",
  "◇ 单印微鸣": "◇ 亮了一个记号",
  "✦ 六处街区与暗渠全探明": "✦ 街上地下，六处全走遍了",
  "✦ 已佩戴西维北境星徽": "✦ 戴上了{{term:relic-sivi-star-signet}}",
  "✦ 已在望风崖胜出": "✦ 在大风崖赢了罗兰",
  "停止试听（切回当前曲目）": "别放了，换回刚才那首",
  单次演奏: "就放一回",
  "25 光能（汲能降为 15）· 控场、破盾、定台与清毒":
    "25 点光（能回光那招学了就 15）· 捆人、破盾、按住台子、擦毒水",
  "260 px 免费": "260 像素，白送",
  "260 px 一键清除": "按一下擦 260 像素",
  "每次肃清遭遇战或首次击败守关者均会弹出三选一祝福界面。":
    "每回清完场，或头回打赢看门的，都能三挑一拿个好处。",
};

const label = (s: string) => (Object.hasOwn(phrases, s) ? phrases[s] : s);
const pair = (s: string) => s.split(" + ").map(label).join(" + ");

// Save-dependent counts, names and combinations must follow the active run.
const patterns: [RegExp, (...parts: string[]) => string][] = [
  [/^随身 (\d+) 珠币$/, (n) => `兜里有 ${n} 个钱`],
  [/^当前声望 (-?\d+)$/, (n) => `大伙儿给你打了 ${n} 分`],
  [
    /^暗渠销赃（随身 (\d+) 件王室赃物）$/,
    (n) => `下水道卖偷来的（国王家的 ${n} 件）`,
  ],
  [/^已(?:击败|战胜) (\d+) 次$/, (n) => `打赢过 ${n} 回`],
  [/^已探明 (\d+\/\d+)$/, (n) => `去过 ${n}`],
  [/^(\d+ \/ 20) 弹反$/, (n) => `连着挡了 ${n} 下`],
  [
    /^当前空中跳跃上限：(\d+) 次（不含基础起跳）$/,
    (n) => `从地上跳起来不算，人在天上还能跳 ${n} 下`,
  ],
  [
    /^本园出没敌影：([^；。]+)(?:；深处镇守者为「(.+)」)?。遭遇战最佳评级：(.+)。$/,
    (foes, boss, grades) =>
      `这儿有${foes.split("、").map(label).join("、")}。${boss ? "里头守门的是" + label(boss) + "。" : ""}打得最好一回，${label(grades)}。`,
  ],
  [/^传送至 (.+)$/, (room) => `一下到${label(room)}`],
  [/^(0[1-6]) · (.+)$/, (n, room) => `${n} · ${label(room)}`],
  [/^精英 · (.+)$/, (who) => `厉害的 · ${label(who)}`],
  [
    /^词缀强化 · \+(\d+) HP（挑战 1.3×） · 击破奖励 (\d+) 光能$/,
    (hp, n) => `多 ${hp} 点血（难的再乘 1.3）· 打倒给 ${n} 点光`,
  ],
  [/^\+(\d+) HP（挑战 1.3×）$/, (n) => `+${n} 点血（难的乘 1.3）`],
  [/^\+(\d+)光 · 微光珠$/, (n) => `+${n} 点光，还有珠子`],
  [/^(\d+(?: \/ \d+)?) HP$/, (n) => n + " 点血"],
  [/^(\+?\d+) 光能$/, (n) => n + " 点光"],
  [/^(\d+) px(\/s)?$/, (n, per) => (per ? "每秒 " : "") + n + " 像素"],
  [/^(\d+(?:\.\d+)?)s$/, (n) => n + " 秒"],
  [/^(\d+) 次$/, (n) => n + " 下"],
  [
    /^(.+)流派祝福 · (.+)$/,
    (tag, state) =>
      `${label(tag)}的好处 · ${state === "本局已融入" ? "这回已经拿了" : "三个里头挑一个"}`,
  ],
  [/^BOON · (.+)$/, (tag) => `好处 · ${label(tag)}`],
  [/^晨露祝福 · (.+)系契约$/, (tag) => `白给的好处 · 管${label(tag)}`],
  [
    /^与「(.+)」同时拥有时，将自动觉醒共鸣羁绊「(.+)」。$/,
    (other, extra) =>
      `再有个「${label(other)}」，俩凑一对，白送你个「${label(extra)}」。`,
  ],
  [/^羁绊 · (.+)$/, (name) => `凑一对 · ${label(name)}`],
  [/^前置组合：(.+)$/, (names) => `先得有这俩 · ${pair(names)}`],
  [
    /^集齐「(.+)」两项祝福后无需额外操作，/,
    (names) =>
      `「${pair(names)}」俩都拿了，身上一亮就有了。往后一直管用，不用你再按啥。挑的时候看那条金字，告诉你跟谁凑一对。`,
  ],
  [/^([QER]) · (.+)$/, (key, skill) => `${key} · ${label(skill)}`],
  [/^SKILL ([QER])$/, (key) => "出招 " + key],
  [/^第 (\d+) 幕休息与存档检查点$/, (n) => `第 ${n} 段 · 歇脚，记住走到哪儿了`],
  [/^ACT (\d+) BOSS$/, (n) => `守门的 ${n}`],
  [
    /^(ENEMY|GARDEN|MONUMENT|序章|TRACK|LORE) (\d+)$/,
    (kind, n) => `${indexNames[kind]} ${n}`,
  ],
  [
    /^(.+) · (\d+) BPM( · 含原声歌词)?$/,
    (cue, n, lyrics) =>
      `${label(cue)} · 每分钟 ${n} 下${lyrics ? " · 有词儿" : ""}`,
  ],
  [/^(\d+) BPM$/, (n) => `每分钟 ${n} 下`],
  [/^试听《(.+)》$/, (title) => `听听《${label(title)}》`],
  [
    /^点击下方留声机按钮即可直接在百科内全音量试听《(.+)》；/,
    (title) =>
      `底下有个放曲儿的，点一下，放开嗓门给你来段《${label(title)}》。合上这本书，慢慢又换回你那地方本来放的那首。`,
  ],
];

const indexNames: Record<string, string> = {
  ENEMY: "小怪",
  GARDEN: "园子",
  MONUMENT: "石碑",
  序章: "开头",
  TRACK: "曲儿",
  LORE: "从前的事",
};

export function plainText(source: string): string {
  if (Object.hasOwn(phrases, source)) return phrases[source];
  for (const [pattern, render] of patterns) {
    const match = pattern.exec(source);
    if (match) return render(...match.slice(1));
  }
  return source;
}
