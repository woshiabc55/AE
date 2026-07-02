// 章节过渡 / Boss 登场页：哥特衬线大字 + 故事独白 + 开始按钮
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { useKeyActions } from "@/ui/useKeyActions";

export function TransitionIntro({ isBoss }: { isBoss: boolean }) {
  const text = useGameStore((s) => s.transitionText);
  const engine = useEngine();
  const lines = text.split("\n");
  const story = engine.getStoryBeat();

  const begin = () => {
    if (isBoss) useGameStore.getState().setPhase("playing");
    else engine.enterFirstRoom();
  };

  useKeyActions({ Enter: begin, Space: begin }, [isBoss]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-abyss-950/85 backdrop-blur-sm animate-in">
      <div className="flex flex-col items-center gap-6 text-center px-8 max-w-3xl">
        <div
          className={`h-px w-24 ${isBoss ? "bg-blood-500" : "bg-stigmata-300"}`}
          style={{ boxShadow: `0 0 12px ${isBoss ? "#c01828" : "#e8c47a"}` }}
        />
        {isBoss && (
          <p className="font-pixel text-[10px] tracking-[0.4em] text-blood-400 animate-flicker">
            B E W A R E
          </p>
        )}
        <div className="flex flex-col items-center gap-2">
          {lines.map((ln, i) => (
            <h1
              key={i}
              className={`font-gothic ${i === 0 ? "text-5xl md:text-6xl text-stigmata-300" : "text-xl md:text-2xl text-moon/70 italic"}`}
              style={{ textShadow: "0 0 24px rgba(232,196,122,0.35), 2px 2px 0 #05070f" }}
            >
              {ln}
            </h1>
          ))}
        </div>
        {/* 章节故事独白 */}
        {!isBoss && story && (
          <p className="font-gothic italic text-sm md:text-base text-moon/55 leading-loose max-w-xl mt-2">
            {story.intro}
          </p>
        )}
        <div
          className={`h-px w-24 ${isBoss ? "bg-blood-500" : "bg-stigmata-300"}`}
          style={{ boxShadow: `0 0 12px ${isBoss ? "#c01828" : "#e8c47a"}` }}
        />
        <button
          onClick={begin}
          className="group mt-4 px-10 py-3 font-gothic text-lg tracking-[0.3em] text-stigmata-300 border border-stigmata-300/50 hover:bg-stigmata-300/10 hover:border-stigmata-300 transition-all duration-300"
        >
          <span className="inline-block group-hover:translate-x-1 transition-transform">步 入 战 场</span>
        </button>
        <p className="font-term text-[10px] text-moon/40 mt-2">
          A / D 移动 · J 攻击 · Space 跳跃 · Shift 冲刺 · Q E R F V C X Z 技能
        </p>
      </div>
    </div>
  );
}
