import { cn } from "@/lib/utils";

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
  className?: string;
  disabled?: boolean;
}

/** 带标签与数值显示的滑块行 */
export function SliderRow({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  suffix,
  className,
  disabled,
}: SliderRowProps) {
  return (
    <div className={cn("flex flex-col gap-1", disabled && "opacity-40", className)}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-ink-100">{label}</span>
        <span className="font-mono text-[11px] text-cyan">
          {value.toFixed(2)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
}
