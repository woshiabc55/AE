import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MousePointer2,
  Activity,
  Bone,
  Smile,
  Download,
  Upload,
  Save,
  FolderOpen,
  Boxes,
} from "lucide-react";
import type { EditorMode, ProjectRecord } from "@/types";
import { useModelStore, captureCurrentPose, useUIStore, useTimelineStore } from "@/store";
import { ViewportCanvas } from "@/components/Viewport/ViewportCanvas";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { ScenePanel } from "@/components/Panels/ScenePanel";
import { ActionPanel } from "@/components/Panels/ActionPanel";
import { BonePanel } from "@/components/Panels/BonePanel";
import { ExpressionPanel } from "@/components/Panels/ExpressionPanel";
import { ExportPanel } from "@/components/Panels/ExportPanel";
import { Timeline } from "@/components/Timeline/Timeline";
import { renderContext } from "@/engine/renderContext";
import { saveProject } from "@/db/projectRepo";
import { uuid } from "@/utils/math";

const MODE_TABS: { id: EditorMode; label: string; icon: React.ReactNode }[] = [
  { id: "viewport", label: "视口", icon: <MousePointer2 className="w-3.5 h-3.5" /> },
  { id: "action", label: "动作", icon: <Activity className="w-3.5 h-3.5" /> },
  { id: "bone", label: "骨骼", icon: <Bone className="w-3.5 h-3.5" /> },
  { id: "expression", label: "表情", icon: <Smile className="w-3.5 h-3.5" /> },
  { id: "export", label: "导出", icon: <Download className="w-3.5 h-3.5" /> },
];

