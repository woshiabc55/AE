import { forwardRef } from 'react';

export const CanvasStage = forwardRef<HTMLCanvasElement>(
  function CanvasStage(_props, ref) {
    return (
      <canvas
        ref={ref}
        className="canvas-stage"
        aria-label="Flux Horizon 流动影像画布"
      />
    );
  }
);
