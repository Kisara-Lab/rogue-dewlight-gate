export type SfxKind =
  | "slash"
  | "heavySlash"
  | "parry"
  | "hit"
  | "heavyHit"
  | "shieldBreak"
  | "bind"
  | "dash"
  | "jump"
  | "doubleJump"
  | "spring"
  | "heal"
  | "boon"
  | "bead"
  | "victory"
  | "hurt"
  | "bossRoar"
  | "bossWarn"
  | "bossSlam"
  | "spit"
  | "explode"
  | "blink"
  | "synergy"
  | "grade"
  | "drop"
  | "thunderCharge"
  | "thunderSlash"
  | "lotusDraw"
  | "lotusShot"
  | "lotusBloom"
  | "knightChain"
  | "knightCharge"
  | "knightCleave"
  | "elfShieldClang"
  | "elfArrowRain"
  | "elfChant"
  | "elfEnchant"
  | "princessIntro"
  | "princessChant"
  | "princessVerdict"
  | "moonBind"
  | "moonScan"
  | "moonBlip"
  | "moonMirror"
  | "morningStarWarn"
  | "moonVanish"
  | "gateCreak"
  | "doorOpen"
  | "canopyBounce"
  | "bellToll"
  | "ui"
  | "tone";

export interface SfxMix {
  muted: boolean;
  volume: number;
}

/** Pure WebAudio procedural SFX synthesizer layered cleanly under the BGM mix. */
export class SfxEngine {
  private ctx?: AudioContext;
  private masterGain?: GainNode;
  private noiseBuffer?: AudioBuffer;
  private muted = false;
  private volume = 0.35;

  setMix(mix: SfxMix) {
    this.muted = mix.muted;
    this.volume = Number.isFinite(mix.volume)
      ? Math.max(0, Math.min(1, mix.volume))
      : this.volume;
    if (this.ctx && this.masterGain) {
      try {
        this.masterGain.gain.setValueAtTime(
          this.muted ? 0 : this.volume,
          this.ctx.currentTime,
        );
      } catch {
        /* Ignore mocked or closed audio contexts. */
      }
    }
  }

