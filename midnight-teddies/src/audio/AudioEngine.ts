// 程序化音频引擎：用 Web Audio API 合成所有音效（无需外部音频文件）

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeNodes: Set<AudioNode> = new Set();

  /** 必须在用户首次交互后调用以解锁音频 */
  init(): void {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.8;
    this.sfxGain.connect(this.master);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.5;
    this.musicGain.connect(this.master);

    // 预生成白噪音缓冲
    this.noiseBuffer = this.makeNoiseBuffer(2);
  }

  private makeNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  resume(): void {
    if (this.ctx?.state === "suspended") void this.ctx.resume();
  }

  setMasterVolume(v: number): void {
    if (this.master) this.master.gain.value = v;
  }

  setSfxVolume(v: number): void {
    if (this.sfxGain) this.sfxGain.gain.value = v;
  }

  private now(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  // ===== 基础振荡器音 =====
  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = "sine",
    gain = 0.3,
    delay = 0,
    target: GainNode | null = null,
  ): void {
    if (!this.ctx || !target) return;
    const t = this.now() + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(target);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // ===== UI / 操作音效 =====
  click(): void {
    this.init();
    this.tone(420, 0.05, "square", 0.15, 0, this.sfxGain);
  }

  hover(): void {
    this.init();
    this.tone(680, 0.03, "sine", 0.06, 0, this.sfxGain);
  }

  doorSlam(): void {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    // 低频砰 + 噪音冲击
    this.tone(90, 0.25, "sine", 0.5, 0, this.sfxGain);
    this.tone(60, 0.3, "triangle", 0.4, 0.02, this.sfxGain);
    this.playNoise(0.18, 0.4, 800);
  }

  doorOpen(): void {
    this.init();
    this.tone(140, 0.18, "sawtooth", 0.18, 0, this.sfxGain);
    this.playNoise(0.12, 0.15, 600);
  }

  lightSwitch(): void {
    this.init();
    this.tone(1200, 0.04, "square", 0.1, 0, this.sfxGain);
    this.playNoise(0.05, 0.08, 2000);
  }

  monitorUp(): void {
    this.init();
    this.tone(300, 0.12, "sawtooth", 0.12, 0, this.sfxGain);
    this.tone(450, 0.08, "sine", 0.08, 0.04, this.sfxGain);
  }

  monitorDown(): void {
    this.init();
    this.tone(380, 0.1, "sawtooth", 0.1, 0, this.sfxGain);
  }

  // ===== 监控雪花噪音 =====
  private staticSource: AudioBufferSourceNode | null = null;
  startStatic(level = 0.06): void {
    this.init();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    this.stopStatic();
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = level;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1800;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start();
    this.staticSource = src;
  }

  stopStatic(): void {
    if (this.staticSource) {
      try {
        this.staticSource.stop();
      } catch {
        /* noop */
      }
      this.staticSource = null;
    }
  }

  private playNoise(dur: number, gain: number, hp = 1000): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.now();
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = hp;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  // ===== 玩偶相关音效 =====
  footstep(): void {
    this.init();
    this.tone(80, 0.12, "sine", 0.25, 0, this.sfxGain);
    this.playNoise(0.08, 0.1, 400);
  }

  metallicClank(): void {
    this.init();
    this.tone(1800, 0.06, "square", 0.12, 0, this.sfxGain);
    this.tone(1400, 0.08, "square", 0.1, 0.02, this.sfxGain);
    this.playNoise(0.1, 0.12, 3000);
  }

  // Teddy 低笑
  laugh(): void {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const pattern = [330, 280, 330, 260];
    pattern.forEach((f, i) => {
      this.tone(f, 0.12, "triangle", 0.18, i * 0.13, this.sfxGain);
    });
  }

  // ===== Freddy 八音盒（停电倒计时） =====
  private musicBoxTimer: number | null = null;
  startMusicBox(): void {
    this.init();
    if (!this.ctx || !this.musicGain) return;
    this.stopMusicBox();
    // 致敬 Toreador March 简化旋律
    const melody = [
      [659, 0.2], [659, 0.2], [659, 0.2], [523, 0.2], [659, 0.4],
      [784, 0.6], [392, 0.6], [523, 0.3], [392, 0.3], [330, 0.6],
    ] as const;
    let i = 0;
    const playNext = (): void => {
      if (!this.ctx || !this.musicGain) return;
      const [f, d] = melody[i % melody.length];
      this.tone(f, d, "triangle", 0.22, 0, this.musicGain);
      this.tone(f / 2, d, "sine", 0.1, 0, this.musicGain);
      i++;
      this.musicBoxTimer = window.setTimeout(playNext, d * 1000);
    };
    playNext();
  }

  stopMusicBox(): void {
    if (this.musicBoxTimer !== null) {
      clearTimeout(this.musicBoxTimer);
      this.musicBoxTimer = null;
    }
  }

  // ===== 跳跃惊吓尖叫 =====
  scream(): void {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.now();
    // 失真高频啸叫
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const dist = this.ctx.createWaveShaper();
    dist.curve = makeDistortion(40);
    osc1.type = "sawtooth";
    osc2.type = "square";
    osc1.frequency.setValueAtTime(1400, t);
    osc1.frequency.exponentialRampToValueAtTime(2600, t + 0.15);
    osc1.frequency.exponentialRampToValueAtTime(800, t + 0.9);
    osc2.frequency.setValueAtTime(2200, t);
    osc2.frequency.exponentialRampToValueAtTime(4200, t + 0.12);
    osc2.frequency.exponentialRampToValueAtTime(600, t + 0.8);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.55, t + 0.02);
    g.gain.setValueAtTime(0.55, t + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    osc1.connect(dist);
    osc2.connect(dist);
    dist.connect(g);
    g.connect(this.sfxGain);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 1.25);
    osc2.stop(t + 1.25);
    // 叠加噪音爆冲
    this.playNoise(0.6, 0.4, 500);
    this.activeNodes.add(osc1);
    osc1.onended = () => this.activeNodes.delete(osc1);
  }

  // ===== 6 点报时钟声 =====
  sixOclockChime(): void {
    this.init();
    for (let i = 0; i < 6; i++) {
      this.tone(880, 0.6, "sine", 0.3, i * 0.5, this.musicGain);
      this.tone(660, 0.6, "sine", 0.18, i * 0.5, this.musicGain);
    }
  }

  // ===== 通关欢呼 =====
  cheer(): void {
    this.init();
    this.tone(523, 0.15, "triangle", 0.2, 0, this.musicGain);
    this.tone(659, 0.15, "triangle", 0.2, 0.15, this.musicGain);
    this.tone(784, 0.4, "triangle", 0.25, 0.3, this.musicGain);
  }

  // ===== 小时提示音 =====
  hourTick(): void {
    this.init();
    this.tone(220, 0.18, "sine", 0.18, 0, this.sfxGain);
  }

  stopAll(): void {
    this.stopStatic();
    this.stopMusicBox();
  }
}

// 失真曲线
function makeDistortion(amount: number): Float32Array {
  const n = 44100;
  const curve = new Float32Array(n);
  const deg = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

export const audio = new AudioEngine();
