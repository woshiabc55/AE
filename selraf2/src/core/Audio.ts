// 音效系统：Web Audio API 程序化合成，无外部音频文件
// 第二代扩展：更多音效类型 + 警戒度警报 + 技能音 + Boss 音 + 背景音乐

type SfxName =
  | "shoot_ar" | "shoot_dmr" | "shoot_sniper" | "shoot_shotgun"
  | "shoot_pistol" | "shoot_lmg" | "shoot_smg" | "shoot_special"
  | "hit" | "headshot" | "kill" | "reload" | "footstep"
  | "jump" | "land" | "pickup" | "ui_click" | "ui_hover"
  | "damage" | "alert" | "alert_max"
  // 第二代新增
  | "skill_active" | "skill_ultimate" | "boss_spawn" | "boss_death"
  | "explosion" | "burn" | "objective" | "mission_complete" | "mission_fail"
  | "level_up" | "unlock";

class AudioSystem {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private enabled = true;
  private musicEnabled = true;
  private masterVol = 0.5;
  private sfxVol = 0.6;
  private musicVol = 0.35;
  private noiseBuffer: AudioBuffer | null = null;
  private musicNodes: { osc: OscillatorNode; gain: GainNode }[] = [];
  private musicPlaying = false;

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.masterVol;
      this.master.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol;
      this.sfxGain.connect(this.master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVol;
      this.musicGain.connect(this.master);

      // 预生成白噪声
      const len = Math.floor(this.ctx.sampleRate * 0.5);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } catch {
      this.ctx = null;
    }
  }

  setEnabled(v: boolean) { this.enabled = v; }
  setMusicEnabled(v: boolean) {
    this.musicEnabled = v;
    if (!v) this.stopMusic();
  }
  setMasterVolume(v: number) {
    this.masterVol = v;
    if (this.master) this.master.gain.value = v;
  }
  setSfxVolume(v: number) {
    this.sfxVol = v;
    if (this.sfxGain) this.sfxGain.gain.value = v;
  }
  setMusicVolume(v: number) {
    this.musicVol = v;
    if (this.musicGain) this.musicGain.gain.value = v;
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  play(name: SfxName) {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    switch (name) {
      case "shoot_ar": this.shoot(0.12, 180, 1200); break;
      case "shoot_dmr": this.shoot(0.16, 140, 900); break;
      case "shoot_sniper": this.shoot(0.30, 90, 600); break;
      case "shoot_shotgun": this.shoot(0.22, 120, 1500, true); break;
      case "shoot_pistol": this.shoot(0.10, 220, 1400); break;
      case "shoot_lmg": this.shoot(0.11, 160, 1000); break;
      case "shoot_smg": this.shoot(0.08, 240, 1600); break;
      case "shoot_special": this.shoot(0.25, 80, 500); break;
      case "hit": this.tone(800, 0.06, "square", 0.15); break;
      case "headshot": this.tone(1200, 0.08, "square", 0.2, 600); break;
      case "kill":
        this.tone(600, 0.08, "sine", 0.2, 900);
        setTimeout(() => this.tone(900, 0.1, "sine", 0.15, 1200), 60);
        break;
      case "reload":
        this.tone(300, 0.04, "square", 0.1);
        setTimeout(() => this.tone(200, 0.06, "square", 0.1), 100);
        break;
      case "footstep": this.noise(0.05, 0.06, 400); break;
      case "jump": this.tone(400, 0.1, "sine", 0.12, 600); break;
      case "land": this.noise(0.1, 0.1, 200); break;
      case "pickup":
        this.tone(700, 0.06, "sine", 0.15);
        setTimeout(() => this.tone(1000, 0.08, "sine", 0.12), 50);
        break;
      case "ui_click": this.tone(600, 0.03, "square", 0.08); break;
      case "ui_hover": this.tone(500, 0.02, "sine", 0.05); break;
      case "damage": this.noise(0.15, 0.2, 300); break;
      case "alert":
        this.tone(440, 0.15, "sawtooth", 0.15);
        setTimeout(() => this.tone(440, 0.15, "sawtooth", 0.15), 200);
        break;
      case "alert_max":
        this.tone(880, 0.3, "sawtooth", 0.25);
        setTimeout(() => this.tone(880, 0.3, "sawtooth", 0.25), 350);
        break;
      case "skill_active":
        this.tone(300, 0.15, "sine", 0.18, 800);
        this.noise(0.1, 0.08, 600);
        break;
      case "skill_ultimate":
        this.tone(200, 0.3, "sawtooth", 0.25, 1000);
        setTimeout(() => this.tone(500, 0.2, "sine", 0.2, 1200), 150);
        break;
      case "boss_spawn":
        this.tone(80, 0.5, "sawtooth", 0.3);
        setTimeout(() => this.tone(60, 0.6, "sawtooth", 0.3), 300);
        break;
      case "boss_death":
        this.tone(100, 0.4, "sawtooth", 0.3, 40);
        this.noise(0.5, 0.25, 200);
        break;
      case "explosion":
        this.noise(0.4, 0.35, 300);
        this.tone(60, 0.3, "sine", 0.3, 30);
        break;
      case "burn": this.noise(0.3, 0.15, 800); break;
      case "objective":
        this.tone(523, 0.1, "sine", 0.2);
        setTimeout(() => this.tone(659, 0.1, "sine", 0.2), 100);
        setTimeout(() => this.tone(784, 0.15, "sine", 0.2), 200);
        break;
      case "mission_complete":
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, "sine", 0.25), i * 150));
        break;
      case "mission_fail":
        [400, 350, 300, 200].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, "sawtooth", 0.2), i * 200));
        break;
      case "level_up":
        [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.15, "sine", 0.25), i * 100));
        break;
      case "unlock":
        this.tone(880, 0.1, "sine", 0.2);
        setTimeout(() => this.tone(1320, 0.15, "sine", 0.2), 80);
        break;
    }
  }

  private shoot(dur: number, freq: number, noiseFreq: number, shotgun = false) {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    // 噪声爆裂
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = noiseFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(shotgun ? 0.5 : 0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filt).connect(g).connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur);
    // 低频体感
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + dur);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.2, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(og).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur);
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, endFreq?: number) {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur);
  }

  private noise(dur: number, gain: number, filterFreq: number) {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filt).connect(g).connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur);
  }

  // 背景音乐：低频氛围 pad 循环
  startMusic() {
    if (!this.ctx || !this.musicGain || this.musicPlaying || !this.musicEnabled) return;
    this.musicPlaying = true;
    const baseFreqs = [55, 82.4, 110, 164.8]; // 低频和声
    baseFreqs.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      const g = this.ctx!.createGain();
      g.gain.value = 0.04;
      // LFO 调制音量做呼吸感
      const lfo = this.ctx!.createOscillator();
      lfo.frequency.value = 0.1 + i * 0.03;
      const lfoGain = this.ctx!.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain).connect(g.gain);
      osc.connect(g).connect(this.musicGain!);
      osc.start();
      lfo.start();
      this.musicNodes.push({ osc, gain: g });
      this.musicNodes.push({ osc: lfo, gain: lfoGain });
    });
  }

  stopMusic() {
    this.musicNodes.forEach((n) => {
      try { n.osc.stop(); } catch { /* ignore */ }
    });
    this.musicNodes = [];
    this.musicPlaying = false;
  }

  dispose() {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

export const audio = new AudioSystem();

export function shootSoundForWeapon(weaponType: string): SfxName {
  switch (weaponType) {
    case "ar": return "shoot_ar";
    case "dmr": return "shoot_dmr";
    case "sniper": return "shoot_sniper";
    case "shotgun": return "shoot_shotgun";
    case "pistol": return "shoot_pistol";
    case "lmg": return "shoot_lmg";
    case "smg": return "shoot_smg";
    case "special": return "shoot_special";
    default: return "shoot_ar";
  }
}
