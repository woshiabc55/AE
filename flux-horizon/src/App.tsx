import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasStage } from './components/CanvasStage';
import { HUD } from './components/HUD';
import { Controls } from './components/Controls';
import { useAnimationLoop } from './hooks/useAnimationLoop';
import type { PlaybackState } from './types';

const initialState: PlaybackState = {
  playing: true,
  elapsed: 0,
  lastFrameTime: performance.now(),
  fps: 60,
};

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<PlaybackState>(initialState);
  const [chapterId, setChapterId] = useState('genesis');
  const [uiVisible, setUiVisible] = useState(true);
  const { loopRef } = useAnimationLoop(canvasRef, useCallback((newState, id) => {
    setState({ ...newState });
    setChapterId(id);
  }, []));
  const hideTimeout = useRef<number>(0);

  const showUi = useCallback(() => {
    setUiVisible(true);
    window.clearTimeout(hideTimeout.current);
    hideTimeout.current = window.setTimeout(() => setUiVisible(false), 3000);
  }, []);

  useEffect(() => {
    showUi();
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        loopRef.current?.toggle();
        showUi();
      } else if (e.code === 'Home') {
        e.preventDefault();
        loopRef.current?.restart();
        showUi();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      }
    };
    const handleMove = () => showUi();

    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('click', handleMove);

    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('click', handleMove);
      window.clearTimeout(hideTimeout.current);
    };
  }, [loopRef, showUi]);

  const handleToggle = () => loopRef.current?.toggle();
  const handleRestart = () => loopRef.current?.restart();
  const handleSeek = (seconds: number) => loopRef.current?.seek(seconds);

  return (
    <div className="app">
      <CanvasStage ref={canvasRef} />
      <HUD state={state} chapterId={chapterId} visible={uiVisible} />
      <Controls
        state={state}
        onToggle={handleToggle}
        onRestart={handleRestart}
        onSeek={handleSeek}
        visible={uiVisible}
      />
    </div>
  );
}

export default App;
