// WebAudio 程序化音效 —— 无音频文件，全部合成
import type { WeaponId } from "@/types";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  enabled = true;

  /** 必须在用户交互后调用以解锁音频 */
  init() {
    if (this.ctx) return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
      // 预生成白噪声 buffer
      const len = this.ctx.sampleRate * 1;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    } catch {
      this.ctx = null;
    }
  }

  resume() {
    this.ctx?.resume();
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.master) this.master.gain.value = v ? 0.35 : 0;
  }

  private now() {
    return this.ctx!.currentTime;
  }

  private noise(duration: number, gain: number, filterFreq: number, type: BiquadFilterType = "lowpass") {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    const t = this.now();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filt).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + duration);
  }

  private tone(freq: number, duration: number, gain: number, type: OscillatorType = "square", slideTo?: number) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    const t = this.now();
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + duration);
  }

  shoot(weapon: WeaponId) {
    if (weapon === "pistol") {
      this.noise(0.12, 0.5, 1800);
      this.tone(220, 0.08, 0.2, "square", 90);
    } else if (weapon === "rifle") {
      this.noise(0.1, 0.45, 2400);
      this.tone(180, 0.06, 0.18, "sawtooth", 70);
    } else {
      this.noise(0.22, 0.6, 1200);
      this.tone(120, 0.12, 0.25, "square", 50);
    }
  }

  emptyClick() {
    this.tone(800, 0.03, 0.1, "square");
  }

  reload() {
    this.noise(0.05, 0.2, 800);
    setTimeout(() => this.noise(0.05, 0.2, 600), 120);
    setTimeout(() => this.tone(300, 0.05, 0.15, "square"), 260);
  }

  hurt() {
    this.noise(0.18, 0.5, 700);
    this.tone(160, 0.15, 0.2, "sawtooth", 80);
  }

  enemyHit() {
    this.tone(440, 0.04, 0.15, "square");
  }

  enemyDeath() {
    this.noise(0.25, 0.4, 900);
    this.tone(200, 0.2, 0.18, "sawtooth", 60);
  }

  pickup() {
    this.tone(660, 0.06, 0.2, "square");
    setTimeout(() => this.tone(990, 0.08, 0.2, "square"), 60);
  }

  footstep() {
    this.noise(0.05, 0.12, 400);
  }

  victory() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.18, 0.25, "square"), i * 130));
  }

  defeat() {
    const notes = [392, 330, 262, 196];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.25, 0.25, "sawtooth"), i * 160));
  }

  alarm() {
    this.tone(880, 0.12, 0.12, "square");
    setTimeout(() => this.tone(660, 0.12, 0.12, "square"), 140);
  }
}

export const sound = new SoundEngine();
