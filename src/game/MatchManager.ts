import type { Team } from "./operators";
import { MODES, type GameMode } from "./modes";

export type MatchPhase = "prep" | "combat" | "roundOver" | "matchOver";

export interface MatchSnapshot {
  mode: GameMode;
  round: number;
  scoreAlpha: number;
  scoreBravo: number;
  ticketsAlpha: number;
  ticketsBravo: number;
  captureProgress: number; // -100..+100
  phase: MatchPhase;
  phaseTimer: number; // 剩余阶段时间(秒)
  captureOwner: "alpha" | "bravo" | "neutral";
  matchWinner: Team | null;
  roundWinner: Team | null;
  // 撤离模式
  lootValue: number;
  lootTarget: number;
  extractionActive: boolean;
  extractionProgress: number; // 0..EXTRACTION_TIME 秒
  extractionTarget: number;
}

interface MatchContext {
  alphaAlive: () => number; // 含玩家(若存活)+友军 bot
  bravoAlive: () => number;
  captureCount: () => { alpha: number; bravo: number; playerIn: boolean };
  playerInExtraction: () => boolean; // 玩家是否在撤离区
  onRoundStart: () => void;
  onRoundEnd: (winner: Team) => void;
  onMatchEnd: (winner: Team) => void;
  onExtractionActivate: () => void; // 撤离点激活
  onLoot: (value: number) => void; // 拾取物资
  onExtractionProgress: (progress: number) => void; // 撤离进度变化
}

const PREP_TIME = 3;
const ROUND_OVER_TIME = 4;
const CAPTURE_RATE = 14; // 每秒每人占领速率
const EXTRACTION_TIME = 3; // 撤离需停留秒数
const LOOT_TARGET = 100; // 撤离激活所需物资价值

export class MatchManager {
  mode: GameMode;
  round = 1;
  scoreAlpha = 0;
  scoreBravo = 0;
  ticketsAlpha = 0;
  ticketsBravo = 0;
  captureProgress = 0;
  phase: MatchPhase = "prep";
  phaseTimer = PREP_TIME;
  captureOwner: "alpha" | "bravo" | "neutral" = "neutral";
  matchWinner: Team | null = null;
  roundWinner: Team | null = null;

  // 撤离模式状态
  lootValue = 0;
  lootTarget = LOOT_TARGET;
  extractionActive = false;
  extractionProgress = 0;
  extractionTarget = EXTRACTION_TIME;

  private ctx: MatchContext;
  private matchTarget: number;
  private baseTickets: number;
  private allowRespawn: boolean;
  private hasCapture: boolean;
  private isExtraction: boolean;

  constructor(ctx: MatchContext, mode: GameMode) {
    this.ctx = ctx;
    this.mode = mode;
    const def = MODES[mode];
    this.matchTarget = def.matchTarget;
    this.baseTickets = def.tickets;
    this.allowRespawn = def.respawn;
    this.hasCapture = def.hasCapture;
    this.isExtraction = mode === "extraction";
    this.ticketsAlpha = def.tickets;
    this.ticketsBravo = def.tickets;
    // 不在此自动 startRound——交由调用方在赋值完成后显式调用，
    // 避免 onRoundStart 回调读取尚未赋值的字段。
  }

  // 开始一个新回合：重置票数/进度 + 通知 spawn
  startRound() {
    this.ticketsAlpha = this.baseTickets;
    this.ticketsBravo = this.baseTickets;
    this.captureProgress = 0;
    this.captureOwner = "neutral";
    this.roundWinner = null;
    this.lootValue = 0;
    this.extractionActive = false;
    this.extractionProgress = 0;
    this.phase = "prep";
    this.phaseTimer = PREP_TIME;
    this.ctx.onRoundStart();
  }

  resetRound() {
    this.startRound();
  }

  snapshot(): MatchSnapshot {
    return {
      mode: this.mode,
      round: this.round,
      scoreAlpha: this.scoreAlpha,
      scoreBravo: this.scoreBravo,
      ticketsAlpha: this.ticketsAlpha,
      ticketsBravo: this.ticketsBravo,
      captureProgress: this.captureProgress,
      phase: this.phase,
      phaseTimer: this.phaseTimer,
      captureOwner: this.captureOwner,
      matchWinner: this.matchWinner,
      roundWinner: this.roundWinner,
      lootValue: this.lootValue,
      lootTarget: this.lootTarget,
      extractionActive: this.extractionActive,
      extractionProgress: this.extractionProgress,
      extractionTarget: this.extractionTarget,
    };
  }

