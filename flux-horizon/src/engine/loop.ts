import type { ChapterRenderer, PlaybackState, RenderContext } from '../types';
import { CHAPTERS, CROSSFADE, TOTAL_DURATION } from '../lib/palette';
import { createPool } from '../lib/pool';
import { clamp } from './easings';

export interface Loop {
  start: () => void;
  stop: () => void;
  seek: (seconds: number) => void;
  toggle: () => void;
  restart: () => void;
  getState: () => PlaybackState;
}

export function createLoop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
  renderers: ChapterRenderer[],
  onFrame?: (state: PlaybackState, currentChapterId: string) => void
): Loop {
  const pool = createPool(3000);
  const rendererMap = new Map(renderers.map((r) => [r.id, r]));
  const state: PlaybackState = {
    playing: true,
    elapsed: 0,
    lastFrameTime: performance.now(),
    fps: 60,
  };

  const rctx: RenderContext = { ctx, width, height, dpr, pool };

  for (const r of renderers) {
    r.setup?.(rctx);
  }

  let rafId = 0;
  let lastChapterId = '';

  function frame(now: number) {
    const dt = now - state.lastFrameTime;
    state.lastFrameTime = now;
    state.fps = dt > 0 ? 1000 / dt : 60;

    if (state.playing) {
      state.elapsed += dt;
      if (state.elapsed > TOTAL_DURATION * 1000) {
        state.elapsed = TOTAL_DURATION * 1000;
        state.playing = false;
      }
    }

    const seconds = state.elapsed / 1000;
    const chapterIndex = clamp(
      CHAPTERS.findIndex((c) => seconds < c.end),
      0,
      CHAPTERS.length - 1
    );
    const current = CHAPTERS[chapterIndex];
    const prev = chapterIndex > 0 ? CHAPTERS[chapterIndex - 1] : null;

    if (current.id !== lastChapterId) {
      pool.reset();
      lastChapterId = current.id;
    }

    const localTime = seconds - current.start;
    const duration = current.end - current.start;
    const progress = clamp(localTime / duration, 0, 1);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#030305';
    ctx.fillRect(0, 0, width, height);

    const fadeStart = duration - CROSSFADE;
    let prevAlpha = 0;
    let currAlpha = 1;

    if (prev && localTime < CROSSFADE) {
      prevAlpha = 1 - localTime / CROSSFADE;
      currAlpha = localTime / CROSSFADE;
    } else if (localTime > fadeStart && chapterIndex < CHAPTERS.length - 1) {
      const fade = (localTime - fadeStart) / CROSSFADE;
      currAlpha = 1 - fade;
    }

    if (prev && prevAlpha > 0) {
      const prevRenderer = rendererMap.get(prev.id);
      if (prevRenderer) {
        const prevLocal = seconds - prev.start;
        const prevDuration = prev.end - prev.start;
        const prevProgress = clamp(prevLocal / prevDuration, 0, 1);
        ctx.save();
        ctx.globalAlpha = prevAlpha;
        prevRenderer.render(rctx, prevLocal, prevProgress);
        ctx.restore();
      }
    }

    const currentRenderer = rendererMap.get(current.id);
    if (currentRenderer) {
      ctx.save();
      ctx.globalAlpha = currAlpha;
      currentRenderer.render(rctx, localTime, progress);
      ctx.restore();
    }

    // soft vignette
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, Math.min(width, height) * 0.3,
      width / 2, height / 2, Math.max(width, height) * 0.8
    );
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    onFrame?.(state, current.id);
    rafId = requestAnimationFrame(frame);
  }

  return {
    start: () => {
      if (rafId) cancelAnimationFrame(rafId);
      state.lastFrameTime = performance.now();
      rafId = requestAnimationFrame(frame);
    },
    stop: () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    },
    seek: (seconds: number) => {
      state.elapsed = clamp(seconds, 0, TOTAL_DURATION) * 1000;
      state.lastFrameTime = performance.now();
    },
    toggle: () => {
      state.playing = !state.playing;
      state.lastFrameTime = performance.now();
    },
    restart: () => {
      state.elapsed = 0;
      state.playing = true;
      state.lastFrameTime = performance.now();
      pool.reset();
    },
    getState: () => state,
  };
}
