import { useState } from "react";
import { Panel } from "@/components/common/Panel";
import { useModelStore } from "@/store/useModelStore";
import { useUIStore } from "@/store/useUIStore";
import { useTimelineStore } from "@/store/useTimelineStore";
import { renderExporter } from "@/engine/RenderExporter";
import { renderContext } from "@/engine/renderContext";
import { Download, Image as ImageIcon, Film, Loader2 } from "lucide-react";

export function ExportPanel() {
  const hasModel = useModelStore((s) => s.modelRoot) !== null;
  const exportSettings = useUIStore((s) => s.exportSettings);
  const setExportSettings = useUIStore((s) => s.setExportSettings);
  const setExportProgress = useUIStore((s) => s.setExportProgress);
  const showToast = useUIStore((s) => s.showToast);
  const timeline = useTimelineStore((s) => s.keyframes);
  const timelineConfig = useTimelineStore((s) => s.config);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleExportPNG = async () => {
    if (!renderContext.gl || !renderContext.scene || !renderContext.camera) {
      showToast("渲染上下文未就绪");
      return;
    }
    setExporting(true);
    setProgress(0);
    setExportProgress(0);
    try {
      const filename = await renderExporter.exportPNG(
        renderContext.gl,
        renderContext.scene,
        renderContext.camera,
        exportSettings,
      );
      showToast(`已导出 ${filename}`);
    } catch (e) {
      showToast(`导出失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setExporting(false);
      setExportProgress(-1);
    }
  };

  const handleExportWebM = async () => {
    if (!renderContext.gl || !renderContext.scene || !renderContext.camera) {
      showToast("渲染上下文未就绪");
      return;
    }
    if (timeline.length < 2) {
      showToast("请先录制至少 2 个关键帧");
      return;
    }
    setExporting(true);
    setProgress(0);
    setExportProgress(0);
    try {
      const durationSec = timelineConfig.duration;
      const filename = await renderExporter.exportWebM(
        renderContext.gl,
        renderContext.scene,
        renderContext.camera,
        { ...exportSettings, type: "webm", fps: exportSettings.fps },
        durationSec,
        (progress) => {
          setProgress(progress);
          setExportProgress(progress);
        },
      );
      showToast(`已导出 ${filename}`);
    } catch (e) {
      showToast(`导出失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setExporting(false);
      setExportProgress(-1);
    }
  };

  if (!hasModel) {
    return (
      <Panel title="渲染导出" icon={<Download className="w-3.5 h-3.5" />}>
        <div className="p-4 text-center text-xs text-ink-300">请先导入 VRM 模型</div>
      </Panel>
    );
  }

  return (
    <Panel title="渲染导出" icon={<Download className="w-3.5 h-3.5" />}>
      <div className="p-3 flex flex-col gap-4">
        {/* 导出类型 */}
        <div className="flex flex-col gap-2">
          <span className="label">导出类型</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setExportSettings({ type: "png" })}
              className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-md border text-xs transition-all ${
                exportSettings.type === "png"
                  ? "bg-cyan/15 border-cyan/50 text-cyan"
                  : "bg-space-700/50 border-transparent text-ink-100 hover:border-cyan/30"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>PNG 图片</span>
            </button>
            <button
              onClick={() => setExportSettings({ type: "webm" })}
              className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-md border text-xs transition-all ${
                exportSettings.type === "webm"
                  ? "bg-cyan/15 border-cyan/50 text-cyan"
                  : "bg-space-700/50 border-transparent text-ink-100 hover:border-cyan/30"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>WebM 视频</span>
            </button>
          </div>
        </div>

        {/* 分辨率 */}
        <div className="flex flex-col gap-2">
          <span className="label">分辨率</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(["1080p", "2k", "4k"] as const).map((res) => (
              <button
                key={res}
                onClick={() => setExportSettings({ resolution: res })}
                className={`px-2 py-1.5 rounded-md text-[11px] border transition-all ${
                  exportSettings.resolution === res
                    ? "bg-cyan/15 border-cyan/50 text-cyan"
                    : "bg-space-700/50 border-transparent text-ink-100 hover:border-cyan/30"
                }`}
              >
                {res.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* 帧率（仅 WebM） */}
        {exportSettings.type === "webm" && (
          <div className="flex flex-col gap-2">
            <span className="label">帧率</span>
            <div className="grid grid-cols-3 gap-1.5">
              {([24, 30, 60] as const).map((fps) => (
                <button
                  key={fps}
                  onClick={() => setExportSettings({ fps })}
                  className={`px-2 py-1.5 rounded-md text-[11px] border transition-all ${
                    exportSettings.fps === fps
                      ? "bg-cyan/15 border-cyan/50 text-cyan"
                      : "bg-space-700/50 border-transparent text-ink-100 hover:border-cyan/30"
                  }`}
                >
                  {fps} fps
                </button>
              ))}
            </div>
            {timeline.length < 2 && (
              <span className="text-[10px] text-warning">
                当前关键帧不足（{timeline.length}），需至少 2 个
              </span>
            )}
            {timeline.length >= 2 && (
              <span className="text-[10px] text-ink-300 font-mono">
                时长 {timelineConfig.duration}s · {timeline.length} 关键帧
              </span>
            )}
          </div>
        )}

        {/* 透明背景（仅 PNG） */}
        {exportSettings.type === "png" && (
          <label className="flex items-center justify-between px-2 py-1.5 rounded-md bg-space-700/50 cursor-pointer">
            <span className="text-xs text-ink-100">透明背景</span>
            <input
              type="checkbox"
              checked={exportSettings.transparentBackground}
              onChange={(e) => setExportSettings({ transparentBackground: e.target.checked })}
              className="accent-cyan"
            />
          </label>
        )}

        {/* 导出按钮 */}
        <button
          onClick={exportSettings.type === "png" ? handleExportPNG : handleExportWebM}
          disabled={exporting}
          className="btn-primary w-full flex items-center justify-center gap-2 py-2.5"
        >
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>导出中... {(progress * 100).toFixed(0)}%</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>开始导出 {exportSettings.type.toUpperCase()}</span>
            </>
          )}
        </button>

        {exporting && exportSettings.type === "webm" && (
          <div className="w-full h-1.5 bg-space-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan transition-all"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        )}
      </div>
    </Panel>
  );
}
