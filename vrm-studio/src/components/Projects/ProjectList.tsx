import { useEffect, useState } from "react";
import type { ProjectRecord } from "@/types";
import { listProjects, deleteProject } from "@/db/projectRepo";
import { ProjectCard } from "./ProjectCard";
import { FolderOpen, Plus, RefreshCw } from "lucide-react";

interface ProjectListProps {
  onLoad: (project: ProjectRecord) => void;
  onCreate: () => void;
}

export function ProjectList({ onLoad, onCreate }: ProjectListProps) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const list = await listProjects();
      setProjects(list);
    } catch (e) {
      console.error("加载项目列表失败", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除此项目？此操作不可撤销。")) return;
    try {
      await deleteProject(id);
      setProjects((list) => list.filter((p) => p.id !== id));
    } catch (e) {
      alert(`删除失败：${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handleExport = (project: ProjectRecord) => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-cyan" />
          <span className="font-display text-sm uppercase tracking-wider text-ink-50">
            项目存档
          </span>
          <span className="text-[10px] text-ink-300 font-mono">({projects.length})</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={refresh}
            className="btn-tool border-cyan/20 flex items-center gap-1"
            title="刷新列表"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="text-xs">刷新</span>
          </button>
          <button
            onClick={onCreate}
            className="btn-primary flex items-center gap-1"
            title="新建项目"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="text-xs">新建</span>
          </button>
        </div>
      </div>

      {/* 项目网格 */}
      {loading ? (
        <div className="py-12 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-cyan animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-panel rounded-lg py-16 flex flex-col items-center gap-3">
          <FolderOpen className="w-12 h-12 text-ink-300 opacity-30" />
          <p className="text-sm text-ink-200">暂无项目存档</p>
          <p className="text-[11px] text-ink-300">
            导入 VRM 模型并调整姿态后，使用顶部「保存项目」按钮创建存档
          </p>
          <button
            onClick={onCreate}
            className="btn-primary flex items-center gap-1.5 mt-2"
          >
            <Plus className="w-4 h-4" />
            <span className="text-xs">前往编辑器</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onLoad={onLoad}
              onDelete={handleDelete}
              onExport={handleExport}
            />
          ))}
        </div>
      )}
    </div>
  );
}
