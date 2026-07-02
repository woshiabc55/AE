// 事件总线：词缀触发器通过事件驱动（onHit/onCrit/onKill/onHurt/onDash/onCast）
// 解耦：系统不直接调用词缀，而是 emit 事件；词缀系统监听并响应

export interface GameEvent {
  type: string;
  source?: number; // 触发实体 id
  target?: number; // 目标实体 id
  damage?: number;
  crit?: boolean;
  x?: number;
  y?: number;
  payload?: unknown;
}

type Listener = (e: GameEvent) => void;

export class EventBus {
  private listeners = new Map<string, Set<Listener>>();

  on(type: string, fn: Listener): () => void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(fn);
    return () => this.off(type, fn);
  }

  off(type: string, fn: Listener) {
    this.listeners.get(type)?.delete(fn);
  }

  emit(e: GameEvent) {
    const set = this.listeners.get(e.type);
    if (set) for (const fn of set) fn(e);
  }

  clear() {
    this.listeners.clear();
  }
}
