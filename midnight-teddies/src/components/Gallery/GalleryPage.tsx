import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { audio } from "@/audio/AudioEngine";
import { CHARACTERS } from "@/data/paths";
import { createGalleryScene } from "@/assets3d/GalleryScene";
import type { AnimatronicId } from "@/types";

export default function GalleryPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<AnimatronicId>("teddy");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    audio.init();
  }, []);

  // 切换角色时重建 3D 场景
  useEffect(() => {
    if (!canvasRef.current) return;
    const cleanup = createGalleryScene(canvasRef.current, selected);
    return cleanup;
  }, [selected]);

  const char = CHARACTERS.find((c) => c.id === selected)!;

  return (
    <div className="fixed inset-0 bg-ink overflow-hidden flex flex-col">
      <div className="noise-overlay" />
      <div className="vignette" />

      <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-blood/20">
        <h1 className="font-horror text-3xl md:text-4xl text-blood text-flicker">
          Character Gallery
        </h1>
        <button
          onClick={() => {
            audio.click();
            navigate("/");
          }}
          onMouseEnter={() => audio.hover()}
          className="btn-horror px-6 py-2 font-term text-amber tracking-widest"
        >
          ◀ 返回
        </button>
      </div>

      <div className="relative z-10 flex-1 flex flex-col md:flex-row gap-4 p-4 overflow-hidden">
        {/* 角色选择列表 */}
        <div className="md:w-48 flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto">
          {CHARACTERS.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                audio.click();
                setSelected(c.id);
              }}
              onMouseEnter={() => audio.hover()}
              className={`flex-shrink-0 px-3 py-3 border text-left transition-all ${
                c.id === selected
                  ? "border-amber bg-amber/10"
                  : "border-snow/15 bg-black/40 hover:border-blood/40"
              }`}
            >
              <div
                className="w-3 h-3 rounded-full mb-1"
                style={{ background: c.color }}
              />
              <div className="font-sans font-bold text-sm text-amber">{c.name}</div>
              <div className="font-term text-[10px] text-snow/40 tracking-wider">
                {c.nameEn}
              </div>
            </button>
          ))}
        </div>

        {/* 3D 预览 */}
        <div className="flex-1 min-h-[200px] relative bg-black border border-blood/20 overflow-hidden crt-screen">
          <canvas ref={canvasRef} className="w-full h-full block" />
          <div className="absolute top-2 left-3 font-term text-amber/60 text-xs tracking-widest">
            ● LIVE 3D · 拖动无操作 · 自动旋转
          </div>
        </div>

        {/* 角色档案 */}
        <div className="md:w-72 bg-black/50 border border-blood/20 p-5 overflow-y-auto">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-4 h-4 rounded-full"
              style={{ background: char.color }}
            />
            <div>
              <div className="font-horror text-2xl text-blood">{char.name}</div>
              <div className="font-term text-amber/60 text-xs tracking-widest">
                {char.nameEn}
              </div>
            </div>
          </div>

          <dl className="space-y-2 font-sans text-sm mb-4">
            <Row label="物种" value={char.species} />
            <Row label="职位" value={char.role} />
            <Row
              label="攻击方向"
              value={
                char.attackSide === "left"
                  ? "左门"
                  : char.attackSide === "right"
                    ? "右门"
                    : "左门 · 冲刺"
              }
            />
          </dl>

          <div className="font-term text-amber/70 text-xs tracking-widest mb-1">
            行为档案
          </div>
          <p className="font-sans text-snow/80 text-sm leading-relaxed">
            {char.description}
          </p>

          <div className="mt-4 font-term text-amber/70 text-xs tracking-widest mb-1">
            移动路径
          </div>
          <div className="flex flex-wrap gap-1">
            {char.path.map((p, i) => (
              <span
                key={i}
                className="font-term text-[10px] px-1.5 py-0.5 border border-snow/15 bg-black/40 text-snow/60"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-snow/40">{label}</dt>
      <dd className="text-amber text-right">{value}</dd>
    </div>
  );
}
