import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** 通用玻璃态面板 */
export function Panel({ title, icon, actions, children, className, bodyClassName }: PanelProps) {
  return (
    <div className={cn("glass-panel flex flex-col rounded-lg overflow-hidden", className)}>
      {title && (
        <div className="flex items-center justify-between px-3 py-2 border-b border-cyan/10 bg-space-900/40">
          <div className="flex items-center gap-2 min-w-0">
            {icon && <span className="text-cyan/70 shrink-0">{icon}</span>}
            <span className="font-display text-xs uppercase tracking-wider text-ink-100 truncate">
              {title}
            </span>
          </div>
          {actions && <div className="flex items-center gap-1 shrink-0">{actions}</div>}
        </div>
      )}
      <div className={cn("flex-1 overflow-auto", bodyClassName)}>{children}</div>
    </div>
  );
}
