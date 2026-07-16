import { CHAPTERS, formatTime, TOTAL_DURATION } from '../lib/palette';
import type { PlaybackState } from '../types';

interface HUDProps {
  state: PlaybackState;
  chapterId: string;
  visible: boolean;
}

export function HUD({ state, chapterId, visible }: HUDProps) {
  const chapter = CHAPTERS.find((c) => c.id === chapterId) || CHAPTERS[0];
  const remaining = Math.max(0, TOTAL_DURATION - state.elapsed / 1000);

  return (
    <div className={`hud ${visible ? 'hud--visible' : ''}`}>
      <div className="hud__left">
        <h1 className="hud__title">Flux Horizon</h1>
        <span className="hud__chapter" style={{ color: chapter.color }}>
          {chapter.name} <span className="hud__chapter-en">{chapter.nameEn}</span>
        </span>
      </div>
      <div className="hud__right">
        <span className="hud__time">-{formatTime(remaining)}</span>
        <span className="hud__fps">{Math.round(state.fps)} FPS</span>
      </div>
    </div>
  );
}
