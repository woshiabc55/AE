import { useEffect, useState } from "react";
import { useTimelineStore } from "@/store/useTimelineStore";
import { PlaybackControls } from "./PlaybackControls";
import { TrackList } from "./TrackList";
import { Film } from "lucide-react";

/** 时间轴主容器：包含播放控制、时间标尺与关键帧轨道 */
export function Timeline() {
  const keyframes = useTimelineStore((s) => s.keyframes);
  // 让组件在播放时持续刷新
  const [, setTick] = useState(0);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setTick((t) => (t + 1) % 1_000_000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const [selectedKeyframeId, setSelectedKeyframeId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full glass-panel rounded-lg overflow-hidden">
      {/* 头部 */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-cyan/10 bg-space-900/40">
        <div className="flex items-center gap-2">
          <Film className="w-3.5 h-3.5 text-cyan" />
          <span className="font-display text-xs uppercase tracking-wider text-ink-100">时间轴</span>
          <span className="text-[10px] text-ink-300 font-mono">
            {keyframes.length} 关键帧
          </span>
        </div>
      </div>

      {/* 播放控制条 */}
      <PlaybackControls
        selectedKeyframeId={selectedKeyframeId}
        onSelectKeyframe={setSelectedKeyframeId}
      />

      {/* 关键帧轨道 */}
      <div className="flex-1 overflow-auto">
        {keyframes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Film className="w-8 h-8 text-ink-300 mb-2 opacity-50" />
            <p className="text-xs text-ink-200">暂无关键帧</p>
            <p className="text-[10px] text-ink-300 mt-1">
              调整角色姿态后点击「添加关键帧」开始录制动画
            </p>
          </div>
        ) : (
          <TrackList
            selectedKeyframeId={selectedKeyframeId}
            onSelectKeyframe={setSelectedKeyframeId}
          />
        )}
      </div>
    </div>
  );
}
