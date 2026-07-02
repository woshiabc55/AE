// 固定步长主循环（1/60s），解耦渲染与逻辑

const FIXED_DT = 1 / 60;
const MAX_STEPS = 5;

export class GameLoop {
  private rafId: number | null = null;
  private lastTime = 0;
  private acc = 0;
  private running = false;

  constructor(
    private update: (dt: number) => void,
    private render: () => void,
  ) {}

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.acc = 0;
    this.tick();
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
  }

  private tick = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.tick);
    const now = performance.now();
    let frame = (now - this.lastTime) / 1000;
    this.lastTime = now;
    if (frame > 0.25) frame = 0.25; // 防止切后台累积
    this.acc += frame;
    let steps = 0;
    while (this.acc >= FIXED_DT && steps < MAX_STEPS) {
      this.update(FIXED_DT);
      this.acc -= FIXED_DT;
      steps++;
    }
    this.render();
  };
}
