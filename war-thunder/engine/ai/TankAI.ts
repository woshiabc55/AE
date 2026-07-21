/**
 * 坦克 AI — 行为树驱动的敌方决策
 *
 * 决策树：
 * - 发现敌人 → 评估威胁 → 瞄准 → 开火
 * - 被命中 → 评估损伤 → 撤退/反击/修理
 * - 弹药耗尽 → 返回补给
 * - 无目标 → 巡逻/占点
 */

import type { VehicleRuntime } from '../vehicles/Vehicle';
import type { Vec2, ShellDefinition } from '../types';
import {
  Sequence, Selector, Action, Condition,
  type BehaviorContext, type BehaviorNode, type NodeStatus,
} from './BehaviorTree';
import { fireAtTarget, inRange, distanceTo } from '../vehicles/Tank';
import { driveVehicle, rotateTurret, spot } from '../vehicles/Vehicle';
import { computeVehiclePenalty } from '../damage/Modules';
import { angleDiff, toAngle } from '../core/Vector2';

export interface TankAIContext extends BehaviorContext {
  self: VehicleRuntime;
  enemies: VehicleRuntime[];
  shellDb: Map<string, ShellDefinition>;
  capturePoints: Vec2[];
  /** 当前目标 */
  target?: VehicleRuntime;
  /** 巡逻目标点 */
  patrolPoint?: Vec2;
  /** 移动方向 */
  throttle: number;
  steer: number;
  /** 炮塔目标角度 */
  turretTarget?: number;
}

/**
 * 发现敌人（在视野与射程内）
 */
function detectEnemy(ctx: TankAIContext): boolean {
  const { self, enemies } = ctx;
  for (const e of enemies) {
    if (!e.alive) continue;
    const d = distanceTo(self, e.position);
    if (d > 800) continue; // 视野 800m
    // 简化：发现后标记
    ctx.target = e;
    spot(e, 5);
    return true;
  }
  ctx.target = undefined;
  return false;
}

/**
 * 评估威胁（自身损伤严重则撤退）
 */
function shouldRetreat(ctx: TankAIContext): boolean {
  const penalty = computeVehiclePenalty(ctx.self.modules);
  const hpRatio = ctx.self.modules.reduce((s, m) => s + m.hp / m.maxHp, 0) / ctx.self.modules.length;
  return hpRatio < 0.3 || (penalty.immobilized && !!ctx.target);
}

/**
 * 朝目标移动与瞄准
 */
function engageTarget(ctx: TankAIContext): NodeStatus {
  const { self, target, shellDb } = ctx;
  if (!target) return 'failure';

  // 旋转炮塔朝目标
  const desired = toAngle({ x: target.position.x - self.position.x, y: target.position.y - self.position.y });
  ctx.turretTarget = desired;
  rotateTurret(self, desired, ctx.dt);

  // 距离过远则前进
  const d = distanceTo(self, target.position);
  if (d > 500) {
    ctx.throttle = 0.6;
    ctx.steer = angleDiff(desired, self.heading) / 90;
  } else if (d < 150) {
    ctx.throttle = -0.3; // 后退保持距离
    ctx.steer = 0;
  } else {
    ctx.throttle = 0;
    ctx.steer = 0;
  }

  // 对准且在射程内则开火
  if (inRange(self, target.position, 1500)) {
    const err = Math.abs(angleDiff(self.turretHeading, desired));
    if (err < 2) {
      const result = fireAtTarget(self, shellDb, target.position);
      if (result) return 'success';
    }
  }
  return 'running';
}

/**
 * 撤退到最近占点
 */
function retreat(ctx: TankAIContext): NodeStatus {
  const { self, capturePoints } = ctx;
  if (capturePoints.length === 0) return 'failure';
  // 找最近的友方占点
  const nearest = capturePoints[0];
  const desired = toAngle({ x: nearest.x - self.position.x, y: nearest.y - self.position.y });
  ctx.throttle = 0.8;
  ctx.steer = angleDiff(desired, self.heading) / 90;
  return 'running';
}

/**
 * 巡逻占点
 */
function patrol(ctx: TankAIContext): NodeStatus {
  const { self, capturePoints, patrolPoint } = ctx;
  if (!patrolPoint && capturePoints.length > 0) {
    ctx.patrolPoint = capturePoints[Math.floor(Math.random() * capturePoints.length)];
  }
  if (!ctx.patrolPoint) return 'failure';
  const desired = toAngle({ x: ctx.patrolPoint.x - self.position.x, y: ctx.patrolPoint.y - self.position.y });
  ctx.throttle = 0.5;
  ctx.steer = angleDiff(desired, self.heading) / 90;
  // 到达后换点
  if (distanceTo(self, ctx.patrolPoint) < 50) {
    ctx.patrolPoint = undefined;
  }
  return 'running';
}

/**
 * 构建坦克 AI 行为树
 */
export function buildTankAI(): BehaviorNode {
  return Selector(
    Sequence(
      Action((ctx: TankAIContext) => {
        // 初始化每帧决策变量
        ctx.throttle = 0;
        ctx.steer = 0;
      }),
      Condition((ctx: TankAIContext) => detectEnemy(ctx)),
      Selector(
        Sequence(
          Condition((ctx: TankAIContext) => shouldRetreat(ctx)),
          Action((ctx: TankAIContext) => retreat(ctx)),
        ),
        Action((ctx: TankAIContext) => engageTarget(ctx)),
      ),
    ),
    Action((ctx: TankAIContext) => patrol(ctx)),
  );
}

/**
 * 执行 AI 决策一帧
 */
export function runTankAI(
  self: VehicleRuntime,
  enemies: VehicleRuntime[],
  shellDb: Map<string, ShellDefinition>,
  capturePoints: Vec2[],
  dt: number,
  tree: BehaviorNode,
  state: { patrolPoint?: Vec2; target?: VehicleRuntime } = {},
): { throttle: number; steer: number } {
  const ctx: TankAIContext = {
    blackboard: {},
    dt,
    self,
    enemies,
    shellDb,
    capturePoints,
    patrolPoint: state.patrolPoint,
    target: state.target,
    throttle: 0,
    steer: 0,
  };
  tree(ctx);
  // 应用移动
  driveVehicle(self, ctx.throttle, ctx.steer, dt);
  // 保存状态
  state.patrolPoint = ctx.patrolPoint;
  state.target = ctx.target;
  return { throttle: ctx.throttle, steer: ctx.steer };
}
