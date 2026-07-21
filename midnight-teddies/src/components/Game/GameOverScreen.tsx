import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "@/store/useGameStore";
import { useSaveStore } from "@/store/useSaveStore";
import { audio } from "@/audio/AudioEngine";
import { TOTAL_NIGHTS } from "@/data/nights";
import JumpscareOverlay from "./JumpscareOverlay";

export default function GameOverScreen() {
  const navigate = useNavigate();
  const session = useGameStore((s) => s.session);
  const clearSession = useGameStore((s) => s.clearSession);
  const isCustom = useGameStore((s) => s.isCustom);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    audio.stopAll();
    const t = window.setTimeout(() => setRevealed(true), 1900);
    return () => clearTimeout(t);
  }, []);

  if (!session) return null;

  const retry = (): void => {
    audio.click();
    clearSession();
    navigate(0);
  };
  const toMenu = (): void => {
    audio.click();
    clearSession();
    navigate("/");
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center overflow-hidden">
      <JumpscareOverlay />

      <div
        className="absolute inset-0 flex flex-col items-center justify-center z-[101] transition-opacity duration-700"
        style={{ opacity: revealed ? 1 : 0, pointerEvents: revealed ? "auto" : "none" }}
      >
        <h1 className="font-horror text-7xl md:text-9xl text-blood tracking-wider mb-4 animate-flicker">
          GAME OVER
        </h1>
        <p className="font-term text-snow/60 text-xl tracking-widest mb-2">
          你在第 {session.night} 夜{isCustom ? "（自定义）" : ""}被抓住了
        </p>
        <p className="font-term text-ash/80 text-sm tracking-widest mb-10">
          时间停留在 {session.hour === 0 ? "12" : session.hour} AM
        </p>
        <div className="flex gap-4">
          <button
            onClick={retry}
            onMouseEnter={() => audio.hover()}
            className="btn-horror px-8 py-3 font-sans font-bold text-amber tracking-wider"
          >
            重试 ▶
          </button>
          <button
            onClick={toMenu}
            onMouseEnter={() => audio.hover()}
            className="btn-horror px-8 py-3 font-sans font-bold text-snow/70 tracking-wider"
          >
            返回菜单
          </button>
        </div>
      </div>
    </div>
  );
}

export function WinScreen() {
  const navigate = useNavigate();
  const session = useGameStore((s) => s.session);
  const clearSession = useGameStore((s) => s.clearSession);
  const isCustom = useGameStore((s) => s.isCustom);
  const completeNight = useSaveStore((s) => s.completeNight);
  const record = useSaveStore((s) => s.record);

  useEffect(() => {
    audio.stopAll();
    audio.sixOclockChime();
    const t = window.setTimeout(() => audio.cheer(), 2200);
    if (session && !isCustom) {
      void completeNight(session.night);
    }
    return () => clearTimeout(t);
  }, [session, isCustom, completeNight]);

  if (!session) return null;

  const isLast = session.night >= TOTAL_NIGHTS;

  const next = (): void => {
    audio.click();
    clearSession();
    if (isLast || isCustom) navigate("/");
    else navigate(`/night/${session.night + 1}`);
  };
  const toMenu = (): void => {
    audio.click();
    clearSession();
    navigate("/");
  };

  return (
    <div className="fixed inset-0 z-[100] bg-ink flex flex-col items-center justify-center overflow-hidden">
      <div className="noise-overlay" />
      <div className="vignette" />

      <div className="text-center relative z-10">
        <div className="font-horror text-8xl md:text-[10rem] text-amber text-flicker leading-none">
          6 AM
        </div>
        <div className="font-term text-moss text-2xl tracking-[0.5em] mt-2">
          恭喜生还
        </div>
        <div className="font-term text-snow/60 text-lg tracking-widest mt-1">
          你撑过了第 {session.night} 夜
        </div>

        {isLast && !isCustom && (
          <div className="mt-6 font-horror text-blood text-3xl animate-flicker">
            你征服了所有夜晚！
          </div>
        )}
        {isCustom && (
          <div className="mt-6 font-term text-plum text-xl tracking-widest">
            自定义夜 · 通关
          </div>
        )}

        {!isLast && !isCustom && (
          <div className="mt-6 font-term text-amber/70 text-sm tracking-widest">
            下一夜已解锁 · 最高纪录：第 {record.highestNight} 夜
          </div>
        )}
      </div>

      <div className="flex gap-4 mt-12 relative z-10">
        {!isLast && !isCustom && (
          <button
            onClick={next}
            onMouseEnter={() => audio.hover()}
            className="btn-horror px-8 py-3 font-sans font-bold text-amber tracking-wider"
          >
            下一夜 ▶
          </button>
        )}
        <button
          onClick={toMenu}
          onMouseEnter={() => audio.hover()}
          className="btn-horror px-8 py-3 font-sans font-bold text-snow/70 tracking-wider"
        >
          返回菜单
        </button>
      </div>
    </div>
  );
}
