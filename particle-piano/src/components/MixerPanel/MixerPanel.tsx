import { useCallback } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { audioEngine } from '../../audio/AudioEngine';

export function MixerPanel() {
  const pianoVolume = useAppStore((s) => s.pianoVolume);
  const audioPlayerVolume = useAppStore((s) => s.audioPlayerVolume);
  const setPianoVolume = useAppStore((s) => s.setPianoVolume);
  const setAudioPlayerVolume = useAppStore((s) => s.setAudioPlayerVolume);

  const handlePianoVolume = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setPianoVolume(vol);
    audioEngine.updatePianoVolume(vol);
  }, [setPianoVolume]);

  const handleAudioPlayerVolume = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setAudioPlayerVolume(vol);
    audioEngine.updateAudioPlayerVolume(vol);
  }, [setAudioPlayerVolume]);

  const handleCrossfade = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    const pianoVol = 1 - val;
    const audioVol = val;
    setPianoVolume(pianoVol);
    setAudioPlayerVolume(audioVol);
    audioEngine.updatePianoVolume(pianoVol);
    audioEngine.updateAudioPlayerVolume(audioVol);
  }, [setPianoVolume, setAudioPlayerVolume]);

  const crossfadeValue = audioPlayerVolume / (pianoVolume + audioPlayerVolume || 1);

  return (
    <div className="mixer-panel p-4">
      <h3 className="text-sm font-bold text-[#ff2d95] tracking-wider mb-4">MIXER</h3>

      {/* 钢琴音量 */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-white/60">PIANO</span>
          <span className="text-[10px] font-mono text-[#00d4ff]">
            {Math.round(pianoVolume * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={pianoVolume}
          onChange={handlePianoVolume}
          className="w-full range-neon"
          style={{ '--accent': '#00d4ff' } as React.CSSProperties}
        />
      </div>

      {/* 音频播放器音量 */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-white/60">AUDIO</span>
          <span className="text-[10px] font-mono text-[#ff2d95]">
            {Math.round(audioPlayerVolume * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={audioPlayerVolume}
          onChange={handleAudioPlayerVolume}
          className="w-full range-neon"
          style={{ '--accent': '#ff2d95' } as React.CSSProperties}
        />
      </div>

      {/* 交叉推子 */}
      <div className="mt-5 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-white/60">CROSSFADE</span>
          <span className="text-[10px] font-mono text-white/40">
            {Math.round(crossfadeValue * 100)}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-[#00d4ff]">PIANO</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={crossfadeValue}
            onChange={handleCrossfade}
            className="flex-1 range-neon"
            style={{ '--accent': '#39ff14' } as React.CSSProperties}
          />
          <span className="text-[9px] text-[#ff2d95]">AUDIO</span>
        </div>
      </div>
    </div>
  );
}