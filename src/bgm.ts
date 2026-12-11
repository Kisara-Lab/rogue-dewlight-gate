import type { BossPhase } from "./boss.ts";
import type { BossId } from "./content/bosses.ts";

export type BgmTrackId =
  | "theme"
  | "s1"
  | "s2"
  | "s3"
  | "s4"
  | "b1"
  | "b2"
  | "b3"
  | "b4"
  | "p1"
  | "p2"
  | "e00"
  | "d1"
  | "d2"
  | "db1"
  | "t1"
  | "t2"
  | "t3"
  | "t4"
  | "m1";

export type BgmIntensity = "normal" | "enraged";

export interface BgmTrackMeta {
  id: BgmTrackId;
  title: string;
  src: string;
  baseGain: number;
  enragedGain?: number;
  fadeIn: number;
  fadeOut: number;
  loop: boolean;
}

export interface BgmContext {
  mode: "title" | "play" | "pause" | "codex" | "end";
  started: boolean;
  region: number;
  inEncounter: boolean;
  outlandZone?: "b1" | "b2" | "boss";
  bossId?: BossId;
  bossPhase?: BossPhase;
  bossEnraged?: boolean;
  princessMode?: "dialog" | "combat" | "phase2";
  moonDeerCutscene?: boolean;
  townZone?: "peaceful" | "tavern" | "stealth" | "wanted";
  townAssassin?: boolean;
  previewTrack?: BgmTrackId | null;
}

export interface BgmCue {
  track: BgmTrackId;
  intensity: BgmIntensity;
  ducked: boolean;
  /** Optional custom ducking multiplier (0..1) when ducked is true. */
  duckGain?: number;
}

export const PAUSE_BGM_DUCK_GAIN = 0.38;
export const CODEX_BGM_DUCK_GAIN = PAUSE_BGM_DUCK_GAIN;
export const MOON_DEER_BGM_DUCK_GAIN = 0.52;

export interface BgmMix {
  muted: boolean;
  bgmVolume: number;
}

export interface BgmStateSnapshot {
  track: BgmTrackId | null;
  title: string;
  intensity: BgmIntensity;
  ducked: boolean;
  unlocked: boolean;
  hidden: boolean;
  effectiveVolume: number;
}

