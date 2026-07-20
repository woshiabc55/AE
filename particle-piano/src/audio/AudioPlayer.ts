import { audioEngine } from './AudioEngine';
import { useAppStore } from '../store/useAppStore';

export class AudioPlayer {
  private sourceNode: AudioBufferSourceNode | null = null;
  private audioBuffer: AudioBuffer | null = null;
  private startTime = 0;
  private pausedAt = 0;
  private progressInterval: ReturnType<typeof setInterval> | null = null;

  async loadFile(file: File): Promise<boolean> {
    const ctx = audioEngine.audioContext;
    if (!ctx) return false;

    this.stop();

    try {
      const arrayBuffer = await file.arrayBuffer();
      this.audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      return true;
    } catch (e) {
      console.error('音频文件加载失败:', e);
      return false;
    }
  }

  play() {
    const ctx = audioEngine.audioContext;
    const playerGain = audioEngine.audioPlayerGainNode;
    if (!ctx || !this.audioBuffer || !playerGain) return;

    this.sourceNode = ctx.createBufferSource();
    this.sourceNode.buffer = this.audioBuffer;
    this.sourceNode.connect(playerGain);

    this.sourceNode.onended = () => {
      useAppStore.getState().setIsPlaying(false);
      useAppStore.getState().setCurrentTime(0);
      this.pausedAt = 0;
      if (this.progressInterval) {
        clearInterval(this.progressInterval);
        this.progressInterval = null;
      }
    };

    this.startTime = ctx.currentTime;
    this.sourceNode.start(0, this.pausedAt);

    // 更新进度
    this.progressInterval = setInterval(() => {
      useAppStore.getState().setCurrentTime(this.getCurrentTime());
    }, 100);
  }

  pause() {
    if (this.sourceNode) {
      const ctx = audioEngine.audioContext;
      if (ctx) {
        this.pausedAt += ctx.currentTime - this.startTime;
      }
      try {
        this.sourceNode.stop();
      } catch {
        // ignore
      }
      this.sourceNode = null;
    }
  }

  stop() {
    this.pause();
    this.pausedAt = 0;
  }

  seek(time: number) {
    const wasPlaying = this.sourceNode !== null;
    this.pausedAt = time;
    if (wasPlaying) {
      this.play();
    }
  }

  getCurrentTime(): number {
    if (this.sourceNode && audioEngine.audioContext) {
      return this.pausedAt + (audioEngine.audioContext.currentTime - this.startTime);
    }
    return this.pausedAt;
  }

  getDuration(): number {
    return this.audioBuffer?.duration ?? 0;
  }
}

export const audioPlayer = new AudioPlayer();