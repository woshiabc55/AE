import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ProjectList } from "@/components/Projects/ProjectList";
import { useModelStore, usePoseStore, useTimelineStore, useUIStore } from "@/store";
import type { ProjectRecord } from "@/types";
import { boneController, expressionController } from "@/store/useModelStore";
import { PoseSerializer } from "@/engine/PoseSerializer";

export function Projects() {
  const navigate = useNavigate();
  const showToast = useUIStore((s) => s.showToast);

  const handleLoad = async (project: ProjectRecord) => {
    // 检查是否有当前模型可应用
    const meta = useModelStore.getState().meta;
    if (!meta) {
      showToast("请先在编辑器中导入 VRM 模型后再加载项目");
      navigate("/");
      return;
    }
    if (project.modelMeta.name !== meta.name) {
      const ok = confirm(
        `项目模型为「${project.modelMeta.name}」，当前模型为「${meta.name}」。\n骨骼结构可能不匹配，仍要应用姿态吗？`,
      );
      if (!ok) return;
    }
    // 应用姿态
    PoseSerializer.apply(project.pose, boneController, expressionController);
    usePoseStore.getState().applyPose(project.pose);

    // 应用关键帧
    const tl = useTimelineStore.getState();
    tl.clearKeyframes();
    project.keyframes.forEach((kf) => {
      // 重新插入，保持原 id
      useTimelineStore.setState((state) => ({
        keyframes: [...state.keyframes, kf].sort((a, b) => a.time - b.time),
      }));
    });
    tl.setConfig(project.timelineConfig);

    showToast(`已加载项目「${project.name}」`);
    navigate("/");
  };

  return (
    <div className="h-full w-full overflow-auto bg-space-900 text-ink-50">
      <header className="sticky top-0 z-10 h-12 flex items-center gap-3 px-4 border-b border-cyan/10 glass-panel rounded-none">
        <button
          onClick={() => navigate("/")}
          className="btn-tool border-cyan/20 flex items-center gap-1.5"
          title="返回编辑器"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="text-xs">返回</span>
        </button>
        <span className="font-display text-sm uppercase tracking-[0.2em] text-ink-50">
          项目存档管理
        </span>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <ProjectList onLoad={handleLoad} onCreate={() => navigate("/")} />
      </main>
    </div>
  );
}