export const BGM_TRACKS: Record<BgmTrackId, BgmTrackMeta> = {
  theme: {
    id: "theme",
    title: "Wild Orchard · 主题曲",
    src: "./audio/bgm/theme-wild-orchard.mp3",
    baseGain: 0.8,
    fadeIn: 1.0,
    fadeOut: 0.9,
    loop: true,
  },
  s1: {
    id: "s1",
    title: "晨露门廊",
    src: "./audio/bgm/s1-misty-morning-garden.mp3",
    baseGain: 0.7,
    fadeIn: 1.1,
    fadeOut: 1.0,
    loop: true,
  },
  s2: {
    id: "s2",
    title: "碎镜与温室",
    src: "./audio/bgm/s2-glasshouse-echoes.mp3",
    baseGain: 0.7,
    fadeIn: 1.1,
    fadeOut: 1.0,
    loop: true,
  },
  s3: {
    id: "s3",
    title: "风铃花庭",
    src: "./audio/bgm/s3-high-canopy-trial.mp3",
    baseGain: 0.7,
    fadeIn: 1.1,
    fadeOut: 1.0,
    loop: true,
  },
  s4: {
    id: "s4",
    title: "荆棘与微光",
    src: "./audio/bgm/s4-blade-and-rhythm.mp3",
    baseGain: 0.78,
    fadeIn: 0.35,
    fadeOut: 0.85,
    loop: true,
  },
  b1: {
    id: "b1",
    title: "露冠守卫",
    src: "./audio/bgm/b1-tactical-duel.mp3",
    baseGain: 0.8,
    enragedGain: 0.98,
    fadeIn: 0.45,
    fadeOut: 0.9,
    loop: true,
  },
  b2: {
    id: "b2",
    title: "双影守卫",
    src: "./audio/bgm/b2-twin-blade-duel.mp3",
    baseGain: 0.8,
    enragedGain: 0.98,
    fadeIn: 0.45,
    fadeOut: 0.9,
    loop: true,
  },
  b3: {
    id: "b3",
    title: "破镜守卫",
    src: "./audio/bgm/b3-crystalline-boss-fight.mp3",
    baseGain: 0.8,
    enragedGain: 0.98,
    fadeIn: 0.45,
    fadeOut: 0.9,
    loop: true,
  },
  b4: {
    id: "b4",
    title: "终末守卫",
    src: "./audio/bgm/b4-sovereigns-last-stand.mp3",
    baseGain: 0.98,
    enragedGain: 0.98,
    fadeIn: 0.25,
    fadeOut: 1.2,
    loop: true,
  },
  p1: {
    id: "p1",
    title: "Moonlit Descent · 王女降临",
    src: "./audio/bgm/p1-moonlit-descent.mp3",
    baseGain: 0.78,
    fadeIn: 0.9,
    fadeOut: 0.8,
    loop: true,
  },
  p2: {
    id: "p2",
    title: "Sovereign of Twin Starlight · 双星王女",
    src: "./audio/bgm/p2-sovereign-of-twin-starlight.mp3",
    baseGain: 0.84,
    enragedGain: 0.98,
    fadeIn: 0.3,
    fadeOut: 1.1,
    loop: true,
  },
  e00: {
    id: "e00",
    title: "晨光尽头",
    src: "./audio/bgm/e00-dawn-after-the-battle.mp3",
    baseGain: 0.78,
    fadeIn: 1.4,
    fadeOut: 1.2,
    loop: true,
  },
  d1: {
    id: "d1",
    title: "Obsidian Bastion · 渊铁前哨",
    src: "./audio/bgm/d1-abyssal-outpost.mp3",
    baseGain: 0.76,
    fadeIn: 0.9,
    fadeOut: 0.9,
    loop: true,
  },
  d2: {
    id: "d2",
    title: "Magma Foundry · 极渊铸心殿",
    src: "./audio/bgm/d2-abyssal-foundry.mp3",
    baseGain: 0.78,
    fadeIn: 0.9,
    fadeOut: 0.9,
    loop: true,
  },
  db1: {
    id: "db1",
    title: "Chained Forge Titan · 烬渊铸主莫尔加",
    src: "./audio/bgm/db1-forge-lord-morga.mp3",
    baseGain: 0.88,
    enragedGain: 0.98,
    fadeIn: 0.35,
    fadeOut: 1.0,
    loop: true,
  },
  t1: {
    id: "t1",
    title: "Northern Frontier Autumn · 晨雾驿镇",
    src: "./audio/bgm/t1-morning-mist-town.mp3",
    baseGain: 0.72,
    fadeIn: 1.1,
    fadeOut: 1.0,
    loop: true,
  },
  t2: {
    id: "t2",
    title: "The Vanguard's Hearth · 晨雾酒馆",
    src: "./audio/bgm/t2-hearth-and-ale-tavern.mp3",
    baseGain: 0.7,
    fadeIn: 0.9,
    fadeOut: 0.9,
    loop: true,
  },
  t3: {
    id: "t3",
    title: "Shadow Market · 府邸暗影与黑市",
    src: "./audio/bgm/t3-velvet-shadows-and-sewer.mp3",
    baseGain: 0.68,
    fadeIn: 0.9,
    fadeOut: 0.9,
    loop: true,
  },
  t4: {
    id: "t4",
    title: "Belltower Chase · 戒严钟鸣与重剑对决",
    src: "./audio/bgm/t4-sivi-martial-duel.mp3",
    baseGain: 0.84,
    enragedGain: 0.95,
    fadeIn: 0.35,
    fadeOut: 0.95,
    loop: true,
  },
  m1: {
    id: "m1",
    title: "Moonlit Mirror Waltz · 月之鹿塞蕾娜",
    src: "./audio/bgm/m1-moon-deer-serena.mp3",
    baseGain: 0.42,
    fadeIn: 1.1,
    fadeOut: 1.0,
    loop: true,
  },
};

const BOSS_TRACK_MAP: Record<BossId, BgmTrackId> = {
  "dew-crown": "b1",
  twin: "b2",
  mirror: "b3",
  final: "b4",
};

