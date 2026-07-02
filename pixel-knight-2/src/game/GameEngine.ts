// 游戏引擎门面：组装 ECS World + 各管理器 + 系统逻辑（移动/战斗/AI/投射物/技能/快照/状态机）
// 引擎内部状态用纯 JS（避免 React 重渲染），每帧末 pushSnapshot 推给 Zustand

import { Input } from "@/engine/Input";
import { Camera } from "@/engine/Camera";
import { Renderer } from "@/engine/Renderer";
import { Lighting } from "@/engine/Lighting";
import { PostFX } from "@/engine/PostFX";
import { GameLoop } from "@/engine/GameLoop";
import { World, type Entity } from "@/engine/ecs";
import { EventBus } from "@/engine/events";
import { Particles } from "@/fx/Particles";
import { SkillManager, type SkillCtx } from "@/skills/SkillManager";
import { RunManager } from "@/game/RunManager";
import { SaveManager } from "@/game/SaveManager";
import { AffixTriggerSystem, aggregateStats, type PlayerBuild } from "@/affix/AffixSystem";
import { sfx } from "@/engine/Audio";
import { useGameStore } from "@/store/useGameStore";
import {
  PLAYER_BASE, GRAVITY, GROUND_Y, WORLD_LEFT, WORLD_RIGHT, FOCUS,
  COMBO_TIMEOUT, SCORE_PER_HIT, RARITY_NAME, RARITY_COLOR, WEAPON_TYPE,
} from "@/data/config";
import { SKILLS } from "@/data/skills";
import { ENEMIES } from "@/data/enemies";
import { BOSSES } from "@/data/bosses";
import { CHAPTERS } from "@/data/chapters";
import { PERMA_NODES } from "@/data/perma";
import { EQUIPMENT } from "@/data/equipment";
import { NPCS } from "@/data/npcs";
import { STORY_BEATS } from "@/data/story";
import type { NpcDef, DialogueReward } from "@/data/npcs";
import type {
  AIC, CombatC, EnemyDef, BossDef, HealthC, PlayerCtrlC, RenderableC, TransformC,
  ColliderC, ProjectileC, InputState, EngineSnapshot, GamePhase, FinalStats, RoomDef, SaveData,
  WeaponTypeProps,
} from "@/data/types";

const NEUTRAL_INPUT: InputState = {
  left: false, right: false, up: false, down: false,
  jumpHeld: false, attackHeld: false, dashHeld: false,
  jumpPressed: false, attackPressed: false, dashPressed: false,
  skillPressed: {}, interactPressed: false,
};

const SKILL_KEY_CODES = ["KeyQ", "KeyE", "KeyR", "KeyF", "KeyV", "KeyC", "KeyX", "KeyZ"];

export class GameEngine {
  private ctx: CanvasRenderingContext2D;
  private input = new Input();
  private camera = new Camera();
  private renderer = new Renderer();
  private lighting = new Lighting();
  private postfx = new PostFX();
  private particles = new Particles();
  private world = new World();
  private bus = new EventBus();
  private loop: GameLoop;
  private skills = new SkillManager();
  private saveMgr = new SaveManager();
  private affixTrigger: AffixTriggerSystem;
  private runMgr!: RunManager;

