import { create } from 'zustand';
import type { AppState, EQConfig, ParticleMode, SpectrumData } from '../types';

const defaultEQConfig: EQConfig = {
  low: 0,
  lowMid: 0,
  mid: 0,
  highMid: 0,
  high: 0,
};

interface AppStore extends AppState {
  // 音频引擎方法
  setAudioContext: (ctx: AudioContext | null) => void;
  setAudioReady: (ready: boolean) => void;
  
  // 播放控制
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  
  // 音量
  setMasterVolume: (vol: number) => void;
  setPianoVolume: (vol: number) => void;
  setAudioPlayerVolume: (vol: number) => void;
  
  // EQ
  setEQConfig: (config: Partial<EQConfig>) => void;
  
  // 粒子
  setParticleMode: (mode: ParticleMode) => void;
  
  // UI
  toggleEQPanel: () => void;
  toggleMixerPanel: () => void;
  
  // 频谱
  setSpectrumData: (data: SpectrumData | null) => void;
  
  // 琴键
  addActiveNote: (note: number) => void;
  removeActiveNote: (note: number) => void;
  
  // 音频文件
  setAudioFile: (file: File | null, name: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // 初始状态
  audioContext: null,
  isAudioReady: false,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  masterVolume: 0.75,
  pianoVolume: 0.7,
  audioPlayerVolume: 0.8,
  eqConfig: defaultEQConfig,
  particleMode: 'nebula',
  showEQPanel: false,
  showMixerPanel: false,
  spectrumData: null,
  activeNotes: new Set(),
  audioFile: null,
  audioFileName: '',

  // 方法
  setAudioContext: (ctx) => set({ audioContext: ctx }),
  setAudioReady: (ready) => set({ isAudioReady: ready }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setMasterVolume: (vol) => set({ masterVolume: vol }),
  setPianoVolume: (vol) => set({ pianoVolume: vol }),
  setAudioPlayerVolume: (vol) => set({ audioPlayerVolume: vol }),
  setEQConfig: (config) => set((state) => ({ eqConfig: { ...state.eqConfig, ...config } })),
  setParticleMode: (mode) => set({ particleMode: mode }),
  toggleEQPanel: () => set((state) => ({ showEQPanel: !state.showEQPanel })),
  toggleMixerPanel: () => set((state) => ({ showMixerPanel: !state.showMixerPanel })),
  setSpectrumData: (data) => set({ spectrumData: data }),
  addActiveNote: (note) => set((state) => {
    const next = new Set(state.activeNotes);
    next.add(note);
    return { activeNotes: next };
  }),
  removeActiveNote: (note) => set((state) => {
    const next = new Set(state.activeNotes);
    next.delete(note);
    return { activeNotes: next };
  }),
  setAudioFile: (file, name) => set({ audioFile: file, audioFileName: name }),
}));