/** Resolve which BGM track, intensity, and pause ducking apply for the current game state. */
export function resolveBgmCue(ctx: BgmContext): BgmCue {
  if (ctx.previewTrack) {
    return {
      track: ctx.previewTrack,
      intensity:
        ctx.previewTrack === "b4" || ctx.previewTrack === "p2"
          ? "enraged"
          : "normal",
      ducked: false,
    };
  }
  if (ctx.mode === "codex") {
    return {
      track: "theme",
      intensity: "normal",
      ducked: true,
      duckGain: CODEX_BGM_DUCK_GAIN,
    };
  }
  const ducked = ctx.mode === "pause";
  if (ctx.mode === "title") {
    return { track: "theme", intensity: "normal", ducked: false };
  }
  if (ctx.mode === "end") {
    return { track: "e00", intensity: "normal", ducked: false };
  }
  if (ctx.mode === "pause" && !ctx.started) {
    return { track: "theme", intensity: "normal", ducked: true };
  }
  if (ctx.princessMode === "dialog") {
    return { track: "p1", intensity: "normal", ducked: false };
  }
  if (ctx.princessMode === "combat" || ctx.princessMode === "phase2") {
    return {
      track: "p2",
      intensity: ctx.princessMode === "phase2" ? "enraged" : "normal",
      ducked,
    };
  }
  if (ctx.moonDeerCutscene) {
    return {
      track: "m1",
      intensity: "normal",
      ducked: true,
      duckGain: ducked ? PAUSE_BGM_DUCK_GAIN : MOON_DEER_BGM_DUCK_GAIN,
    };
  }
  if (ctx.townAssassin) {
    return {
      track: "t4",
      intensity: "normal",
      ducked: true,
      duckGain: 0.08,
    };
  }
  if (ctx.townZone === "wanted") {
    return { track: "t4", intensity: "normal", ducked };
  }
  if (ctx.townZone === "tavern") {
    return { track: "t2", intensity: "normal", ducked };
  }
  if (ctx.townZone === "stealth") {
    return { track: "t3", intensity: "normal", ducked };
  }
  if (ctx.townZone === "peaceful") {
    return { track: "t1", intensity: "normal", ducked };
  }
  if (ctx.outlandZone === "boss") {
    return {
      track: "db1",
      intensity: ctx.bossEnraged ? "enraged" : "normal",
      ducked,
    };
  }
  if (ctx.outlandZone === "b2") {
    return { track: "d2", intensity: "normal", ducked };
  }
  if (ctx.outlandZone === "b1") {
    return { track: "d1", intensity: "normal", ducked };
  }
  if (
    ctx.bossId &&
    ctx.bossPhase &&
    ctx.bossPhase !== "sleep" &&
    ctx.bossPhase !== "defeated"
  ) {
    const track = BOSS_TRACK_MAP[ctx.bossId];
    const intensity: BgmIntensity =
      ctx.bossId === "final" || ctx.bossEnraged ? "enraged" : "normal";
    return { track, intensity, ducked };
  }
  if (ctx.inEncounter) {
    return { track: "s4", intensity: "normal", ducked };
  }
  const track: BgmTrackId =
    ctx.region <= 0 ? "s1" : ctx.region === 1 ? "s2" : "s3";
  return { track, intensity: "normal", ducked };
}

interface ActiveChannel {
  id: BgmTrackId;
  audio: HTMLAudioElement;
  fade: number;
  fadeSpeed: number;
}

interface OutgoingChannel {
  id: BgmTrackId;
  audio: HTMLAudioElement;
  fade: number;
  trackGain: number;
  fadeSpeed: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function rampToward(current: number, target: number, rate: number, dt: number) {
  if (current === target || dt <= 0) return current;
  const step = rate * dt;
  return current < target
    ? Math.min(target, current + step)
    : Math.max(target, current - step);
}

/** Dual-channel HTMLAudioElement BGM player with crossfades, pause ducking, and enraged boost. */
export class BgmPlayer {
  private readonly cache = new Map<BgmTrackId, HTMLAudioElement>();
  private active: ActiveChannel | null = null;
  private outgoing: OutgoingChannel[] = [];
  private cue: BgmCue = { track: "theme", intensity: "normal", ducked: false };
  private muted = false;
  private bgmVolume = 0.55;
  private unlocked = false;
  private hidden = false;
  private duckGain = 1;
  private intensityGain = BGM_TRACKS.theme.baseGain;
  private playBackoffUntil = new WeakMap<HTMLAudioElement, number>();

