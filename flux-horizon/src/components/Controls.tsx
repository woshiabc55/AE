import { useState } from 'react';
import { CHAPTERS, formatTime, TOTAL_DURATION } from '../lib/palette';
import type { PlaybackState } from '../types';

interface ControlsProps {
  state: PlaybackState;
  onToggle: () => void;
  onRestart: () => void;
  onSeek: (seconds: number) => void;
  visible: boolean;
}

export function Controls({ state, onToggle, onRestart, onSeek, visible }: ControlsProps) {
  const [hovered, setHovered] = useState(false);
  const seconds = state.elapsed / 1000;
  const progress = (seconds / TOTAL_DURATION) * 100;

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    onSeek(ratio * TOTAL_DURATION);
  };

  return (
    <div
      className={`controls ${visible || hovered ? 'controls--visible' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button className="controls__btn" onClick={onToggle} aria-label={state.playing ? '暂停' : '播放'}>
        {state.playing ? '⏸' : '▶'}
      </button>
      <button className="controls__btn" onClick={onRestart} aria-label="重新开始">
        ⟲
      </button>
      <div className="controls__progress" onClick={handleProgressClick}>
        <div className="controls__progress-track">
          <div className="controls__progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="controls__markers">
          {CHAPTERS.map((c) => (
            <div
              key={c.id}
              className="controls__marker"
              style={{ left: `${(c.start / TOTAL_DURATION) * 100}%`, backgroundColor: c.color }}
              title={c.name}
            />
          ))}
        </div>
      </div>
      <span className="controls__time">
        {formatTime(seconds)} / {formatTime(TOTAL_DURATION)}
      </span>
    </div>
  );
}
