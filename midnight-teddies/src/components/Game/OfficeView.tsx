import { useGameStore } from "@/store/useGameStore";
import { audio } from "@/audio/AudioEngine";
import { AssetFactory } from "@/assets3d/AssetFactory";
import type { AnimatronicId } from "@/types";
import { useMemo } from "react";

// 办公室第一人称视图：左右门、门灯、桌面、墙海报
export default function OfficeView() {
  const session = useGameStore((s) => s.session);
  const toggleDoor = useGameStore((s) => s.toggleDoor);
  const toggleLight = useGameStore((s) => s.toggleLight);
  const toggleMonitor = useGameStore((s) => s.toggleMonitor);

  // 一次性取得每个玩偶门口视角的精灵图 URL（AssetFactory.url 内部已缓存 dataURL）
  const doorUrls = useMemo<Record<AnimatronicId, string>>(() => {
    try {
      return {
        bunny: AssetFactory.url("bunny", "door"),
        teddy: AssetFactory.url("teddy", "door"),
        chickie: AssetFactory.url("chickie", "door"),
        foxy: AssetFactory.url("foxy", "door"),
      };
    } catch {
      return {} as Record<AnimatronicId, string>;
    }
  }, []);

  if (!session) return null;
  const { office, animatronics, power } = session;

  // 判断门口是否有玩偶
  const leftAtDoor = atDoor("bunny", animatronics) || atDoor("foxy", animatronics);
  const rightAtDoor = atDoor("teddy", animatronics) || atDoor("chickie", animatronics);
  const leftVisitor = visitorAt("left", animatronics);
  const rightVisitor = visitorAt("right", animatronics);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black select-none">
      {/* 后墙 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, #1a1420 0%, #0a0810 70%, #050407 100%)",
        }}
      />

      {/* 桌面 */}
      <div
        className="absolute bottom-0 inset-x-0 h-[28%]"
        style={{
          background:
            "linear-gradient(180deg, #2a1f1a 0%, #1a120c 50%, #0a0604 100%)",
          transform: "perspective(420px) rotateX(40deg)",
          transformOrigin: "bottom",
        }}
      />
      {/* 桌上小风扇 */}
      <div className="absolute bottom-[14%] left-1/2 -translate-x-1/2 w-10 h-10 opacity-60">
        <div className="w-full h-full rounded-full border-2 border-amber/30 animate-spin" style={{ animationDuration: "0.3s" }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-amber/40" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-amber/40" />
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 w-3 bg-amber/40" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 h-1 w-3 bg-amber/40" />
        </div>
      </div>

      {/* 墙上海报 */}
      <div className="absolute top-[12%] left-1/2 -translate-x-1/2 w-40 h-24 border border-amber/20 bg-gradient-to-b from-[#2a0a14] to-[#1a0508] flex items-center justify-center">
        <div className="text-center">
          <div className="font-horror text-blood text-lg">TEDDY'S</div>
          <div className="font-term text-amber/60 text-[10px] tracking-widest">工坊</div>
        </div>
      </div>

      {/* 左门框 */}
      <DoorFrame
        side="left"
        closed={office.leftDoorClosed}
        lightOn={office.leftLightOn}
        hasVisitor={leftAtDoor}
        visitorId={leftVisitor}
        spriteUrl={leftVisitor ? doorUrls[leftVisitor] : undefined}
        onDoor={() => {
          office.leftDoorClosed ? audio.doorOpen() : audio.doorSlam();
          toggleDoor("left");
        }}
        onLight={() => {
          audio.lightSwitch();
          toggleLight("left");
        }}
        disabled={power.outage}
      />

      {/* 右门框 */}
      <DoorFrame
        side="right"
        closed={office.rightDoorClosed}
        lightOn={office.rightLightOn}
        hasVisitor={rightAtDoor}
        visitorId={rightVisitor}
        spriteUrl={rightVisitor ? doorUrls[rightVisitor] : undefined}
        onDoor={() => {
          office.rightDoorClosed ? audio.doorOpen() : audio.doorSlam();
          toggleDoor("right");
        }}
        onLight={() => {
          audio.lightSwitch();
          toggleLight("right");
        }}
        disabled={power.outage}
      />

      {/* 停电遮罩 */}
      {power.outage && <OutageVeil />}

      <div className="noise-overlay" />
      <div className="vignette" />

      {/* 监控按钮（停电时隐藏） */}
      {!office.monitorUp && !power.outage && (
        <button
          onClick={() => {
            audio.monitorUp();
            toggleMonitor();
          }}
          className="absolute inset-0 z-0"
          aria-label="翻起监控"
        />
      )}
    </div>
  );
}