  private canPlayAudio(): boolean {
    return typeof Audio !== "undefined";
  }

  private getAudio(id: BgmTrackId): HTMLAudioElement {
    let audio = this.cache.get(id);
    if (!audio) {
      const meta = BGM_TRACKS[id];
      audio = new Audio(meta.src);
      audio.preload = "none";
      audio.loop = meta.loop;
      audio.volume = 0;
      this.cache.set(id, audio);
    }
    return audio;
  }

  private isAudible(): boolean {
    return !this.muted && !this.hidden && this.bgmVolume > 0;
  }

  private targetIntensityGain(cue: BgmCue): number {
    const meta = BGM_TRACKS[cue.track];
    return cue.intensity === "enraged"
      ? (meta.enragedGain ?? meta.baseGain)
      : meta.baseGain;
  }

  private targetDuckGain(cue: BgmCue): number {
    if (!cue.ducked) return 1;
    return clamp01(cue.duckGain ?? PAUSE_BGM_DUCK_GAIN);
  }

  private computeEffectiveVolume(): number {
    if (!this.active || !this.isAudible()) return 0;
    return clamp01(
      this.bgmVolume * this.intensityGain * this.duckGain * this.active.fade,
    );
  }

  private computeOutgoingVolume(item: OutgoingChannel): number {
    if (!this.isAudible()) return 0;
    return clamp01(this.bgmVolume * item.trackGain * item.fade);
  }

  private safePlay(audio: HTMLAudioElement, force = false) {
    if (!this.unlocked || !this.isAudible()) return;
    const now = Date.now();
    if (!force && now < (this.playBackoffUntil.get(audio) ?? 0)) return;
    this.playBackoffUntil.set(audio, now + 1000);
    try {
      const result = audio.play();
      if (result && typeof result.then === "function") {
        result.then(
          () => {
            this.playBackoffUntil.delete(audio);
          },
          () => {
            this.playBackoffUntil.set(audio, Date.now() + 1000);
            /* Ignore autoplay / abort rejections when browser blocks or switches rapidly. */
          },
        );
      }
    } catch {
      this.playBackoffUntil.set(audio, Date.now() + 1000);
      /* Audio playback is optional in restricted environments. */
    }
  }

  private pauseAll() {
    if (this.active) this.active.audio.pause();
    for (const item of this.outgoing) {
      item.audio.pause();
      item.audio.currentTime = 0;
    }
    this.outgoing = [];
  }

  unlock() {
    this.unlocked = true;
    if (!this.canPlayAudio()) return;
    if (!this.active) this.sync(this.cue);
    if (this.active && this.isAudible()) {
      this.active.audio.volume = this.computeEffectiveVolume();
      this.safePlay(this.active.audio);
    }
  }

  setMix(mix: BgmMix) {
    this.muted = mix.muted;
    this.bgmVolume = Number.isFinite(mix.bgmVolume)
      ? clamp01(mix.bgmVolume)
      : this.bgmVolume;
    if (!this.canPlayAudio()) return;
    if (!this.isAudible()) {
      this.pauseAll();
      return;
    }
    if (this.active) {
      this.active.audio.volume = this.computeEffectiveVolume();
      if (this.unlocked && this.active.audio.paused) {
        this.safePlay(this.active.audio);
      }
    }
    for (const item of this.outgoing) {
      item.audio.volume = this.computeOutgoingVolume(item);
    }
  }

  setHidden(hidden: boolean) {
    if (this.hidden === hidden) return;
    this.hidden = hidden;
    if (!this.canPlayAudio()) return;
    if (hidden) {
      this.pauseAll();
    } else if (this.active && this.isAudible() && this.unlocked) {
      this.active.audio.volume = this.computeEffectiveVolume();
      this.safePlay(this.active.audio);
    }
  }

