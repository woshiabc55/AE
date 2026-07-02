// CRT 后处理：扫描线 + 暗角 + 轻微色差，营造 HD-2D 复古质感

export class PostFX {
  /** 在最终合成后应用（覆盖整个画面） */
  apply(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
    // 扫描线
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#000";
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
    ctx.restore();

    // 暗角（径向）
    const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 轻微闪烁（模拟 CRT）
    ctx.save();
    ctx.globalAlpha = 0.02 + Math.sin(time * 1.7) * 0.01;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
