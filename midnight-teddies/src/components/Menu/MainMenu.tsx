import { useNavigate } from "react-router-dom";
import { audio } from "@/audio/AudioEngine";
import { useSaveStore } from "@/store/useSaveStore";
import MenuBackground from "./MenuBackground";
import { TOTAL_NIGHTS } from "@/data/nights";

export default function MainMenu() {
  const navigate = useNavigate();
  const record = useSaveStore((s) => s.record);

  const start = (night: number): void => {
    audio.init();
    audio.click();
    navigate(`/night/${night}`);
  };

  const hasProgress = record.highestNight > 1 || record.nightsCompleted.length > 0;

  return (
    <div className="fixed inset-0 bg-ink overflow-hidden">
      <MenuBackground />

      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        <div className="text-center mb-12">
          <h1 className="font-horror text-7xl md:text-8xl text-blood text-flicker tracking-wider leading-none">
            Midnight
          </h1>
          <h1 className="font-horror text-7xl md:text-8xl text-blood text-flicker tracking-wider leading-none mt-1">
            Teddies
          </h1>
          <p className="font-term text-amber text-xl md:text-2xl tracking-[0.4em] mt-4">
            午夜惊魂 · 玩具熊之夜
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="h-px w-16 bg-blood/40" />
            <span className="font-term text-snow/40 text-xs tracking-widest">
              A FIVE NIGHTS HOMAGE
            </span>
            <span className="h-px w-16 bg-blood/40" />
          </div>
        </div>

        <div className="flex flex-col gap-3 w-72 max-w-[90vw]">
          <MenuButton
            label={hasProgress ? `继续 · 第 ${record.highestNight} 夜` : "开始游戏"}
            sub={hasProgress ? "CONTINUE" : "NEW GAME"}
            onClick={() => start(record.highestNight)}
            primary
          />
          {hasProgress && (
            <MenuButton
              label="重新开始"
              sub="RESTART FROM NIGHT 1"
              onClick={() => start(1)}
            />
          )}
          <MenuButton
            label="自定义夜"
            sub="CUSTOM NIGHT"
            onClick={() => {
              audio.init();
              audio.click();
              navigate("/custom");
            }}
          />
          <MenuButton
            label="玩偶图鉴"
            sub="CHARACTER GALLERY"
            onClick={() => {
              audio.init();
              audio.click();
              navigate("/gallery");
            }}
          />
        </div>

        <p className="absolute bottom-6 font-term text-snow/30 text-xs tracking-widest text-center px-4">
          共 {TOTAL_NIGHTS} 个夜晚 · 撑到清晨 6 点 · 看好你的电力
        </p>
      </div>
    </div>
  );
}

function MenuButton({
  label,
  sub,
  onClick,
  primary = false,
}: {
  label: string;
  sub: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => audio.hover()}
      className={`btn-horror px-5 py-3 text-left group ${primary ? "border-blood" : ""}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-sans font-bold text-base md:text-lg text-amber group-hover:text-white tracking-wide">
          {label}
        </span>
        <span className="font-term text-xs text-blood/70 group-hover:text-blood tracking-widest">
          ▶
        </span>
      </div>
      <div className="font-term text-[10px] text-snow/40 tracking-widest mt-0.5">
        {sub}
      </div>
    </button>
  );
}