  sync(nextCue: BgmCue) {
    const prevCue = this.cue;
    this.cue = nextCue;
    if (!this.canPlayAudio()) {
      this.duckGain = this.targetDuckGain(nextCue);
      this.intensityGain = this.targetIntensityGain(nextCue);
      return;
    }

    if (this.active && this.active.id === nextCue.track) {
      if (prevCue.track !== nextCue.track) {
        this.intensityGain = this.targetIntensityGain(nextCue);
      }
      if (this.isAudible() && this.unlocked && this.active.audio.paused) {
        this.active.audio.volume = this.computeEffectiveVolume();
        this.safePlay(this.active.audio, true);
      }
      return;
    }

    const prevActive = this.active;
    if (prevActive) {
      const prevMeta = BGM_TRACKS[prevActive.id];
      const prevFade = clamp01(prevActive.fade);
      const prevTrackGain = clamp01(this.intensityGain * this.duckGain);
      if (
        prevFade > 0.001 &&
        prevTrackGain > 0.001 &&
        !prevActive.audio.paused &&
        this.isAudible()
      ) {
        const existingOut = this.outgoing.find((o) => o.id === prevActive.id);
        const speed = Math.max(prevFade, 0.05) / Math.max(0.05, prevMeta.fadeOut);
        if (existingOut) {
          existingOut.fade = prevFade;
          existingOut.trackGain = prevTrackGain;
          existingOut.fadeSpeed = speed;
        } else {
          this.outgoing.push({
            id: prevActive.id,
            audio: prevActive.audio,
            fade: prevFade,
            trackGain: prevTrackGain,
            fadeSpeed: speed,
          });
        }
      } else {
        prevActive.audio.pause();
        prevActive.audio.currentTime = 0;
      }
    }

    const nextMeta = BGM_TRACKS[nextCue.track];
    const outgoingIndex = this.outgoing.findIndex(
      (o) => o.id === nextCue.track,
    );
    let audio: HTMLAudioElement;
    let initialFade = 0;

    if (outgoingIndex >= 0) {
      const reused = this.outgoing.splice(outgoingIndex, 1)[0];
      audio = reused.audio;
      const targetGain = Math.max(
        0.001,
        this.targetIntensityGain(nextCue) * this.targetDuckGain(nextCue),
      );
      initialFade = clamp01((reused.fade * reused.trackGain) / targetGain);
    } else {
      audio = this.getAudio(nextCue.track);
      try {
        audio.currentTime = 0;
      } catch {
        /* Ignore if metadata is not loaded yet. */
      }
    }

    this.intensityGain = this.targetIntensityGain(nextCue);
    this.duckGain = this.targetDuckGain(nextCue);
    this.active = {
      id: nextCue.track,
      audio,
      fade: initialFade,
      fadeSpeed: 1 / Math.max(0.05, nextMeta.fadeIn),
    };
    audio.volume = this.computeEffectiveVolume();
    this.safePlay(audio, true);
  }

  tick(dtSeconds: number) {
    const dt = Math.max(0, Math.min(0.1, dtSeconds));
    if (dt <= 0) return;

    const targetDuck = this.targetDuckGain(this.cue);
    this.duckGain = rampToward(this.duckGain, targetDuck, 1 / 0.35, dt);

    const targetIntensity = this.targetIntensityGain(this.cue);
    this.intensityGain = rampToward(
      this.intensityGain,
      targetIntensity,
      1 / 0.5,
      dt,
    );

    if (!this.canPlayAudio()) return;

    if (!this.isAudible()) {
      this.pauseAll();
      return;
    }

    if (this.active) {
      this.active.fade = Math.min(
        1,
        this.active.fade + this.active.fadeSpeed * dt,
      );
      this.active.audio.volume = this.computeEffectiveVolume();
      if (this.unlocked && this.active.audio.paused) {
        this.safePlay(this.active.audio);
      }
    }

    const remaining: OutgoingChannel[] = [];
    for (const item of this.outgoing) {
      item.fade = Math.max(0, item.fade - item.fadeSpeed * dt);
      item.audio.volume = this.computeOutgoingVolume(item);
      if (item.fade <= 0.001) {
        item.audio.pause();
        item.audio.currentTime = 0;
      } else {
        remaining.push(item);
      }
    }
    this.outgoing = remaining;
  }

  getState(): BgmStateSnapshot {
    const track = this.active?.id ?? this.cue.track;
    return {
      track,
      title: BGM_TRACKS[track].title,
      intensity: this.cue.intensity,
      ducked: this.cue.ducked,
      unlocked: this.unlocked,
      hidden: this.hidden,
      effectiveVolume: this.computeEffectiveVolume(),
    };
  }
}
