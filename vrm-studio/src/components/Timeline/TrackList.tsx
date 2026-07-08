import type { Keyframe } from "@/types";
import { useTimelineStore } from "@/store/useTimelineStore";
import { KeyframeBar } from "./KeyframeBar";

interface TrackListProps {
  selectedKeyframeId: string | null;
  onSelectKeyframe: (id: string | null) => void;
}

export function TrackList({ selectedKeyframeId, onSelectKeyframe }: TrackListProps) {
  const keyframes = useTimelineStore((s) => s.keyframes);
  const progress = useTimelineStore((s) => s.progress);

  return (
    <div className="flex flex-col">
      {/* 轨道头：单条 Pose 轨道（骨骼 + 表情） */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-space-900/40 border-b border-cyan/10">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-3 bg-cyan rounded-sm shadow-cyan-glow" />
          <span className="text-[11px] text-ink-100 font-display tracking-wider">POSE</span>
          <span className="text-[9px] text-ink-300 font-mono">骨骼 + 表情</span>
        </div>
        <span className="text-[10px] text-ink-300 font-mono">
          {keyframes.length} 帧
        </span>
      </div>
      <KeyframeBar
        keyframes={keyframes as Keyframe[]}
        progress={progress}
        selectedKeyframeId={selectedKeyframeId}
        onSelectKeyframe={onSelectKeyframe}
      />
    </div>
  );
}
