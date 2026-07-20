import { useCallback } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { audioEngine } from '../../audio/AudioEngine';
import type { EQConfig } from '../../types';

const EQ_BANDS = [
  { key: 'low' as keyof EQConfig, label: 'LOW', freq: '60Hz', color: '#39ff14' },
  { key: 'lowMid' as keyof EQConfig, label: 'L-MID', freq: '250Hz', color: '#00d4ff' },
  { key: 'mid' as keyof EQConfig, label: 'MID', freq: '1kHz', color: '#ffd700' },
  { key: 'highMid' as keyof EQConfig, label: 'H-MID', freq: '4kHz', color: '#ff8c00' },
  { key: 'high' as keyof EQConfig, label: 'HIGH', freq: '8kHz', color: '#ff2d95' },
];

export function EQSlider({ band, value, color, label, freq }: {
  band: keyof EQConfig;
  value: number;
  color: string;
  label: string;
  freq: string;
}) {
  const setEQConfig = useAppStore((s) => s.setEQConfig);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setEQConfig({ [band]: val });
    audioEngine.updateEQ(useAppStore.getState().eqConfig);
  }, [band, setEQConfig]);

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] text-white/40">{label}</span>
      <span className="text-[8px] text-white/20">{freq}</span>
      <div className="relative h-32 flex items-center">
        <input
          type="range"
          min={-12}
          max={12}
          step={0.5}
          value={value}
          onChange={handleChange}
          className="eq-slider"
          style={{ '--eq-color': color } as React.CSSProperties}
        />
      </div>
      <span className="text-[10px] font-mono" style={{ color }}>
        {value > 0 ? '+' : ''}{value.toFixed(1)}
      </span>
    </div>
  );
}

export function EQPanel() {
  const eqConfig = useAppStore((s) => s.eqConfig);
  const spectrumData = useAppStore((s) => s.spectrumData);

  const handleReset = useCallback(() => {
    const reset: EQConfig = { low: 0, lowMid: 0, mid: 0, highMid: 0, high: 0 };
    useAppStore.getState().setEQConfig(reset);
    audioEngine.updateEQ(reset);
  }, []);

  return (
    <div className="eq-panel p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[#00d4ff] tracking-wider">EQUALIZER</h3>
        <button onClick={handleReset} className="text-[10px] text-white/40 hover:text-white/80 transition-colors">
          RESET
        </button>
      </div>

      {/* 频谱预览 */}
      <div className="flex items-end gap-[1px] h-16 mb-5 bg-black/30 rounded p-2">
        {spectrumData?.frequencies ? (
          Array.from(spectrumData.frequencies)
            .filter((_, i) => i % 2 === 0)
            .slice(0, 30)
            .map((val, i) => (
              <div
                key={i}
                className="flex-1 rounded-t"
                style={{
                  height: `${(val / 255) * 100}%`,
                  background: `linear-gradient(to top, #00d4ff, #ff2d95)`,
                  opacity: 0.7,
                }}
              />
            ))
        ) : (
          <div className="text-[10px] text-white/20 w-full text-center">
            播放音频后显示频谱
          </div>
        )}
      </div>

      {/* EQ 滑块 */}
      <div className="flex justify-center gap-4">
        {EQ_BANDS.map((band) => (
          <EQSlider
            key={band.key}
            band={band.key}
            value={eqConfig[band.key]}
            color={band.color}
            label={band.label}
            freq={band.freq}
          />
        ))}
      </div>
    </div>
  );
}