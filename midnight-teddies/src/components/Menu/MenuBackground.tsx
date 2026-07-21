import { AssetFactory } from "@/assets3d/AssetFactory";
import type { AnimatronicId } from "@/types";
import { useMemo } from "react";

// 主菜单背景：玩偶剪影闪烁 + 血色雾气
export default function MenuBackground() {
  const sprites = useMemo(() => {
    try {
      return {
        teddy: AssetFactory.url("teddy", "stage"),
        bunny: AssetFactory.url("bunny", "stage"),
        chickie: AssetFactory.url("chickie", "stage"),
        foxy: AssetFactory.url("foxy", "stage"),
      } as Record<AnimatronicId, string>;
    } catch {
      return {} as Record<AnimatronicId, string>;
    }
  }, []);

  const positions: { id: AnimatronicId; left: string; scale: number; delay: string }[] = [
    { id: "teddy", left: "8%", scale: 0.55, delay: "0s" },
    { id: "bunny", left: "32%", scale: 0.5, delay: "1.3s" },
    { id: "chickie", left: "58%", scale: 0.52, delay: "2.6s" },
    { id: "foxy", left: "78%", scale: 0.5, delay: "0.7s" },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* 血色雾气 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, rgba(196,30,58,0.18) 0%, transparent 55%), radial-gradient(ellipse at 20% 30%, rgba(106,76,147,0.12), transparent 50%)",
        }}
      />
      {/* 地板透视 */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45%]"
        style={{
          background:
            "linear-gradient(180deg, transparent, rgba(10,6,12,0.9))",
        }}
      />
      {/* 玩偶剪影 */}
      {positions.map((p) => (
        <div
          key={p.id}
          className="absolute bottom-0 animate-flicker"
          style={{
            left: p.left,
            height: "62%",
            animationDelay: p.delay,
            filter: "drop-shadow(0 0 18px rgba(196,30,58,0.4))",
            transform: `scale(${p.scale})`,
            transformOrigin: "bottom center",
          }}
        >
          {sprites[p.id] && (
            <img
              src={sprites[p.id]}
              alt=""
              className="h-full"
              style={{
                filter:
                  "brightness(0.4) contrast(1.3) saturate(0.5) drop-shadow(0 0 8px #000)",
                opacity: 0.7,
              }}
            />
          )}
        </div>
      ))}
      <div className="noise-overlay" />
      <div className="vignette" />
    </div>
  );
}
