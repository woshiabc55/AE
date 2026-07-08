import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Upload,
  X,
  Sparkles,
  Workflow,
  ArrowRight,
} from "lucide-react";
import Logo from "@/components/common/Logo";
import Toaster from "@/components/common/Toaster";
import ProjectCard from "@/components/Projects/ProjectCard";
import { useProjectStore } from "@/store/useProjectStore";
import { useUIStore } from "@/store/useUIStore";
import type { Project, ProjectExport } from "@/types";

export default function Projects() {
  const navigate = useNavigate();
  const projects = useProjectStore((s) => s.projects);
  const loading = useProjectStore((s) => s.loading);
  const loadAll = useProjectStore((s) => s.loadAll);
  const create = useProjectStore((s) => s.create);
  const remove = useProjectStore((s) => s.remove);
  const exportProject = useProjectStore((s) => s.exportProject);
  const importProject = useProjectStore((s) => s.importProject);
  const pushToast = useUIStore((s) => s.pushToast);

  const [q, setQ] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }, [projects, q]);

  const handleCreate = async () => {
    const n = name.trim() || "未命名项目";
    const project = await create(n, desc.trim());
    pushToast("项目已创建", "success");
    navigate(`/workspace/${project.id}`);
  };

  const handleExport = async (p: Project) => {
    const data = await exportProject(p.id);
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.name.replace(/\s+/g, "-")}.flowforge.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("已导出 JSON", "success");
  };

  const handleDelete = async (p: Project) => {
    if (!window.confirm(`确认删除项目「${p.name}」？此操作不可恢复。`)) return;
    await remove(p.id);
    pushToast("项目已删除", "info");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text) as ProjectExport;
      const project = await importProject(data);
      if (project) {
        pushToast("项目已导入", "success");
      }
    } catch {
      pushToast("导入失败：文件格式错误", "error");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="ff-noise min-h-screen bg-base">
      {/* 顶栏 */}
      <header className="sticky top-0 z-30 border-b border-edge bg-base/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-6">
          <Logo />
          <div className="mx-2 hidden h-6 w-px bg-edge sm:block" />
          <span className="hidden font-display text-[13px] font-medium text-ink-secondary sm:inline">
            蓝图流程编辑器
          </span>

          <div className="relative ml-auto hidden w-72 md:block">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="搜索项目…"
              className="w-full rounded-lg border border-edge bg-panel/60 py-2 pl-9 pr-3 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand/50"
            />
          </div>

          <input
            ref={fileRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-edge bg-panel/60 px-3 py-2 text-[13px] font-medium text-ink-secondary hover:text-ink-primary hover:border-edge-strong transition-colors"
          >
            <Upload size={14} />
            <span className="hidden sm:inline">导入</span>
          </button>
          <button
            onClick={() => {
              setName("");
              setDesc("");
              setShowNew(true);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-base hover:shadow-glow transition-all"
          >
            <Plus size={15} />
            新建项目
          </button>
        </div>
      </header>

      {/* 主内容 */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Hero */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="font-display text-[28px] font-bold tracking-tight text-ink-primary">
              我的项目
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-secondary">
              <Sparkles size={13} className="text-ai" />
              用自然语言生成蓝图，或在画布上自由编排浏览器流程
            </p>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border border-edge bg-panel/60 px-3 py-1.5 text-[12px] text-ink-muted lg:flex">
            <Workflow size={12} className="text-brand" />
            共 {projects.length} 个项目
          </div>
        </div>

        {/* 卡片网格 */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[230px] animate-pulse rounded-xl border border-edge bg-panel/40"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            hasProjects={projects.length > 0}
            query={q}
            onCreate={() => setShowNew(true)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onExport={handleExport}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* 新建项目弹窗 */}
      <AnimatePresence>
        {showNew && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-base/70 backdrop-blur-sm"
            onClick={() => setShowNew(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-[420px] rounded-2xl border border-edge-strong bg-elevated p-5 shadow-node"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-[17px] font-bold text-ink-primary">
                  新建项目
                </h2>
                <button
                  onClick={() => setShowNew(false)}
                  className="text-ink-muted hover:text-ink-primary transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-medium text-ink-secondary">
                    项目名称
                  </span>
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreate();
                    }}
                    placeholder="例如：图片抓取流程"
                    className="w-full rounded-lg border border-edge bg-base/60 px-3 py-2.5 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand/60"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-medium text-ink-secondary">
                    描述（可选）
                  </span>
                  <textarea
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    rows={2}
                    placeholder="简述这个流程的用途"
                    className="w-full resize-none rounded-lg border border-edge bg-base/60 px-3 py-2.5 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand/60"
                  />
                </label>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowNew(false)}
                  className="rounded-lg px-4 py-2 text-[13px] font-medium text-ink-secondary hover:text-ink-primary transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleCreate}
                  className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-base hover:shadow-glow transition-all"
                >
                  创建并进入
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toaster />
    </div>
  );
}

function EmptyState({
  hasProjects,
  query,
  onCreate,
}: {
  hasProjects: boolean;
  query: string;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-edge-strong bg-panel/30 py-20 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Workflow size={26} />
      </div>
      <h3 className="font-display text-[16px] font-semibold text-ink-primary">
        {query ? "未找到匹配的项目" : hasProjects ? "无匹配项目" : "开始你的第一个流程"}
      </h3>
      <p className="mt-1.5 max-w-sm text-[13px] text-ink-muted">
        {query
          ? "尝试更换关键词"
          : "新建项目，用自然语言生成蓝图，或在画布上拖拽节点编排浏览器自动化流程"}
      </p>
      {!query && (
        <button
          onClick={onCreate}
          className="mt-5 flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-base hover:shadow-glow transition-all"
        >
          <Plus size={15} />
          新建项目
        </button>
      )}
    </div>
  );
}
