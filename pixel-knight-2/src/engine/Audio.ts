// 像素骑士 II：圣痕纪元 — 程序化音效引擎
// 使用 Web Audio API 合成短促音效（无外部音频文件）：
//   命中 / 暴击 / 击杀 / 受击 / 释放 / 拾取 / UI 选择 / Boss 登场 / 死亡
// 全局单例 sfx，首次用户交互后初始化（浏览器自动播放策略）。

type SfxName =
  | "hit" | "crit" | "kill" | "hurt" | "cast" | "dash"
  | "pickup" | "ui" | "bossIntro" | "death" | "victory" | "altar";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private _muted = false;

  get muted() { return this._muted; }

  /** 首次用户交互后调用（解锁音频上下文） */
  init() {
    if (this.ctx) return;
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  setMuted(v: boolean) {
    this._muted = v;
    if (this.master) this.master.gain.value = v ? 0 : 0.35;
  }

  toggleMute(): boolean {
    this.setMuted(!this._muted);
    return this._muted;
  }

  /** 播放一个音效 */
  play(name: SfxName) {
    if (!this.ctx || !this.master || this._muted) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case "hit": this.tone(t, 220, 0.06, "square", 0.18, 0.02); break;
      case "crit": this.sweep(t, 400, 900, 0.12, "sawtooth", 0.22); this.noise(t, 0.06, 0.12); break;
      case "kill": this.sweep(t, 300, 80, 0.18, "square", 0.2); break;
      case "hurt": this.sweep(t, 180, 60, 0.16, "sawtooth", 0.28); this.noise(t, 0.08, 0.1); break;
      case "cast": this.sweep(t, 200, 700, 0.18, "sine", 0.16); break;
      case "dash": this.noise(t, 0.1, 0.14); this.sweep(t, 600, 200, 0.1, "sine", 0.1); break;
      case "pickup": this.tone(t, 660, 0.08, "triangle", 0.18, 0.02); this.tone(t + 0.06, 990, 0.08, "triangle", 0.16, 0.02); break;
      case "ui": this.tone(t, 440, 0.04, "square", 0.1, 0.01); break;
      case "bossIntro": this.sweep(t, 80, 200, 0.6, "sawtooth", 0.3); this.tone(t + 0.3, 120, 0.4, "square", 0.2, 0.05); break;
      case "death": this.sweep(t, 300, 40, 0.8, "sawtooth", 0.3); break;
      case "victory": this.tone(t, 523, 0.15, "triangle", 0.2, 0.02); this.tone(t + 0.15, 659, 0.15, "triangle", 0.2, 0.02); this.tone(t + 0.3, 784, 0.3, "triangle", 0.22, 0.02); break;
      case "altar": this.tone(t, 330, 0.1, "sine", 0.15, 0.02); this.tone(t + 0.1, 440, 0.1, "sine", 0.15, 0.02); this.tone(t + 0.2, 554, 0.2, "sine", 0.18, 0.02); break;
    }
  }

  /** 单音 */
  private tone(when: number, freq: number, dur: number, type: OscillatorType, vol: number, attack: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + attack);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    o.connect(g); g.connect(this.master!);
    o.start(when); o.stop(when + dur + 0.02);
  }

  /** 频率扫描 */
  private sweep(when: number, from: number, to: number, dur: number, type: OscillatorType, vol: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, when);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), when + dur);
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    o.connect(g); g.connect(this.master!);
    o.start(when); o.stop(when + dur + 0.02);
  }

  /** 白噪声（命中/受击的冲击感） */
  private noise(when: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = vol;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 800;
    src.connect(filter); filter.connect(g); g.connect(this.master!);
    src.start(when);
  }
}

export const sfx = new AudioEngine();
export type { SfxName };
