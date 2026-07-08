import { Box, Spline, ZoomIn, Cloud } from "lucide-react";
import { useBlueprintStore } from "@/store/useBlueprintStore";
import { useUIStore } from "@/store/useUIStore";

export default function StatusBar() {
  const nodeCount = useBlueprintStore((s) => s.nodes.length);
  const edgeCount = useBlueprintStore((s) => s.edges.length);
  const dirty = useUIStore((s) => s.dirty);
  const aiBusy = useUIStore((s) => s.aiBusy);

  return (
    <div className="flex h-7 items-center gap-4 border-t border-edge bg-panel/80 px-3 text-[11px] text-ink-muted backdrop-blur">
      <span className="flex items-center gap-1.5">
        <Box size={12} className="text-brand" />
        {nodeCount} 节点
      </span>
      <span className="flex items-center gap-1.5">
        <Spline size={12} className="text-cat-control" />
        {edgeCount} 连线
      </span>
      <span className="hidden sm:flex items-center gap-1.5">
        <ZoomIn size={12} />
        100%
      </span>
      <div className="ml-auto flex items-center gap-3">
        {aiBusy && (
          <span className="flex items-center gap-1.5 text-ai">
            <span className="h-1.5 w-1.5 rounded-full bg-ai animate-pulse" />
            AI 运行中
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Cloud size={12} className={dirty ? "text-ai" : "text-cat-variable"} />
          {dirty ? "未保存" : "已同步"}
        </span>
      </div>
    </div>
  );
}
