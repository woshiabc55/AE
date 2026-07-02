// 多层渲染器：视差背景 → 地面 → 实体 → 投射物 → 粒子 → 光照 → CRT 后处理
// 实体按 y 排序绘制（远小近大、前后遮挡）

import { VIEW_W, VIEW_H, GROUND_Y } from "@/data/config";
import type { World, Entity } from "@/engine/ecs";
import type { Camera } from "@/engine/Camera";
import type { Lighting } from "@/engine/Lighting";
import type { PostFX } from "@/engine/PostFX";
import type { Particles } from "@/fx/Particles";
import type { ProjectileC, TransformC, RenderableC, HealthC, AIC, CombatC } from "@/data/types";
import { drawParallax, drawGround, TORCH_POSITIONS } from "@/sprites/tiles";
import type { TileTheme } from "@/sprites/tiles";
import { drawKnight } from "@/sprites/knight";
import { drawEnemy } from "@/sprites/enemies";
import { drawBoss } from "@/sprites/bosses";
import { drawProjectiles } from "@/sprites/projectiles";

interface DrawEntity {
  e: Entity;
  y: number;
  isBoss: boolean;
  isPlayer: boolean;
}

export class Renderer {
  draw(
    ctx: CanvasRenderingContext2D,
    world: World,
    camera: Camera,
    particles: Particles,
    lighting: Lighting,
    time: number,
    theme: TileTheme,
    bossEntity: Entity | null,
    postfx: PostFX,
  ) {
    const ox = camera.ox();
    const oy = camera.oy();

    // 1. 视差背景（不受震动影响，用 camera.x）
    ctx.save();
    drawParallax(ctx, theme, camera.x, camera.y, time);
    ctx.restore();

    // 2. 地面 + 火把光
    ctx.save();
    ctx.translate(ox, oy);
    drawGround(ctx, theme, camera.x);
    // 火把光（加到 lighting，稍后渲染）
    for (const tx of TORCH_POSITIONS) {
      lighting.addTorch(tx, GROUND_Y - 130, time);
    }
    ctx.restore();

    // 3. 实体（按 y 排序）
    ctx.save();
    ctx.translate(ox, oy);
    const drawList: DrawEntity[] = [];
    for (const e of world.query("transform", "renderable")) {
      const t = world.get<TransformC>(e, "transform")!;
      const ai = world.get<AIC>(e, "ai");
      drawList.push({
        e, y: t.y,
        isBoss: ai?.isBoss ?? false,
        isPlayer: world.has(e, "playerCtrl"),
      });
    }
    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      const e = item.e;
      const t = world.get<TransformC>(e, "transform")!;
      const r = world.get<RenderableC>(e, "renderable")!;
      const h = world.get<HealthC>(e, "health");
      const ai = world.get<AIC>(e, "ai");
      const c = world.get<CombatC>(e, "combat");
      if (h?.dead && h.deadTime > 2) continue;

      const opts = {
        state: ai?.state ?? "idle",
        t: r.stateTime,
        runPhase: r.runPhase,
        attackProgress: c?.attackProgress ?? 0,
        flash: Math.max(h?.flash ?? 0, r.flash),
        facing: t.facing,
        phase: 1,
        dead: h?.dead ?? false,
        deadTime: h?.deadTime ?? 0,
      };

      ctx.save();
      ctx.translate(Math.round(t.x), Math.round(t.y));
      ctx.scale(t.facing, 1);
      if (h?.dead && h.deadTime > 1.5) ctx.globalAlpha = Math.max(0, 1 - (h.deadTime - 1.5));

      if (item.isPlayer) {
        drawKnight(ctx, opts as never);
      } else if (item.isBoss && ai) {
        drawBoss(ctx, ai.kind, opts as never);
      } else {
        drawEnemy(ctx, r.sprite, opts as never);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 4. 投射物
    ctx.save();
    ctx.translate(ox, oy);
    const projs: ProjectileC[] = [];
    for (const e of world.byTag("projectile")) {
      const p = world.get<ProjectileC>(e, "projectile");
      if (p) projs.push(p);
    }
    drawProjectiles(ctx, projs, []);
    ctx.restore();

    // 5. 粒子
    ctx.save();
    ctx.translate(ox, oy);
    particles.draw(ctx);
    ctx.restore();

    // 6. 光照（加法混合）
    ctx.save();
    ctx.translate(ox, oy);
    lighting.draw(ctx);
    ctx.restore();
    lighting.clear();

    // 7. CRT 后处理
    postfx.apply(ctx, VIEW_W, VIEW_H, time);

    void bossEntity;
  }
}
