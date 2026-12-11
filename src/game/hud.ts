import { BGM_TRACKS, type BgmCue, type BgmTrackId } from "../bgm.ts";
import {
  BOONS,
  activeSynergies,
  pendingSynergyFor,
  type BoonDef,
  type BoonId,
} from "../boons.ts";
import type { DewGuardian, Difficulty } from "../boss.ts";
import { serenaPortraitSvg } from "../content/moon-deer-cutscene.ts";
import type { DialogueChoice, DialogueMood } from "../dialogue.ts";
import { PRINCESS_ELEMENTS, type ElvenPrincess } from "../princess.ts";
import { princessPortraitSvg } from "../princess-portrait.ts";
import type { CodexCategoryId, CodexEntry } from "../codex-data.ts";
import { renderCodexShell } from "../codex-ui.ts";
import {
  BOSSES,
  BOSS_ORDER,
  gateOpenForSave,
  gateRequiredBoss,
  type BossId,
} from "../content/bosses.ts";
import { CREATURES, CREATURE_KINDS } from "../content/creatures.ts";
import { ELITES, ELITE_KINDS } from "../content/elites.ts";
import { SKILLS, type SkillId } from "../content/skills.ts";
import { GROUND_Y, ROOM_WIDTH, encounters, rooms, stones } from "../level.ts";
import {
  OUTLAND_ORIGIN_X,
  OUTLAND_WIDTH,
  isInOutland,
  outlandEncounters,
} from "../outland-level.ts";
import {
  TOWN_DISTRICTS,
  TOWN_MIN_X,
  isInTown,
  townDistrictAt,
} from "../town/level.ts";
import { getLocale, t, type Locale } from "../i18n/index.ts";
import { hasSiviStarSignet, townReputationMeta } from "../town/reputation.ts";
import type {
  TownBountyDef,
  TownIntelDef,
  TownLootDef,
  TownShopId,
  TownShopItemDef,
} from "../town/economy.ts";
import {
  formatTime,
  names,
  stories,
  type EncounterGrade,
  type Save,
} from "../state.ts";
import {
  boonIconSvg,
  creatureIconSvg,
  musicBarsMarkup,
  titleCrestSvg,
} from "../ui-icons.ts";

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export { gateOpenForSave, gateRequiredBoss };

/** Resolve human-readable continue location label across town, sanctuary rooms, and abyssal outland. */
export function continueLocationName(stored: Save): string {
  const posX =
    stored.position?.x ??
    (stored.checkpoint ? stones[stored.checkpoint - 1].x : 130);
  const posY = stored.position?.y ?? GROUND_Y;
  if (isInTown(posX)) {
    return `晨雾驿镇 · ${townDistrictAt(posX).name}`;
  }
  if (isInOutland(posX)) {
    return `极渊外域 · ${posY >= 1520 ? "极渊铸心殿" : "渊铁前哨"}`;
  }
  return rooms[Math.max(0, Math.min(5, Math.floor(posX / ROOM_WIDTH)))].name;
}

export function mapIllustration(index: number) {
  const region = Math.floor(index / 2);
  const motif =
    region === 0
      ? `<path d="M24 54Q40 27 30 8M30 27Q15 30 10 19M31 22Q46 20 53 6" fill="none" stroke="#83a68d" stroke-width="3"/><ellipse cx="19" cy="18" rx="14" ry="5" fill="#698f7f"/><ellipse cx="46" cy="8" rx="17" ry="6" fill="#8aaa8c"/><path d="M77 53V25Q93 1 109 25V53M83 52V28Q93 12 103 28V52" fill="none" stroke="#bfd0a4"/>`
      : region === 1
        ? `<path d="M22 54L33 7L48 31L41 54ZM64 54L74 22L89 3L99 54Z" fill="#7eb4ba" fill-opacity=".25" stroke="#acd3d0"/><path d="M33 7L34 54M74 22L86 54L89 3M18 34H52M63 37H102" fill="none" stroke="#d5e4d0" stroke-opacity=".5"/>`
        : `<path d="M16 58Q61 20 39 3M31 34Q63 39 100 6" fill="none" stroke="#7d9a78" stroke-width="5"/><path d="M55 30V48M77 20V43M96 10V32" fill="none" stroke="#d4d6ac"/><path d="M50 48L55 40L60 48ZM72 43L77 35L82 43ZM91 32L96 24L101 32Z" fill="#d4d6ac" fill-opacity=".5"/><ellipse cx="35" cy="16" rx="13" ry="5" fill="#8ba585" transform="rotate(-35 35 16)"/>`;
  return `<svg class="map-art" viewBox="0 0 130 65" aria-hidden="true"><path d="M2 55L16 48L42 52L60 46L86 51L113 45L128 53L115 63L72 58L31 64Z" fill="#789c87" fill-opacity=".16"/>${motif}<path d="M4 56Q65 49 126 54" fill="none" stroke="#b3c9a4" stroke-opacity=".5"/><circle cx="116" cy="9" r="3" fill="#e2d6a4"/></svg>`;
}

export function journeyMapHtml(
  save: Pick<Save, "clearedBosses">,
  currentX: number,
  canWarp: boolean,
) {
  const inSurface = currentX >= 0 && currentX < ROOM_WIDTH * rooms.length;
  const current = inSurface
    ? Math.min(rooms.length - 1, Math.floor(currentX / ROOM_WIDTH))
    : -1;
  const open = (room: number) => gateOpenForSave(save, room);
  return (
    '<div class="journey-map" aria-label="六座花园路线">' +
    rooms
      .map((r, i) => {
        const unlocked = i === 0 || open(i - 1);
        const warpable = canWarp && unlocked;
        const tag = warpable ? "button" : "div";
        return (
          `<${tag}` +
          (warpable ? ' type="button"' : "") +
          ' class="map-node ' +
          (i === current ? "current " : "") +
          (open(i) ? "visited " : "") +
          (warpable ? "warpable" : "") +
          '"' +
          (warpable ? ` data-warp="${i}" title="点击传送至 ${r.name}"` : "") +
          "><span>" +
          mapIllustration(i) +
          "</span><small>" +
          r.name +
          "</small><em>" +
          (BOSS_ORDER.filter((id) => BOSSES[id].room === i)
            .map((id) => (save.clearedBosses.includes(id) ? "●" : "○"))
            .join(" ") || "·") +
          (warpable ? " · 传送" : "") +
          `</em></${tag}>`
        );
      })
      .join("") +
    "</div>"
  );
}

export function trialCardHtml(roomIndex: number, trials: readonly string[]) {
  const room = Math.min(rooms.length - 1, Math.max(0, roomIndex));
  return `<section class="trial-card"><div><small>可选 · 风之邀约</small><strong>${rooms[room].name}</strong></div><p>${trials.includes(`rise-${room}`) ? "✧" : "◇"} 借上升风登高一段　${trials.includes(`turn-${room}`) ? "✧" : "◇"} F 转动玻璃风花</p><small>${trials.includes(`seal-${room}`) ? "已获得风语玻璃签" : "完成两项，留下本庭的风语玻璃签。没有时限，可随时回来。"}</small></section>`;
}

export interface HudSkillSlotView {
  id: SkillId;
  key: string;
  name: string;
  actualCost: number;
  reason: string;
  again: boolean;
  cooldownPct: number;
}

