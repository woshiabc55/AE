// ECS 内核：Entity = number, Component = typed pool, System = update(dt)
// 自研轻量实现，缓存友好（按组件类型 SoA 池化）

export type Entity = number;

interface ComponentPool<T> {
  data: Map<Entity, T>;
}

let nextEntity = 1;

export class World {
  private entities = new Set<Entity>();
  private pools = new Map<string, ComponentPool<unknown>>();
  private systems: { system: System; priority: number }[] = [];
  private removed: Entity[] = [];
  private tags = new Map<string, Set<Entity>>(); // 标签分组（player/enemy/boss/projectile）

  /** 生成实体 */
  spawn(tags: string[] = []): Entity {
    const e = nextEntity++;
    this.entities.add(e);
    for (const t of tags) {
      if (!this.tags.has(t)) this.tags.set(t, new Set());
      this.tags.get(t)!.add(e);
    }
    return e;
  }

  /** 销毁实体 */
  destroy(e: Entity) {
    this.removed.push(e);
  }

  /** 立即移除（内部） */
  private flushDestroyed() {
    if (this.removed.length === 0) return;
    for (const e of this.removed) {
      this.entities.delete(e);
      for (const pool of this.pools.values()) pool.data.delete(e);
      for (const set of this.tags.values()) set.delete(e);
    }
    this.removed.length = 0;
  }

  /** 挂载组件 */
  attach<T>(e: Entity, kind: string, comp: T): T {
    if (!this.pools.has(kind)) this.pools.set(kind, { data: new Map() });
    this.pools.get(kind)!.data.set(e, comp);
    return comp;
  }

  /** 获取组件（不存在返回 undefined） */
  get<T>(e: Entity, kind: string): T | undefined {
    const pool = this.pools.get(kind);
    if (!pool) return undefined;
    return pool.data.get(e) as T | undefined;
  }

  /** 是否拥有组件 */
  has(e: Entity, kind: string): boolean {
    const pool = this.pools.get(kind);
    return pool ? pool.data.has(e) : false;
  }

  /** 查询拥有所有指定组件的实体（交集） */
  query(...kinds: string[]): Entity[] {
    if (kinds.length === 0) return [...this.entities];
    const first = this.pools.get(kinds[0]);
    if (!first) return [];
    const result: Entity[] = [];
    for (const e of first.data.keys()) {
      let ok = true;
      for (let i = 1; i < kinds.length; i++) {
        if (!this.has(e, kinds[i])) { ok = false; break; }
      }
      if (ok) result.push(e);
    }
    return result;
  }

  /** 按标签查询 */
  byTag(tag: string): Entity[] {
    const set = this.tags.get(tag);
    return set ? [...set] : [];
  }

  /** 注册系统 */
  addSystem(system: System, priority = 0) {
    this.systems.push({ system, priority });
    this.systems.sort((a, b) => a.priority - b.priority);
  }

  /** 主更新 */
  update(dt: number) {
    for (const { system } of this.systems) system.update(dt);
    this.flushDestroyed();
  }

  /** 清空世界 */
  clear() {
    this.entities.clear();
    this.pools.clear();
    this.tags.clear();
    this.systems.length = 0;
    this.removed.length = 0;
  }

  /** 所有实体数（调试） */
  size() { return this.entities.size; }
}

export interface System {
  update(dt: number): void;
}
