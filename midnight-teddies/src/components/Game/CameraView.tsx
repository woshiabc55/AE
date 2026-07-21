import { AssetFactory } from "@/assets3d/AssetFactory";
import { useGameStore } from "@/store/useGameStore";
import { CAMERA_MAP } from "@/data/cameras";
import { CHARACTERS } from "@/data/paths";
import type { AnimatronicId, LocationId } from "@/types";
import { useMemo } from "react";
import RoomScene from "@/components/common/RoomScene";
import CRTFilter from "@/components/common/CRTFilter";
import { audio } from "@/audio/AudioEngine";

export default function CameraView() {
  const session = useGameStore((s) => s.session);
  const setCamera = useGameStore((s) => s.setCamera);
  const toggleMonitor = useGameStore((s) => s.toggleMonitor);

  // 一次性取得各玩偶各视角的精灵图 URL（AssetFactory.url 内部已缓存 dataURL）
  const urls = useMemo<Record<string, string>>(() => {
    try {
      const map: Record<string, string> = {
        teddy: AssetFactory.url("teddy", "stage"),
        bunny: AssetFactory.url("bunny", "stage"),
        chickie: AssetFactory.url("chickie", "stage"),
        foxy_hall: AssetFactory.url("foxy", "hall"),
        foxy_cove: AssetFactory.url("foxy", "cove"),
      };
      CHARACTERS.forEach((c) => {
        map[`${c.id}_hall`] = AssetFactory.url(c.id as AnimatronicId, "hall");
      });
      return map;
    } catch {
      return {};
    }
  }, []);

  if (!session) return null;
  const cam = CAMERA_MAP[session.currentCamera];
  if (!cam) return null;

  // 找出当前房间里的玩偶
  const visitors: { id: AnimatronicId; coveStage?: number }[] = [];
  (Object.keys(session.animatronics) as AnimatronicId[]).forEach((id) => {
    const a = session.animatronics[id];
    if (a.location === cam.location && !a.isAtDoor && !a.isAttacking) {
      visitors.push({ id, coveStage: a.coveStage });
    }
  });

  // Foxy 海盗窟特殊：根据 coveStage 决定是否显示
  let foxyVisible = false;
  if (cam.location === "pirateCove") {
    const foxy = session.animatronics.foxy;
    foxyVisible = foxy.coveStage > 0 && !foxy.isSprinting;
  }

  return (
    <div className="absolute inset-0 bg-black select-none">
      {/* 房间背景 */}
      <RoomScene location={cam.location as LocationId} />

      {/* 玩偶精灵 */}
      <div className="absolute inset-0">
        {visitors
          .filter((v) => !(v.id === "foxy" && cam.location === "pirateCove" && !foxyVisible))
          .map((v, i) => {
            const isCove = cam.location === "pirateCove" && v.id === "foxy";
            const url = isCove ? urls.foxy_cove : urls[v.id] ?? urls[`${v.id}_hall`];
            if (!url) return null;
            // Foxy 海盗窟：根据 coveStage 调整露出程度
            const reveal = isCove && v.coveStage !== undefined
              ? 0.35 + v.coveStage * 0.22
              : 1;
            return (
              <img
                key={v.id}
                src={url}
                alt=""
                className="absolute bottom-[8%] animate-breathe"
                style={{
                  height: `${58 - i * 6}%`,
                  left: `${28 + i * 22}%`,
                  transform: "translateX(-50%)",
                  filter: "drop-shadow(0 0 14px rgba(0,0,0,0.8)) brightness(0.85)",
                  clipPath: isCove
                    ? `inset(${(1 - reveal) * 60}% 0 0 0)`
                    : undefined,
                  opacity: 0.95,
                }}
              />
            );
          })}
      </div>

      {/* CRT 效果 */}
      <CRTFilter staticOpacity={0.16} />

      {/* 顶部摄像头标签 */}
      <div className="absolute top-3 left-4 z-40 flex items-center gap-2">
        <span className="font-term text-blood text-2xl animate-flickerFast">●</span>
        <span className="font-term text-amber text-xl tracking-widest">
          CAM {cam.id}
        </span>
        <span className="font-term text-snow/60 text-sm">— {cam.name}</span>
      </div>
      <div className="absolute top-3 right-4 z-40 font-term text-snow/40 text-xs tracking-widest">
        REC ● {new Date().toLocaleTimeString("en-US", { hour12: false })}
      </div>

      {/* 摄像头选择面板 */}
      <div className="absolute bottom-0 inset-x-0 z-40 bg-black/80 border-t border-blood/30 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="font-term text-amber text-sm tracking-widest">
            ▼ 摄像头切换
          </span>
          <button
            onClick={() => {
              audio.monitorDown();
              toggleMonitor();
            }}
            className="btn-horror px-4 py-1 font-term text-amber text-sm"
          >
            ▼ 放下监控
          </button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {Object.values(CAMERA_MAP).map((c) => (
            <button
              key={c.id}
              onClick={() => {
                audio.click();
                setCamera(c.id);
              }}
              onMouseEnter={() => audio.hover()}
              className={`px-2 py-1 border font-term text-xs tracking-wider transition-all ${
                c.id === session.currentCamera
                  ? "border-amber bg-amber/20 text-amber"
                  : "border-snow/20 bg-black/50 text-snow/50 hover:border-blood/50 hover:text-snow"
              }`}
            >
              <div className="font-bold">{c.id}</div>
              <div className="text-[9px] opacity-70">{c.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
