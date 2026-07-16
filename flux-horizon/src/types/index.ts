export interface ChapterDef {
  id: string;
  name: string;
  nameEn: string;
  start: number;
  end: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  angle: number;
  spin: number;
}

export interface ObjectPool {
  particles: Particle[];
  obtain: () => Particle;
  release: (p: Particle) => void;
  reset: () => void;
  update: (dt: number, fn: (p: Particle, dt: number) => boolean) => void;
  draw: (fn: (p: Particle) => void) => void;
}

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  pool: ObjectPool;
}

export interface ChapterRenderer {
  id: string;
  setup?: (ctx: RenderContext) => void;
  render: (ctx: RenderContext, localTime: number, progress: number) => void;
}

export interface PlaybackState {
  playing: boolean;
  elapsed: number;
  lastFrameTime: number;
  fps: number;
}
