/**
 * 事件总线 — 发布订阅模式
 * 解耦战斗逻辑各子系统，所有跨模块通信走事件
 */

import type { GameEvent } from '../types';

type Handler = (e: GameEvent) => void;

export class EventBus {
  private handlers = new Map<string, Set<Handler>>();
  /** 已派发事件日志（用于回放/调试） */
  private log: GameEvent[] = [];
  private maxLog = 5000;

  on(kind: GameEvent['kind'], handler: Handler): () => void {
    let set = this.handlers.get(kind);
    if (!set) {
      set = new Set();
      this.handlers.set(kind, set);
    }
    set.add(handler);
    return () => set!.delete(handler);
  }

  emit(e: GameEvent): void {
    this.log.push(e);
    if (this.log.length > this.maxLog) this.log.shift();
    const set = this.handlers.get(e.kind);
    if (set) {
      for (const h of set) h(e);
    }
  }

  /** 清空所有订阅与日志 */
  reset(): void {
    this.handlers.clear();
    this.log = [];
  }

  /** 获取事件日志副本 */
  getLog(): GameEvent[] {
    return [...this.log];
  }

  /** 按类型查询日志 */
  query<K extends GameEvent['kind']>(kind: K): Extract<GameEvent, { kind: K }>[] {
    return this.log.filter((e) => e.kind === kind) as Extract<GameEvent, { kind: K }>[];
  }
}

/** 全局事件总线单例 */
export const eventBus = new EventBus();
