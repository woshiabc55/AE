// 音效系统：基于 Web Audio API 的程序化合成音效
// 无需外部音频文件，全部用振荡器/噪声/包络合成
// 音效类型：射击 / 命中 / 击杀 / 装弹 / 脚步 / 跳跃 / 拾取 / UI

type SfxName =
  | "shoot_ar"
  | "shoot_dmr"
  | "shoot_sniper"
  | "shoot_shotgun"
  | "shoot_pistol"
  | "shoot_lmg"
  | "shoot_smg"
  | "hit"
  | "headshot"
  | "kill"
  | "reload"
  | "footstep"
  | "jump"
  | "land"
  | "pickup"
  | "ui_click"
  | "ui_hover"
  | "damage"
  | "capture";

class AudioSystem {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = true;
  private volume = 0.5;
  private noiseBuffer: AudioBuffer | null = null;
  // 脚步节流
  private lastFootstep = 0;

  // 初始化（需在用户交互后调用，浏览器策略）
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
      // 预生成白噪声 buffer（枪声/命中用）
      const len = this.ctx.sampleRate * 0.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } catch {
      this.ctx = null;
    }
  }

  setEnabled(v: boolean) {
    this.enabled = v;
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.value = this.volume;
  }

  // 恢复音频上下文（浏览器自动暂停策略）
  resume() {
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  // 播放音效
  play(name: SfxName) {
    if (!this.enabled || !this.ctx || !this.master || !this.noiseBuffer) return;
    this.resume();
    const t = this.ctx.currentTime;
    switch (name) {
      case "shoot_ar":
      case "shoot_smg":
      case "shoot_lmg":
        this.shoot(name === "shoot_lmg" ? 0.08 : name === "shoot_smg" ? 0.05 : 0.07, 180, 60);
        break;
      case "shoot_dmr":
        this.shoot(0.12, 120, 50);
        break;
      case "shoot_sniper":
        this.shoot(0.25, 80, 35);
        break;
      case "shoot_shotgun":
        this.shoot(0.18, 100, 80, true);
        break;
      case "shoot_pistol":
        this.shoot(0.06, 200, 90);
        break;
      case "hit":
        this.tone(880, 0.04, "square", 0.15);
        break;
      case "headshot":
        this.tone(1320, 0.06, "square", 0.2);
        setTimeout(() => this.tone(1760, 0.04, "square", 0.15), 30);
        break;
      case "kill":
        this.tone(660, 0.08, "sawtooth", 0.2);
        setTimeout(() => this.tone(990, 0.08, "sawtooth", 0.18), 60);
        setTimeout(() => this.tone(1320, 0.12, "sawtooth", 0.16), 120);
        break;
      case "reload":
        this.reload();
        break;
      case "footstep":
        if (t - this.lastFootstep < 0.28) return;
        this.lastFootstep = t;
        this.footstep();
        break;
      case "jump":
        this.tone(220, 0.08, "sine", 0.15, 440);
        break;
      case "land":
        this.noise(0.08, 0.12, 200);
        break;
      case "pickup":
        this.tone(660, 0.06, "sine", 0.18);
        setTimeout(() => this.tone(880, 0.08, "sine", 0.16), 50);
        break;
      case "ui_click":
        this.tone(440, 0.03, "square", 0.1);
        break;
      case "ui_hover":
        this.tone(660, 0.02, "sine", 0.06);
        break;
      case "damage":
        this.noise(0.15, 0.25, 400);
        this.tone(110, 0.12, "sawtooth", 0.2);
        break;
      case "capture":
        this.tone(523, 0.1, "sine", 0.15);
        setTimeout(() => this.tone(659, 0.1, "sine", 0.15), 80);
        setTimeout(() => this.tone(784, 0.15, "sine", 0.15), 160);
        break;
    }
  }

  // 枪声合成：噪声爆裂 + 低频体感
  private shoot(dur: number, freq: number, noiseFreq: number, shotgun = false) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    // 噪声爆裂（枪口爆鸣）
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = noiseFreq * 10;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(shotgun ? 0.5 : 0.35, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    noise.connect(noiseFilter).connect(noiseGain).connect(this.master);
    noise.start(t);
    noise.stop(t + dur);
    // 低频体感（枪膛共鸣）
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.4, t + dur);
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.3, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.5);
    osc.connect(oscGain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur * 1.5);
  }

  // 简单音调
  private tone(freq: number, dur: number, type: OscillatorType, gain: number, endFreq?: number) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur);
  }

  // 噪声脉冲
  private noise(dur: number, gain: number, filterFreq: number) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(f).connect(g).connect(this.master);
    n.start(t);
    n.stop(t + dur);
  }

  // 装弹音：两段机械咔嗒
  private reload() {
    this.tone(180, 0.05, "square", 0.15);
    setTimeout(() => this.tone(140, 0.05, "square", 0.12), 150);
    setTimeout(() => this.tone(200, 0.04, "square", 0.14), 400);
    setTimeout(() => this.noise(0.06, 0.1, 800), 550);
  }

  // 脚步声：低频闷响
  private footstep() {
    this.noise(0.05, 0.08, 250);
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

// 全局单例
export const audio = new AudioSystem();

// 武器类型 -> 射击音效名映射
export function shootSoundForWeapon(weaponType: string): SfxName {
  switch (weaponType) {
    case "ar":
      return "shoot_ar";
    case "dmr":
      return "shoot_dmr";
    case "sniper":
      return "shoot_sniper";
    case "shotgun":
      return "shoot_shotgun";
    case "pistol":
      return "shoot_pistol";
    case "lmg":
      return "shoot_lmg";
    case "smg":
      return "shoot_smg";
    default:
      return "shoot_ar";
  }
}