export interface HudSceneSnapshot {
  started: boolean;
  x: number;
  y?: number;
  region: number;
  townDistrict?: string;
  townPlane?: string;
  townWanted?: {
    level: 0 | 1 | 2 | 3;
    fineCost: number;
    sewerEscapePct: number;
    shopClosed: boolean;
  } | null;
  townDuel?: {
    name: string;
    hp: number;
    maxHp: number;
    stake: number;
  } | null;
  townStealth?: {
    suspicion: number;
    clerkState: string;
    scryProgress: number;
    scryBeamActive: boolean;
  } | null;
  townEtiquette?: {
    swordDrawn: boolean;
    portableAleFlask: number;
    pendingTemper: boolean;
    boonFuse: boolean;
    bellRepairPass: boolean;
  } | null;
  westAssassin?: {
    active: boolean;
    phase: string;
    slashIndex: number;
    total: number;
    parries: number;
    retreatLine: string;
    isFinalIncoming?: boolean;
  } | null;
  hp: number;
  maxHp: number;
  energy: number;
  clock: number;
  dashAt: number;
  healAt: number;
  healBlocked?: boolean;
  riposteUntil: number;
  dewShield: number;
  snared: boolean;
  snareRemaining: number;
  chilled: boolean;
  chillRemaining: number;
  dollActive: boolean;
  dollRecoverReady: boolean;
  killStreak: number;
  lastKillAt: number;
  pickupAt: number;
  pickupCount: number;
  roomBannerAt: number;
  roomBannerIndex: number;
  arena: boolean;
  inEncounter: boolean;
  arenaBoss?: DewGuardian;
  bosses: readonly DewGuardian[];
  bossTrailPct: (b: DewGuardian) => number;
  princess?: ElvenPrincess | null;
  princessTrailPct?: number;
  encounterStatus?: { wave: number; remaining: number } | null;
  encounterCleared: ReadonlySet<string>;
  guideEnabled: boolean;
  guideChangedAt: number;
  guideObjective: { id: string; room: number; title: string; detail: string };
  nextGuideStep: { action: string };
  lensObjective: string;
  training: boolean;
  totalBeads: number;
  stats: {
    dashCooldown: number;
    maxAirJumps: number;
    bindCost: number;
    streakDuration: number;
  };
  skillSlots: readonly HudSkillSlotView[];
}

export interface CinematicDialogView {
  speaker: string;
  title: string;
  mood: DialogueMood;
  text: string;
  fullyRevealed: boolean;
  choices?: readonly DialogueChoice[];
  showMirrorBanner: boolean;
  portraitSvg?: string;
  skipLabel?: string;
}

export interface TownPanelView {
  kind: "shop" | "bounties" | "intel" | "fence";
  title: string;
  subtitle: string;
  shopId?: TownShopId;
  buyer?: "blackmarket" | "manor" | "mage";
  coins: number;
  reputation: number;
  reputationTierLabel?: string;
  reputationTone?: "shadow" | "neutral" | "trusted" | "honored";
  items?: readonly (TownShopItemDef & {
    owned: boolean;
    affordable: boolean;
    effectivePrice?: number;
    priceNote?: string;
  })[];
  bounties?: readonly (TownBountyDef & {
    active: boolean;
    completed: boolean;
    ready: boolean;
  })[];
  intel?: readonly (TownIntelDef & { payout: number; repDelta: number })[];
  loot?: readonly (TownLootDef & { effectiveCoins: number })[];
}

export interface HudRenderInput {
  mode: "title" | "play" | "pause" | "codex" | "end";
  tab: string;
  save: Save;
  stored: Save | null;
  storageOK: boolean;
  saveCorrupted?: boolean;
  selectedDifficulty: Difficulty;
  preferences: { shake: boolean; contrast: boolean };
  muted: boolean;
  volume: number;
  bgmVolume: number;
  quality: "soft" | "dream" | "webgpu";
  graphicsBusy: boolean;
  reduced: boolean;
  locale?: Locale;
  bgmCue: BgmCue;
  boonChoices: BoonDef[] | null;
  princessChoice?: {
    title: string;
    subtitle: string;
    dialogue: string;
    restored: boolean;
  } | null;
  cinematicDialog?: CinematicDialogView | null;
  townPanel?: TownPanelView | null;
  toastText: string;
  toastVisible: boolean;
  gradeBanner: {
    room: string;
    grade: EncounterGrade;
    isNewBest: boolean;
    detail: string;
    until: number;
  } | null;
  nowReal: number;
  scene?: HudSceneSnapshot;
  codex?: {
    dataSource: Save;
    entries: CodexEntry[];
    state: {
      category: CodexCategoryId;
      selectedId: string;
      query: string;
      unlockedOnly: boolean;
      previewTrack: BgmTrackId | null;
      started: boolean;
    };
  };
}

