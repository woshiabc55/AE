import type { PlaybackState } from '../types';

export function createClock(): PlaybackState {
  return {
    playing: true,
    elapsed: 0,
    lastFrameTime: performance.now(),
    fps: 60,
  };
}

export function updateClock(state: PlaybackState, now: number): number {
  const dt = now - state.lastFrameTime;
  state.lastFrameTime = now;
  state.fps = dt > 0 ? 1000 / dt : 60;
  if (state.playing) {
    state.elapsed += dt;
  }
  return dt;
}