  private time = 0;
  private playerE: Entity | null = null;
  private bossE: Entity | null = null;
  private enemyEntities: Entity[] = [];
  private spawnQueue: { def: EnemyDef; x: number; delay: number }[] = [];
  private waveTimer = 0;
  private waveIndex = 0;
  private roomDef: RoomDef | null = null;
  private resultPending: GamePhase | null = null;
  private resultTimer = 0;
  private score = 0;
  private shards = 0;
  private kills = 0;
  private maxCombo = 0;
  private flashRed = 0;
  private activeSkills: (string | null)[] = [null, null, null, null, null, null, null, null];

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D 不可用");
    this.ctx = ctx;
    this.saveMgr.load();
    this.affixTrigger = new AffixTriggerSystem(this.bus, () => this.runMgr.build);
    this.loop = new GameLoop(this.update, this.render);
    this.setupDefaultSkills();
    this.refreshSave();
  }

  // ===== 存档公共 API（圣物殿/词鉴阁/结算页用）=====
  getSaveData(): SaveData { return this.saveMgr.get(); }

  refreshSave() { useGameStore.getState().setSave(this.saveMgr.get()); }

  canUnlockPerma(id: string): boolean {
    const node = PERMA_NODES.find((n) => n.id === id);
    if (!node) return false;
    if (this.saveMgr.isPermaUnlocked(id)) return false;
    if (this.saveMgr.get().stigmataShards < node.cost) return false;
    if (node.requires && !node.requires.every((r) => this.saveMgr.isPermaUnlocked(r))) return false;
    return true;
  }

  unlockPerma(id: string): boolean {
    if (!this.canUnlockPerma(id)) return false;
    const node = PERMA_NODES.find((n) => n.id === id)!;
    this.saveMgr.spendShards(node.cost);
    this.saveMgr.unlockPerma(id);
    this.refreshSave();
    return true;
  }

  /** 默认激活 8 个技能（每系取关键技能） */
  private setupDefaultSkills() {
    const defaults = ["holy_bolt", "holy_shield", "berserk_whirlwind", "berserk_dash_slash",
      "umbra_shadow_strike", "berserk_bloodlust", "holy_judgment", "holy_dawn"];
    for (let i = 0; i < 8; i++) this.activeSkills[i] = defaults[i];
  }

  start() { this.loop.start(); }
  destroy() { this.loop.stop(); this.input.destroy(); }

  private getBuild(): PlayerBuild { return this.runMgr.build; }
  private getStats(): FinalStats { return aggregateStats(this.getBuild()); }

  /** 当前装备武器的类型属性（无武器返回 null） */
  getWeaponTypeProps(): WeaponTypeProps | null {
    const w = this.runMgr.build.equipment.weapon;
    if (!w) return null;
    const def = EQUIPMENT[w.defId];
    if (!def?.weaponType) return null;
    return WEAPON_TYPE[def.weaponType] ?? null;
  }

  // ===== 实体工厂 =====
  private createPlayer() {
    const e = this.world.spawn(["player"]);
    const stats = this.getStats();
    this.world.attach(e, "transform", {
      x: 200, y: GROUND_Y, vx: 0, vy: 0, facing: 1, grounded: true,
    } as TransformC);
    this.world.attach(e, "health", {
      hp: stats.maxHp, maxHp: stats.maxHp, flash: 0, dead: false, deadTime: 0, removeMe: false, invincible: 0,
    } as HealthC);
    this.world.attach(e, "combat", {
      damage: stats.damage, knockback: stats.knockback, critRate: stats.critRate, critDamage: stats.critDamage,
      attackState: "idle", attackProgress: 0, attackCooldown: 0, attackTimer: 0, attackIndex: 0,
    } as CombatC);
    this.world.attach(e, "ai", {
      kind: "player", state: "idle", stateTime: 0, pattern: "", patternTimer: 0,
      target: null, patrolDir: 1, spawnX: 200, isBoss: false,
    } as AIC);
    this.world.attach(e, "renderable", {
      sprite: "knight", stateTime: 0, runPhase: 0, flash: 0, scale: 1,
    } as RenderableC);
    this.world.attach(e, "playerCtrl", {
      input: NEUTRAL_INPUT, focus: 0, maxFocus: FOCUS.max, cooldowns: {},
      castTimer: 0, castTotal: 0, casting: null, jumpsLeft: 2, dashCooldown: 0,
      comboCount: 0, comboTimer: 0, bloodlustTimer: 0,
    } as PlayerCtrlC);
    this.world.attach(e, "collider", { w: PLAYER_BASE.width, h: PLAYER_BASE.height } as ColliderC);
    this.playerE = e;
  }

  private createEnemy(def: EnemyDef, x: number) {
    const stats = this.getStats();
    // 难度随章节递增
    const chMul = 1 + this.runMgr.chapterIndex * 0.15;
    const e = this.world.spawn(["enemy"]);
    this.world.attach(e, "transform", {
      x, y: GROUND_Y, vx: 0, vy: 0, facing: -1, grounded: true,
    } as TransformC);
    this.world.attach(e, "health", {
      hp: def.baseHp * chMul, maxHp: def.baseHp * chMul, flash: 0, dead: false, deadTime: 0, removeMe: false, invincible: 0,
    } as HealthC);
    this.world.attach(e, "combat", {
      damage: def.damage, knockback: 280, critRate: 0, critDamage: 1.5,
      attackState: "idle", attackProgress: 0, attackCooldown: 0, attackTimer: 0, attackIndex: 0,
    } as CombatC);
    this.world.attach(e, "ai", {
      kind: def.id, state: "patrol", stateTime: 0, pattern: "", patternTimer: 0,
      target: this.playerE, patrolDir: x > 200 ? -1 : 1, spawnX: x, isBoss: false,
    } as AIC);
    this.world.attach(e, "renderable", {
      sprite: def.sprite, stateTime: 0, runPhase: 0, flash: 0, scale: 1,
    } as RenderableC);
    this.world.attach(e, "collider", { w: def.width, h: def.height } as ColliderC);
    this.enemyEntities.push(e);
    this.saveMgr.discoverEnemy(def.id);
    void stats;
  }

  private createBoss(def: BossDef, x: number) {
    const e = this.world.spawn(["enemy", "boss"]);
    this.world.attach(e, "transform", {
      x, y: GROUND_Y, vx: 0, vy: 0, facing: -1, grounded: true,
    } as TransformC);
    this.world.attach(e, "health", {
      hp: def.maxHp, maxHp: def.maxHp, flash: 0, dead: false, deadTime: 0, removeMe: false, invincible: 0,
    } as HealthC);
    this.world.attach(e, "combat", {
      damage: def.damage, knockback: 100, critRate: 0, critDamage: 1.5,
      attackState: "idle", attackProgress: 0, attackCooldown: 0, attackTimer: 0, attackIndex: 0,
    } as CombatC);
    this.world.attach(e, "ai", {
      kind: def.id, state: "idle", stateTime: 0, pattern: "idle", patternTimer: 0,
      target: this.playerE, patrolDir: -1, spawnX: x, isBoss: true,
    } as AIC);
    this.world.attach(e, "renderable", {
      sprite: def.sprite, stateTime: 0, runPhase: 0, flash: 0, scale: 1,
    } as RenderableC);
    this.world.attach(e, "collider", { w: def.width, h: def.height } as ColliderC);
    this.bossE = e;
    this.saveMgr.discoverBoss(def.id);
  }

  // ===== 主循环 =====
  private update = (dt: number) => {
    this.time += dt;
    const store = useGameStore.getState();
    let phase = store.phase;

    // 暂停切换（ESC / P）— 在任何相位下都可触发
    if (this.input.isPressed("Escape") || this.input.isPressed("KeyP")) {
      if (phase === "playing") {
        useGameStore.getState().setPhase("paused");
        this.input.setActive(false);
        phase = "paused";
      } else if (phase === "paused") {
        useGameStore.getState().setPhase("playing");
        this.input.setActive(true);
        phase = "playing";
      }
    }

    if (phase === "playing") {
      this.updatePlaying(dt, this.input.poll());
    } else if (phase === "title") {
      this.camera.x += dt * 30;
      if (this.camera.x > 800) this.camera.x = -200;
      this.particles.update(dt);
      this.camera.update(dt);
    } else if (phase === "paused") {
      // 冻结世界，仅推进粒子/摄像机衰减以保持视觉静止感
      this.camera.update(dt);
    } else {
      this.particles.update(dt);
      this.camera.update(dt);
    }

    // 过渡结果计时
    if (this.resultPending) {
      this.resultTimer += dt;
      if (this.resultTimer > 2) {
        useGameStore.getState().setPhase(this.resultPending);
        this.resultPending = null;
        this.resultTimer = 0;
      }
    }

    this.input.endFrame();
    this.pushSnapshot(phase);
  };

  private updatePlaying(dt: number, input: InputState) {
    if (!this.playerE) return;
    const pc = this.world.get<PlayerCtrlC>(this.playerE, "playerCtrl")!;
    const t = this.world.get<TransformC>(this.playerE, "transform")!;
    const ai = this.world.get<AIC>(this.playerE, "ai")!;
    const h = this.world.get<HealthC>(this.playerE, "health")!;
    const stats = this.getStats();

    // 玩家输入 → 控制状态
    if (h.dead) {
      this.updateDeadPlayer(dt);
    } else {
      this.updatePlayer(dt, input, pc, t, ai, h, stats);
    }

    // 技能
    const skillCtx: SkillCtx = {
      playerX: t.x, playerY: t.y, facing: t.facing, time: this.time,
      spawnProjectile: (p) => this.spawnProjectile(p),
      aoeHit: (x, y, r, d, k) => this.aoeHit(x, y, r, d, k, true),
      dashPlayer: (vx, vy, dur) => { t.vx = vx; t.vy = vy; pc.castTimer = dur; ai.state = "dash"; },
      setBuff: (kind, dur, amt) => this.setBuff(kind, dur, amt),
      healPlayer: (amt) => { h.hp = Math.min(h.maxHp, h.hp + amt); this.particles.ring(t.x, t.y - 40, "#3ddc84", 12); },
      spawnFx: (x, y, kind, color, count) => {
        if (kind === "ring") this.particles.ring(x, y, color, count ?? 12);
        else if (kind === "dust") this.particles.dust(x, y, count ?? 6);
        else this.particles.spark(x, y, count ?? 8, color);
      },
      shake: (amt) => this.camera.addShake(amt),
    };
    this.skills.update(dt, skillCtx, t.facing, t.x, t.y);
    pc.focus = this.skills.tryCast(input, pc.focus, this.activeSkills as never, skillCtx);

    // 专注回复
    pc.focus = Math.min(pc.maxFocus, pc.focus + stats.focusRegen * dt);
    if (pc.comboTimer > 0) { pc.comboTimer -= dt; if (pc.comboTimer <= 0) pc.comboCount = 0; }
    if (this.skills.bloodlustActive) pc.bloodlustTimer = 0.5;

    // 敌人 AI + 物理
    for (const e of this.enemyEntities) this.updateEnemy(dt, e);
    if (this.bossE) this.updateBoss(dt, this.bossE);

    // 投射物
    this.updateProjectiles(dt);

    // 战斗命中
    this.resolveCombat(dt);

    // 词缀触发器
    this.affixTrigger.update(dt);

    // 房间推进 / 生成
    this.updateRoom(dt);

    // 清理死亡实体
    this.cleanupEntities();

    // 摄像机
    this.camera.follow(t.x, t.y, dt);
    this.camera.update(dt);
    if (this.flashRed > 0) this.flashRed = Math.max(0, this.flashRed - dt * 3);
  }

  // ===== 玩家更新 =====
  private updatePlayer(dt: number, input: InputState, pc: PlayerCtrlC, t: TransformC, ai: AIC, h: HealthC, stats: FinalStats) {
    if (h.invincible > 0) h.invincible -= dt;
    if (pc.dashCooldown > 0) pc.dashCooldown -= dt;
    if (h.flash > 0) h.flash = Math.max(0, h.flash - dt * 3);
    const r = this.world.get<RenderableC>(this.playerE!, "renderable")!;
    r.stateTime += dt;

    // 释放中
    if (pc.casting) {
      pc.castTimer -= dt;
      ai.state = "cast";
      t.vx *= 0.7;
      if (pc.castTimer <= 0) { pc.casting = null; ai.state = t.grounded ? "idle" : "fall"; }
      this.applyPhysics(dt, t, stats);
      return;
    }

    // 冲刺
    if (ai.state === "dash") {
      pc.castTimer -= dt;
      if (pc.castTimer <= 0) ai.state = t.grounded ? "idle" : "fall";
      this.applyPhysics(dt, t, stats);
      return;
    }

    // 攻击
    if (ai.state.startsWith("attack")) {
      this.updatePlayerAttack(dt, input, pc, t, ai, r, stats);
      this.applyPhysics(dt, t, stats);
      return;
    }

    // 受击
    if (ai.state === "hurt") {
      t.vx *= 0.85;
      if (r.stateTime > 0.32) ai.state = "idle";
      this.applyPhysics(dt, t, stats);
      return;
    }

    // 普通操作
    if (input.attackPressed) { this.startPlayerAttack(0, pc, ai, r); this.applyPhysics(dt, t, stats); return; }
    if (input.dashPressed && pc.dashCooldown <= 0) {
      ai.state = "dash";
      h.invincible = PLAYER_BASE.invincibleDash;
      pc.dashCooldown = stats.dashCooldown;
      pc.castTimer = PLAYER_BASE.dashTime;
      this.bus.emit({ type: "onDash", source: this.playerE, x: t.x, y: t.y });
      sfx.play("dash");
      this.applyPhysics(dt, t, stats);
      return;
    }
    if (input.jumpPressed && pc.jumpsLeft > 0) {
      t.vy = pc.jumpsLeft === 2 ? PLAYER_BASE.jumpVel : PLAYER_BASE.doubleJumpVel;
      pc.jumpsLeft--;
      t.grounded = false;
      ai.state = "jump";
    }

    // 移动
    const move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (move !== 0) {
      t.facing = move > 0 ? 1 : -1;
      const target = move * stats.moveSpeed;
      const accel = t.grounded ? 1 : PLAYER_BASE.airControl;
      t.vx += (target - t.vx) * Math.min(1, dt * 14 * accel);
      r.runPhase += dt * 14;
      if (t.grounded) ai.state = "run";
    } else {
      t.vx *= t.grounded ? 0.7 : 0.95;
      if (t.grounded) ai.state = "idle";
    }
    if (!t.grounded) ai.state = t.vy < 0 ? "jump" : "fall";

    this.applyPhysics(dt, t, stats);
  }

  private applyPhysics(dt: number, t: TransformC, stats: FinalStats) {
    if (t.facing !== 1 && t.facing !== -1) t.facing = t.facing < 0 ? -1 : 1;
    t.vy += GRAVITY * dt;
    t.x += t.vx * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      if (!t.grounded) {
        t.grounded = true;
        const pc = this.world.get<PlayerCtrlC>(this.playerE!, "playerCtrl");
        if (pc) pc.jumpsLeft = 2;
        const ai = this.world.get<AIC>(this.playerE!, "ai");
        if (ai && ai.state !== "attack1" && ai.state !== "attack2" && ai.state !== "attack3" && ai.state !== "hurt") ai.state = "idle";
      }
    } else {
      t.grounded = false;
    }
    const hw = PLAYER_BASE.width / 2;
    t.x = Math.max(WORLD_LEFT + hw, Math.min(WORLD_RIGHT - hw, t.x));
    void stats;
  }

  private startPlayerAttack(idx: number, pc: PlayerCtrlC, ai: AIC, r: RenderableC) {
    const c = this.world.get<CombatC>(this.playerE!, "combat")!;
    c.attackIndex = idx;
    c.attackProgress = 0;
    c.attackTimer = 0;
    c.attackState = "windup";
    ai.state = `attack${idx + 1}` as never;
    r.stateTime = 0;
  }

  private updatePlayerAttack(dt: number, input: InputState, pc: PlayerCtrlC, t: TransformC, ai: AIC, r: RenderableC, stats: FinalStats) {
    const c = this.world.get<CombatC>(this.playerE!, "combat")!;
    const idx = ai.state === "attack1" ? 0 : ai.state === "attack2" ? 1 : 2;
    const atkSpeed = stats.attackSpeed * (pc.bloodlustTimer > 0 ? 1.5 : 1);
    const dur = PLAYER_BASE.attackDuration[idx] / atkSpeed;
    c.attackProgress += dt / dur;
    t.vx *= 0.8;
    c.attackTimer += dt;
    // 命中窗口
    const start = PLAYER_BASE.attackHitStart[idx];
    const end = PLAYER_BASE.attackHitEnd[idx];
    if (c.attackProgress >= start && c.attackProgress <= end) c.attackState = "active";
    else if (c.attackProgress > end) c.attackState = c.attackProgress < 1 ? "recover" : "idle";

    // 连斩缓冲
    if (input.attackPressed && c.attackProgress > 0.5 && idx < 2) {
      // 排队
      (pc as PlayerCtrlC & { _combo?: boolean })._combo = true;
    }
    if (c.attackProgress >= 1) {
      if ((pc as PlayerCtrlC & { _combo?: boolean })._combo) {
        (pc as PlayerCtrlC & { _combo?: boolean })._combo = false;
        this.startPlayerAttack(idx + 1, pc, ai, r);
      } else {
        c.attackIndex = 0;
        ai.state = t.grounded ? "idle" : "fall";
        c.attackState = "idle";
      }
    }
  }

  private updateDeadPlayer(dt: number) {
    const t = this.world.get<TransformC>(this.playerE!, "transform")!;
    t.vx = 0;
    this.applyPhysics(dt, t, this.getStats());
  }

  // ===== 战斗命中 =====
  private resolveCombat(dt: number) {
    if (!this.playerE) return;
    const pc = this.world.get<PlayerCtrlC>(this.playerE, "playerCtrl")!;
    const t = this.world.get<TransformC>(this.playerE, "transform")!;
    const c = this.world.get<CombatC>(this.playerE, "combat")!;
    const stats = this.getStats();

    // 玩家攻击命中盒
    if (ai_state_is_attack(this.world.get<AIC>(this.playerE, "ai")!.state)) {
      const idx = this.world.get<AIC>(this.playerE, "ai")!.state === "attack1" ? 0 :
        this.world.get<AIC>(this.playerE, "ai")!.state === "attack2" ? 1 : 2;
      const ap = c.attackProgress;
      if (ap >= PLAYER_BASE.attackHitStart[idx] && ap <= PLAYER_BASE.attackHitEnd[idx]) {
        const wt = this.getWeaponTypeProps();
        const reach = PLAYER_BASE.attackReach * (wt?.reachMult ?? 1);
        const bx = t.facing === 1 ? t.x + 6 : t.x - 6 - reach;
        const by = t.y - PLAYER_BASE.height * 0.85;
        const bw = reach;
        // 横扫型武器命中盒加高（可斩到跳跃中的敌人）
        const bh = PLAYER_BASE.attackHeight * (wt?.cleave ? 1.4 : 1);
        // 暴击
        const crit = Math.random() < stats.critRate;
        let dmg = PLAYER_BASE.attackDamage[idx] * stats.damage / PLAYER_BASE.attackDamage[1];
        if (crit) dmg *= stats.critDamage;
        dmg = Math.round(dmg);
        const knockback = stats.knockback + idx * 80;
        // 命中敌人
        for (const e of [...this.enemyEntities, ...(this.bossE ? [this.bossE] : [])]) {
          if (e === null) continue;
          const eh = this.world.get<HealthC>(e, "health");
          if (!eh || eh.dead) continue;
          const et = this.world.get<TransformC>(e, "transform")!;
          const col = this.world.get<ColliderC>(e, "collider")!;
          const ex = et.x - col.w / 2;
          const ey = et.y - col.h;
          if (bx < ex + col.w && bx + bw > ex && by < ey + col.h && by + bh > ey) {
            this.applyDamageToEnemy(e, dmg, knockback, t.x, crit, stats.lifesteal);
          }
        }
        // 词缀事件
        this.bus.emit({ type: "onHit", source: this.playerE, x: t.x, y: t.y, damage: dmg, crit });
        if (crit) this.bus.emit({ type: "onCrit", source: this.playerE, x: t.x, y: t.y, damage: dmg });
      }
    }

    // 敌人攻击玩家
    for (const e of [...this.enemyEntities, ...(this.bossE ? [this.bossE] : [])]) {
      const ec = this.world.get<CombatC>(e, "combat");
      const eh = this.world.get<HealthC>(e, "health");
      const et = this.world.get<TransformC>(e, "transform")!;
      if (!ec || !eh || eh.dead) continue;
      if (ec.attackState !== "active") continue;
      // 敌人命中盒
      const def = this.getEnemyDef(e);
      const reach = def?.attackRange ?? 60;
      const bx = et.facing === 1 ? et.x : et.x - reach;
      const by = et.y - (def?.height ?? 72) * 0.8;
      const bw = reach;
      const bh = (def?.height ?? 72) * 0.7;
      const px = t.x - PLAYER_BASE.width / 2;
      const py = t.y - PLAYER_BASE.height;
      if (bx < px + PLAYER_BASE.width && bx + bw > px && by < py + PLAYER_BASE.height && by + bh > py) {
        this.applyDamageToPlayer(ec.damage * (1 - stats.armor * 0.01), et.x);
      }
    }
    void dt; void pc;
  }

  private getEnemyDef(e: Entity): EnemyDef | undefined {
    const ai = this.world.get<AIC>(e, "ai");
    if (ai && !ai.isBoss) return ENEMIES[ai.kind];
    return undefined;
  }

  private applyDamageToEnemy(e: Entity, dmg: number, knockback: number, fromX: number, crit: boolean, lifesteal: number) {
    const h = this.world.get<HealthC>(e, "health")!;
    if (h.dead) return;
    const ai = this.world.get<AIC>(e, "ai")!;
    const isBoss = ai.isBoss;
    h.hp = Math.max(0, h.hp - dmg);
    h.flash = 1;
    const t = this.world.get<TransformC>(e, "transform")!;
    const dir = t.x < fromX ? -1 : 1;
    if (!isBoss) { t.vx = dir * knockback; t.vy = -180; }
    else { t.vx = dir * knockback * 0.15; }
    // 飘字 + 粒子 + 音效
    this.particles.blood(t.x, t.y - 30, dir, crit ? 12 : 6);
    this.particles.floatText(t.x, t.y - 50, `${dmg}`, crit ? "#ffd23f" : "#ffffff", crit);
    this.camera.addShake(crit ? 6 : 3);
    sfx.play(crit ? "crit" : "hit");
    // 玩家回复 + 连击
    const pc = this.world.get<PlayerCtrlC>(this.playerE!, "playerCtrl")!;
    pc.comboCount++;
    pc.comboTimer = COMBO_TIMEOUT;
    if (pc.comboCount > this.maxCombo) this.maxCombo = pc.comboCount;
    pc.focus = Math.min(pc.maxFocus, pc.focus + FOCUS.perHit);
    this.score += SCORE_PER_HIT;
    if (lifesteal > 0) {
      const ph = this.world.get<HealthC>(this.playerE!, "health")!;
      ph.hp = Math.min(ph.maxHp, ph.hp + Math.round(dmg * lifesteal));
    }
    if (h.hp <= 0) {
      h.dead = true;
      ai.state = "dead";
      this.bus.emit({ type: "onKill", source: this.playerE, target: e, x: t.x, y: t.y });
      sfx.play(isBoss ? "kill" : "kill");
      if (isBoss) this.onBossDefeated();
      else { this.kills++; this.shards += this.getEnemyDef(e)?.shardValue ?? 1; }
    }
  }

  private applyDamageToPlayer(dmg: number, fromX: number) {
    const h = this.world.get<HealthC>(this.playerE!, "health")!;
    const ai = this.world.get<AIC>(this.playerE!, "ai")!;
    const t = this.world.get<TransformC>(this.playerE!, "transform")!;
    if (h.invincible > 0 || h.dead) return;
    h.hp = Math.max(0, h.hp - Math.round(dmg));
    h.invincible = PLAYER_BASE.hurtInvincible;
    h.flash = 1;
    const dir = t.x < fromX ? -1 : 1;
    t.vx = dir * 280 * (1 - PLAYER_BASE.knockbackResist);
    t.vy = -260;
    ai.state = "hurt";
    const pc = this.world.get<PlayerCtrlC>(this.playerE!, "playerCtrl")!;
    pc.comboCount = 0;
    this.flashRed = 1;
    this.camera.addShake(8);
    this.particles.blood(t.x, t.y - 40, dir, 6);
    sfx.play("hurt");
    this.bus.emit({ type: "onHurt", target: this.playerE, x: t.x, y: t.y, damage: dmg });
    if (h.hp <= 0) {
      h.dead = true;
      ai.state = "dead";
      sfx.play("death");
      this.onPlayerDeath();
    }
  }

  // ===== 敌人 AI =====
  private updateEnemy(dt: number, e: Entity) {
    const t = this.world.get<TransformC>(e, "transform")!;
    const h = this.world.get<HealthC>(e, "health")!;
    const ai = this.world.get<AIC>(e, "ai")!;
    const r = this.world.get<RenderableC>(e, "renderable")!;
    const c = this.world.get<CombatC>(e, "combat")!;
    const def = this.getEnemyDef(e);
    if (!def) return;
    ai.stateTime += dt;
    r.stateTime += dt;
    if (h.flash > 0) h.flash = Math.max(0, h.flash - dt * 3);

    if (h.dead) {
      h.deadTime += dt;
      t.vx *= 0.8;
      if (h.deadTime > 1.4) h.removeMe = true;
      this.applyEnemyPhysics(dt, t, def);
      return;
    }

    if (!this.playerE) return;
    const pt = this.world.get<TransformC>(this.playerE, "transform")!;
    const dist = Math.abs(pt.x - t.x);

    switch (ai.state) {
      case "patrol":
      case "idle":
        if (dist < def.detectRange) { ai.state = "chase"; break; }
        t.facing = ai.patrolDir;
        t.vx = ai.patrolDir * def.speed * 0.5;
        r.runPhase += dt * 10;
        if (Math.abs(t.x - ai.spawnX) > 140) ai.patrolDir = (ai.patrolDir * -1) as 1 | -1;
        break;
      case "chase": {
        t.facing = pt.x < t.x ? -1 : 1;
        if (dist > def.detectRange * 1.5) { ai.state = "patrol"; break; }
        if (def.ai === "ranged" && dist < def.attackRange && dist > 120) {
          // 远程保持距离
          t.vx = (pt.x < t.x ? 1 : -1) * def.speed * 0.5;
        } else if (dist < def.attackRange && c.attackCooldown <= 0) {
          ai.state = "attack";
          c.attackTimer = 0;
          c.attackProgress = 0;
          t.vx = 0;
        } else {
          t.vx = t.facing * def.speed;
          r.runPhase += dt * 13;
        }
        // 飞行单位
        if (def.ai === "flyer") {
          const targetY = pt.y - 120;
          t.vy = (targetY - t.y) * dt * 4;
          t.y += t.vy * dt;
        }
        break;
      }
      case "attack": {
        c.attackTimer += dt;
        const total = def.attackWindup + def.attackActive + 0.4;
        c.attackProgress = Math.min(1, c.attackTimer / total);
        if (c.attackTimer >= def.attackWindup && c.attackTimer < def.attackWindup + def.attackActive) {
          c.attackState = "active";
          // 远程发射投射物
          if (def.ai === "ranged" && c.attackTimer < def.attackWindup + 0.05) {
            this.spawnProjectile({
              kind: "shadowBolt", x: t.x, y: t.y - 50, vx: t.facing * 400, vy: 0,
              life: 3, radius: 12, damage: def.damage, pierce: false, fromPlayer: false,
            });
            c.attackState = "active";
          }
        } else if (c.attackTimer >= def.attackWindup + def.attackActive) {
          c.attackState = "recover";
        }
        if (c.attackTimer >= total) {
          c.attackCooldown = 0.6;
          ai.state = "chase";
          c.attackState = "idle";
        }
        break;
      }
      case "hurt":
        t.vx *= 0.8;
        if (ai.stateTime > 0.3) ai.state = "chase";
        break;
    }
    if (c.attackCooldown > 0) c.attackCooldown -= dt;
    this.applyEnemyPhysics(dt, t, def);
  }

  private applyEnemyPhysics(dt: number, t: TransformC, def: EnemyDef) {
    if (def.ai !== "flyer") t.vy += GRAVITY * dt;
    t.x += t.vx * dt;
    t.y += t.vy * dt;
    if (def.ai !== "flyer" && t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.grounded = true; }
    const hw = def.width / 2;
    t.x = Math.max(WORLD_LEFT + hw, Math.min(WORLD_RIGHT - hw, t.x));
  }

  // ===== Boss AI =====
  private updateBoss(dt: number, e: Entity) {
    const t = this.world.get<TransformC>(e, "transform")!;
    const h = this.world.get<HealthC>(e, "health")!;
    const ai = this.world.get<AIC>(e, "ai")!;
    const r = this.world.get<RenderableC>(e, "renderable")!;
    const c = this.world.get<CombatC>(e, "combat")!;
    const def = BOSSES[ai.kind];
    if (!def || !this.playerE) return;
    ai.stateTime += dt;
    r.stateTime += dt;
    if (h.flash > 0) h.flash = Math.max(0, h.flash - dt * 3);

    if (h.dead) {
      h.deadTime += dt;
      if (h.deadTime > 2.5) h.removeMe = true;
      return;
    }

    // 阶段判定
    const hpRatio = h.hp / h.maxHp;
    let curPhase = 1;
    for (let i = 0; i < def.phases.length; i++) {
      if (hpRatio <= def.phases[i].hpThreshold) curPhase = i + 1;
    }
    const phaseDef = def.phases[Math.min(curPhase, def.phases.length) - 1];

    const pt = this.world.get<TransformC>(this.playerE, "transform")!;
    ai.patternTimer += dt;
    if (ai.pattern === "idle" || ai.patternTimer > 2) {
      // 选模式
      const patterns = phaseDef.patterns;
      ai.pattern = patterns[Math.floor(Math.random() * patterns.length)];
      ai.patternTimer = 0;
      r.flash = 0.5;
    }

    // 执行模式（简化：冲锋/远程/召唤/范围）
    const speedMul = phaseDef.speedMul;
    switch (ai.pattern) {
      case "charge":
      case "chargeSlam":
      case "rushSlash":
        t.facing = pt.x < t.x ? -1 : 1;
        t.vx = t.facing * def.speed * speedMul;
        if (Math.abs(pt.x - t.x) < def.width) {
          c.attackState = "active";
          c.attackProgress = 0.6;
        } else c.attackState = "idle";
        break;
      case "teleport":
        if (ai.patternTimer > 0.4) {
          t.x = pt.x + (Math.random() < 0.5 ? -150 : 150);
          this.particles.ring(t.x, t.y - 40, def.themeColor, 16);
        }
        break;
      case "barrage":
      case "shadowBarrage":
      case "iceBarrage":
        if (ai.patternTimer % 0.3 < dt) {
          const a = Math.atan2(pt.y - t.y, pt.x - t.x) + (Math.random() - 0.5) * 0.5;
          this.spawnProjectile({
            kind: ai.kind === "veyra" ? "iceSpike" : "shadowBolt",
            x: t.x, y: t.y - 60, vx: Math.cos(a) * 350, vy: Math.sin(a) * 350,
            life: 3, radius: 12, damage: def.damage * phaseDef.damageMul, pierce: false, fromPlayer: false,
          });
        }
        c.attackProgress = Math.min(1, ai.patternTimer / 1.5);
        break;
      case "summon":
        if (ai.patternTimer < 0.1) {
          for (let i = 0; i < 2; i++) {
            const sk = ai.kind === "morgrim" ? "wraith" : "skeleton_scout";
            const edef = ENEMIES[sk] ?? ENEMIES["skeleton_scout"];
            this.createEnemy(edef, t.x + (i === 0 ? -80 : 80));
          }
        }
        break;
      default:
        // 其他模式作为接近攻击
        t.facing = pt.x < t.x ? -1 : 1;
        t.vx = t.facing * def.speed * 0.7 * speedMul;
        if (Math.abs(pt.x - t.x) < def.width + 20) {
          c.attackState = "active";
          c.attackProgress = 0.5 + Math.sin(ai.patternTimer * 8) * 0.3;
        }
    }
    c.attackCooldown -= dt;
    if (c.attackCooldown < 0) c.attackCooldown = 0;
    this.applyEnemyPhysics(dt, t, { width: def.width, height: def.height, speed: def.speed, ai: "melee" } as EnemyDef);
    void r;
  }

  private onBossDefeated() {
    const def = this.bossE ? BOSSES[this.world.get<AIC>(this.bossE, "ai")!.kind] : null;
    if (def) {
      this.shards += def.shardValue;
      this.kills++;
      this.saveMgr.discoverBoss(def.id);
    }
    this.camera.addShake(16);
    this.particles.ring(this.world.get<TransformC>(this.bossE!, "transform")!.x, 400, "#e8c47a", 32, 300);
    // 推进章节
    const ch = this.runMgr.getCurrentChapter();
    this.shards += ch.unlockShards;
    this.saveMgr.updateBestRun(this.runMgr.chapter, this.kills, this.maxCombo);
    if (this.runMgr.nextChapter()) {
      this.resultPending = "bossDefeated";
      this.resultTimer = 0;
    } else {
      // 通关
      this.saveMgr.addShards(this.shards);
      this.resultPending = "victory";
      this.resultTimer = 0;
      sfx.play("victory");
    }
  }

  private onPlayerDeath() {
    this.saveMgr.addShards(Math.floor(this.shards * 0.5));
    this.saveMgr.updateBestRun(this.runMgr.chapter, this.kills, this.maxCombo);
    this.resultPending = "death";
    this.resultTimer = 0;
  }

  // ===== 投射物 =====
  private spawnProjectile(p: { kind: ProjectileC["kind"]; x: number; y: number; vx: number; vy: number; life: number; radius: number; damage: number; pierce: boolean; fromPlayer: boolean; targetX?: number; targetY?: number; landTimer?: number }) {
    const e = this.world.spawn(["projectile"]);
    this.world.attach(e, "projectile", {
      kind: p.kind, x: p.x, y: p.y, life: p.life, maxLife: p.life, radius: p.radius, damage: p.damage,
      pierce: p.pierce, hitSet: new Set(), vx: p.vx, vy: p.vy, fromPlayer: p.fromPlayer,
      landed: false, landTimer: p.landTimer, targetX: p.targetX, targetY: p.targetY,
    } as ProjectileC);
  }

  private updateProjectiles(dt: number) {
    for (const e of this.world.byTag("projectile")) {
      const p = this.world.get<ProjectileC>(e, "projectile");
      if (!p) continue;
      p.life -= dt;
      if (p.life <= 0) { this.world.destroy(e); continue; }
      if (p.kind === "lightning") {
        p.landTimer = (p.landTimer ?? 0) - dt;
        if ((p.landTimer ?? 0) <= 0 && !p.landed) {
          p.landed = true;
          // 落雷命中
          const tx = p.targetX ?? p.x;
          this.aoeHit(tx, GROUND_Y, 60, p.damage, 200, p.fromPlayer);
          this.particles.ring(tx, GROUND_Y - 40, "#5fd0ff", 16, 250);
          this.camera.addShake(6);
        }
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== "holyBolt") p.vy += 600 * dt;
      if (p.kind === "holyBolt") p.vy = 0;
      if (p.y >= GROUND_Y && p.kind !== "holyBolt") {
        this.particles.ring(p.x, GROUND_Y - 20, "#888", 8);
        this.world.destroy(e);
        continue;
      }
      // 命中
      this.projectileHitCheck(e, p);
    }
  }

  private projectileHitCheck(e: Entity, p: ProjectileC) {
    if (p.kind === "lightning" && !p.landed) return;
    const targets = p.fromPlayer ? this.enemyEntities : (this.playerE ? [this.playerE] : []);
    const bossList = p.fromPlayer && this.bossE ? [this.bossE] : [];
    for (const target of [...targets, ...bossList]) {
      if (p.hitSet.has(target)) continue;
      const tt = this.world.get<TransformC>(target, "transform");
      const col = this.world.get<ColliderC>(target, "collider");
      if (!tt || !col) continue;
      const ex = tt.x - col.w / 2;
      const ey = tt.y - col.h;
      const dx = p.x - (ex + col.w / 2);
      const dy = p.y - (ey + col.h / 2);
      if (Math.abs(dx) < col.w / 2 + p.radius && Math.abs(dy) < col.h / 2 + p.radius) {
        if (p.fromPlayer) {
          const stats = this.getStats();
          this.applyDamageToEnemy(target, p.damage, 200, p.x, false, stats.lifesteal);
          this.bus.emit({ type: "onHit", source: this.playerE, x: p.x, y: p.y, damage: p.damage });
        } else {
          this.applyDamageToPlayer(p.damage * (1 - this.getStats().armor * 0.01), p.x);
        }
        p.hitSet.add(target);
        if (!p.pierce) this.world.destroy(e);
      }
    }
  }

  private aoeHit(x: number, y: number, radius: number, damage: number, knockback: number, fromPlayer: boolean): number {
    let hits = 0;
    const targets = fromPlayer ? [...this.enemyEntities, ...(this.bossE ? [this.bossE] : [])] : (this.playerE ? [this.playerE] : []);
    for (const target of targets) {
      const tt = this.world.get<TransformC>(target, "transform");
      if (!tt) continue;
      const d = Math.hypot(tt.x - x, tt.y - 40 - y);
      if (d < radius) {
        if (fromPlayer) {
          const stats = this.getStats();
          this.applyDamageToEnemy(target, damage, knockback, x, false, stats.lifesteal);
        } else {
          this.applyDamageToPlayer(damage, x);
        }
        hits++;
      }
    }
    return hits;
  }

  private setBuff(kind: string, duration: number, _amt: number) {
    if (!this.playerE) return;
    const pc = this.world.get<PlayerCtrlC>(this.playerE, "playerCtrl")!;
    if (kind === "bloodlust") pc.bloodlustTimer = duration;
    // shield/swiftness 可扩展
    void _amt;
  }

  // ===== 房间推进 =====
  private updateRoom(dt: number) {
    if (!this.roomDef) return;
    // 生成波次
    if (this.waveIndex < (this.roomDef.waves?.length ?? 0)) {
      this.waveTimer -= dt;
      const wave = this.roomDef.waves![this.waveIndex];
      if (this.waveTimer <= 0 && this.enemyEntities.length < 8) {
        const ch = this.runMgr.getCurrentChapter();
        const eId = wave.enemies[Math.floor(Math.random() * wave.enemies.length)];
        const def = ENEMIES[eId];
        if (def) {
          for (let i = 0; i < wave.count; i++) {
            this.spawnQueue.push({ def, x: WORLD_RIGHT - 50 - i * 60, delay: i * wave.interval });
          }
        }
        this.waveIndex++;
        this.waveTimer = wave.interval * wave.count + 2;
        void ch;
      }
    }
    // 处理生成队列
    for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
      const q = this.spawnQueue[i];
      q.delay -= dt;
      if (q.delay <= 0) {
        this.createEnemy(q.def, q.x);
        this.spawnQueue.splice(i, 1);
      }
    }
    // 房间清空检测
    if (this.waveIndex >= (this.roomDef.waves?.length ?? 0) && this.enemyEntities.length === 0 && this.spawnQueue.length === 0) {
      this.onRoomCleared();
    }
  }

  private onRoomCleared() {
    const room = this.roomDef;
    if (!room) return;
    if (room.type === "boss") return; // boss 由 onBossDefeated 处理
    this.roomDef = null;
    // 商店房 → 铁匠铺
    if (room.type === "shop") {
      this.runMgr.generateShop();
      useGameStore.getState().setPhase("shop");
      return;
    }
    // 进入祭坛
    this.runMgr.generateAltar();
    useGameStore.getState().setPhase("altar");
  }

  /** UI 调用：选择祭坛词缀 */
  chooseAltar(idx: number) {
    const choices = this.runMgr.altarChoices;
    if (idx < 0 || idx >= choices.length) return;
    this.runMgr.chooseAffix(choices[idx]);
    this.saveMgr.discoverAffix(choices[idx].id);
    sfx.play("altar");
    this.proceedNextRoom();
  }

  /** UI 调用：跳过祭坛 */
  skipAltar() {
    sfx.play("ui");
    this.proceedNextRoom();
  }

  /** UI 调用：商店购买 */
  buyEquipment(idx: number): boolean {
    const items = this.runMgr.shopItems;
    if (idx < 0 || idx >= items.length) return false;
    const def = items[idx];
    const cost = shopCost(def.rarity);
    if (this.shards < cost) return false;
    this.shards -= cost;
    const affixes = this.runMgr.rollEquipmentAffixes(def.affixSlots);
    this.runMgr.equip(def, affixes);
    for (const a of affixes) this.saveMgr.discoverAffix(a.defId);
    sfx.play("pickup");
    // 离开商店
    this.proceedNextRoom();
    return true;
  }

  /** UI 调用：离开商店 */
  leaveShop() {
    this.proceedNextRoom();
  }

  private proceedNextRoom() {
    const next = this.runMgr.nextRoom();
    if (next) {
      this.startRoom(next);
      useGameStore.getState().setPhase("playing");
    } else {
      // 章节结束 → boss 房
      this.startBossRoom();
    }
  }

  private startRoom(room: RoomDef) {
    this.roomDef = room;
    this.waveIndex = 0;
    this.waveTimer = 1;
    this.spawnQueue = [];
    if (room.type === "boss") {
      // 不应到这里，boss 单独处理
    }
  }

  private startBossRoom() {
    const ch = this.runMgr.getCurrentChapter();
    const bossDef = BOSSES[ch.boss];
    if (!bossDef) { this.runMgr.nextChapter(); return; }
    this.createBoss(bossDef, WORLD_RIGHT - 200);
    this.roomDef = { type: "boss", label: `${bossDef.name} · ${bossDef.title}` };
    useGameStore.getState().setTransition(`${bossDef.name}\n${bossDef.title}`);
    useGameStore.getState().setPhase("bossIntro");
    sfx.play("bossIntro");
    this.resultPending = null;
  }

  private cleanupEntities() {
    for (let i = this.enemyEntities.length - 1; i >= 0; i--) {
      const e = this.enemyEntities[i];
      const h = this.world.get<HealthC>(e, "health");
      if (h?.removeMe) {
        this.enemyEntities.splice(i, 1);
        this.world.destroy(e);
      }
    }
    if (this.bossE) {
      const h = this.world.get<HealthC>(this.bossE, "health");
      if (h?.removeMe) {
        this.world.destroy(this.bossE);
        this.bossE = null;
      }
    }
  }

  // ===== 公共控制 =====
  startGame() {
    const save = this.saveMgr.get();
    const permaMods = RunManager.getPermaMods(save.unlockedPermas);
    this.runMgr = new RunManager(permaMods);
    this.runMgr.resetForNewRun(permaMods);
    this.resetWorld();
    this.affixTrigger.setPlayer(this.playerE!);
    this.affixTrigger.register();
    useGameStore.getState().startRun();
    const ch = this.runMgr.getCurrentChapter();
    useGameStore.getState().setTransition(`${ch.name}\n${ch.subtitle}`);
  }

  restart() {
    const save = this.saveMgr.get();
    const permaMods = RunManager.getPermaMods(save.unlockedPermas);
    this.runMgr = new RunManager(permaMods);
    this.runMgr.resetForNewRun(permaMods);
    this.resetWorld();
    this.affixTrigger.setPlayer(this.playerE!);
    this.affixTrigger.register();
    useGameStore.getState().restart();
    this.startRoom(this.runMgr.getCurrentRoom());
    const ch = this.runMgr.getCurrentChapter();
    useGameStore.getState().setTransition(`${ch.name}\n${ch.subtitle}`);
    useGameStore.getState().setPhase("runIntro");
  }

  toTitle() {
    this.clearRoomEntities();
    this.world.clear();
    this.playerE = null;
    this.runMgr = null as never;
    this.refreshSave();
    useGameStore.getState().toTitle();
  }

  /** bossDefeated 后：进入营地（章节间休息区，可对话 NPC / 休整 / 出发） */
  enterCamp() {
    this.clearRoomEntities();
    if (this.playerE) {
      const h = this.world.get<HealthC>(this.playerE, "health");
      if (h) { h.invincible = 1; h.flash = 0; }
    }
    useGameStore.getState().setPhase("camp");
  }

  /** 营地：返回当前章节可对话的 NPC 列表 */
  getCampNpcs(): NpcDef[] {
    const ch = this.runMgr.chapterIndex + 1;
    return NPCS.filter((n) => n.appearsFrom <= ch);
  }

  /** 营地：返回某 NPC 在当前章节的对话节点 */
  getNpcDialogue(npcId: string): NpcDef["dialogues"][number] | null {
    const ch = this.runMgr.chapterIndex + 1;
    const npc = NPCS.find((n) => n.id === npcId);
    if (!npc) return null;
    return npc.dialogues.find((d) => d.chapterId === ch) ?? npc.dialogues[0] ?? null;
  }

  /** 营地：返回当前章节的主线故事 */
  getStoryBeat(): { intro: string; outro: string } | null {
    const ch = this.runMgr.chapterIndex + 1;
    return STORY_BEATS.find((b) => b.chapterId === ch) ?? null;
  }

  /** 营地：应用对话选择的奖励 */
  applyDialogueReward(reward: DialogueReward): string {
    if (!this.playerE) return "";
    const h = this.world.get<HealthC>(this.playerE, "health");
    const pc = this.world.get<PlayerCtrlC>(this.playerE, "playerCtrl");
    let msg = "";
    switch (reward.kind) {
      case "heal":
        if (h) { h.hp = h.maxHp; msg = "生命已满"; }
        sfx.play("pickup");
        break;
      case "shards":
        this.shards += reward.amount;
        msg = `+${reward.amount} 圣痕晶`;
        sfx.play("pickup");
        break;
      case "focus":
        if (pc) { pc.focus = Math.min(pc.maxFocus, pc.focus + reward.amount); msg = `+${reward.amount} 专注`; }
        sfx.play("cast");
        break;
      case "buff":
        // 临时 buff：以 mod 形式注入 permaMods（aggregateStats 会应用，持续到本轮结束）
        this.runMgr.build.permaMods.push({ stat: reward.stat, op: "add", value: reward.value });
        msg = `获得：${reward.label}`;
        sfx.play("altar");
        break;
      case "none":
      default:
        break;
    }
    return msg;
  }

  /** 营地：出发前往下一章节 */
  departFromCamp() {
    this.continueToNextChapter();
  }

  /** bossDefeated 后：进入下一章节（玩家满血，清理战场） */
  continueToNextChapter() {
    this.clearRoomEntities();
    if (this.playerE) {
      const h = this.world.get<HealthC>(this.playerE, "health");
      if (h) { h.hp = h.maxHp; h.dead = false; h.invincible = 1; h.flash = 0; }
      const t = this.world.get<TransformC>(this.playerE, "transform");
      if (t) { t.x = 200; t.vx = 0; t.vy = 0; t.grounded = true; }
      const ai = this.world.get<AIC>(this.playerE, "ai");
      if (ai) ai.state = "idle";
      const pc = this.world.get<PlayerCtrlC>(this.playerE, "playerCtrl");
      if (pc) { pc.focus = pc.maxFocus; pc.comboCount = 0; pc.casting = null; }
    }
    this.camera = new Camera();
    this.particles.clear();
    const ch = this.runMgr.getCurrentChapter();
    useGameStore.getState().setTransition(`${ch.name}\n${ch.subtitle}`);
    useGameStore.getState().setPhase("runIntro");
  }

  private clearRoomEntities() {
    for (const e of this.enemyEntities) this.world.destroy(e);
    this.enemyEntities = [];
    if (this.bossE) { this.world.destroy(this.bossE); this.bossE = null; }
    for (const p of this.world.byTag("projectile")) this.world.destroy(p);
    this.spawnQueue = [];
    this.roomDef = null;
  }

  togglePause() {
    const s = useGameStore.getState();
    if (s.phase === "playing") { s.setPhase("paused"); this.input.setActive(false); }
    else if (s.phase === "paused") { s.setPhase("playing"); this.input.setActive(true); }
  }

  private resetWorld() {
    this.world.clear();
    this.particles.clear();
    this.bus.clear();
    this.enemyEntities = [];
    this.bossE = null;
    this.spawnQueue = [];
    this.score = 0;
    this.shards = 0;
    this.kills = 0;
    this.maxCombo = 0;
    this.flashRed = 0;
    this.resultPending = null;
    this.resultTimer = 0;
    this.createPlayer();
    this.camera = new Camera();
    if (this.runMgr) this.startRoom(this.runMgr.getCurrentRoom());
    this.input.setActive(true);
  }

  /** 进入第一房间（runIntro 后） */
  enterFirstRoom() {
    this.startRoom(this.runMgr.getCurrentRoom());
    useGameStore.getState().setPhase("playing");
  }

  // ===== 快照推送 =====
  private pushSnapshot(phase: GamePhase) {
    if (!this.playerE || !this.runMgr) return;
    const h = this.world.get<HealthC>(this.playerE, "health");
    const pc = this.world.get<PlayerCtrlC>(this.playerE, "playerCtrl");
    if (!h || !pc) return;
    const stats = this.getStats();
    let bossActive = false, bossHp = 0, bossMaxHp = 0, bossPhase = 1, bossName = "", bossTitle = "";
    if (this.bossE) {
      const bh = this.world.get<HealthC>(this.bossE, "health");
      const bai = this.world.get<AIC>(this.bossE, "ai");
      const bdef = bai ? BOSSES[bai.kind] : null;
      if (bh && bdef && !bh.dead) {
        bossActive = true;
        bossHp = bh.hp;
        bossMaxHp = bh.maxHp;
        bossName = bdef.name;
        bossTitle = bdef.title;
        const ratio = bh.hp / bh.maxHp;
        for (let i = 0; i < bdef.phases.length; i++) if (ratio <= bdef.phases[i].hpThreshold) bossPhase = i + 1;
      }
    }
    const room = this.roomDef;
    const enemiesLeft = this.enemyEntities.length + this.spawnQueue.length;
    const snap: EngineSnapshot = {
      phase,
      hp: Math.ceil(h.hp), maxHp: h.maxHp,
      focus: Math.floor(pc.focus), maxFocus: pc.maxFocus,
      combo: pc.comboCount, score: this.score, shards: this.shards,
      chapter: this.runMgr.chapter, room: this.runMgr.room, totalRooms: this.runMgr.totalRooms,
      roomType: room?.type ?? "combat", roomLabel: room?.label ?? "",
      enemiesLeft,
      cooldowns: this.skills.cooldowns,
      playerAffixes: this.runMgr.build.playerAffixes,
      equipment: {
        weapon: this.runMgr.build.equipment.weapon?.defId ?? null,
        armor: this.runMgr.build.equipment.armor?.defId ?? null,
        relic: this.runMgr.build.equipment.relic?.defId ?? null,
      },
      bossActive, bossName, bossHp: Math.ceil(bossHp), bossMaxHp, bossPhase, bossTitle,
      altarChoices: this.runMgr.altarChoices, shopItems: this.runMgr.shopItems,
      transitionText: useGameStore.getState().transitionText,
      stats,
      activeSkills: this.activeSkills,
    };
    useGameStore.getState().sync(snap);
  }

  private render = () => {
    const theme = this.runMgr?.getCurrentChapter()?.theme ?? "graveyard";
    this.renderer.draw(
      this.ctx, this.world, this.camera, this.particles, this.lighting,
      this.time, theme, this.bossE, this.postfx,
    );
    // 受击红屏
    if (this.flashRed > 0) {
      this.ctx.save();
      this.ctx.globalAlpha = this.flashRed * 0.3;
      this.ctx.fillStyle = "#c01828";
      this.ctx.fillRect(0, 0, 1280, 720);
      this.ctx.restore();
    }
  };
}

function ai_state_is_attack(state: string): boolean {
  return state === "attack1" || state === "attack2" || state === "attack3";
}

function shopCost(rarity: string): number {
  return rarity === "common" ? 15 : rarity === "rare" ? 35 : rarity === "epic" ? 70 : 120;
}

void EQUIPMENT; void RARITY_NAME; void RARITY_COLOR; void CHAPTERS;
