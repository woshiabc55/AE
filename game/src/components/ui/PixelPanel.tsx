import { type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  title?: string;
}

/** 像素描边面板，带标题条 */
export function PixelPanel({ children, className = "", title }: Props) {
  return (
    <div
      className={`relative border-2 border-hud-amber/70 bg-tactical-black/92
        shadow-[6px_6px_0_0_#000] ${className}`}
    >
      {/* 顶部装饰条 */}
      <div className="flex items-center gap-2 border-b-2 border-hud-amber/40 bg-tactical-green/60 px-3 py-2">
        <span className="inline-block w-2 h-2 bg-hud-amber" />
        {title && (
          <span className="font-pixel text-[10px] tracking-widest text-hud-amber">
            {title}
          </span>
        )}
        <span className="ml-auto inline-block w-2 h-2 bg-hud-red animate-blink" />
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
