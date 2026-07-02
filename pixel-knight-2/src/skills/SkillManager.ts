// 技能管理器：冷却 / 专注消耗 / 释放调度 / 效果执行
// 接收 SkillContext，生成投射物 / AOE / buff / 位移

import { SKILLS } from "@/data/skills";
import { FOCUS, PLAYER_BASE, GROUND_Y } from "@/data/config";
import type { SkillId, ProjectileKind, InputState } from "@/data/types";

export interface SkillCtx {
  playerX: number;
  playerY: number;
  facing: 1 | -1;
  /** 添加投射物 */
  spawnProjectile: (p: {
    kind: ProjectileKind; x: number; y: number; vx: number; vy: number;
    life: number; radius: number; damage: number; pierce: boolean; fromPlayer: boolean;
    targetX?: number; targetY?: number; landTimer?: number;
  }) => void;
  /** AOE 命中（返回命中数） */
  aoeHit: (x: number, y: number, radius: number, damage: number, knockback: number) => number;
  /** 设置玩家位移（突进） */
  dashPlayer: (vx: number, vy: number, duration: number) => void;
  /** 设置 buff（如嗜血） */
  setBuff: (kind: "bloodlust" | "shield" | "swiftness", duration: number, amount: number) => void;
  /** 治疗玩家 */
  healPlayer: (amount: number) => void;
  /** 粒子/震屏 */
  spawnFx: (x: number, y: number, kind: "spark" | "ring" | "dust", color: string, count?: number) => void;
  shake: (amt: number) => void;
  /** 当前玩家属性（含词缀） */
  time: number;
}

export class SkillManager {
  cooldowns: Record<string, number> = {};
  casting: { id: SkillId; timer: number; total: number } | null = null;
  private bloodlustTimer = 0;

  get bloodlustActive() { return this.bloodlustTimer > 0; }

  /** 尝试释放技能（按激活槽位映射） */
  tryCast(input: InputState, focus: number, activeSkills: (SkillId | null)[], ctx: SkillCtx): number {
    if (this.casting) return focus;
    for (let i = 0; i < 8; i++) {
      const pressed = input.skillPressed[["KeyQ", "KeyE", "KeyR", "KeyF", "KeyV", "KeyC", "KeyX", "KeyZ"][i]];
      if (!pressed) continue;
      const id = activeSkills[i];
      if (!id) continue;
      const def = SKILLS[id];
      if (!def) continue;
      const cd = this.cooldowns[id] ?? 0;
      if (cd > 0) continue;
      if (focus < def.cost) continue;
      // 开始释放
      focus -= def.cost;
      this.cooldowns[id] = def.cooldown;
      this.casting = { id, timer: def.castTime, total: def.castTime };
      // 施法事件（词缀触发器用）
      void ctx;
      return focus;
    }
    return focus;
  }

  update(dt: number, ctx: SkillCtx, facing: 1 | -1, playerX: number, playerY: number) {
    // 推进冷却
    for (const k in this.cooldowns) {
      this.cooldowns[k] = Math.max(0, (this.cooldowns[k] ?? 0) - dt);
    }
    if (this.bloodlustTimer > 0) this.bloodlustTimer -= dt;

    if (this.casting) {
      this.casting.timer -= dt;
      if (this.casting.timer <= 0) {
        this.execute(this.casting.id, ctx, facing, playerX, playerY);
        this.casting = null;
      }
    }
  }

  private execute(id: SkillId, ctx: SkillCtx, facing: 1 | -1, px: number, py: number) {
    const def = SKILLS[id];
    if (!def) return;
    const dmg = def.damage;
    const dir = facing;
    switch (def.type) {
      case "projectile": {
        const kind: ProjectileKind = def.tree === "holy" ? "holyBolt" : def.tree === "umbra" ? "shadowBolt" : "fireball";
        ctx.spawnProjectile({
          kind, x: px + dir * 20, y: py - 50, vx: dir * 900, vy: 0,
          life: 1.2, radius: 12, damage: dmg, pierce: def.tree === "holy", fromPlayer: true,
        });
        ctx.spawnFx(px + dir * 30, py - 50, "spark", def.color, 8);
        break;
      }
      case "aoe": {
        const hits = ctx.aoeHit(px, py - 40, def.radius ?? 100, dmg, 400);
        ctx.spawnFx(px, py - 40, "ring", def.color, 16);
        ctx.shake(8 + hits * 0.5);
        break;
      }
      case "melee": {
        const hits = ctx.aoeHit(px + dir * 40, py - 40, def.range ?? 80, dmg, 500);
        ctx.spawnFx(px + dir * 50, py - 50, "spark", def.color, 10);
        ctx.shake(6 + hits);
        break;
      }
      case "dash": {
        ctx.dashPlayer(dir * 600, -200, 0.3);
        ctx.aoeHit(px + dir * 60, py - 40, def.range ?? 90, dmg, 300);
        ctx.spawnFx(px, py - 40, "dust", def.color, 8);
        break;
      }
      case "buff": {
        if (id === "berserk_bloodlust") {
          this.bloodlustTimer = 8;
          ctx.setBuff("bloodlust", 8, 0.5);
        } else if (id === "holy_sanctuary") {
          ctx.setBuff("shield", 4, 50);
        } else if (id === "umbra_phase") {
          ctx.setBuff("swiftness", 5, 0.3);
        } else {
          ctx.setBuff("bloodlust", 5, 0.3);
        }
        ctx.spawnFx(px, py - 40, "ring", def.color, 20);
        break;
      }
      case "summon": {
        // 影分身：发射多枚暗影弹
        for (let i = -1; i <= 1; i++) {
          ctx.spawnProjectile({
            kind: "shadowBolt", x: px, y: py - 50, vx: dir * 700 + i * 150, vy: i * 100,
            life: 1.5, radius: 14, damage: Math.round(dmg * 0.6), pierce: false, fromPlayer: true,
          });
        }
        ctx.spawnFx(px, py - 40, "spark", def.color, 12);
        break;
      }
    }
    // 终极技能额外全屏震屏
    if (def.cost >= 60) {
      ctx.shake(16);
      ctx.spawnFx(px, py - 100, "ring", def.color, 32);
    }
    // 特殊技能：陨星斩（berserk_earth_split）跃起下劈
    if (id === "berserk_earth_split") {
      ctx.dashPlayer(0, -600, 0.4);
    }
    // 雷霆审判：3 道落雷
    if (id === "holy_judgment") {
      for (let i = 0; i < 3; i++) {
        ctx.spawnProjectile({
          kind: "lightning", x: px + (i - 1) * 120, y: 0, vx: 0, vy: 0,
          life: 0.5, radius: 30, damage: dmg, pierce: true, fromPlayer: true,
          targetX: px + (i - 1) * 120, targetY: GROUND_Y, landTimer: 0.3 + i * 0.1,
        });
      }
    }
    // 黎明终焉：全屏圣光波
    if (id === "holy_dawn") {
      ctx.spawnProjectile({
        kind: "holyWave", x: px, y: py - 40, vx: 0, vy: 0,
        life: 0.8, radius: 600, damage: dmg, pierce: true, fromPlayer: true,
      });
      ctx.shake(20);
    }
    void PLAYER_BASE;
    void FOCUS;
  }
}
