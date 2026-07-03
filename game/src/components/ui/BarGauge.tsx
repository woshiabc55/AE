interface Props {
  value: number;
  max: number;
  color: string;
  /** 段数 */
  segments?: number;
  label?: string;
  height?: number;
}

/** 分段像素进度条 */
export function BarGauge({ value, max, color, segments = 20, label, height = 14 }: Props) {
  const ratio = Math.max(0, Math.min(1, value / max));
  const filled = Math.round(ratio * segments);
  return (
    <div className="flex items-center gap-2">
      {label && (
        <span className="font-pixel text-[8px] text-hud-white/70 w-8 shrink-0">{label}</span>
      )}
      <div
        className="flex gap-[2px] flex-1 border border-tactical-green bg-black/60 p-[2px]"
        style={{ height }}
      >
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className="flex-1 transition-colors duration-100"
            style={{
              background: i < filled ? color : "rgba(255,255,255,0.06)",
              boxShadow: i < filled ? `0 0 4px ${color}` : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
}