function atDoor(
  id: AnimatronicId,
  ani: Record<AnimatronicId, { isAtDoor: boolean; location: string }>,
): boolean {
  return ani[id].isAtDoor && (ani[id].location === "leftDoor" || ani[id].location === "rightDoor");
}

function visitorAt(
  side: "left" | "right",
  ani: Record<AnimatronicId, { isAtDoor: boolean; location: string; isSprinting: boolean }>,
): AnimatronicId | null {
  const ids: AnimatronicId[] = side === "left" ? ["bunny", "foxy"] : ["teddy", "chickie"];
  for (const id of ids) {
    const a = ani[id];
    if ((a.isAtDoor || (id === "foxy" && a.isSprinting)) && a.location.startsWith(side)) {
      return id;
    }
  }
  return null;
}

function DoorFrame({
  side,
  closed,
  lightOn,
  hasVisitor,
  visitorId,
  spriteUrl,
  onDoor,
  onLight,
  disabled,
}: {
  side: "left" | "right";
  closed: boolean;
  lightOn: boolean;
  hasVisitor: boolean;
  visitorId: AnimatronicId | null;
  spriteUrl?: string;
  onDoor: () => void;
  onLight: () => void;
  disabled: boolean;
}) {
  const isLeft = side === "left";
  return (
    <div
      className={`absolute top-0 bottom-0 w-[26%] ${isLeft ? "left-0" : "right-0"}`}
    >
      {/* 门框背景 */}
      <div
        className="absolute inset-0"
        style={{
          background: lightOn
            ? "linear-gradient(180deg, #2a2520 0%, #15100c 100%)"
            : "linear-gradient(180deg, #050407 0%, #020203 100%)",
        }}
      />
      {/* 走廊（开灯时可见） */}
      {lightOn && (
        <div
          className="absolute top-[10%] bottom-[20%] inset-x-[15%] border-2 border-amber/15"
          style={{
            background:
              "linear-gradient(180deg, #1a1410, #0a0805), repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 2px, transparent 2px 24px)",
          }}
        />
      )}
      {/* 门口的玩偶（开灯 + 有访客） */}
      {lightOn && hasVisitor && spriteUrl && visitorId && (
        <img
          src={spriteUrl}
          alt=""
          className="absolute bottom-[18%] left-1/2 -translate-x-1/2 h-[70%] animate-breathe"
          style={{ filter: "drop-shadow(0 0 20px rgba(196,30,58,0.5))" }}
        />
      )}
      {/* 关门金属帘 */}
      {closed && (
        <div
          className="absolute inset-0 z-10"
          style={{
            backgroundImage:
              "repeating-linear-gradient(180deg, #2a2a30 0 6px, #15151a 6px 12px)",
            boxShadow: "inset 0 0 30px rgba(0,0,0,0.8)",
          }}
        />
      )}

      {/* 控制按钮 */}
      {!disabled && (
        <div
          className={`absolute bottom-[30%] ${isLeft ? "right-2" : "left-2"} flex flex-col gap-2 z-20`}
        >
          <button
            onClick={onLight}
            onMouseEnter={() => audio.hover()}
            className={`w-12 h-12 border-2 flex items-center justify-center font-term text-lg ${
              lightOn
                ? "border-amber bg-amber/20 text-amber"
                : "border-snow/30 bg-black/60 text-snow/50"
            }`}
            aria-label={`${side} 门灯`}
          >
            💡
          </button>
          <button
            onClick={onDoor}
            onMouseEnter={() => audio.hover()}
            className={`w-12 h-12 border-2 flex items-center justify-center font-term text-xs ${
              closed
                ? "border-blood bg-blood/20 text-blood"
                : "border-snow/30 bg-black/60 text-snow/50"
            }`}
            aria-label={`${side} 门`}
          >
            {closed ? "关" : "开"}
          </button>
        </div>
      )}
    </div>
  );
}

function OutageVeil() {
  return (
    <div className="absolute inset-0 z-30 bg-black flex items-center justify-center">
      <div className="text-center animate-flicker">
        <div className="font-term text-ash text-4xl mb-2">— POWER OUT —</div>
        <div className="font-term text-snow/40 text-sm tracking-widest">
          电力耗尽 · 等待天明
        </div>
      </div>
    </div>
  );
}