  consumeTicket(team: Team) {
    if (team === "alpha") this.ticketsAlpha = Math.max(0, this.ticketsAlpha - 1);
    else this.ticketsBravo = Math.max(0, this.ticketsBravo - 1);
  }

  canRespawn(team: Team): boolean {
    if (!this.allowRespawn) return false;
    return team === "alpha" ? this.ticketsAlpha > 0 : this.ticketsBravo > 0;
  }

  // 拾取物资（撤离模式）
  addLoot(value: number) {
    if (!this.isExtraction) return;
    if (this.extractionActive) return; // 已激活后不再累计
    this.lootValue = Math.min(this.lootTarget, this.lootValue + value);
    this.ctx.onLoot(this.lootValue);
    if (this.lootValue >= this.lootTarget) {
      this.extractionActive = true;
      this.ctx.onExtractionActivate();
    }
  }

  update(dt: number) {
    if (this.phase === "matchOver") return;

    if (this.phase === "prep") {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = "combat";
      }
      return;
    }

    if (this.phase === "roundOver") {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        // 进入下一回合或结束
        if (this.scoreAlpha >= this.matchTarget || this.scoreBravo >= this.matchTarget) {
          this.phase = "matchOver";
          this.matchWinner = this.scoreAlpha >= this.matchTarget ? "alpha" : "bravo";
          this.ctx.onMatchEnd(this.matchWinner);
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    // combat 阶段
    // 1. 占领进度（仅据点争夺模式）
    if (this.hasCapture) {
      const cc = this.ctx.captureCount();
      const alphaN = cc.alpha + (cc.playerIn ? 1 : 0);
      const bravoN = cc.bravo;
      if (alphaN > bravoN) {
        this.captureProgress = Math.min(100, this.captureProgress + CAPTURE_RATE * (alphaN - bravoN) * dt);
      } else if (bravoN > alphaN) {
        this.captureProgress = Math.max(-100, this.captureProgress - CAPTURE_RATE * (bravoN - alphaN) * dt);
      }
      if (this.captureProgress > 5) this.captureOwner = "alpha";
      else if (this.captureProgress < -5) this.captureOwner = "bravo";
      else this.captureOwner = "neutral";
    }

    // 2. 撤离进度（仅撤离模式且已激活）
    if (this.isExtraction && this.extractionActive) {
      if (this.ctx.playerInExtraction()) {
        this.extractionProgress = Math.min(
          this.extractionTarget,
          this.extractionProgress + dt,
        );
        this.ctx.onExtractionProgress(this.extractionProgress);
      } else {
        // 离开撤离区：进度不衰减，但通知 UI 暂停
        this.ctx.onExtractionProgress(this.extractionProgress);
      }
    }

    // 3. 回合胜负判定
    let winner: Team | null = null;
    if (this.hasCapture) {
      if (this.captureProgress >= 100) winner = "alpha";
      else if (this.captureProgress <= -100) winner = "bravo";
    }
    // 撤离成功判定
    if (!winner && this.isExtraction && this.extractionProgress >= this.extractionTarget) {
      winner = "alpha";
    }
    // 票券/全灭判定（适用所有模式）
    if (!winner) {
      if (this.allowRespawn) {
        // 有重生：票券耗尽且全员阵亡
        // 撤离模式：alpha 票券耗尽且未撤离 → bravo 胜
        if (this.ticketsAlpha <= 0 && this.ctx.alphaAlive() === 0) winner = "bravo";
        else if (this.ticketsBravo <= 0 && this.ctx.bravoAlive() === 0) winner = "alpha";
      } else {
        // 单命：一方全员阵亡即判负
        if (this.ctx.alphaAlive() === 0) winner = "bravo";
        else if (this.ctx.bravoAlive() === 0) winner = "alpha";
      }
    }

    if (winner) {
      this.roundWinner = winner;
      if (winner === "alpha") this.scoreAlpha++;
      else this.scoreBravo++;
      this.phase = "roundOver";
      this.phaseTimer = ROUND_OVER_TIME;
      this.ctx.onRoundEnd(winner);
    }
  }
}