  private ensureContext(): AudioContext | undefined {
    if (this.muted || this.volume <= 0) return undefined;
    if (typeof AudioContext === "undefined") return undefined;
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(
          this.muted ? 0 : this.volume,
          this.ctx.currentTime,
        );
        this.masterGain.connect(this.ctx.destination);
      }
      void this.ctx.resume?.()?.catch(() => {});
      return this.ctx;
    } catch {
      return undefined;
    }
  }

  private ensureNoise(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    gainLevel: number,
    delay = 0,
  ) {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, startFreq), t0);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(25, endFreq),
      t0 + duration,
    );
    const peak = Math.max(0.001, gainLevel);
    gain.gain.setValueAtTime(peak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
    osc.connect(gain);
    gain.connect(this.masterGain ?? ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.01);
  }

  private noise(
    ctx: AudioContext,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    duration: number,
    gainLevel: number,
    delay = 0,
  ) {
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.ensureNoise(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t0);
    filter.Q.setValueAtTime(q, t0);
    const gain = ctx.createGain();
    const peak = Math.max(0.001, gainLevel);
    gain.gain.setValueAtTime(peak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain ?? ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.01);
  }

  play(kind: SfxKind, freq = 520) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      switch (kind) {
        case "slash":
          this.noise(ctx, "bandpass", 1500, 1.4, 0.11, 0.22);
          this.tone(ctx, "triangle", 280, 130, 0.1, 0.12);
          break;
        case "heavySlash":
          this.noise(ctx, "bandpass", 950, 1.1, 0.19, 0.3);
          this.tone(ctx, "sawtooth", 210, 72, 0.22, 0.18);
          break;
        case "parry":
          this.tone(ctx, "sine", 1480, 1320, 0.26, 0.26);
          this.tone(ctx, "triangle", 2210, 1980, 0.22, 0.18, 0.01);
          this.noise(ctx, "highpass", 2600, 1.2, 0.07, 0.18);
          break;
        case "hit":
          this.tone(ctx, "triangle", 190, 74, 0.11, 0.24);
          this.noise(ctx, "bandpass", 2200, 2, 0.055, 0.18);
          break;
        case "heavyHit":
          this.tone(ctx, "sawtooth", 140, 48, 0.2, 0.28);
          this.tone(ctx, "sine", 420, 190, 0.14, 0.18);
          this.noise(ctx, "bandpass", 1400, 1.4, 0.09, 0.24);
          break;
        case "shieldBreak":
          this.tone(ctx, "sine", 1046, 1318, 0.14, 0.18, 0);
          this.tone(ctx, "sine", 1568, 1760, 0.16, 0.16, 0.05);
          this.noise(ctx, "highpass", 3000, 1.5, 0.12, 0.2, 0.02);
          break;
        case "bind":
          this.tone(ctx, "sine", 440, 660, 0.22, 0.18);
          this.tone(ctx, "triangle", 660, 880, 0.24, 0.12, 0.04);
          break;
        case "dash":
          this.noise(ctx, "highpass", 1100, 0.9, 0.14, 0.2);
          this.tone(ctx, "sine", 340, 190, 0.12, 0.08);
          break;
        case "jump":
          this.tone(ctx, "sine", 340, 560, 0.14, 0.14);
          break;
        case "doubleJump":
          this.tone(ctx, "sine", 520, 860, 0.15, 0.15);
          this.tone(ctx, "triangle", 780, 1140, 0.14, 0.09, 0.03);
          break;
        case "spring":
          this.tone(ctx, "sine", 420, 880, 0.2, 0.18);
          this.tone(ctx, "sine", 660, 1320, 0.24, 0.15, 0.05);
          break;
        case "heal":
          [523.25, 659.25, 783.99, 1046.5].forEach((n, i) =>
            this.tone(ctx, "sine", n, n * 1.01, 0.28, 0.14, i * 0.055),
          );
          break;
        case "boon":
        case "victory":
          [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((n, i) =>
            this.tone(ctx, "triangle", n, n * 1.02, 0.34, 0.15, i * 0.06),
          );
          break;
        case "bead":
          this.tone(ctx, "sine", freq, freq * 1.35, 0.18, 0.14);
          break;
        case "hurt":
          this.tone(ctx, "sawtooth", 145, 58, 0.22, 0.24);
          this.noise(ctx, "lowpass", 600, 1, 0.14, 0.22);
          break;
        case "bossRoar":
          this.tone(ctx, "sawtooth", 118, 42, 0.55, 0.28);
          this.noise(ctx, "lowpass", 420, 0.8, 0.45, 0.24);
          break;
        case "bossWarn":
          this.tone(ctx, "triangle", freq, freq * 1.25, 0.22, 0.18);
          break;
        case "bossSlam":
          this.tone(ctx, "sine", 110, 38, 0.32, 0.32);
          this.noise(ctx, "lowpass", 550, 0.9, 0.22, 0.26);
          break;
        case "spit":
          this.tone(ctx, "triangle", 720, 380, 0.14, 0.16);
          this.noise(ctx, "bandpass", 1900, 1.8, 0.08, 0.12);
          break;
        case "explode":
          this.tone(ctx, "sawtooth", 125, 36, 0.36, 0.34);
          this.noise(ctx, "lowpass", 720, 0.7, 0.28, 0.28);
          break;
        case "blink":
          this.tone(ctx, "sine", 920, 360, 0.14, 0.15);
          this.noise(ctx, "highpass", 2400, 1.3, 0.08, 0.12);
          break;
        case "synergy":
          [587.33, 739.99, 880, 1174.66, 1479.98].forEach((n, i) =>
            this.tone(ctx, "sine", n, n * 1.03, 0.38, 0.16, i * 0.05),
          );
          break;
        case "grade":
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) =>
            this.tone(ctx, "triangle", n, n * 1.01, 0.32, 0.14, i * 0.045),
          );
          break;
        case "drop":
          this.tone(ctx, "sine", 660, 990, 0.14, 0.14);
          break;
        case "thunderCharge":
          this.tone(ctx, "sawtooth", 420, 1480, 0.26, 0.15);
          this.noise(ctx, "highpass", 3200, 1.4, 0.18, 0.11, 0.04);
          break;
        case "thunderSlash":
          this.tone(ctx, "triangle", 1350, 240, 0.18, 0.24);
          this.tone(ctx, "sawtooth", 140, 45, 0.26, 0.26, 0.02);
          this.noise(ctx, "bandpass", 2400, 1.2, 0.16, 0.2);
          break;
        case "lotusDraw":
          this.tone(ctx, "triangle", 340, 960, 0.24, 0.14);
          this.noise(ctx, "bandpass", 1800, 1.4, 0.14, 0.09, 0.03);
          break;
        case "lotusShot":
          this.tone(ctx, "sine", 1180, 320, 0.16, 0.22);
          this.noise(ctx, "highpass", 2600, 1.3, 0.11, 0.16);
          break;
        case "lotusBloom":
          this.tone(ctx, "sawtooth", 160, 44, 0.34, 0.28);
          this.noise(ctx, "lowpass", 880, 0.8, 0.26, 0.24);
          break;
        case "knightChain":
          this.tone(ctx, "triangle", 520, 190, 0.24, 0.22);
          this.noise(ctx, "bandpass", 3100, 2.2, 0.14, 0.18);
          break;
        case "knightCharge":
          this.tone(ctx, "sawtooth", 110, 220, 0.35, 0.16);
          this.noise(ctx, "lowpass", 520, 0.9, 0.2, 0.12, 0.04);
          break;
        case "knightCleave":
          this.tone(ctx, "sawtooth", 180, 40, 0.3, 0.32);
          this.tone(ctx, "triangle", 640, 130, 0.18, 0.2);
          this.noise(ctx, "lowpass", 1100, 0.9, 0.22, 0.26);
          break;
        case "elfShieldClang":
          this.tone(ctx, "triangle", 980, 420, 0.14, 0.2);
          this.tone(ctx, "sine", 1480, 760, 0.16, 0.14);
          this.noise(ctx, "highpass", 2800, 1.4, 0.08, 0.12);
          break;
        case "elfArrowRain":
          this.tone(ctx, "triangle", 820, 1420, 0.22, 0.15);
          this.noise(ctx, "highpass", 3100, 1.5, 0.16, 0.14, 0.03);
          break;
        case "elfChant":
          [587.33, 739.99, 880, 1174.66].forEach((n, i) =>
            this.tone(ctx, "sine", n, n * 1.02, 0.28, 0.11, i * 0.045),
          );
          break;
        case "elfEnchant":
          this.tone(ctx, "sawtooth", 360, 1080, 0.24, 0.14);
          this.tone(ctx, "sine", 720, 1440, 0.22, 0.12, 0.03);
          break;
        case "princessIntro":
          [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach((n, i) =>
            this.tone(ctx, "sine", n, n * 1.01, 0.42, 0.14, i * 0.055),
          );
          break;
        case "princessChant":
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) =>
            this.tone(ctx, "triangle", n, n * 1.03, 0.34, 0.13, i * 0.04),
          );
          break;
        case "princessVerdict":
          this.tone(ctx, "sawtooth", 240, 56, 0.38, 0.3);
          this.tone(ctx, "sine", 1320, 320, 0.28, 0.2, 0.03);
          this.noise(ctx, "bandpass", 2200, 1.4, 0.24, 0.24);
          break;
        case "moonBind":
          this.tone(ctx, "sine", 987.77, 1479.98, 0.24, 0.18, 0);
          this.tone(ctx, "triangle", 329.63, 220, 0.36, 0.16, 0.03);
          this.noise(ctx, "highpass", 2600, 1.8, 0.14, 0.11, 0.02);
          break;
        case "moonScan":
          this.tone(ctx, "sine", 659.25, 1318.51, 0.32, 0.14, 0);
          this.tone(ctx, "triangle", 987.77, 1975.53, 0.36, 0.11, 0.05);
          this.noise(ctx, "highpass", 2900, 1.8, 0.18, 0.09, 0.03);
          break;
        case "moonBlip":
          this.tone(ctx, "sine", freq, freq * 1.12, 0.055, 0.07);
          break;
        case "moonMirror":
          [783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((n, i) =>
            this.tone(ctx, "sine", n, n * 1.015, 0.34, 0.13, i * 0.05),
          );
          break;
        case "morningStarWarn":
          this.tone(ctx, "sine", 1318.51, 1318.51, 0.45, 0.18, 0);
          this.tone(ctx, "triangle", 1975.53, 1760, 0.38, 0.14, 0.04);
          this.tone(ctx, "sine", 880, 659.25, 0.42, 0.12, 0.08);
          break;
        case "moonVanish":
          this.tone(ctx, "sine", 1480, 520, 0.3, 0.16, 0);
          this.tone(ctx, "triangle", 1174.66, 392, 0.34, 0.12, 0.05);
          this.noise(ctx, "highpass", 3200, 1.3, 0.2, 0.12, 0.02);
          break;
        case "gateCreak":
          this.tone(ctx, "sawtooth", 140, 86, 0.42, 0.16, 0);
          this.tone(ctx, "triangle", 220, 165, 0.36, 0.12, 0.06);
          this.noise(ctx, "bandpass", 720, 1.6, 0.34, 0.16, 0.02);
          break;
        case "doorOpen":
          this.tone(ctx, "triangle", 320, 210, 0.14, 0.14, 0);
          this.noise(ctx, "lowpass", 920, 1.1, 0.12, 0.12, 0.01);
          break;
        case "canopyBounce":
          this.tone(ctx, "sine", 260, 490, 0.16, 0.14, 0);
          this.noise(ctx, "bandpass", 1200, 1.4, 0.1, 0.09, 0.01);
          break;
        case "bellToll":
          [293.66, 440, 587.33, 880].forEach((n, i) =>
            this.tone(ctx, "sine", n, n * 0.992, 1.35, 0.18 / (1 + i * 0.35), i * 0.01),
          );
          break;
        case "ui":
          this.tone(ctx, "sine", freq, freq * 1.25, 0.12, 0.1);
          break;
        case "tone":
        default:
          this.tone(ctx, "sine", freq, freq * 1.45, 0.32, 0.12);
          break;
      }
    } catch {
      /* Audio is optional. */
    }
  }
}
