import { audioEngine } from './AudioEngine';

// 音符频率映射 (MIDI note number)
function midiToFrequency(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

interface ActiveOscillator {
  oscillator: OscillatorNode;
  gainNode: GainNode;
}

export class PianoSynth {
  private activeOscillators: Map<number, ActiveOscillator> = new Map();
  private waveform: OscillatorType = 'sine';

  playNote(note: number, velocity: number = 0.7) {
    const ctx = audioEngine.audioContext;
    const pianoGain = audioEngine.pianoGainNode;
    if (!ctx || !pianoGain) return;

    // 如果已存在则先释放
    if (this.activeOscillators.has(note)) {
      this.releaseNote(note);
    }

    const frequency = midiToFrequency(note);
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = this.waveform;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = velocity * 0.3;

    // 钢琴音色：叠加多个谐波
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.15;
    const harmonic = ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.value = frequency * 2;
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gainNode);

    const harmonic2Gain = ctx.createGain();
    harmonic2Gain.gain.value = 0.05;
    const harmonic2 = ctx.createOscillator();
    harmonic2.type = 'sine';
    harmonic2.frequency.value = frequency * 3;
    harmonic2.connect(harmonic2Gain);
    harmonic2Gain.connect(gainNode);

    // ADSR包络
    const now = ctx.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(velocity * 0.3, now + 0.02);
    gainNode.gain.setValueAtTime(velocity * 0.3, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    oscillator.connect(gainNode);
    gainNode.connect(pianoGain);

    oscillator.start(now);
    harmonic.start(now);
    harmonic2.start(now);
    oscillator.stop(now + 1.5);
    harmonic.stop(now + 1.5);
    harmonic2.stop(now + 1.5);

    this.activeOscillators.set(note, { oscillator, gainNode });
  }

  releaseNote(note: number) {
    const active = this.activeOscillators.get(note);
    const ctx = audioEngine.audioContext;
    if (active && ctx) {
      try {
        active.gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      } catch {
        // 忽略已释放的振荡器
      }
      this.activeOscillators.delete(note);
    }
  }

  setWaveform(type: OscillatorType) {
    this.waveform = type;
  }

  stopAll() {
    this.activeOscillators.forEach((_, note) => this.releaseNote(note));
  }
}

export const pianoSynth = new PianoSynth();