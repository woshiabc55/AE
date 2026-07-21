import type {
  AnimatronicId,
  AnimatronicState,
  GameSession,
} from "@/types";
import { PATHS } from "@/data/paths";
import { randInt, rng } from "@/utils/rng";
import { audio } from "@/audio/AudioEngine";
import { useGameStore } from "@/store/useGameStore";

// 时间参数：每小时现实秒数，一夜共 6 小时
const SECONDS_PER_HOUR = 50; // 一夜约 5 分钟
const MS_PER_HOUR = SECONDS_PER_HOUR * 1000;

// 电力消耗（每秒）
const POWER_BASE = 0.06;
const POWER_PER_DOOR = 0.16;
const POWER_MONITOR = 0.11;
const POWER_PER_LIGHT = 0.09;

// AI 移动检查间隔
const MOVE_CHECK_MIN = 2800;
const MOVE_CHECK_MAX = 4800;
// 进入办公室后到跳跃惊吓的延迟
const ATTACK_DELAY = 1200;
// Foxy 撞门扣电递增
const FOXY_BANG_BASE = 1;

interface EngineCallbacks {
  onWin: () => void;
  onJumpscare: (by: AnimatronicId) => void;
  onOutage: () => void;
  onHourTick: (hour: number) => void;
}

export class GameEngine {
  private rafId: number | null = null;
  private lastTs = 0;
  private hourProgress = 0; // ms 累积
  private attackTimers: Partial<Record<AnimatronicId, number>> = {};
  private foxyViewAccum = 0; // 玩家查看海盗窟的累积时间（用于 Foxy 后退）
  private foxyNotViewAccum = 0; // 未查看海盗窟的累积
  private callbacks: EngineCallbacks;

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
  }

  start(): void {
    this.stop();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.attackTimers = {};
    this.foxyViewAccum = 0;
    this.foxyNotViewAccum = 0;
  }

  private loop = (ts: number): void => {
    const dt = Math.min(ts - this.lastTs, 100); // 防止切后台后大跳
    this.lastTs = ts;
    this.update(dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dtMs: number): void {
    const session = useGameStore.getState().session;
    if (!session) return;
    if (session.phase !== "playing") return;

    const dt = dtMs / 1000;

    useGameStore.getState().setSession((s) => {
      const next = cloneSession(s);
      this.updateTime(next, dtMs);
      this.updatePower(next, dt);
      this.updateAnimatronics(next, dtMs);
      this.updateOutage(next, dtMs);
      this.checkAttacks(next);
      return next;
    });
  }

  // ===== 时间 =====
  private updateTime(s: GameSession, dtMs: number): void {
    if (s.power.outage) return; // 停电时时间仍走，但由 outage 处理
    this.hourProgress += dtMs;
    if (this.hourProgress >= MS_PER_HOUR) {
      this.hourProgress -= MS_PER_HOUR;
      s.hour += 1;
      audio.hourTick();
      this.callbacks.onHourTick(s.hour);
      if (s.hour >= 6) {
        s.phase = "win";
        this.callbacks.onWin();
      }
    }
  }

  // ===== 电力 =====
  private updatePower(s: GameSession, dt: number): void {
    if (s.power.outage) return;
    const doors =
      (s.office.leftDoorClosed ? 1 : 0) + (s.office.rightDoorClosed ? 1 : 0);
    const lights =
      (s.office.leftLightOn ? 1 : 0) + (s.office.rightLightOn ? 1 : 0);
    const monitor = s.office.monitorUp ? 1 : 0;
    const drain =
      POWER_BASE +
      POWER_PER_DOOR * doors +
      POWER_MONITOR * monitor +
      POWER_PER_LIGHT * lights;
    s.power.percent = Math.max(0, s.power.percent - drain * dt);
    // 用电等级（HUD 显示 1-4）
    s.power.usageLevel = Math.min(4, 1 + doors + monitor);

    if (s.power.percent <= 0) {
      s.power.percent = 0;
      s.power.outage = true;
      s.power.usageLevel = 0;
      s.office.leftDoorClosed = false;
      s.office.rightDoorClosed = false;
      s.office.leftLightOn = false;
      s.office.rightLightOn = false;
      s.office.monitorUp = false;
      s.outageTimer = randInt(5000, 20000);
      audio.stopAll();
      this.callbacks.onOutage();
    }
  }

  // ===== 玩偶 AI =====
  private updateAnimatronics(s: GameSession, dtMs: number): void {
    const monitorUp = s.office.monitorUp;
    const viewingCove = monitorUp && s.currentCamera === "3";

    (Object.keys(s.animatronics) as AnimatronicId[]).forEach((id) => {
      const a = s.animatronics[id];
      if (id === "foxy") {
        this.updateFoxy(a, s, dtMs, viewingCove);
        return;
      }
      this.updateStandard(a, s, dtMs, monitorUp);
    });
  }

  private updateStandard(
    a: AnimatronicState,
    s: GameSession,
    dtMs: number,
    monitorUp: boolean,
  ): void {
    if (a.isAttacking) return;
    // 在门口时由 checkAttacks 处理，不在此移动
    a.moveCooldown -= dtMs;

    // 监控打开时暂停移动（Teddy 在东厅角例外）
    const teddyAtCorner =
      a.id === "teddy" && a.location === "eastCorner";
    if (monitorUp && !teddyAtCorner) return;

    if (a.moveCooldown > 0) return;

    // 重置冷却
    a.moveCooldown = randInt(MOVE_CHECK_MIN, MOVE_CHECK_MAX);

    // 已在门口：判断是否进入办公室
    if (a.isAtDoor) return; // 留给 checkAttacks

    // FNAF 移动判定：roll 1-20，<= aiLevel 则前进
    const roll = randInt(1, 20);
    if (roll > a.aiLevel) return;

    const path = PATHS[a.id];
    a.pathIndex = Math.min(a.pathIndex + 1, path.length - 1);
    a.location = path[a.pathIndex];
    audio.footstep();

    // 到达门口
    if (a.pathIndex >= path.length - 1) {
      a.isAtDoor = true;
    }
  }

  private updateFoxy(
    a: AnimatronicState,
    s: GameSession,
    dtMs: number,
    viewingCove: boolean,
  ): void {
    if (a.isAttacking || a.isSprinting) return;
    if (s.power.outage) return;

    if (viewingCove) {
      // 被盯着：Foxy 后退
      this.foxyViewAccum += dtMs;
      this.foxyNotViewAccum = 0;
      if (this.foxyViewAccum > 5000 && a.coveStage > 0) {
        a.coveStage = Math.max(0, a.coveStage - 1);
        this.foxyViewAccum = 0;
      }
    } else {
      this.foxyNotViewAccum += dtMs;
      this.foxyViewAccum = 0;
      a.moveCooldown -= dtMs;
      if (a.moveCooldown <= 0) {
        a.moveCooldown = randInt(MOVE_CHECK_MIN, MOVE_CHECK_MAX);
        const roll = randInt(1, 20);
        if (roll <= a.aiLevel) {
          a.coveStage = Math.min(3, a.coveStage + 1);
          if (a.coveStage >= 3) {
            // 开始冲刺
            a.isSprinting = true;
            audio.metallicClank();
          }
        }
      }
    }

    // 冲刺中：很快到达左门
    if (a.isSprinting) {
      a.moveCooldown -= dtMs;
      if (a.moveCooldown <= 0) {
        // 到达左门
        if (s.office.leftDoorClosed) {
          // 撞门：扣电 + 重置
          const bangPower = FOXY_BANG_BASE + a.coveStage * 5;
          s.power.percent = Math.max(0, s.power.percent - bangPower);
          audio.doorSlam();
          a.isSprinting = false;
          a.coveStage = 0;
          a.moveCooldown = randInt(MOVE_CHECK_MIN, MOVE_CHECK_MAX);
          this.foxyNotViewAccum = 0;
        } else {
          // 进入办公室 → 跳跃惊吓
          a.location = "leftDoor";
          a.isAtDoor = true;
          a.isAttacking = true;
          this.triggerJumpscare(s, "foxy");
        }
      }
    }
  }

  // ===== 攻击判定 =====
  private checkAttacks(s: GameSession): void {
    if (s.power.outage) return;
    (Object.keys(s.animatronics) as AnimatronicId[]).forEach((id) => {
      const a = s.animatronics[id];
      if (id === "foxy") return; // Foxy 在 updateFoxy 内处理
      if (!a.isAtDoor || a.isAttacking) return;

      const side = a.location === "leftDoor" ? "left" : "right";
      const doorClosed =
        side === "left" ? s.office.leftDoorClosed : s.office.rightDoorClosed;

      if (doorClosed) {
        // 门关着：玩偶撤退回退一格，重置门口状态
        a.isAtDoor = false;
        a.pathIndex = Math.max(0, a.pathIndex - 2);
        a.location = PATHS[a.id][a.pathIndex];
        a.moveCooldown = randInt(MOVE_CHECK_MIN, MOVE_CHECK_MAX);
      } else {
        // 门开着：进入办公室攻击
        a.isAttacking = true;
        a.location = "office";
        // 延迟跳跃惊吓
        const delay = ATTACK_DELAY + rng() * 800;
        this.attackTimers[id] = window.setTimeout(() => {
          this.triggerJumpscare(useGameStore.getState().session ?? s, id);
        }, delay);
      }
    });
  }

  private triggerJumpscare(s: GameSession | null, by: AnimatronicId): void {
    if (!s) return;
    if (s.phase !== "playing") return;
    useGameStore.getState().setSession((cur) =>
      cur ? { ...cur, phase: "gameover", jumpscareBy: by } : cur,
    );
    audio.stopAll();
    audio.scream();
    this.callbacks.onJumpscare(by);
    this.stop();
  }

  // ===== 停电 =====
  private updateOutage(s: GameSession, dtMs: number): void {
    if (!s.power.outage) return;
    s.outageTimer -= dtMs;
    // 停电期间时间继续走（给玩家幸存机会）
    this.hourProgress += dtMs;
    if (this.hourProgress >= MS_PER_HOUR) {
      this.hourProgress -= MS_PER_HOUR;
      s.hour += 1;
      this.callbacks.onHourTick(s.hour);
      if (s.hour >= 6) {
        s.phase = "win";
        audio.stopMusicBox();
        this.callbacks.onWin();
        return;
      }
    }
    if (s.outageTimer <= 0) {
      // Freddy 来袭
      audio.stopMusicBox();
      this.triggerJumpscare(s, "teddy");
    }
  }
}

// 浅克隆 session（保留可变嵌套对象的新引用）
function cloneSession(s: GameSession): GameSession {
  return {
    ...s,
    office: { ...s.office },
    power: { ...s.power },
    animatronics: {
      teddy: { ...s.animatronics.teddy },
      bunny: { ...s.animatronics.bunny },
      chickie: { ...s.animatronics.chickie },
      foxy: { ...s.animatronics.foxy },
    },
  };
}
