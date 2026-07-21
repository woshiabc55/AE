import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "@/store/useGameStore";
import { useSaveStore } from "@/store/useSaveStore";
import { GameEngine } from "@/engine/GameEngine";
import { audio } from "@/audio/AudioEngine";
import type { AnimatronicId } from "@/types";
import PhoneCall from "@/components/NightIntro/PhoneCall";
import OfficeView from "@/components/Game/OfficeView";
import CameraView from "@/components/Game/CameraView";
import HUD from "@/components/Game/HUD";
import GameOverScreen from "@/components/Game/GameOverScreen";
import { WinScreen } from "@/components/Game/GameOverScreen";

export default function GameScreen({ night }: { night: number }) {
  const navigate = useNavigate();
  const session = useGameStore((s) => s.session);
  const phase = session?.phase;
  const startNight = useGameStore((s) => s.startNight);
  const setPhase = useGameStore((s) => s.setPhase);
  const clearSession = useGameStore((s) => s.clearSession);
  const record = useSaveStore((s) => s.record);
  const isCustom = useGameStore((s) => s.isCustom);
  const engineRef = useRef<GameEngine | null>(null);

  // 初始化会话
  useEffect(() => {
    if (!useGameStore.getState().session) {
      startNight(night);
    }
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 引擎随 phase 启停（仅在 phase 变化时运行）
  useEffect(() => {
    if (phase !== "playing") {
      engineRef.current?.stop();
      return;
    }
    if (!engineRef.current) {
      engineRef.current = new GameEngine({
        onWin: () => {
          setPhase("win");
          engineRef.current?.stop();
        },
        onJumpscare: (_by: AnimatronicId) => {
          setPhase("gameover");
          engineRef.current?.stop();
        },
        onOutage: () => {
          audio.startMusicBox();
        },
        onHourTick: () => {
          // 提示音已在引擎内播放
        },
      });
    }
    engineRef.current.start();
  }, [phase, setPhase]);

  if (!session) {
    return (
      <div className="fixed inset-0 bg-ink flex items-center justify-center font-term text-amber">
        加载中...
      </div>
    );
  }

  // 防止玩家访问未解锁的夜晚
  if (!isCustom && night > record.highestNight && night > 1) {
    return (
      <div className="fixed inset-0 bg-ink flex flex-col items-center justify-center gap-4">
        <p className="font-horror text-blood text-4xl">尚未解锁</p>
        <button
          onClick={() => navigate("/")}
          className="btn-horror px-6 py-2 font-term text-amber"
        >
          返回菜单
        </button>
      </div>
    );
  }

  switch (session.phase) {
    case "nightIntro":
      return <PhoneCall night={night} />;
    case "playing":
      return (
        <div className="fixed inset-0 bg-black overflow-hidden">
          {session.office.monitorUp ? <CameraView /> : <OfficeView />}
          <HUD />
        </div>
      );
    case "win":
      return <WinScreen />;
    case "gameover":
      return <GameOverScreen />;
    default:
      return null;
  }
}
