import { useEffect } from "react";
import { AssetFactory } from "@/assets3d/AssetFactory";
import { useUIStore } from "@/store/useUIStore";

export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  const setPreloadProgress = useUIStore((s) => s.setPreloadProgress);
  const setAssetsPreloaded = useUIStore((s) => s.setAssetsPreloaded);

  useEffect(() => {
    let cancelled = false;
    // 分批预生成，更新进度
    const ids = ["teddy", "bunny", "chickie", "foxy"] as const;
    const views = ["stage", "hall", "door", "jumpscare"] as const;
    const tasks: (() => void)[] = [];
    ids.forEach((id) =>
      views.forEach((v) => tasks.push(() => AssetFactory.sprite(id, v))),
    );
    tasks.push(() => AssetFactory.sprite("foxy", "cove"));

    let i = 0;
    const total = tasks.length;

    const run = (): void => {
      if (cancelled) return;
      if (i >= total) {
        setPreloadProgress(1);
        setAssetsPreloaded(true);
        onDone();
        return;
      }
      // 每帧执行 1-2 个任务，避免长时间阻塞主线程
      const batch = 2;
      for (let b = 0; b < batch && i < total; b++) {
        try {
          tasks[i]();
        } catch {
          /* ignore render errors */
        }
        i++;
      }
      setPreloadProgress(i / total);
      requestAnimationFrame(run);
    };
    requestAnimationFrame(run);

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const progress = useUIStore((s) => s.preloadProgress);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink">
      <div className="noise-overlay" />
      <div className="vignette" />
      <h1 className="font-horror text-6xl text-blood text-flicker mb-2 tracking-wider">
        MIDNIGHT TEDDIES
      </h1>
      <p className="font-term text-amber text-lg mb-10 tracking-widest">
        午夜惊魂 · 玩具熊之夜
      </p>
      <div className="w-80 max-w-[80vw]">
        <div className="h-2 border border-blood2 bg-black/60 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blood2 to-blood transition-all duration-200"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <p className="font-term text-snow/70 text-sm mt-2 text-center">
          正在生成玩偶素材... {Math.round(progress * 100)}%
        </p>
      </div>
      <p className="font-term text-snow/30 text-xs mt-12 max-w-md text-center px-4">
        建议佩戴耳机 · 关灯体验 · 本作品致敬 Five Nights at Freddy&apos;s
      </p>
    </div>
  );
}
