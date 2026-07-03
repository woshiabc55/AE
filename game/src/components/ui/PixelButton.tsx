import { type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-tactical-green text-hud-amber border-hud-amber hover:bg-[#243020] hover:text-white",
  secondary:
    "bg-tactical-black text-hud-white border-hud-white/60 hover:border-hud-amber hover:text-hud-amber",
  danger:
    "bg-tactical-black text-hud-red border-hud-red hover:bg-[#2a0f0f]",
  ghost:
    "bg-transparent text-hud-white/70 border-transparent hover:text-hud-amber",
};

export function PixelButton({ variant = "primary", className = "", children, ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`font-pixel text-[10px] sm:text-xs leading-relaxed px-5 py-3 border-2 tracking-wider
        relative transition-all duration-75 active:translate-y-px
        shadow-[3px_3px_0_0_#0d0f0c] hover:shadow-[3px_3px_0_0_#ffb000]
        disabled:opacity-40 disabled:cursor-not-allowed
        ${VARIANTS[variant]} ${className}`}
    >
      <span className="relative z-10">{children}</span>
      {/* 像素角点装饰 */}
      <span className="pointer-events-none absolute -top-[3px] -left-[3px] w-1 h-1 bg-current opacity-60" />
      <span className="pointer-events-none absolute -bottom-[3px] -right-[3px] w-1 h-1 bg-current opacity-60" />
    </button>
  );
}
