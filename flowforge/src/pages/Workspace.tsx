import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Workspace/Header";
import CodePanel from "@/components/Workspace/CodePanel";
import BlueprintPanel from "@/components/Workspace/BlueprintPanel";
import AIBar from "@/components/Workspace/AIBar";
import StatusBar from "@/components/Workspace/StatusBar";
import { useProjectStore } from "@/store/useProjectStore";
import { useBlueprintStore } from "@/store/useBlueprintStore";
import { useUIStore } from "@/store/useUIStore";
import { loadProjectData, saveGraph, saveFile } from "@/db/database";
import { streamGenerate } from "@/engine/aiGenerator";
import { generateCode } from "@/engine/codeSync";
import type { FlowNode, FlowEdge } from "@/types";

export default function Workspace() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const aiRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const current = useProjectStore((s) => s.current);
  const setGraph = useBlueprintStore((s) => s.setGraph);
  const removeSelected = useBlueprintStore((s) => s.removeSelected);
  const setAiBusy = useUIStore((s) => s.setAiBusy);
  const setDirty = useUIStore((s) => s.setDirty);
  const pushToast = useUIStore((s) => s.pushToast);
  const mode = useUIStore((s) => s.mode);

  // 载入项目
  useEffect(() => {
    if (!id) return;
    let alive = true;
    loadProjectData(id).then(({ project, files, nodes, edges }) => {
      if (!alive || !project) {
        navigate("/projects");
        return;
      }
      useProjectStore.setState({
        current: project,
        files,
        activeFileId: files[0]?.id ?? null,
      });
      const cleanNodes = nodes.map(({ projectId: _p, ...n }) => n) as FlowNode[];
      const cleanEdges = edges.map(({ projectId: _p, ...e }) => e) as FlowEdge[];
      setGraph(cleanNodes, cleanEdges);
      setDirty(false);
    });
    return () => {
      alive = false;
    };
  }, [id, navigate, setGraph, setDirty]);

  // 保存
  const handleSave = useCallback(async () => {
    if (!current) return;
    setSaving(true);
    try {
      const { nodes, edges } = useBlueprintStore.getState();
      await saveGraph(current.id, nodes, edges);
      // 同步生成代码到主文件
      const main = useProjectStore.getState().files[0];
      if (main) {
        const code = generateCode(nodes, edges);
        const next = { ...main, content: code };
        await saveFile(next);
        useProjectStore.setState((s) => ({
          files: s.files.map((f) => (f.id === main.id ? next : f)),
        }));
      }
      setDirty(false);
      pushToast("已保存", "success");
    } catch {
      pushToast("保存失败", "error");
    } finally {
      setSaving(false);
    }
  }, [current, setDirty, pushToast]);

  // 模拟运行
  const handleRun = useCallback(() => {
    const { nodes } = useBlueprintStore.getState();
    if (nodes.length === 0) {
      pushToast("画布为空，无法运行", "error");
      return;
    }
    pushToast(`模拟运行 ${nodes.length} 个节点`, "success");
  }, [pushToast]);

  // AI 生成
  const handleGenerate = useCallback(
    async (prompt: string) => {
      if (!prompt.trim()) return;
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setAiBusy(true, "正在解析意图…");
      setDirty(true);
      try {
        for await (const chunk of streamGenerate(prompt, ctrl.signal)) {
          setGraph(
            chunk.nodes.map((n) => ({ ...n })),
            chunk.edges.map((e) => ({ ...e }))
          );
          setAiBusy(true, `生成节点 ${chunk.nodes.length}…`);
          if (chunk.done) break;
        }
        setAiBusy(false);
        pushToast("蓝图生成完成", "success");
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          pushToast("已停止生成", "info");
        } else {
          pushToast("生成失败", "error");
        }
        setAiBusy(false);
      } finally {
        abortRef.current = null;
      }
    },
    [setGraph, setAiBusy, setDirty, pushToast]
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  // 键盘快捷键
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const editable =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && !editable) {
        const sel = useBlueprintStore.getState().selectedId;
        if (sel) {
          e.preventDefault();
          removeSelected();
          setDirty(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleSave, removeSelected, setDirty]);

  const focusAI = useCallback(() => {
    aiRef.current?.focus();
  }, []);

  return (
    <div className="flex h-screen flex-col bg-base">
      <Header
        onSave={handleSave}
        onRun={handleRun}
        onAIFocus={focusAI}
        saving={saving}
      />

      {/* 主区域 */}
      <div className="relative flex min-h-0 flex-1">
        {mode === "split" && (
          <>
            <div className="w-2/5 min-w-[280px] border-r border-edge">
              <CodePanel />
            </div>
            <div className="flex-1 min-w-0">
              <BlueprintPanel />
            </div>
          </>
        )}
        {mode === "code" && <CodePanel />}
        {mode === "blueprint" && <BlueprintPanel />}
      </div>

      {/* AI 输入栏 */}
      <div className="border-t border-edge bg-panel/70 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto max-w-3xl">
          <AIBar ref={aiRef} onGenerate={handleGenerate} onStop={handleStop} />
        </div>
      </div>

      <StatusBar />
    </div>
  );
}
