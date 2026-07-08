import { useCallback, useRef } from "react";
import type { Keyframe } from "@/types";
import { useTimelineStore } from "@/store/useTimelineStore";

interface KeyframeBarProps {
  keyframes: Keyframe[];
  progress: number;
  selectedKeyframeId: string | null;
  onSelectKeyframe: (id: string | null) => void;
}

/** 1% 的最小拖拽阈值（避免点击与拖拽混淆） */
const DRAG_THRESHOLD = 0.5;

export function KeyframeBar({
  keyframes,
  progress,
  selectedKeyframeId,
  onSelectKeyframe,
}: KeyframeBarProps) {
  const seek = useTimelineStore((s) => s.seek);
  const updateKeyframe = useTimelineStore((s) => s.updateKeyframe);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; startX: number; startTime: number; moved: boolean } | null>(
    null,
  );

  const progressFromClientX = useCallback((clientX: number): number => {
    const el = containerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    return Math.max(0, Math.min(1, x));
  }, []);

  const handleRulerClick = (e: React.MouseEvent) => {
    const p = progressFromClientX(e.clientX);
    seek(p);
  };

  const handleRulerDoubleClick = (e: React.MouseEvent) => {
    // 双击时间标尺：跳转到该时间
    const p = progressFromClientX(e.clientX);
    seek(p);
  };

  const handleKeyframePointerDown = (e: React.PointerEvent, kf: Keyframe) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    onSelectKeyframe(kf.id);
    dragRef.current = {
      id: kf.id,
      startX: e.clientX,
      startTime: kf.time,
      moved: false,
    };
  };

  const handleKeyframePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const deltaX = (e.clientX - drag.startX) / rect.width;
    if (Math.abs(deltaX) > DRAG_THRESHOLD / 100) {
      drag.moved = true;
    }
    if (!drag.moved) return;
    const newTime = Math.max(0, Math.min(1, drag.startTime + deltaX));
    updateKeyframe(drag.id, { time: newTime });
  };

  const handleKeyframePointerUp = (e: React.PointerEvent) => {
    if (dragRef.current) {
      (e.target as Element).releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
    }
  };

  return (
    <div className="relative flex flex-col gap-1 p-2">
      {/* 时间标尺 */}
      <div
        ref={containerRef}
        className="relative h-6 rounded bg-space-900/60 border border-cyan/10 cursor-pointer select-none"
        onClick={handleRulerClick}
        onDoubleClick={handleRulerDoubleClick}
      >
        {/* 刻度 */}
        {Array.from({ length: 11 }).map((_, i) => {
          const p = i / 10;
          return (
            <div
              key={i}
              className="absolute top-0 bottom-0 flex flex-col items-center justify-end pb-0.5"
              style={{ left: `${p * 100}%`, transform: "translateX(-50%)" }}
            >
              <div className={`w-px ${i % 5 === 0 ? "h-2 bg-cyan/40" : "h-1 bg-cyan/20"}`} />
              {i % 5 === 0 && (
                <span className="absolute top-0 text-[8px] text-ink-300 font-mono">
                  {p.toFixed(1)}
                </span>
              )}
            </div>
          );
        })}

        {/* 播放头 */}
        <div
          className="absolute top-0 bottom-0 w-px bg-magenta pointer-events-none"
          style={{ left: `${progress * 100}%` }}
        >
          <div className="absolute -top-0.5 -left-1.5 w-3 h-3 keyframe-diamond bg-magenta shadow-magenta-glow" />
        </div>
      </div>

      {/* 关键帧轨道 */}
      <div
        className="relative h-8 rounded bg-space-900/40 border border-cyan/10 cursor-pointer"
        onClick={() => onSelectKeyframe(null)}
      >
        {/* 选中关键帧之间的连线（暗示插值区间） */}
        {keyframes.length >= 2 &&
          keyframes.slice(0, -1).map((kf, i) => {
            const next = keyframes[i + 1];
            return (
              <div
                key={`line-${kf.id}`}
                className="absolute top-1/2 h-px bg-cyan/30"
                style={{
                  left: `${kf.time * 100}%`,
                  width: `${(next.time - kf.time) * 100}%`,
                  transform: "translateY(-50%)",
                }}
              />
            );
          })}

        {/* 关键帧菱形 */}
        {keyframes.map((kf) => {
          const isSelected = kf.id === selectedKeyframeId;
          return (
            <div
              key={kf.id}
              onPointerDown={(e) => handleKeyframePointerDown(e, kf)}
              onPointerMove={handleKeyframePointerMove}
              onPointerUp={handleKeyframePointerUp}
              onClick={(e) => {
                e.stopPropagation();
                onSelectKeyframe(kf.id);
                seek(kf.time);
              }}
              className={`absolute top-1/2 w-3 h-3 keyframe-diamond cursor-grab active:cursor-grabbing transition-transform hover:scale-125 ${
                isSelected
                  ? "bg-magenta shadow-magenta-glow"
                  : "bg-cyan shadow-cyan-glow"
              }`}
              style={{
                left: `${kf.time * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
              title={`关键帧 @ ${(kf.time * 100).toFixed(1)}%`}
            />
          );
        })}
      </div>
    </div>
  );
}
