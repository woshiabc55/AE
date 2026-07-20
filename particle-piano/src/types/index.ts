// 频谱数据
export interface SpectrumData {
  frequencies: Uint8Array;
  lowEnergy: number;
  midEnergy: number;
  highEnergy: number;
}

// EQ 配置
export interface EQConfig {
  low: number;
  lowMid: number;
  mid: number;
  highMid: number;
  high: number;
}

// 钢琴键数据
export interface PianoKeyData {
  note: number;
  isBlack: boolean;
  label: string;
  frequency: number;
}

// 粒子模式
export type ParticleMode = 'nebula' | 'wave' | 'spiral' | 'pulse';

// 频谱分析结果
export interface AnalyzerResult {
  lowFreq: number;
  midFreq: number;
  highFreq: number;
  peak: number;
  average: number;
}

// 应用状态
export interface AppState {
  // 音频上下文
  audioContext: AudioContext | null;
  isAudioReady: boolean;
  
  // 播放状态
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  
  // 音量
  masterVolume: number;
  pianoVolume: number;
  audioPlayerVolume: number;
  
  // EQ
  eqConfig: EQConfig;
  
  // 粒子
  particleMode: ParticleMode;
  
  // UI
  showEQPanel: boolean;
  showMixerPanel: boolean;
  
  // 频谱
  spectrumData: SpectrumData | null;
  
  // 当前按下的琴键
  activeNotes: Set<number>;
  
  // 音频文件
  audioFile: File | null;
  audioFileName: string;
}