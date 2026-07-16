export function setupCanvas(canvas: HTMLCanvasElement): {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  resize: () => void;
} {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const parent = canvas.parentElement || document.body;
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  return { ctx, width: parentWidth(canvas), height: parentHeight(canvas), dpr, resize };
}

function parentWidth(canvas: HTMLCanvasElement): number {
  return canvas.parentElement?.clientWidth || window.innerWidth;
}

function parentHeight(canvas: HTMLCanvasElement): number {
  return canvas.parentElement?.clientHeight || window.innerHeight;
}
