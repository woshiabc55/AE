import { useEffect, useRef, useState, useCallback } from "react";
import { Game, type GameStats } from "@/game/engine/Game";
import {
  BlockType,
  getBlock,
  getBlockIconDataURL,
} from "@/game/engine/Blocks";

const ALL_BLOCKS: number[] = [
  BlockType.GRASS,
  BlockType.DIRT,
  BlockType.STONE,
  BlockType.SAND,
  BlockType.SANDSTONE,
  BlockType.WOOD,
  BlockType.LEAVES,
  BlockType.SNOW,
  BlockType.ICE,
  BlockType.WATER,
  BlockType.COAL_ORE,
  BlockType.IRON_ORE,
  BlockType.GOLD_ORE,
  BlockType.TITANIUM_ORE,
  BlockType.BEDROCK,
  BlockType.LAVA,
  BlockType.GLOWSTONE,
  BlockType.TIC7842_ALLOY,
  BlockType.FUSION_CORE,
  BlockType.METAL_PANEL,
  BlockType.GLASS,
  BlockType.OBSIDIAN,
  BlockType.CRYSTAL,
  BlockType.MOSS_STONE,
  BlockType.RING_GRASS,
];

function timeLabel(t: number): string {
  // t: 0=午夜
  const hours = (t * 24 + 6) % 24; // 偏移使 0.0≈清晨6点
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const phase =
    hours >= 5 && hours < 8
      ? "黎明"
      : hours >= 8 && hours < 17
        ? "白昼"
        : hours >= 17 && hours < 20
          ? "黄昏"
          : "夜晚";
  return `${phase} ${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export default function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [locked, setLocked] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [selected, setSelected] = useState<number>(BlockType.GRASS);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    const game = new Game(canvasRef.current);
    gameRef.current = game;
    game.onStats = setStats;
    game.start();

    const onLockChange = () => {
      const isLocked = game.isPointerLocked();
      setLocked(isLocked);
      if (isLocked) setShowHelp(false);
    };
    document.addEventListener("pointerlockchange", onLockChange);

    return () => {
      document.removeEventListener("pointerlockchange", onLockChange);
      game.dispose();
      gameRef.current = null;
    };
  }, []);

  const handleStart = useCallback(() => {
    gameRef.current?.requestPointerLock();
  }, []);

  const selectBlock = useCallback((id: number) => {
    setSelected(id);
    gameRef.current?.setSelectedBlock(id);
    setPaletteOpen(false);
  }, []);

  const setTime = useCallback((t: number) => {
    gameRef.current?.setTimeOfDay(t);
  }, []);

  const hotbar = gameRef.current?.hotbar ?? [];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black select-none">
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* 准星 */}
      {locked && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-6 w-6">
            <div className="absolute left-1/2 top-0 h-6 w-0.5 -translate-x-1/2 bg-white/80 mix-blend-difference" />
            <div className="absolute top-1/2 left-0 h-0.5 w-6 -translate-y-1/2 bg-white/80 mix-blend-difference" />
          </div>
        </div>
      )}

      {/* 顶部信息条 */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1 font-mono text-xs text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
        <div className="rounded bg-black/45 px-2 py-1 backdrop-blur-sm">
          <span className="text-cyan-300">环带世界</span> · Ring World Voxel
        </div>
        {stats && (
          <div className="rounded bg-black/45 px-2 py-1 backdrop-blur-sm leading-relaxed">
            <div>FPS {stats.fps}</div>
            <div>
              XYZ {stats.x.toFixed(1)} / {stats.y.toFixed(1)} / {stats.z.toFixed(1)}
            </div>
            <div>
              群系 <span className="text-emerald-300">{stats.biome}</span>
              {stats.inWater && <span className="ml-2 text-sky-300">[水中]</span>}
              {stats.flying && <span className="ml-2 text-amber-300">[飞行]</span>}
            </div>
            <div>时间 {timeLabel(stats.timeOfDay)}</div>
          </div>
        )}
      </div>

      {/* 右上：方块选择 + 时间控制 */}
      <div className="absolute right-3 top-3 flex flex-col items-end gap-2">
        <button
          onClick={() => setPaletteOpen((v) => !v)}
          className="pointer-events-auto rounded bg-black/55 px-3 py-1.5 font-mono text-xs text-white backdrop-blur-sm transition hover:bg-black/75 border border-white/10"
        >
          {showHelp ? " ▣ 方块库 " : " ▣ 方块库 "}
        </button>
        {paletteOpen && (
          <div className="pointer-events-auto grid w-56 grid-cols-5 gap-1 rounded-lg bg-black/70 p-2 backdrop-blur-md border border-white/10">
            {ALL_BLOCKS.map((id) => (
              <button
                key={id}
                title={getBlock(id).name}
                onClick={() => selectBlock(id)}
                className={`group relative aspect-square overflow-hidden rounded border-2 transition ${
                  selected === id ? "border-amber-400" : "border-white/10 hover:border-white/40"
                }`}
              >
                <img
                  src={getBlockIconDataURL(id)}
                  alt={getBlock(id).name}
                  className="h-full w-full [image-rendering:pixelated]"
                />
              </button>
            ))}
          </div>
        )}
        <div className="pointer-events-auto w-56 rounded bg-black/55 px-2 py-1.5 backdrop-blur-sm border border-white/10">
          <div className="mb-1 flex justify-between font-mono text-[10px] text-white/70">
            <span>昼夜</span>
            <span>{stats ? timeLabel(stats.timeOfDay) : ""}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            defaultValue={0.35}
            onChange={(e) => setTime(parseFloat(e.target.value))}
            className="h-1 w-full cursor-pointer accent-amber-400"
          />
        </div>
      </div>

      {/* 物品栏 */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2">
        <div className="flex gap-1 rounded-lg bg-black/45 p-1.5 backdrop-blur-sm border border-white/10">
          {hotbar.map((id, i) => (
            <div
              key={id}
              className={`relative h-12 w-12 overflow-hidden rounded border-2 ${
                selected === id ? "border-amber-400 bg-amber-400/10" : "border-white/15"
              }`}
            >
              <img
                src={getBlockIconDataURL(id)}
                alt={getBlock(id).name}
                className="h-full w-full [image-rendering:pixelated]"
              />
              <span className="absolute bottom-0 right-0.5 font-mono text-[9px] text-white/80 drop-shadow">
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 选中方块名 */}
      <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 font-mono text-xs text-white/70 drop-shadow">
        {getBlock(selected).name}
      </div>

      {/* 开始 / 帮助遮罩 */}
      {!locked && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="max-w-md rounded-2xl border border-white/10 bg-[#11131c]/95 p-7 shadow-2xl">
            <h1 className="mb-1 text-center font-mono text-2xl font-bold tracking-tight text-white">
              环带世界
            </h1>
            <p className="mb-5 text-center font-mono text-[11px] tracking-[0.3em] text-cyan-300/80">
              RING · WORLD · VOXEL
            </p>
            <div className="mb-5 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-white/75">
              <Kbd k="W A S D" v="移动" />
              <Kbd k="鼠标" v="视角" />
              <Kbd k="空格" v="跳跃 / 上浮" />
              <Kbd k="Shift" v="冲刺" />
              <Kbd k="Ctrl / C" v="下潜 / 下降" />
              <Kbd k="F" v="切换飞行" />
              <Kbd k="左键" v="破坏方块" />
              <Kbd k="右键" v="放置方块" />
              <Kbd k="1-9" v="选择物品" />
              <Kbd k="滚轮" v="切换物品" />
            </div>
            <p className="mb-5 text-center text-xs leading-relaxed text-white/50">
              你正站在环带内表面。抬头可见对侧环带横亘天穹，
              <span className="text-cyan-300">247 座聚变堆</span> 如星点亮其上。
              探索群系、挖掘 <span className="text-sky-300">钛矿</span> 与
              <span className="text-sky-300"> Ti-C-7842 合金</span>，建造你的环带家园。
            </p>
            <button
              onClick={handleStart}
              className="w-full rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 font-mono text-sm font-bold text-black transition hover:from-amber-400 hover:to-orange-400"
            >
              ▶ 进入世界
            </button>
            <p className="mt-3 text-center text-[10px] text-white/40">
              点击屏幕锁定鼠标 · ESC 释放鼠标
            </p>
          </div>
        </div>
      )}

      {/* 暂停提示（已进入但释放了鼠标） */}
      {locked === false && showHelp === false && (
        <div
          className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={handleStart}
        >
          <div className="rounded-xl border border-white/10 bg-black/70 px-8 py-4 text-center font-mono text-sm text-white/80">
            已暂停 — 点击继续
          </div>
        </div>
      )}
    </div>
  );
}

function Kbd({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-white/90">
        {k}
      </span>
      <span className="text-white/55">{v}</span>
    </div>
  );
}
