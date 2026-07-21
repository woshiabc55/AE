import { AssetFactory } from "@/assets3d/AssetFactory";
import { useGameStore } from "@/store/useGameStore";
import { useMemo } from "react";

export default function JumpscareOverlay() {
  const jumpscareBy = useGameStore((s) => s.session?.jumpscareBy);
  // 仅在 jumpscare 触发者变化时重新生成 URL；同一玩偶的 dataURL 已被 SpriteCache 缓存
  const url = useMemo(() => {
    if (!jumpscareBy) return "";
    try {
      return AssetFactory.url(jumpscareBy, "jumpscare");
    } catch {
      return "";
    }
  }, [jumpscareBy]);

  if (!jumpscareBy) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black overflow-hidden">
      {url && (
        <img
          src={url}
          alt=""
          className="absolute inset-0 w-full h-full object-cover jumpscare-flash"
          style={{
            filter: "contrast(1.8) saturate(1.4) brightness(1.2)",
            mixBlendMode: "normal",
          }}
        />
      )}
      {/* 红色血迹闪烁覆盖 */}
      <div
        className="absolute inset-0 jumpscare-flash"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(196,30,58,0.4), transparent 70%)",
          mixBlendMode: "screen",
        }}
      />
      <div className="noise-overlay" style={{ opacity: 0.3 }} />
    </div>
  );
}
