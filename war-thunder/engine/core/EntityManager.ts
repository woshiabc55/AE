/**
 * 实体管理器 — 管理载具/弹丸/爆炸的生命周期
 * 使用 ID 池避免重复，提供 O(1) 查询
 */

import type { Entity, Vec2, Team } from '../types';

let nextId = 1;

export class EntityManager {
  private entities = new Map<number, Entity>();
  /** 按类型索引，便于批量遍历 */
  private byType = new Map<Entity['type'], Set<number>>();

  spawn(type: Entity['type'], position: Vec2, heading: number, team: Team): Entity {
    const id = nextId++;
    const e: Entity = { id, type, position, heading, team, alive: true };
    this.entities.set(id, e);
    let set = this.byType.get(type);
    if (!set) {
      set = new Set();
      this.byType.set(type, set);
    }
    set.add(id);
    return e;
  }

  get(id: number): Entity | undefined {
    return this.entities.get(id);
  }

  remove(id: number): void {
    const e = this.entities.get(id);
    if (!e) return;
    this.entities.delete(id);
    this.byType.get(e.type)?.delete(id);
  }

  kill(id: number): void {
    const e = this.entities.get(id);
    if (e) e.alive = false;
  }

  /** 遍历某类型所有存活实体 */
  forEachType(type: Entity['type'], fn: (e: Entity) => void): void {
    const set = this.byType.get(type);
    if (!set) return;
    for (const id of set) {
      const e = this.entities.get(id);
      if (e && e.alive) fn(e);
    }
  }

  /** 清理所有非存活实体 */
  gc(): number {
    let removed = 0;
    for (const [id, e] of this.entities) {
      if (!e.alive) {
        this.entities.delete(id);
        this.byType.get(e.type)?.delete(id);
        removed++;
      }
    }
    return removed;
  }

  count(type?: Entity['type']): number {
    if (type) return this.byType.get(type)?.size ?? 0;
    return this.entities.size;
  }

  reset(): void {
    this.entities.clear();
    this.byType.clear();
  }
}
