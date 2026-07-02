import { useState } from "react";
import {
  generateAllAssets,
  saveAssetLibrary,
  loadAssetLibrary,
  downloadSvg,
  type AssetEntry,
} from "@/game/svgAssets";
import { PixelButton } from "./PixelButton";
import { useGameStore } from "@/store/useGameStore";

// SVG 资产库：浏览/保存/导出游戏资产的 SVG 矢量表示
// 这些 SVG 仅用于资产存档，不在游戏内渲染
export function AssetLibrary() {
  const [assets, setAssets] = useState<AssetEntry[]>(() => loadAssetLibrary());
  const [tab, setTab] = useState<"weapon" | "operator" | "map">("weapon");
  const [msg, setMsg] = useState("");
  const goTo = useGameStore((s) => s.goTo);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2000);
  };

  const handleSave = () => {
    const n = saveAssetLibrary();
    setAssets(loadAssetLibrary());
    flash(`已保存 ${n} 个资产到本地`);
  };

  const handleGenerate = () => {
    const all = generateAllAssets();
    setAssets(all);
    flash(`已生成 ${all.length} 个资产（未保存）`);
  };

  const handleDownload = (entry: AssetEntry) => {
    downloadSvg(entry);
    flash(`导出 ${entry.name}.svg`);
  };

  const filtered = assets.filter((a) => a.category === tab);
  const counts = {
    weapon: assets.filter((a) => a.category === "weapon").length,
    operator: assets.filter((a) => a.category === "operator").length,
    map: assets.filter((a) => a.category === "map").length,
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />

      <div className="relative z-10 w-[min(98vw,960px)] max-h-[94vh] flex flex-col animate-fade-in">
        {/* 标题 */}
        <div className="flex items-end justify-between mb-4 border-b-2 border-void-600 pb-3">
          <div>
            <h2 className="font-pixel text-lg md:text-xl text-tac-400 text-glow-tac">
              SVG 资产库
            </h2>
            <p className="font-term text-lg text-tac-400/50">
              ASSET LIBRARY · 矢量资产存档（不在游戏内显示）
            </p>
          </div>
          <div className="text-right font-pixel text-[9px] text-tac-400/50">
            <div>武器 {counts.weapon} · 干员 {counts.operator} · 地图 {counts.map}</div>
            <div className="text-tac-400/40">合计 {assets.length}</div>
          </div>
        </div>

        {/* 操作栏 */}
        <div className="flex gap-2 mb-3">
          <PixelButton variant="alpha" onClick={handleGenerate}>
            生成全部
          </PixelButton>
          <PixelButton variant="primary" onClick={handleSave}>
            保存到本地
          </PixelButton>
          <div className="flex-1" />
          <span className="font-term text-sm text-tac-400/50 self-center">
            {assets.length === 0 ? "尚未生成资产" : "点击资产卡片可导出 .svg 文件"}
          </span>
        </div>

        {/* 标签栏 */}
        <div className="flex gap-2 mb-3">
          {(["weapon", "operator", "map"] as const).map((c) => {
            const label = c === "weapon" ? "武器" : c === "operator" ? "干员" : "地图";
            return (
              <button
                key={c}
                onClick={() => setTab(c)}
                className={`font-pixel text-[10px] px-4 py-2 border-2 ${tab === c ? "border-tac-500 text-tac-400 bg-tac-500/10" : "border-void-600 text-tac-400/50 hover:text-tac-400"}`}
              >
                {label} ({counts[c]})
              </button>
            );
          })}
        </div>

        {/* 资产网格 */}
        <div className="flex-1 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="border-2 border-dashed border-void-600 p-8 text-center">
              <p className="font-pixel text-[10px] text-tac-400/40">
                此分类暂无资产，点击「生成全部」创建
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((entry) => (
                <button
                  key={`${entry.category}_${entry.id}`}
                  onClick={() => handleDownload(entry)}
                  className="border-2 border-void-600 bg-void-800/70 p-2 hover:border-tac-500 hover:shadow-glowTac transition-all text-left group"
                >
                  {/* SVG 预览（用 dangerouslySetInnerHTML 渲染 SVG 字符串） */}
                  <div
                    className="border border-void-600 bg-void-900 mb-1 flex items-center justify-center overflow-hidden h-20"
                    dangerouslySetInnerHTML={{ __html: entry.svg }}
                  />
                  <div className="font-pixel text-[9px] text-tac-400 truncate">{entry.name}</div>
                  <div className="font-term text-xs text-tac-400/40 truncate group-hover:text-tac-400/70">
                    点击导出 ↓
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 浮动提示 + 返回 */}
        <div className="mt-3 flex items-center justify-between border-t-2 border-void-600 pt-3">
          <div className="font-pixel text-[10px] text-tac-400/60 min-h-[14px]">
            {msg && <span className="text-gold text-glow-gold animate-fade-in">{msg}</span>}
          </div>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>
            返回
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
