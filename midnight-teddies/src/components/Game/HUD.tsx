import { useGameStore } from "@/store/useGameStore";
import { formatHour, formatPower } from "@/utils/format";
import { audio } from "@/audio/AudioEngine";

export default function HUD() {
  const session = useGameStore((s) => s.session);
  const toggleMonitor = useGameStore((s) => s.toggleMonitor);
  if (!session) return null;

  const { power, hour, night, office } = session;
  const powerColor =
    power.percent > 50
      ? "from-moss to-moss"
      : power.percent > 25
        ? "from-amber to-amber"
        : "from-ash to-ash";

  return (
    <>
      {/* 顶部：夜晚标签 */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 text-center pointer-events-none">
        <div className="font-horror text-2xl md:text-3xl text-blood/90 tracking-wider">
          Night {night}
        </div>
      </div>

      {/* 左下：电力 */}
      <div className="absolute bottom-4 left-4 z-40 select-none">
        <div className="font-term text-snow/70 text-sm tracking-widest mb-1">
          POWER LEFT
        </div>
        <div className="flex items-center gap-2">
          <div className="w-40 h-4 border border-blood/40 bg-black/60 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${powerColor} transition-all duration-200`}
              style={{ width: `${power.percent}%` }}
            />
          </div>
          <span
            className={`font-term text-xl ${power.percent > 25 ? "text-moss" : "text-ash"}`}
          >
            {formatPower(power.percent)}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-1">
          <span className="font-term text-snow/50 text-xs mr-1">USAGE</span>
          {[1, 2, 3, 4].map((b) => (
            <div
              key={b}
              className={`w-3 h-4 border ${
                b <= power.usageLevel
                  ? power.usageLevel >= 3
                    ? "bg-ash border-ash"
                    : "bg-amber border-amber"
                  : "border-snow/20 bg-transparent"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 右下：时钟 */}
      <div className="absolute bottom-4 right-4 z-40 text-right select-none">
        <div className="font-term text-5xl md:text-6xl text-amber leading-none drop-shadow-[0_0_8px_rgba(255,182,39,0.4)]">
          {formatHour(hour)}
        </div>
        <div className="font-term text-snow/50 text-xs tracking-widest mt-1">
          {office.monitorUp ? "MONITOR ON" : "OFFICE VIEW"}
          {power.outage && <span className="text-ash"> · POWER OUT</span>}
        </div>
      </div>

      {/* 监控翻起按钮（办公室视图时显示） */}
      {!office.monitorUp && !power.outage && (
        <button
          onClick={() => {
            audio.monitorUp();
            toggleMonitor();
          }}
          onMouseEnter={() => audio.hover()}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 btn-horror px-6 py-2 font-term text-amber tracking-widest"
        >
          ▲ 翻起监控 ▲
        </button>
      )}
    </>
  );
}
