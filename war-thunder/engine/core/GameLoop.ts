/**
 * 游戏主循环 — 60FPS 调度器
 * 按 INPUT → PHYSICS → COMBAT → EFFECTS → RENDER 顺序执行
 * 引擎纯逻辑，渲染由外部回调注入
 */

import { EntityManager } from './EntityManager';
import { EventBus } from './EventBus';

export interface GameLoopCallbacks {
  /** 输入采样（每帧） */
  onInput?: (dt: number) => void;
  /** 载具物理（每帧） */
  onPhysics?: (dt: number) => void;
  /** 弹丸推进与命中（每帧） */
  onCombat?: (dt: number) => void;
  /** 起火/修理/乘员替补（每帧） */
  onEffects?: (dt: number) => void;
  /** AI 决策（降频，每 N 帧） */
  onAI?: (dt: number) => void;
  /** 渲染（每帧） */
  onRender?: (dt: number) => void;
}

export class GameLoop {
  private rafId: number | null = null;
  private lastTs = 0;
  private frameCount = 0;
  private running = false;
  /** 累计时间秒 */
  elapsed = 0;
  /** AI 决策间隔（帧） */
  aiInterval = 4;

  constructor(
    public readonly entities: EntityManager,
    public readonly events: EventBus,
    private callbacks: GameLoopCallbacks = {},
  ) {}

  setCallbacks(cb: GameLoopCallbacks): void {
    this.callbacks = cb;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    this.tick(this.lastTs);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /** 单步推进（用于调试/暂停单帧） */
  step(dt: number): void {
    this.advance(dt);
  }

  private tick = (ts: number): void => {
    if (!this.running) return;
    const dt = Math.min((ts - this.lastTs) / 1000, 1 / 30); // 防止大跳
    this.lastTs = ts;
    this.advance(dt);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private advance(dt: number): void {
    this.elapsed += dt;
    this.frameCount++;
    this.callbacks.onInput?.(dt);
    this.callbacks.onPhysics?.(dt);
    this.callbacks.onCombat?.(dt);
    this.callbacks.onEffects?.(dt);
    if (this.frameCount % this.aiInterval === 0) {
      this.callbacks.onAI?.(dt * this.aiInterval);
    }
    this.callbacks.onRender?.(dt);
    // 定期 GC
    if (this.frameCount % 60 === 0) {
      this.entities.gc();
    }
  }

  get frame(): number {
    return this.frameCount;
  }

  get isRunning(): boolean {
    return this.running;
  }
}