/** Build the HUD & overlay markup from pure snapshot state, keeping DOM identity stable. */
export function buildHudMarkup(input: HudRenderInput): {
  panel: string;
  markup: string;
} {
  const {
    mode,
    tab,
    save,
    stored,
    storageOK,
    boonChoices,
    princessChoice,
    scene,
  } = input;
  const maxHp = scene?.maxHp ?? 5;
  const hp = Math.min(maxHp, scene?.hp ?? maxHp);
  const energy = scene?.energy ?? 100;
  const bossCleared = (id: BossId) => save.clearedBosses.includes(id);

  const loc: Locale = input.locale ?? getLocale();
  const tr = (key: string, params?: Record<string, string | number>) =>
    t(key, params, loc);
  const langSwitchMarkup = `<div class="lang-switch" role="group" aria-label="${escapeHtml(tr("lang.ariaSwitch"))}"><button type="button" class="lang-btn ${loc === "zh-CN" ? "active" : ""}" data-lang="zh-CN" aria-pressed="${loc === "zh-CN"}">简体中文</button><button type="button" class="lang-btn ${loc === "en-US" ? "active" : ""}" data-lang="en-US" aria-pressed="${loc === "en-US"}">English</button></div>`;
  let panel = "";
  if (mode === "title") {
    panel = `${langSwitchMarkup}${titleCrestSvg()}<div class="eyebrow">A SMALL ADVENTURE · 01</div><h1>${escapeHtml(tr("meta.brand"))}</h1><p>在世界醒来之前，借一束光出发。<br>穿过四幕战斗庭院，击败守关者，让晨光重回门后。</p><div class="actions"><button class="btn primary" data-action="new">${escapeHtml(tr("title.newJourney"))}</button>${stored ? `<button class="btn" data-action="continue">${escapeHtml(tr("title.continueJourney"))}</button>` : ""}<button class="btn" data-action="codex">${escapeHtml(tr("title.codex"))}</button><button class="btn" data-action="help">${escapeHtml(tr("title.controls"))}</button></div>${stored ? `<p class="continue-summary">继续位置：${continueLocationName(stored)} · ${stored.clearedBosses?.length ?? 0}/4 守关者 · ${formatTime(stored.elapsed)}</p>` : input.saveCorrupted ? `<p class="smallwarn">检测到损坏的本地存档，未能自动读取；开启新旅程将创建新的进度。</p>` : ""}<div class="title-now-playing">${musicBarsMarkup()}<span>曲目 · ${BGM_TRACKS[input.bgmCue.track].title}</span></div><p class="smallwarn">请使用电脑键盘游玩，推荐窗口宽度 1024 像素以上。</p>`;
  }

  if (mode === "pause" && scene) {
    const unlockedSyn = activeSynergies(save.boons);
    const synergyBlock = unlockedSyn.length
      ? `<div class="synergies-block"><h4>已激活共鸣羁绊 (${unlockedSyn.length}/6)</h4><div class="cards">${unlockedSyn
          .map(
            (s) =>
              `<div class="card synergy-card" style="--accent:${s.accent}"><div class="eyebrow">SYNERGY · ${s.requires.map((r) => BOONS[r].name).join(" + ")}</div><strong>✦ ${s.name}</strong><p>${s.summary}</p></div>`,
          )
          .join("")}</div></div>`
      : "";
    const boonCards = save.boons
      .map((id) => BOONS[id])
      .filter(Boolean)
      .map(
        (b) =>
          `<div class="card boon-owned" style="--accent:${b.accent}"><div class="boon-owned-head"><span class="boon-mini-sigil">${boonIconSvg(b.id)}</span><div><div class="eyebrow">${b.tag}</div><strong>${b.name}</strong></div></div><p>${b.summary}</p></div>`,
      )
      .join("");
    const bestiaryContent = `<div class="bestiary-section"><h4>庭院敌影 (${CREATURE_KINDS.filter((k) => (save.bestiary[k] ?? 0) > 0).length}/6)</h4><div class="bestiary-grid">${CREATURE_KINDS.map(
      (k) => {
        const spec = CREATURES[k];
        const count = save.bestiary[k] ?? 0;
        return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="boon-owned-head"><span class="boon-mini-sigil">${creatureIconSvg(k)}</span><div><div class="eyebrow">${spec.role} · ${spec.baseHp} HP</div><strong>${count ? spec.name : `${spec.name}（未击败）`}</strong></div><small class="kill-count">击破 ${count}</small></div><p class="weakness-pill">${count ? `克制：${spec.weakness}` : "首次击败该敌影后记录弱点档案"}</p></div>`;
      },
    ).join(
      "",
    )}</div><h4>精英词缀 (${ELITE_KINDS.filter((k) => (save.bestiary[`elite:${k}`] ?? 0) > 0).length}/${ELITE_KINDS.length}) &amp; 守关者 (${BOSS_ORDER.filter((id) => bossCleared(id) || (save.bestiary[`boss:${id}`] ?? 0) > 0).length}/4)</h4><div class="bestiary-grid">${ELITE_KINDS.map(
      (k) => {
        const el = ELITES[k];
        const count = save.bestiary[`elite:${k}`] ?? 0;
        return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="eyebrow">ELITE · 击破 ${count}</div><strong>${el.name}</strong><p>${el.summary}</p><p class="weakness-pill">${count ? `对策：${el.weakness}` : "击败对应精英后记录对策"}</p></div>`;
      },
    ).join("")}${BOSS_ORDER.map((id, i) => {
      const p = BOSSES[id];
      const count = save.bestiary[`boss:${id}`] ?? (bossCleared(id) ? 1 : 0);
      return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="eyebrow">ACT 0${i + 1} BOSS · 击败 ${count}</div><strong>${p.name}</strong><p>${count ? `${p.normalHp}/${p.challengeHp} HP · 招架冲锋或反弹晶刃可打出失衡，T 键束缚撕开防御。` : "击败该幕守关者后解锁档案与重战。"}</p></div>`;
    }).join("")}</div></div>`;
    const roomIdx = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(scene.x / ROOM_WIDTH)),
    );
    const inOutNow = isInOutland(scene.x);
    const inTownNow = isInTown(scene.x);
    const canWarp = scene.started && !scene.arena && !scene.inEncounter;
    const regionCard = inOutNow
      ? `<section class="trial-card"><div><small>当前所在 · 极渊外域</small><strong>${(scene.y ?? 1100) >= 1520 ? "极渊铸心殿 · 地下二层" : "渊铁前哨 · 地下一层"}</strong></div><p>${save.outlandSeal ? "✧ 已获「极渊锻印」· 可经裂隙返回碎镜长桥" : "◇ 潜入地下二层铸心锻炉击败烬渊铸主 · 莫尔加"}</p><small>上方路线图仍可点击已解锁地表花园快速传送。</small></section>`
      : inTownNow
        ? `<section class="trial-card"><div><small>当前所在 · 西维边镇</small><strong>晨雾驿镇 · ${escapeHtml(scene.townDistrict ?? "北境街区")}</strong></div><p>✧ 可在镇内逛街、打听情报、揭取悬赏或推门重返露水门廊</p><small>上方路线图可随时快速传送回已解锁地表花园。</small></section>`
        : trialCardHtml(roomIdx, save.trials);
    const content =
      tab === "旅程"
        ? `<div class="current-quest"><small>当前目标</small><h3>${escapeHtml(scene.guideObjective.title)}</h3><p>${escapeHtml(scene.guideObjective.detail)} · ${escapeHtml(scene.nextGuideStep.action)}</p><small>光箭头指向下一处落脚点；H 可显示或收起。点击路线图中已解锁的花园可快速传送，或随时重战已击败的守关者。</small></div>${journeyMapHtml(save, scene.x, canWarp)}${regionCard}<p>主线不再要求点灯或唤醒石碑：击败每一幕的守关者，下一道门才会打开。石碑负责存档与满状态休整，点亮棱镜可回血并永久加速光能恢复；集齐 3 枚风语玻璃签、选取「晨露生机」祝福，或取得「极渊锻印」「西维北境星徽」均可提升生命上限。</p><div class="cards">${BOSS_ORDER.map((id, i) => `<div class="card"><div class="eyebrow">ACT 0${i + 1} / ${bossCleared(id) ? "CLEARED" : "WAITING"}</div><h3>${BOSSES[id].name}</h3><p>${["露水门廊 · 第一幕", "碎镜长桥 · 第二幕", "风铃树冠 · 第三幕", "彼此生长的花庭 · 终幕"][i]}</p><strong>${bossCleared(id) ? "✧ 已击败" : "◇ 守关中"}</strong>${bossCleared(id) ? `<button class="btn rematch-btn" data-rematch="${id}">再次挑战</button>` : ""}</div>`).join("")}</div><p>旅程时间 ${formatTime(save.elapsed)} · 守关者 ${save.clearedBosses.length}/4 · 祝福 ${save.boons.length}/12 · 羁绊 ${unlockedSyn.length}/6</p>`
        : tab === "图鉴"
          ? bestiaryContent
          : tab === "日志"
            ? `<ul class="logs">${save.logs.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`
            : tab === "背包"
              ? `${synergyBlock}<div class="cards"><div class="card"><strong>◈ ${save.beads.length} 玻璃珠</strong><p>清晨留下的碎光。每 20 颗永久提升 5% 光能恢复。</p></div><div class="card"><strong>✧ ${save.trials.filter((t) => t.startsWith("seal-")).length} / 6 风语玻璃签</strong><p>集齐 3 枚风语签额外提升 1 点生命上限，并加速滑翔。</p></div><div class="card"><strong>✦ ${save.lenses.length} / 24 棱镜</strong><p>每点亮一盏棱镜回复生命并永久提升 2% 光能恢复。</p></div>${boonCards}${save.stones.map((i) => `<div class="card"><strong>${names[i]}印记</strong><p>${stories[i]}</p></div>`).join("")}</div>`
              : `<p>A / D 或 ← / →：移动（按住 C 慢行）　　空格：跳跃 / 空中二段跳（激活「青空舞者」可三段跳）　　S / ↓ + 空格：穿下平台<br>风场与机关：踩踏「弹跳露苞」可高跃；击碎庭院「爆裂露晶」引爆范围破甲波；借上升风登高，F 反转横风 8 秒<br>左键：攻击（三段重斩与空中剑舞破甲）　　Shift：冲刺（冷却 ${scene.stats.dashCooldown.toFixed(2)} 秒）<br>右键：招架（反弹敌方刺棘晶针与守卫晶刃，并获得反击势能；弹反突刺直接打出失衡）<br>V：凝露回春（45 光能回复 1 点生命）　　T：藤蔓束缚（${scene.stats.bindCost} 光能，可破镜盾并净化周围毒池）　　F：交互<br>Tab：旅程 / 图鉴页（支持花园传送与 Boss 重战）　　Esc：暂停 / 返回　　H：显示 / 收起引导</p><p>肃清庭院遭遇战与击败守关者触发「晨露祝福 · 三选一」，可按 1 / 2 / 3 快速选取；集齐特定双祝福自动觉醒共鸣羁绊。坠落返回安全地面，倒下返回石碑，不丢失玻璃珠、祝福与图鉴。</p>`;
    panel = `<div class="eyebrow">TAKE A BREATH</div><h2>暂停 · 旅程手记</h2><div class="tabs">${["旅程", "图鉴", "日志", "背包", "操作"].map((t) => `<button class="btn ${tab === t ? "active" : ""}" data-tab="${t}">${t}</button>`).join("")}</div><div class="page-content">${content}</div><div class="actions"><button class="btn primary" data-action="${scene.started ? "resume" : "title"}">${scene.started ? "继续探索 →" : "返回标题"}</button><button class="btn" data-action="codex">晨露博物志 (B)</button>${scene.started ? '<button class="btn" data-action="checkpoint" title="保留所有收集和任务进度">回到检查点</button>' : ""}<button class="btn" data-action="restart">重新开始</button>${scene.started ? '<button class="btn" data-action="title">回到标题</button>' : ""}</div>`;
  }

  if (mode === "end" && scene) {
    panel = `<div class="eyebrow">THE MORNING REMEMBERS</div><h1>清晨，为你醒来</h1><p>四道守关的阴影已经安息。露珠滑落，藤蔓舒展，沉默的庭院终于重新呼吸。<br>谢谢你，替这个世界带回温柔。</p><div class="cards"><div class="card"><strong>${save.clearedBosses.length} / 4</strong><p>守关者已全部击败</p></div><div class="card"><strong>${save.beads.length} / ${scene.totalBeads}</strong><p>收集的玻璃珠（含敌人与精英掉落）</p></div><div class="card"><strong>${formatTime(save.elapsed)}</strong><p>与你一起走过的时间</p></div></div><div class="actions"><button class="btn primary" data-action="resume">继续漫步 →</button><button class="btn" data-action="restart">再走一次</button></div>`;
  }

  if (mode === "play" && boonChoices) {
    panel = `<div class="eyebrow">DEWLIGHT BLESSING · 选择一份构筑</div><h2>晨露祝福 · 三选一</h2><p>庭院回响着你的剑锋。任选一项祝福融入本次旅程（按 1 / 2 / 3 或点击选择）。</p><div class="boon-cards" data-ids="${boonChoices.map((b) => b.id).join(",")}">${boonChoices
      .map((b, idx) => {
        const syn = pendingSynergyFor(save.boons, b.id);
        return `<button class="boon-card" data-boon="${b.id}" style="--accent:${b.accent};--i:${idx}"><div class="boon-head"><span class="boon-sigil-wrap">${boonIconSvg(b.id)}</span><span class="boon-tag">${b.tag}</span><kbd>${idx + 1}</kbd></div><strong>${b.name}</strong><p>${b.summary}</p>${syn ? `<div class="synergy-hint">✦ 可激活羁绊：${syn.name} · ${syn.summary}</div>` : ""}<span class="boon-pick">点击或按 ${idx + 1} 融入祝福 →</span></button>`;
      })
      .join("")}</div>`;
  } else if (mode === "play" && princessChoice) {
    panel = `<div class="princess-dialog-layout"><div class="princess-portrait-frame">${princessPortraitSvg()}</div><div class="princess-dialog-main"><div class="eyebrow">ELVEN SOVEREIGN · 隐藏首领降临</div><h2>${escapeHtml(princessChoice.title)}</h2><div class="princess-restore-pill">✦ ${princessChoice.restored ? "王女降临前已为你回满生命与光能，并净化所有减速与束缚" : "晨星之誓 · 决斗公平展开"}</div><p class="princess-quote">${escapeHtml(princessChoice.dialogue)}</p><div class="princess-choices" data-princess-dialog="1"><button class="boon-card princess-card apologize" data-princess-choice="apologize"><div class="boon-head"><span class="boon-tag">选择 1 · 体面退避</span><kbd>1</kbd></div><strong>诚恳道歉 · 敛剑退避</strong><p>向晨星王女致意收剑。她将冷哼离去，保留战利与晨露祝福三选一。</p><span class="boon-pick">点击或按 1 退避 →</span></button><button class="boon-card princess-card provoke" data-princess-choice="provoke"><div class="boon-head"><span class="boon-tag">选择 2 · 真之试炼</span><kbd>2</kbd></div><strong>挑衅开战 · 迎战王女</strong><p>警告：力速双 A · 共享双槽双重咏唱 · 高阶控制与晨星裁决，极其棘手！</p><span class="boon-pick">点击或按 2 迎战王女 →</span></button></div></div></div>`;
  }

  const dashCd = scene ? scene.stats.dashCooldown : 0.7;
  const dashReady = scene
    ? Math.min(1, (scene.clock - scene.dashAt) / dashCd)
    : 1;
  const bannerRoom = rooms[scene?.roomBannerIndex ?? 0];
  const outlandBannerMeta =
    scene?.roomBannerIndex === 6
      ? {
          eyebrow: "ABYSSAL OUTPOST",
          name: "渊铁前哨",
          region: "极渊外域 · 地下一层",
        }
      : scene?.roomBannerIndex === 7
        ? {
            eyebrow: "ABYSSAL FOUNDRY",
            name: "极渊铸心殿",
            region: "极渊外域 · 地下二层",
          }
        : null;
  const showRoomBanner = !!(
    scene?.started &&
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !scene.arena &&
    !scene.inEncounter &&
    (outlandBannerMeta || bannerRoom) &&
    scene.clock - scene.roomBannerAt < 3.2
  );
  const roomBanner =
    showRoomBanner && scene
      ? outlandBannerMeta
        ? `<div class="room-banner" aria-live="polite"><small>${outlandBannerMeta.eyebrow}</small><strong>${outlandBannerMeta.name}</strong><span>${outlandBannerMeta.region}</span></div>`
        : `<div class="room-banner" aria-live="polite"><small>${["FIRST GARDEN", "SECOND GARDEN", "GLASS TERRACE", "CONSERVATORY", "BELL CANOPY", "FINAL BLOOM"][scene.roomBannerIndex] ?? "GARDEN"}</small><strong>${bannerRoom.name}</strong><span>${["晨露庭院", "玻璃阶地", "藤冠高台"][bannerRoom.region] ?? ""}</span></div>`
      : "";
  const activeArenaBoss = scene?.arenaBoss;
  const activePrincess =
    scene?.princess && scene.princess.phase !== "dialog"
      ? scene.princess
      : null;
  const isTownHere = !!scene?.started && isInTown(scene.x);
  const tw = isTownHere && mode === "play" ? scene?.townWanted : null;
  const wa = isTownHere && mode === "play" ? scene?.westAssassin : null;
  const td = isTownHere && mode === "play" ? scene?.townDuel : null;
  const ts = isTownHere && mode === "play" ? scene?.townStealth : null;
  const te = scene?.started && mode === "play" ? scene?.townEtiquette : null;
  const guide = scene?.guideObjective;
  const guidance =
    guide &&
    scene.started &&
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !showRoomBanner &&
    scene.guideEnabled &&
    (save.clearedBosses.length < 4 || (isInOutland(scene.x) && !save.outlandSeal)) &&
    !scene.arena &&
    !scene.inEncounter &&
    !(isTownHere && ((tw && tw.level > 0) || !!td || !!wa))
      ? `<aside class="quest-banner ${scene.clock - scene.guideChangedAt < 6 ? "unfurled" : "settled"}" aria-label="当前旅程目标"><div class="quest-wings" aria-hidden="true"><svg viewBox="0 0 300 36"><g fill="none" stroke="#dcd7ae" stroke-width=".8" opacity=".7"><path d="M20 26Q82 33 136 17M280 26Q218 33 164 17M40 27Q44 13 59 20Q49 29 40 27M70 26Q76 10 88 17Q82 27 70 26M101 22Q109 8 119 14Q114 22 101 22M260 27Q256 13 241 20Q251 29 260 27M230 26Q224 10 212 17Q218 27 230 26M199 22Q191 8 181 14Q186 22 199 22"/></g><path d="M150 4L159 16L150 29L141 16Z" fill="#bfe6d52e" stroke="#e8dfb6" stroke-width=".9"/><path d="M150 4V29M141 16H159" stroke="#d1ead4" stroke-width=".6" opacity=".7"/><circle cx="130" cy="19" r="1.5" fill="#ded9ab"/><circle cx="170" cy="19" r="1.5" fill="#ded9ab"/></svg></div><small>循光而行 · ${escapeHtml(guide.room === 6 || guide.room === 7 ? "极渊外域" : (rooms[guide.room]?.name ?? "晨雾驿镇"))}</small><strong>${escapeHtml(guide.title)}</strong><div class="quest-detail">${escapeHtml(guide.detail)}</div><div class="quest-pips" aria-label="守关进度">${BOSS_ORDER.map((id) => `<i class="${bossCleared(id) ? "lit" : ""}"></i>`).join("")}<span>Tab 查看守关 · H 收起</span></div></aside>`
      : "";
  const townCombatHud = wa
    ? `<aside class="town-assassin-hud ${wa.phase}" aria-label="雾隙无影客突袭"><div class="town-assassin-head"><strong>？？？ · 雾隙无影客</strong><span>${wa.phase === "intro" ? "杀意骤临 · 谨防快慢刀与虚晃假闪！" : wa.phase === "retreat" ? escapeHtml(wa.retreatLine || "暗契封刃 · 遁入浓雾") : wa.isFinalIncoming ? `终末绝命慢刀蓄力中 · 第 20 刀切忌提前出手！（已格挡 ${wa.parries}）` : `快慢变拍二十连 · 连斩 ${wa.slashIndex}/${wa.total} · 已格挡 ${wa.parries}`}</span></div><div class="boss-hp town-assassin-hp"><i style="width:${Math.max(0, Math.min(100, (wa.slashIndex / Math.max(1, wa.total)) * 100))}%"></i></div></aside>`
    : td
      ? `<aside class="town-duel-hud" aria-label="望风崖切磋"><div class="town-duel-head"><strong>⚔ ${escapeHtml(td.name)}</strong><span>望风崖切磋赌斗 · 彩头 ${td.stake} 珠币 · ${td.hp}/${td.maxHp}</span></div><div class="boss-hp town-duel-hp"><i style="width:${Math.max(0, Math.min(100, (td.hp / Math.max(1, td.maxHp)) * 100))}%"></i></div></aside>`
    : tw && tw.level > 0
      ? `<aside class="town-wanted-hud level-${tw.level}" aria-label="晨雾驿镇通缉状态"><div class="town-wanted-stars">${"★".repeat(tw.level)}${"☆".repeat(3 - tw.level)}</div><div class="town-wanted-meta"><strong>${tw.level === 1 ? "哨所戒备 · 勿再挥剑" : tw.level === 2 ? "全镇封街 · 屋顶弓手出动" : "三星重缉 · 勇者队长率队迎击"}</strong><span>${tw.sewerEscapePct > 0 ? `暗渠潜遁消星中 ${Math.round(tw.sewerEscapePct)}%` : tw.level === 1 ? "向附近卫兵按 F 或右侧按钮交涉消星" : "退回 x=0 铁门 / 潜入暗渠 5 秒 / 击退罗兰"}</span></div>${tw.level === 1 ? `<button class="town-fine-btn" data-town-pay-fine="1" type="button">${tw.fineCost === 0 ? "星徽免罚消星" : `交涉赔款 · ${tw.fineCost} 珠币`}</button>` : ""}</aside>`
      : ts?.scryBeamActive
        ? `<aside class="town-scry-bar" aria-label="月镜扇形光束刺探"><strong>☽ 月镜扇形映照中</strong><div class="boss-hp"><i style="width:${ts.scryProgress}%"></i></div><span>${save.moonMirror ? `${ts.scryProgress}% · 持续按住 S/F 捕获秘报` : "未持月之镜 · 暂只可感知轮廓"}</span></aside>`
        : ts && (scene?.townPlane === "manor" || ts.suspicion > 1)
          ? `<aside class="town-suspicion-hud" aria-label="府邸金色疑心条"><div class="town-susp-head"><strong>◈ 府邸金色疑心值</strong><span>书记官：${ts.clerkState === "dozing" ? "打盹中 Zzz" : ts.clerkState === "bound" ? "已被藤蔓隔窗束缚" : ts.clerkState === "lured" ? "已引出观钟" : "清醒巡视中"} · ${ts.suspicion}%</span></div><div class="town-susp-fill"><i style="width:${ts.suspicion}%"></i></div></aside>`
          : "";
  const bossHud =
    scene?.started && mode === "play" && activeArenaBoss
      ? (() => {
          const group = scene.bosses.filter(
            (b) => b.bossId === activeArenaBoss.bossId,
          );
          return `<aside class="boss-hud" aria-label="守关者状态"><div class="boss-bars">${group
            .map((b, idx) => {
              const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
              const trailPct = scene.bossTrailPct(b);
              const label =
                group.length > 1
                  ? `${b.name} · ${idx === 0 ? "左影" : "右影"}`
                  : b.name;
              const shields =
                b.shield && b.shield > 0
                  ? `<span class="boss-shields">${"◈".repeat(b.shield)} 镜盾（招架晶刃 / T破盾）</span>`
                  : "";
              return `<div class="boss-bar ${b.enraged ? "enraged" : ""} ${b.hp <= 0 ? "down" : ""}"><div class="boss-meta"><strong>${label}${b.enraged ? '<em class="rage-tag">狂怒</em>' : ""}</strong>${shields}<span>${b.hp} / ${b.maxHp}</span></div><div class="boss-hp"><u class="boss-trail" style="width:${trailPct}%"></u><i style="width:${pct}%"></i><b class="boss-half" title="半血狂怒线"></b></div></div>`;
            })
            .join("")}</div></aside>`;
        })()
      : scene?.started && mode === "play" && activePrincess
        ? (() => {
            const p = activePrincess;
            const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
            const trailPct = scene.princessTrailPct ?? pct;
            const shownSlots =
              p.phase === "chant" && p.pendingChant
                ? p.pendingChant.slots
                : p.slots;
            const shields =
              p.shieldLayers > 0
                ? `<span class="boss-shields princess-shields">${"◈".repeat(p.shieldLayers)} 星穹护盾（重击/T破盾）</span>`
                : "";
            const slotHtml = [0, 1]
              .map((idx) => {
                const s = shownSlots[idx];
                const slotTitle = idx === 0 ? "槽位 A" : "槽位 B";
                if (!s) {
                  return `<span class="princess-slot-pill empty">${slotTitle} · 待蓄能</span>`;
                }
                const elMeta = PRINCESS_ELEMENTS[s.element];
                const tag = s.mode === "enchant" ? "✦附魔" : "✧法术";
                const chanting = p.phase === "chant" ? " chanting" : "";
                return `<span class="princess-slot-pill${chanting}" style="--slot-accent:${elMeta.color}">${slotTitle} · ${tag}·${elMeta.name}</span>`;
              })
              .join("");
            const challengeTag =
              p.difficulty === "challenge"
                ? '<em class="rage-tag" style="background:rgba(194,146,255,.28);border-color:#c292ff;color:#efd6ff">星冠战术</em>'
                : "";
            const chantTag =
              p.phase === "chant"
                ? p.difficulty === "challenge" && p.shieldLayers > 0
                  ? '<em class="chant-tag">双重咏唱 · 盾护稳咏（破盾/T可断）</em>'
                  : '<em class="chant-tag">双重咏唱 · 重击可断</em>'
                : "";
            return `<aside class="boss-hud" aria-label="晨星王女状态"><div class="boss-bars"><div class="boss-bar princess ${p.phase2 ? "phase2" : ""} ${p.hp <= 0 ? "down" : ""}"><div class="boss-meta"><strong>${p.name}${challengeTag}${p.phase2 ? '<em class="rage-tag princess-tag">晨星觉醒</em>' : ""}${chantTag}</strong>${shields}<span>${p.hp} / ${p.maxHp}</span></div><div class="boss-hp"><u class="boss-trail" style="width:${trailPct}%"></u><i style="width:${pct}%"></i><b class="boss-half" title="半血二阶段线"></b></div><div class="princess-slots">${slotHtml}</div></div></div></aside>`;
          })()
        : "";
  const inOut = isInOutland(scene?.x ?? 0);
  const inTown = isInTown(scene?.x ?? 0);
  const townPlaneLabelMap: Record<string, string> = {
    exterior: "外街与天际",
    tavern: "晨雾酒馆内",
    manor: "执政官府邸内",
    sewer: "地下酒窖暗渠",
  };
  const townDistrictName =
    scene?.townDistrict ?? (inTown ? townDistrictAt(scene?.x ?? 0).name : "");
  const townPlaneLabel =
    townPlaneLabelMap[scene?.townPlane ?? "exterior"] ?? "晨雾驿镇";
  const encInfo = scene?.encounterStatus;
  const encounterHud =
    scene?.started &&
    mode === "play" &&
    encInfo &&
    !activeArenaBoss &&
    !activePrincess
      ? `<div class="encounter-hud" role="status">✦ ${inOut ? "裂隙封锁" : "藤蔓封路"} · 第 ${encInfo.wave}/2 波 · 剩余 ${encInfo.remaining} 敌</div>`
      : "";
  const curRoom = Math.min(
    rooms.length - 1,
    Math.max(0, Math.floor((scene?.x ?? 0) / ROOM_WIDTH)),
  );
  const progressRail =
    scene?.started && mode === "play"
      ? (() => {
          if (inTown) {
            const townSpan = Math.abs(TOWN_MIN_X);
            const townPct = (x: number) =>
              Math.max(2, Math.min(98, ((x - TOWN_MIN_X) / townSpan) * 100));
            const markers = TOWN_DISTRICTS.map(
              (d) =>
                `<i class="rail-enc done" style="left:${townPct((d.minX + d.maxX) * 0.5)}%" title="${d.name}"></i>`,
            ).join("");
            return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${townPct(scene.x)}%"></b></div>`;
          }
          if (inOut) {
            const outPct = (x: number) =>
              Math.max(
                2,
                Math.min(98, ((x - OUTLAND_ORIGIN_X) / OUTLAND_WIDTH) * 100),
              );
            const markers = outlandEncounters
              .map(
                (e) =>
                  `<i class="rail-enc ${scene.encounterCleared.has(e.id) || Boolean(save.bestGrades[e.id]) ? "done" : ""}" style="left:${outPct(e.x)}%" title="极渊战场"></i>`,
              )
              .join("");
            return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${outPct(scene.x)}%"></b></div>`;
          }
          const rx = rooms[curRoom].x;
          const pct = (x: number) =>
            Math.max(2, Math.min(98, ((x - rx) / ROOM_WIDTH) * 100));
          const markers = [
            ...encounters
              .filter((e) => e.room === curRoom)
              .map(
                (e) =>
                  `<i class="rail-enc ${scene.encounterCleared.has(e.id) || Boolean(save.bestGrades[e.id]) ? "done" : ""}" style="left:${pct(e.x)}%" title="战斗庭院"></i>`,
              ),
            ...BOSS_ORDER.filter((id) => BOSSES[id].room === curRoom).map(
              (id) =>
                `<i class="rail-boss ${bossCleared(id) ? "done" : ""}" style="left:${pct(BOSSES[id].x)}%" title="${BOSSES[id].name}"></i>`,
            ),
          ].join("");
          return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${pct(scene.x)}%"></b></div>`;
        })()
      : "";
  const boonStrip =
    scene?.started && mode === "play" && save.boons.length > 0
      ? `<span class="boon-strip" title="${save.boons.map((id) => BOONS[id]?.name).join(" · ")}">✦ 祝福 <strong>${save.boons.length}</strong></span>`
      : "";
  const moonMirrorBadge =
    scene?.started && mode === "play" && save.moonMirror
      ? `<span class="relic-badge moon-mirror-badge" title="月之镜（启关暂封 · 余光可映）· 云上启关暂不可用，镇内可用于折射刺探"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="11.5" rx="6.5" ry="8.5" fill="#17385a" stroke="#b6ebff" stroke-width="1.6"/><path d="M12 6A5 5 0 1 0 16 13.5A3.8 3.8 0 1 1 12 6Z" fill="#fff5ca"/></svg>月之镜<em>启关暂封</em></span>`
      : "";
  const siviSignetBadge =
    scene?.started && mode === "play" && hasSiviStarSignet(save)
      ? `<span class="relic-badge sivi-signet-badge" title="西维北境星徽 · 西维驿镇崇敬信物，最大生命 +1">✦ 星徽<em>+1 心</em></span>`
      : "";
  const contractShardBadge =
    scene?.started && mode === "play" && save.town?.assassinContractShard
      ? `<span class="relic-badge contract-shard-badge" title="无名暗契残片 · 成功招架额外 +6 光能，五秒内下次斩击 +1 影痕伤">🗡 暗契残片<em>+6光 / +1伤</em></span>`
      : "";
  const townGearBadges =
    scene?.started && mode === "play" && te
      ? `${te.portableAleFlask > 0 ? `<span class="relic-badge town-flask-badge" title="外带麦酒暖身皮壶 · 门内V键零消耗急救">⚱ 酒壶<em>×${te.portableAleFlask}</em></span>` : ""}${te.pendingTemper ? `<span class="relic-badge town-temper-badge" title="北境精钢淬火 · 门内攻击与技能伤害 +1">⚒ 淬剑<em>+1 伤</em></span>` : ""}${isTownHere ? `<span class="relic-badge town-stance-badge ${te.swordDrawn ? "drawn" : "sheathed"}" title="${te.swordDrawn ? "已拔剑出鞘 · 附近民众避让" : "收剑漫步态 · 双击或长按左键即可拔剑"}">${te.swordDrawn ? "⚔ 已拔剑" : "❖ 收剑步态"}</span>` : ""}`
      : "";
  const skillbar = scene?.started
    ? (() => {
        const healCd = 0.7;
        const healLeft = Math.max(0, healCd - (scene.clock - scene.healAt));
        const healFull = hp >= maxHp;
        const hasFlask = !inTown && (te?.portableAleFlask ?? 0) > 0;
        const healReady =
          !healFull &&
          !scene.healBlocked &&
          healLeft <= 0 &&
          (energy >= 45 || hasFlask);
        const healUrgent = healReady && hp <= 2;
        const healStatus = healFull
          ? "生命已满"
          : scene.healBlocked
            ? "受控中"
            : healLeft > 0
              ? `${healLeft.toFixed(1)} 秒`
              : energy >= 45
                ? "45 光 · 回 1 心"
                : hasFlask
                  ? "麦酒壶 · 回 1 心"
                  : "45 光 · 不足";
        const healSlot = `<div class="skill-slot heal-slot ${healReady ? "ready" : "unavailable"} ${healUrgent ? "urgent" : ""}" data-skill="heal"><kbd>V</kbd><strong>凝露回春</strong><small>${healStatus}</small><i style="--cool:${(100 * healLeft) / Math.max(0.1, healCd)}%"></i></div>`;
        return `<aside class="skillbar" aria-label="剑舞技能">${scene.skillSlots
          .map(
            (s) =>
              `<div class="skill-slot ${s.again ? "again" : s.reason ? "unavailable" : "ready"}" data-skill="${s.id}"><kbd>${s.key}</kbd><strong>${s.name}</strong><small>${s.again ? "再按一次 · 瞬" : `${s.actualCost} 光 · ${s.reason || "就绪"}`}</small><i style="--cool:${s.cooldownPct}%"></i></div>`,
          )
          .join("")}${healSlot}</aside>`;
      })()
    : "";

  if (panel && mode !== "end" && !boonChoices && !princessChoice) {
    panel += `<section class="skill-guide"><h3>剑舞连携 · Q → E → R · V 回血</h3><p>Q ${SKILLS.branch.name}：突进斩。E ${SKILLS.rise.name}：上挑升空，每次离地一次。R ${SKILLS.bloom.name}：仅空中三段剑舞。V 凝露回春：消耗 45 光能回复 1 点生命。按键会被记住并在可用时放出；命中后可立刻接下一招、冲刺或跳跃。</p><p>敌人不会因技能被自动锁定；每次施放保留当前朝向。庭院的训练光影可以反复练习，不提供资源奖励。</p><button class="btn" data-action="training">${scene?.training ? "跳过" : "重开"}训练光影</button></section>`;
  }

  const difficultyLocked = !!(scene?.arena || scene?.inEncounter);
  const difficultySettings = `<label>守卫难度 <select id="difficulty" aria-label="守卫难度" ${difficultyLocked ? "disabled" : ""}><option value="normal" ${(scene?.started ? save.difficulty : input.selectedDifficulty) !== "challenge" ? "selected" : ""}>普通 · 标准</option><option value="challenge" ${(scene?.started ? save.difficulty : input.selectedDifficulty) === "challenge" ? "selected" : ""}>挑战 · 高压</option></select></label>${difficultyLocked ? "<small>战斗中不可切换。先结束当前战斗或回到检查点，再选择难度。</small>" : ""}`;
  const streakMarkup =
    scene &&
    mode === "play" &&
    scene.killStreak >= 3 &&
    scene.clock - scene.lastKillAt < scene.stats.streakDuration
      ? `<span class="streak">连斩 ×${scene.killStreak}</span>`
      : "";
  const shieldBadge =
    scene?.started && scene.dewShield > 0
      ? `<span class="dew-shield-badge" title="晨露护盾：抵挡一次伤害">◈ 护盾</span>`
      : "";
  const snareBadge =
    scene?.started && mode === "play" && scene.snared
      ? `<span class="streak" style="background:rgba(128,44,218,.48);border-color:#d88cff;color:#f5dbff" title="已被魔链禁锢：连按空格/Shift挣脱或右键弹反">⛓ 禁锢 ${scene.snareRemaining.toFixed(1)}s</span>`
      : "";
  const chillBadge =
    scene?.started && mode === "play" && scene.chilled
      ? `<span class="streak" style="background:rgba(44,148,208,.45);border-color:#78dcff;color:#e6f9ff" title="寒霜减速：移动速度降低 30%">❄ 霜缓 ${scene.chillRemaining.toFixed(1)}s</span>`
      : "";
  const gradeBanner = input.gradeBanner;
  const gradeMarkup =
    scene?.started &&
    mode === "play" &&
    gradeBanner &&
    input.nowReal < gradeBanner.until
      ? `<aside class="grade-banner rank-${gradeBanner.grade.toLowerCase()}" aria-live="polite"><small>${escapeHtml(gradeBanner.room)} · 庭院结算</small><strong>RANK ${gradeBanner.grade}${gradeBanner.isNewBest ? " <em>NEW</em>" : ""}</strong><span>${escapeHtml(gradeBanner.detail)}</span></aside>`
      : "";
  const codexMarkup =
    mode === "codex" && input.codex
      ? renderCodexShell(
          input.codex.dataSource,
          input.codex.entries,
          input.codex.state,
          escapeHtml,
        )
      : "";

  const cinema = mode === "play" ? input.cinematicDialog : null;
  const moodLabelMap: Record<DialogueMood, string> = {
    annoyed: "抱怨",
    smug: "嚣张",
    mocking: "毒舌",
    tsundere: "傲娇",
    panicked: "慌乱",
    neutral: "投影",
  };
  const cinemaMarkup = cinema
    ? `<div class="cinema-overlay" data-cutscene-dialog="1" role="dialog" aria-label="${escapeHtml(cinema.speaker)}">
        <div class="cinema-bar top" aria-hidden="true"></div>
        <div class="cinema-bar bottom" aria-hidden="true"></div>
        <button class="cinema-skip-btn" data-dialog-skip="1" type="button">${escapeHtml(cinema.skipLabel ?? "跳过演出 (Esc) ⏭")}</button>
        ${
          cinema.showMirrorBanner
            ? `<div class="relic-obtain-banner" role="status"><small>KEY RELIC · 星穹信物入手</small><strong>✦ 获得关键信物 · 月之镜（暂封）</strong><span>尚缺其余启关信物与《封关律》解除 · 暂不可使用</span></div>`
            : ""
        }
        <section class="cinema-dialog-box" data-dialog-advance="1">
          <div class="cinema-portrait">
            ${cinema.portraitSvg ?? serenaPortraitSvg(cinema.mood)}
            <span class="cinema-mood-tag">${moodLabelMap[cinema.mood] ?? "投影"}</span>
          </div>
          <div class="cinema-body">
            <div class="cinema-head">
              <span class="cinema-eyebrow">${escapeHtml(cinema.title)}</span>
              <strong>${escapeHtml(cinema.speaker)}</strong>
            </div>
            <p class="cinema-text" role="status" aria-live="polite" aria-atomic="true">${escapeHtml(cinema.text)}</p>
            ${
              cinema.fullyRevealed && cinema.choices?.length
                ? `<div class="cinema-choices">${cinema.choices
                    .map(
                      (c, idx) =>
                        `<button class="cinema-choice-btn" data-dialog-choice="${escapeHtml(c.id)}" type="button"><kbd>${idx + 1}</kbd><span>${escapeHtml(c.label)}</span>${c.hint ? `<small>${escapeHtml(c.hint)}</small>` : ""}</button>`,
                    )
                    .join("")}</div>`
                : `<div class="cinema-hint">${cinema.fullyRevealed ? "Space / Enter / F / 点击继续 ▸" : "点击或按 Space 显示整句…"}</div>`
            }
          </div>
        </section>
      </div>`
    : "";

  const tp = mode === "play" ? input.townPanel : null;
  const townPanelMarkup = tp
    ? `<div class="town-modal-overlay" role="dialog" aria-label="${escapeHtml(tp.title)}">
        <section class="town-modal-card">
          <header class="town-modal-head">
            <div>
              <small>MORNING MIST TOWN · 西维边镇</small>
              <h2>${escapeHtml(tp.title)}</h2>
              <p>${escapeHtml(tp.subtitle)}</p>
            </div>
            <div class="town-wallet-pills">
              <span class="town-pill coins">◈ 珠币 <strong>${tp.coins}</strong></span>
              <span class="town-pill rep tone-${escapeHtml(tp.reputationTone ?? "neutral")}">❖ ${escapeHtml(tp.reputationTierLabel ?? "西维声望")} <strong>${tp.reputation}</strong></span>
              <button class="town-close-btn" data-town-close="1" type="button">关闭 (Esc)</button>
            </div>
          </header>
          <div class="town-modal-body">
            ${
              tp.kind === "shop" && tp.items
                ? tp.items
                    .map((item) => {
                      const shownPrice = item.effectivePrice ?? item.price;
                      return `<div class="town-item-row ${item.owned ? "is-owned" : ""}">
                        <div class="town-item-meta">
                          <strong>${escapeHtml(item.name)} <em class="town-tag">${item.kind === "permanent" ? "永久" : "消耗"}</em>${item.priceNote ? `<em class="town-price-note">${escapeHtml(item.priceNote)}</em>` : ""}</strong>
                          <p>${escapeHtml(item.desc)}</p>
                          <small>${escapeHtml(item.effectSummary)}</small>
                        </div>
                        <div class="town-item-action">
                          ${
                            item.owned
                              ? `<span class="town-owned-badge">已持有</span>`
                              : `<button class="town-action-btn ${shownPrice === 0 ? "ready" : ""}" data-town-buy="${escapeHtml(item.id)}" type="button" ${item.affordable ? "" : "disabled"}>${shownPrice === 0 ? "贵宾免费" : `购置 · ${shownPrice} 珠币`}</button>`
                          }
                        </div>
                      </div>`;
                    })
                    .join("")
                : ""
            }
            ${
              tp.kind === "bounties" && tp.bounties
                ? tp.bounties
                    .map(
                      (b) => `<div class="town-item-row ${b.secretNote ? "is-secret" : ""} ${b.completed ? "is-owned" : ""}">
                        <div class="town-item-meta">
                          <strong>${escapeHtml(b.title)} <em class="town-tag">${escapeHtml(b.issuer)}</em></strong>
                          <p>${escapeHtml(b.desc)}</p>
                          <small>条件：${escapeHtml(b.objectiveHint)} · 悬赏 ◈ ${b.rewardCoins} 珠币</small>
                        </div>
                        <div class="town-item-action">
                          ${
                            b.completed
                              ? `<span class="town-owned-badge">已结赏</span>`
                              : b.active && b.ready
                                ? `<button class="town-action-btn ready" data-bounty-claim="${escapeHtml(b.id)}" type="button">领取 ◈ ${b.rewardCoins} 珠币</button>`
                                : b.active
                                  ? `<span class="town-active-badge">进行中</span>`
                                  : `<button class="town-action-btn" data-bounty-accept="${escapeHtml(b.id)}" type="button">揭榜接取</button>`
                          }
                        </div>
                      </div>`,
                    )
                    .join("")
                : ""
            }
            ${
              tp.kind === "intel" && tp.intel
                ? tp.intel.length > 0
                  ? tp.intel
                      .map(
                        (intel) => `<div class="town-item-row">
                          <div class="town-item-meta">
                            <strong>${escapeHtml(intel.title)}</strong>
                            <p>${escapeHtml(intel.summary)}</p>
                            <small>声望变化：${intel.repDelta >= 0 ? `+${intel.repDelta}` : intel.repDelta}</small>
                          </div>
                          <div class="town-item-action">
                            <button class="town-action-btn ready" data-town-sell="${escapeHtml(intel.id)}" type="button">出货 · +${intel.payout} 珠币</button>
                          </div>
                        </div>`,
                      )
                      .join("")
                  : `<div class="town-empty-note">随身暂未持有未售出的密报。可凭月之镜在酒馆二楼、望风崖马车旁、府邸屋檐或钟楼俯瞰台刺探，或通过潜入/灌醉托比/通行牌取得。</div>`
                : ""
            }
            ${
              tp.kind === "fence" && tp.loot
                ? tp.loot.length > 0
                  ? tp.loot
                      .map(
                        (l) => `<div class="town-item-row is-secret">
                          <div class="town-item-meta">
                            <strong>${escapeHtml(l.title)} <em class="town-tag">失窃赃物</em></strong>
                            <p>${escapeHtml(l.desc)}</p>
                            <small>声望变化：${l.repDelta}</small>
                          </div>
                          <div class="town-item-action">
                            <button class="town-action-btn ready" data-town-fence="${escapeHtml(l.id)}" type="button">销赃 · +${l.effectiveCoins} 珠币</button>
                          </div>
                        </div>`,
                      )
                      .join("")
                  : `<div class="town-empty-note">随身暂未携带可销赃的王室器物。执政官府邸二楼陈列柜藏着上等银器。</div>`
                : ""
            }
          </div>
        </section>
      </div>`
    : "";

  const markup = `<div class="screen-aura" aria-hidden="true"></div>${skillbar}${bossHud}${townCombatHud}${encounterHud}${guidance}${roomBanner}${gradeMarkup}${progressRail}<header class="topbar"><div class="brand">${escapeHtml(tr("meta.brand"))}<small>${escapeHtml(tr("meta.brandSub"))}</small></div><div class="hud"><span class="hearts" aria-label="生命 ${hp} / ${maxHp}">${Array.from({ length: maxHp }, (_, i) => `<svg class="heart ${i < hp ? "full" : "empty"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C8 17 2 13 2 7.5C2 2 9 1 12 6C15 1 22 2 22 7.5C22 13 16 17 12 21Z"/></svg>`).join("")}</span>${shieldBadge}${snareBadge}${chillBadge}<span>光能 <strong>${Math.floor(energy)}</strong><span class="energy"><i style="width:${energy}%"></i></span></span><span>◈ <strong>${(save.beadCoins ?? save.beads.length).toString().padStart(2, "0")}</strong></span><span>守关 <strong>${save.clearedBosses.length}/4</strong></span>${boonStrip}${moonMirrorBadge}${siviSignetBadge}${contractShardBadge}${townGearBadges}${streakMarkup}<button class="iconbtn" data-action="pause" aria-label="暂停旅程">Ⅱ</button></div></header><div class="location"><span>${inTown ? "SIVI FRONTIER · MORNING MIST TOWN" : inOut ? "ABYSSAL OUTLAND" : "THE DEWBOUND JOURNEY"}</span><b>${inTown ? "晨雾驿镇" : inOut ? "极渊外域" : ["晨露庭院", "玻璃阶地", "藤冠高台"][scene?.region ?? 0]}</b><p>${inTown ? `${townDistrictName} · ${townPlaneLabel} · ${townReputationMeta(save.town?.reputation ?? 0).label}` : inOut ? ((scene?.y ?? 1100) >= 1520 ? "极渊铸心殿 · 地下二层" : "渊铁前哨 · 地下一层") : save.clearedBosses.length >= 4 ? "晨光已经归来，继续寻找遗漏的微光。" : `${rooms[curRoom].name} · ${scene?.lensObjective ?? "前往下一幕"}`}</p></div><footer class="bottom"><div class="keys"><span><kbd>A D</kbd>移动 / C 慢行</span><span><kbd>SPACE</kbd>跳跃 / ${scene?.stats.maxAirJumps === 2 ? "三段跳" : "二段跳"}</span><span><kbd>左/右键</kbd>攻·招架</span><span><kbd class="dash-key" style="--ready:${dashReady * 100}%" title="${dashReady >= 1 ? "冲刺已就绪" : "冲刺恢复中"}">SHIFT</kbd>冲刺</span><span><kbd>T</kbd>束缚</span><span><kbd>F</kbd>交互</span><span><kbd>B / TAB</kbd>博物志·旅程</span></div><div class="chapter">${scene?.snared ? "⛓ 魔链禁锢 · 连按 空格 / Shift 挣脱，或右键绝境弹反破链" : scene?.dollActive ? (scene.dollRecoverReady ? "\u7a7a\u683c / Shift \u00b7 \u53d7\u8eab" : "\u5931\u8861\u4e2d \u00b7 \u7a0d\u540e\u53ef\u53d7\u8eab") : scene && scene.clock < scene.riposteUntil ? "✦ 反击势能就绪 · 下击强化" : "\u2727 \u8ba9\u5fae\u5c0f\u7684\u5149\uff0c\u5e26\u4f60\u5411\u524d"}</div></footer>${scene?.started && mode === "play" && (hp <= 2 || energy < 25) ? `<div class="resource-status" role="status">${hp <= 2 ? "生命偏低 · V 消耗 45 光能回血，或石碑休憩" : "光能恢复中 · 束缚需要光能"}</div>` : ""}${scene?.started && mode === "play" && scene.clock - scene.pickupAt < 1.2 ? `<div class="pickup-note" aria-label="收集反馈">✧ +${scene.pickupCount} 玻璃珠</div>` : ""}${input.toastVisible && !cinema && !tp ? `<div class="toast" role="status">${escapeHtml(input.toastText)}</div>` : ""}${cinemaMarkup || townPanelMarkup || codexMarkup || (panel ? `<div class="overlay"><section class="panel">${panel}${boonChoices || princessChoice ? "" : `<div class="settings"><div class="settings-group"><small class="group-title">${escapeHtml(tr("settings.groupCombat"))}</small>${difficultySettings}<label><input id="guidance" type="checkbox" ${scene?.guideEnabled ? "checked" : ""}>${escapeHtml(tr("settings.guidance"))}</label><label><input id="shake" type="checkbox" ${input.preferences.shake ? "checked" : ""}>${escapeHtml(tr("settings.shake"))}</label></div><div class="settings-group"><small class="group-title">${escapeHtml(tr("settings.groupAudio"))}</small><label><input id="mute" type="checkbox" ${input.muted ? "checked" : ""}>${escapeHtml(tr("settings.mute"))}</label><label>${escapeHtml(tr("settings.sfxVolume"))} <input id="volume" type="range" min="0" max="1" step=".05" value="${input.volume}"></label><label>${escapeHtml(tr("settings.bgmVolume"))} <input id="bgm-volume" type="range" min="0" max="1" step=".05" value="${input.bgmVolume}"></label></div><div class="settings-group"><small class="group-title">${escapeHtml(tr("settings.groupDisplay"))}</small><label>${escapeHtml(tr("lang.label"))} <select id="locale" aria-label="${escapeHtml(tr("lang.ariaSwitch"))}"><option value="zh-CN" ${loc === "zh-CN" ? "selected" : ""}>简体中文</option><option value="en-US" ${loc === "en-US" ? "selected" : ""}>English</option></select></label><label>${escapeHtml(tr("settings.quality"))} <select id="quality" aria-label="${escapeHtml(tr("settings.quality"))}" ${input.graphicsBusy ? "disabled" : ""}><option value="soft" ${input.quality === "soft" ? "selected" : ""}>${escapeHtml(tr("settings.qualitySoft"))}</option><option value="dream" ${input.quality === "dream" ? "selected" : ""}>${escapeHtml(tr("settings.qualityDream"))}</option><option value="webgpu" ${input.quality === "webgpu" ? "selected" : ""}>${escapeHtml(tr("settings.qualityWebgpu"))}</option></select></label><label><input id="motion" type="checkbox" ${input.reduced ? "checked" : ""}>${escapeHtml(tr("settings.reducedMotion"))}</label><label><input id="contrast" type="checkbox" ${input.preferences.contrast ? "checked" : ""}>${escapeHtml(tr("settings.highContrast"))}</label></div><div class="settings-foot"><small class="graphics-status" role="status">${input.graphicsBusy ? "正在准备 WebGPU 光影…" : input.quality === "webgpu" ? "WebGPU 光影已启用 · 多重光晕与细微折射" : input.quality === "soft" ? "减少飘花、悬露与雾层，保留场景完整美术" : "完整花园层次与光效 · WebGPU 档需浏览器支持"}</small><small class="bgm-status" role="status">${musicBarsMarkup()}${escapeHtml(tr("settings.currentTrack", { title: BGM_TRACKS[input.bgmCue.track].title }))}</small></div></div>${storageOK ? "" : '<div class="notice">浏览器无法保存进度，本次旅程仍可正常游玩。</div>'}`}</section></div>` : "")}`;

  return { panel, markup };
}