export function Studio() {
  const navigate = useNavigate();
  const mode = useUIStore((s) => s.mode);
  const setMode = useUIStore((s) => s.setMode);
  const showToast = useUIStore((s) => s.showToast);
  const meta = useModelStore((s) => s.meta);
  const loadModelFromFile = useModelStore((s) => s.loadModelFromFile);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await loadModelFromFile(file);
    e.target.value = "";
  };

  const handleSaveProject = useCallback(async () => {
    if (!meta) {
      showToast("请先导入 VRM 模型");
      return;
    }
    setSaving(true);
    try {
      // 捕获视口缩略图
      let thumbnail = "";
      if (renderContext.gl) {
        try {
          thumbnail = renderContext.gl.domElement.toDataURL("image/png");
        } catch {
          // 忽略：跨域或缓冲未保留
        }
      }
      const pose = captureCurrentPose();
      const tl = useTimelineStore.getState();
      const now = Date.now();
      const record: ProjectRecord = {
        id: uuid(),
        name: `${meta.name}-${new Date(now).toLocaleString("zh-CN")}`,
        thumbnail,
        modelMeta: meta,
        pose,
        keyframes: tl.keyframes,
        timelineConfig: tl.config,
        createdAt: now,
        updatedAt: now,
      };
      await saveProject(record);
      showToast(`已保存项目「${record.name}」`);
    } catch (e) {
      showToast(`保存失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setSaving(false);
    }
  }, [meta, showToast]);

  return (
    <div className="h-full w-full flex flex-col bg-space-900 text-ink-50">
      {/* 顶部工具栏 */}
      <header className="h-12 shrink-0 flex items-center gap-4 px-4 border-b border-cyan/10 glass-panel rounded-none">
        <div className="flex items-center gap-2">
          <Boxes className="w-5 h-5 text-cyan" />
          <span className="font-display text-sm uppercase tracking-[0.2em] text-ink-50">
            VRM Studio
          </span>
        </div>

        <div className="h-6 w-px bg-cyan/15" />

        {/* 模式切换标签 */}
        <nav className="flex items-center gap-1">
          {MODE_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMode(tab.id)}
              className={`btn-tool flex items-center gap-1.5 px-2.5 ${
                mode === tab.id ? "active" : ""
              }`}
            >
              {tab.icon}
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex-1" />

        {/* 模型信息 */}
        {meta && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-md bg-space-700/50 border border-cyan/10">
            <span className="text-xs text-ink-100">{meta.name}</span>
            <span className="text-[10px] text-ink-300 font-mono">VRM {meta.vrmVersion}</span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".vrm,.gltf,.glb"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          onClick={handleImportClick}
          className="btn-tool border-cyan/20 flex items-center gap-1.5"
          title="导入 VRM / glTF 模型"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="text-xs">导入模型</span>
        </button>
        <button
          onClick={handleSaveProject}
          disabled={saving || !meta}
          className="btn-primary flex items-center gap-1.5"
          title="保存为项目存档"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="text-xs">{saving ? "保存中..." : "保存项目"}</span>
        </button>
        <button
          onClick={() => navigate("/projects")}
          className="btn-tool border-cyan/20 flex items-center gap-1.5"
          title="项目存档"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span className="text-xs">存档</span>
        </button>
      </header>

      {/* 主体三栏布局 */}
      <div className="flex-1 min-h-0 flex">
        {/* 左面板 */}
        <aside className="w-64 shrink-0 flex flex-col gap-2 p-2 border-r border-cyan/10 overflow-hidden">
          <div className="flex-1 min-h-0 overflow-auto pr-1 -mr-1">
            <ScenePanel />
          </div>
          <div className="h-[320px] shrink-0 overflow-auto pr-1 -mr-1">
            <ActionPanel />
          </div>
        </aside>

        {/* 中央视口 */}
        <main className="flex-1 min-w-0 relative">
          <ErrorBoundary>
            <ViewportCanvas />
          </ErrorBoundary>
        </main>

        {/* 右面板（根据模式切换） */}
        <aside className="w-72 shrink-0 flex flex-col p-2 border-l border-cyan/10 overflow-hidden">
          <div className="flex-1 min-h-0 overflow-auto pr-1 -mr-1">
            {mode === "bone" && <BonePanel />}
            {mode === "expression" && <ExpressionPanel />}
            {mode === "export" && <ExportPanel />}
            {(mode === "viewport" || mode === "action") && (
              <DefaultRightPanel meta={meta} />
            )}
          </div>
        </aside>
      </div>

      {/* 底部时间轴 */}
      <footer className="h-56 shrink-0 p-2 border-t border-cyan/10">
        <Timeline />
      </footer>
    </div>
  );
}

/** 默认右侧面板：模式为视口/动作时显示模型信息 */
function DefaultRightPanel({ meta }: { meta: ReturnType<typeof useModelStore.getState>["meta"] }) {
  if (!meta) {
    return (
      <div className="glass-panel rounded-lg p-6 flex flex-col items-center gap-3 text-center h-full justify-center">
        <Upload className="w-10 h-10 text-cyan/50" />
        <p className="text-sm text-ink-100">导入 VRM 模型开始</p>
        <p className="text-[11px] text-ink-300">
          拖拽 .vrm / .gltf / .glb 文件到视口
          <br />
          或点击顶部「导入模型」按钮
        </p>
      </div>
    );
  }
  return (
    <div className="glass-panel rounded-lg p-4 flex flex-col gap-3">
      <h3 className="font-display text-sm uppercase tracking-wider text-cyan">模型信息</h3>
      <dl className="flex flex-col gap-2 text-xs">
        <Row label="名称" value={meta.name} />
        <Row label="版本" value={`VRM ${meta.vrmVersion}`} />
        <Row label="作者" value={meta.author} />
        <Row label="骨骼数" value={String(meta.boneCount)} />
        <Row label="表情数" value={String(meta.expressionCount)} />
        <Row label="来源格式" value={meta.sourceFormat.toUpperCase()} />
      </dl>
      {meta.copyright && (
        <div className="mt-2 p-2 rounded-md bg-space-700/50 border border-cyan/10">
          <span className="label">版权信息</span>
          <p className="text-[11px] text-ink-200 mt-1 leading-relaxed">{meta.copyright}</p>
        </div>
      )}
      {meta.thumbnail && (
        <div className="mt-2">
          <span className="label">缩略图</span>
          <img
            src={meta.thumbnail}
            alt={meta.name}
            className="mt-1 w-full rounded-md border border-cyan/10 bg-space-900/50"
          />
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-ink-300">{label}</dt>
      <dd className="text-ink-50 font-mono truncate">{value}</dd>
    </div>
  );
}
