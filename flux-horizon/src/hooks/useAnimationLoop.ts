import { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../engine/renderer';
import { createLoop } from '../engine/loop';
import { renderers } from '../chapters';
import type { Loop } from '../engine/loop';
import type { PlaybackState } from '../types';

export function useAnimationLoop(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  onFrame: (state: PlaybackState, chapterId: string) => void
): {
  loopRef: React.MutableRefObject<Loop | null>;
  ready: boolean;
} {
  const loopRef = useRef<Loop | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { ctx, width, height, dpr, resize } = setupCanvas(canvas);
    const loop = createLoop(ctx, width, height, dpr, renderers, onFrame);
    loopRef.current = loop;
    setReady(true);
    loop.start();

    const handleResize = () => {
      resize();
      // recreate loop on resize to update dimensions
      loop.stop();
      const { ctx: newCtx, width: newWidth, height: newHeight, dpr: newDpr } = setupCanvas(canvas);
      const newLoop = createLoop(newCtx, newWidth, newHeight, newDpr, renderers, onFrame);
      loopRef.current = newLoop;
      newLoop.start();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      loop.stop();
    };
  }, [canvasRef, onFrame]);

  return { loopRef, ready };
}
