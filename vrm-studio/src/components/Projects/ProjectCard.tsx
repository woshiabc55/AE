import type { ProjectRecord } from "@/types";
import { formatBytes } from "@/utils/file";
import { FolderOpen, Trash2, Download, Clock, Box } from "lucide-react";

interface ProjectCardProps {
  project: ProjectRecord;
  onLoad: (project: ProjectRecord) => void;
  onDelete: (id: string) => void;
  onExport: (project: ProjectRecord) => void;
}

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export function ProjectCard({ project, onLoad, onDelete, onExport }: ProjectCardProps) {
  return (
    <div className="glass-panel glass-panel-hover rounded-lg overflow-hidden flex flex-col transition-all">
      {/* 缩略图 */}
      <div className="aspect-video bg-space-900/80 relative overflow-hidden border-b border-cyan/10">
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.name}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Box className="w-10 h-10 text-ink-300 opacity-30" />
          </div>
        )}
        {/* 顶部信息条 */}
        <div className="absolute top-0 left-0 right-0 px-2 py-1 bg-gradient-to-b from-space-900/80 to-transparent flex items-center justify-between">
          <span className="text-[9px] text-ink-200 font-mono">
            VRM {project.modelMeta.vrmVersion}
          </span>
          <span className="text-[9px] text-ink-200 font-mono">
            {project.keyframes.length} 帧
          </span>
        </div>
      </div>

      {/* 信息 */}
      <div className="p-2.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-ink-50 font-display truncate">{project.name}</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-ink-300 font-mono">
          <Clock className="w-2.5 h-2.5" />
          <span>{formatRelativeTime(project.updatedAt)}</span>
          <span className="mx-1">·</span>
          <span>{project.modelMeta.boneCount} 骨</span>
        </div>
        <div className="text-[10px] text-ink-300 font-mono truncate">
          by {project.modelMeta.author || "未知作者"}
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center gap-1 mt-1">
          <button
            onClick={() => onLoad(project)}
            className="btn-primary flex-1 flex items-center justify-center gap-1 py-1.5 text-[11px]"
            title="加载到编辑器"
          >
            <FolderOpen className="w-3 h-3" />
            <span>加载</span>
          </button>
          <button
            onClick={() => onExport(project)}
            className="btn-tool border-cyan/20"
            title="导出 JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(project.id)}
            className="btn-tool border-magenta/30 text-magenta hover:bg-magenta/10"
            title="删除"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export { formatBytes };
