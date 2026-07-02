// 像素风按钮组件
import { type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { audio } from "@/core/Audio";

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "warn" | "danger" | "gold";
  children: ReactNode;
}

const variantClass: Record<NonNullable<PixelButtonProps["variant"]>, string> = {
  primary: "bg-tac-600/30 border-tac-500 text-tac-400 hover:bg-tac-600/50 shadow-glowTac",
  ghost: "bg-void-800/60 border-tac-700/60 text-tac-400/80 hover:bg-void-700/80",
  warn: "bg-warn-500/20 border-warn-500 text-warn-400 hover:bg-warn-500/40 shadow-glowWarn",
  danger: "bg-bravo-500/20 border-bravo-500 text-bravo-400 hover:bg-bravo-500/40 shadow-glowBravo",
  gold: "bg-gold-500/20 border-gold-500 text-gold-400 hover:bg-gold-500/40 shadow-glowGold",
};

export function PixelButton({ variant = "ghost", className, children, onClick, ...rest }: PixelButtonProps) {
  return (
    <button
      onClick={(e) => {
        audio.play("ui_click");
        onClick?.(e);
      }}
      onMouseEnter={() => audio.play("ui_hover")}
      className={cn(
        "font-pixel text-xs px-4 py-2 border-2 transition-all duration-150",
        "active:translate-y-0.5 active:shadow-none",
        "shadow-pixel",
        variantClass[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
