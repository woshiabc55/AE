// src/store/gameStore.ts
// 战斗态存储：承载 matchEngine 状态并驱动主循环

import { create } from 'zustand';
import { MatchState, PlayerInput } from '@engine/types';
import { createMatchState, stepMatch } from '@engine/matchEngine';
import { STEP } from '@engine/constants';
import { InputCollector } from '../input/InputCollector';

interface GameState {
  state: MatchState | null;
  running: boolean;
  input: InputCollector | null;
  cameraMode: 'third' | 'gunner';
  damageOverlayTime: number; // 损伤透视剩余时间
  lastDamageEvent: any | null;
  start: (vehicleDefId: string, canvas: HTMLElement) => void;
  stop: () => void;
  tick: (dt: number) => void;
  attachInput: (canvas: HTMLElement) => void;
  toggleCamera: () => void;
  reset: () => void;
}

let rafId: number | null = null;
let lastTime = 0;
let accumulator = 0;

export const useGameStore = create<GameState>((set, get) => ({
  state: null,
  running: false,
  input: null,
  cameraMode: 'third',
  damageOverlayTime: 0,
  lastDamageEvent: null,

  start: (vehicleDefId, canvas) => {
    const state = createMatchState(vehicleDefId);
    set({ state, running: true });
    get().attachInput(canvas);
    lastTime = performance.now();
    accumulator = 0;
    const loop = () => {
      const now = performance.now();
      let dt = (now - lastTime) / 1000;
      lastTime = now;
      if (dt > 0.1) dt = 0.1;
      get().tick(dt);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  },

  tick: (dt) => {
    const s = get();
    if (!s.running || !s.state || !s.input) return;
    accumulator += dt;
    let steps = 0;
    while (accumulator >= STEP.FIXED_DT && steps < STEP.MAX_STEPS_PER_FRAME) {
      const input = s.input.collect();
      // 灵敏度
      input.turretYawDelta *= 0.15;
      input.gunElevationDelta *= 0.15;
      // 摄像头切换
      if (input.cameraToggle) get().toggleCamera();

      const prevState = s.state;
      const newState = stepMatch(s.state, STEP.FIXED_DT, input);
      // 检查最新损伤事件（玩家为受害者）
      const recent = newState.events.filter(
        e => e.time > prevState.time && e.victimId === newState.playerVehicleId
      );
      if (recent.length > 0) {
        set({ lastDamageEvent: recent[recent.length - 1], damageOverlayTime: 1.5 });
      }
      set({ state: newState });
      if (newState.status !== 'running') {
        get().stop();
        return;
      }
      accumulator -= STEP.FIXED_DT;
      steps++;
    }
    // 损伤透视时间衰减
    if (get().damageOverlayTime > 0) {
      set({ damageOverlayTime: Math.max(0, get().damageOverlayTime - dt) });
    }
  },

  attachInput: (canvas) => {
    if (get().input) {
      get().input!.dispose();
    }
    const collector = new InputCollector(canvas);
    set({ input: collector });
  },

  toggleCamera: () => {
    set(s => ({ cameraMode: s.cameraMode === 'third' ? 'gunner' : 'third' }));
  },

  stop: () => {
    set({ running: false });
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  },

  reset: () => {
    get().stop();
    if (get().input) {
      get().input!.dispose();
    }
    set({ state: null, input: null, cameraMode: 'third', damageOverlayTime: 0 });
  },
}));
