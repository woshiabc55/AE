import { useNavigate } from "react-router-dom";
import { Download, Trash2, ArrowUpRight, Clock } from "lucide-react";
import type { Project } from "@/types";

interface Props {
  project: Project;
  onExport: (p: Project) => void;
  onDelete: (p: Project) => void;
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} 天前`;
  return new Date(ts).toLocaleDateString("zh-CN");
}

export default function ProjectCard({ project, onExport, onDelete }: Props) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/workspace/${project.id}`)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-edge bg-panel/60 transition-all hover:border-brand/40 hover:bg-panel hover:shadow-glow"
    >
      {/* 缩略蓝图预览 */}
      <div className="ff-grid-bg relative h-28 overflow-hidden border-b border-edge">
        <svg
          viewBox="0 0 220 110"
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id={`g-${project.id}`} x1="0" y1="0" x2="220" y2="0">
              <stop offset="0" stopColor="#FF3D71" />
              <stop offset="0.5" stopColor="#448AFF" />
              <stop offset="1" stopColor="#1DE9B6" />
            </linearGradient>
          </defs>
          <path
            d="M30 30 C 70 30, 70 75, 110 75 S 150 30, 190 30"
            stroke={`url(#g-${project.id})`}
            strokeWidth="2"
            fill="none"
            opacity="0.6"
          />
          <path
            d="M30 75 C 70 75, 70 30, 110 30 S 150 75, 190 75"
            stroke="#B388FF"
            strokeWidth="1.5"
            fill="none"
            opacity="0.4"
            strokeDasharray="3 5"
          />
          {[
            { x: 30, y: 30, c: "#FF3D71" },
            { x: 110, y: 75, c: "#448AFF" },
            { x: 110, y: 30, c: "#FF8C00" },
            { x: 190, y: 30, c: "#1DE9B6" },
            { x: 190, y: 75, c: "#B388FF" },
          ].map((n, i) => (
            <g key={i}>
              <rect
                x={n.x - 10}
                y={n.y - 7}
                width="20"
                height="14"
                rx="3"
                fill={`${n.c}22`}
                stroke={n.c}
                strokeWidth="1"
              />
              <circle cx={n.x - 7} cy={n.y} r="1.6" fill={n.c} />
            </g>
          ))}
        </svg>
        <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="flex items-center gap-1 rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-base">
            打开
            <ArrowUpRight size={10} />
          </span>
        </div>
      </div>

      {/* 信息 */}
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[14px] font-semibold text-ink-primary truncate">
            {project.name}
          </h3>
        </div>
        {project.description ? (
          <p className="mt-0.5 text-[11px] text-ink-muted line-clamp-1">
            {project.description}
          </p>
        ) : (
          <p className="mt-0.5 text-[11px] text-ink-muted">未设置描述</p>
        )}

        <div className="mt-2 flex items-center gap-1 text-[10px] text-ink-muted">
          <Clock size={10} />
          {timeAgo(project.updatedAt)}
        </div>

        <div className="mt-2 flex items-center gap-1 border-t border-edge pt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onExport(project);
            }}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-ink-secondary hover:bg-elevated hover:text-brand transition-colors"
          >
            <Download size={11} />
            导出
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(project);
            }}
            className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-ink-secondary hover:bg-cat-event/10 hover:text-cat-event transition-colors"
          >
            <Trash2 size={11} />
            删除
          </button>
        </div>
      </div>
    </div>
  );
}
