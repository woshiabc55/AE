/**
 * 通用行为树框架
 *
 * 节点类型：
 * - Sequence：顺序执行，遇失败停止
 * - Selector：选择执行，遇成功停止
 * - Action：叶子节点，执行动作
 * - Condition：条件判断
 */

export type NodeStatus = 'success' | 'failure' | 'running';

export interface Blackboard {
  [key: string]: unknown;
}

export interface BehaviorContext {
  blackboard: Blackboard;
  dt: number;
}

export type BehaviorNode = (ctx: BehaviorContext) => NodeStatus;

/** 顺序节点：全部成功才算成功 */
export const Sequence = (...children: BehaviorNode[]): BehaviorNode =>
  (ctx) => {
    for (const child of children) {
      const status = child(ctx);
      if (status !== 'success') return status;
    }
    return 'success';
  };

/** 选择节点：任一成功即成功 */
export const Selector = (...children: BehaviorNode[]): BehaviorNode =>
  (ctx) => {
    for (const child of children) {
      const status = child(ctx);
      if (status !== 'failure') return status;
    }
    return 'failure';
  };

/** 动作节点 */
export const Action = (fn: (ctx: BehaviorContext) => NodeStatus | void): BehaviorNode =>
  (ctx): NodeStatus => {
    const r = fn(ctx) as NodeStatus | undefined;
    return r ?? 'success';
  };

/** 条件节点 */
export const Condition = (fn: (ctx: BehaviorContext) => boolean): BehaviorNode =>
  (ctx) => (fn(ctx) ? 'success' : 'failure');

/** 取反 */
export const Not = (child: BehaviorNode): BehaviorNode =>
  (ctx) => (child(ctx) === 'success' ? 'failure' : 'success');

/** 装饰器：限定执行时长 */
export const Timeout = (duration: number, child: BehaviorNode): BehaviorNode => {
  let timer = 0;
  return (ctx) => {
    timer += ctx.dt;
    if (timer >= duration) {
      timer = 0;
      return 'failure';
    }
    const status = child(ctx);
    if (status !== 'running') timer = 0;
    return status;
  };
};
