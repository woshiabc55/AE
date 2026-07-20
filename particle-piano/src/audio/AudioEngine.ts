import type { EQConfig, SpectrumData } from '../types';
import { useAppStore } from '../store/useAppStore';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyzer: AnalyserNode | null = null;
  private eqNodes: BiquadFilterNode[] = [];
  private pianoGain: GainNode | null = null;
  private audioPlayerGain: GainNode | null = null;
  private animationFrame = 0;
  private dataArray: Uint8Array | null = null;

  get audioContext(): AudioContext | null {
    return this.ctx;
  }

  get analyserNode(): AnalyserNode | null {
    return this.analyzer;
  }

  get pianoGainNode(): GainNode | null {
    return this.pianoGain;
  }

  get audioPlayerGainNode(): GainNode | null {
    return this.audioPlayerGain;
  }

  async init(): Promise<boolean> {
    try {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.75;
      this.masterGain.connect(this.ctx.destination);

      // 分析器
      this.analyzer = this.ctx.createAnalyser();
      this.analyzer.fftSize = 1024;
      this.analyzer.smoothingTimeConstant = 0.8;
      this.analyzer.connect(this.masterGain);

      this.dataArray = new Uint8Array(this.analyzer.frequencyBinCount);

      // 钢琴音量
      this.pianoGain = this.ctx.createGain();
      this.pianoGain.gain.value = 0.7;
      this.pianoGain.connect(this.analyzer);

      // 音频播放器音量
      this.audioPlayerGain = this.ctx.createGain();
      this.audioPlayerGain.gain.value = 0.8;
      this.audioPlayerGain.connect(this.analyzer);

      // 5段EQ
      const eqFrequencies = [60, 250, 1000, 4000, 8000];
      this.eqNodes = eqFrequencies.map((freq) => {
        const eq = this.ctx!.createBiquadFilter();
        eq.type = 'peaking';
        eq.frequency.value = freq;
        eq.Q.value = 1;
        eq.gain.value = 0;
        return eq;
      });

      // 连接EQ链
      if (this.eqNodes.length > 0) {
        this.eqNodes[0].connect(this.analyzer);
        for (let i = 1; i < this.eqNodes.length; i++) {
          this.eqNodes[i].connect(this.eqNodes[i - 1]);
        }
        // 断开钢琴增益和音频增益到分析器的直接连接，改为连到EQ链
        this.pianoGain.disconnect();
        this.pianoGain.connect(this.eqNodes[this.eqNodes.length - 1]);
        this.audioPlayerGain.disconnect();
        this.audioPlayerGain.connect(this.eqNodes[this.eqNodes.length - 1]);
      }

      useAppStore.getState().setAudioContext(this.ctx);
      useAppStore.getState().setAudioReady(true);
      this.startAnalyzer();
      return true;
    } catch (e) {
      console.error('音频引擎初始化失败:', e);
      return false;
    }
  }

  private startAnalyzer() {
    const update = () => {
      if (!this.analyzer || !this.dataArray) return;
      this.analyzer.getByteFrequencyData(this.dataArray);
      
      const len = this.dataArray.length;
      const third = Math.floor(len / 3);
      
      let lowSum = 0, midSum = 0, highSum = 0;
      for (let i = 0; i < third; i++) lowSum += this.dataArray[i];
      for (let i = third; i < third * 2; i++) midSum += this.dataArray[i];
      for (let i = third * 2; i < len; i++) highSum += this.dataArray[i];

      const spectrumData: SpectrumData = {
        frequencies: new Uint8Array(this.dataArray),
        lowEnergy: lowSum / third / 255,
        midEnergy: midSum / third / 255,
        highEnergy: highSum / (len - third * 2) / 255,
      };

      useAppStore.getState().setSpectrumData(spectrumData);
      this.animationFrame = requestAnimationFrame(update);
    };
    update();
  }

  updateEQ(config: EQConfig) {
    if (!this.eqNodes.length) return;
    this.eqNodes[0] && (this.eqNodes[0].gain.value = config.high);
    this.eqNodes[1] && (this.eqNodes[1].gain.value = config.highMid);
    this.eqNodes[2] && (this.eqNodes[2].gain.value = config.mid);
    this.eqNodes[3] && (this.eqNodes[3].gain.value = config.lowMid);
    this.eqNodes[4] && (this.eqNodes[4].gain.value = config.low);
  }

  updateMasterVolume(vol: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, vol));
    }
  }

  updatePianoVolume(vol: number) {
    if (this.pianoGain) {
      this.pianoGain.gain.value = Math.max(0, Math.min(1, vol));
    }
  }

  updateAudioPlayerVolume(vol: number) {
    if (this.audioPlayerGain) {
      this.audioPlayerGain.gain.value = Math.max(0, Math.min(1, vol));
    }
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  dispose() {
    cancelAnimationFrame(this.animationFrame);
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

// 单例
export const audioEngine = new AudioEngine();