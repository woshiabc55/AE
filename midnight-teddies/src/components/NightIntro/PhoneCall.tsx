import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPhoneCall } from "@/data/phoneCalls";
import { audio } from "@/audio/AudioEngine";
import { useGameStore } from "@/store/useGameStore";
import { formatHour } from "@/utils/format";

export default function PhoneCall({ night }: { night: number }) {
  const navigate = useNavigate();
  const call = getPhoneCall(night);
  const setPhase = useGameStore((s) => s.setPhase);

  const [lineIdx, setLineIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [done, setDone] = useState(false);
  const skipRef = useRef(false);

  useEffect(() => {
    audio.init();
    audio.startStatic(0.04);
    return () => audio.stopStatic();
  }, []);

  useEffect(() => {
    if (!call) {
      setDone(true);
      return;
    }
    if (lineIdx >= call.lines.length) {
      setDone(true);
      return;
    }
    const full = call.lines[lineIdx];
    let i = 0;
    setTyped("");
    const speed = 28;
    const timer = window.setInterval(() => {
      i++;
      setTyped(full.slice(0, i));
      if (i % 2 === 0) audio.click();
      if (i >= full.length || skipRef.current) {
        window.clearInterval(timer);
        setTyped(full);
        // 等待用户继续，或自动延时进入下一句
        window.setTimeout(() => {
          if (skipRef.current) return;
          setLineIdx((v) => v + 1);
        }, 1400);
      }
    }, speed);
    return () => window.clearInterval(timer);
  }, [lineIdx, call]);

  const skip = (): void => {
    if (!call) {
      beginNight();
      return;
    }
    if (lineIdx < call.lines.length) {
      skipRef.current = true;
      setLineIdx(call.lines.length);
      setDone(true);
    } else {
      beginNight();
    }
  };

  const beginNight = (): void => {
    audio.stopStatic();
    audio.monitorDown();
    setPhase("playing");
  };

  useEffect(() => {
    if (done && call && lineIdx >= call.lines.length) {
      // 显示开始按钮
    }
  }, [done, call, lineIdx]);

  return (
    <div
      className="fixed inset-0 bg-ink flex flex-col items-center justify-center px-6 cursor-pointer"
      onClick={skip}
    >
      <div className="noise-overlay" />
      <div className="vignette" />

      {/* 顶部夜晚标题 */}
      <div className="absolute top-10 text-center">
        <div className="font-horror text-5xl md:text-6xl text-blood text-flicker">
          Night {night}
        </div>
        <div className="font-term text-amber text-lg tracking-[0.4em] mt-2">
          第 {night} 夜 · 12 AM
        </div>
      </div>

      {/* 电话男头像 */}
      <div className="mb-6 relative">
        <div className="w-24 h-24 rounded-full border-2 border-blood/50 bg-black/60 flex items-center justify-center animate-flicker">
          <span className="font-term text-4xl text-blood">☎</span>
        </div>
        <div className="absolute -inset-2 rounded-full border border-amber/20 animate-breathe" />
      </div>

      {/* 打字机台词 */}
      <div className="max-w-2xl w-full min-h-[140px] bg-black/50 border border-blood/20 px-6 py-4 backdrop-blur-sm">
        {call ? (
          <p className="font-sans text-snow/90 text-base md:text-lg leading-relaxed cursor-blink">
            {typed}
          </p>
        ) : (
          <p className="font-term text-snow/50 text-center text-lg">
            （今晚没有电话。只有沉默。）
          </p>
        )}
      </div>

      {call && lineIdx >= call.lines.length && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            beginNight();
          }}
          className="btn-horror mt-8 px-8 py-3 font-sans font-bold text-amber tracking-wider"
        >
          开始值班 ▶
        </button>
      )}

      <p className="absolute bottom-8 font-term text-snow/40 text-xs tracking-widest animate-pulse">
        点击任意处跳过 · CLICK TO SKIP
      </p>
      <div className="absolute bottom-3 right-4 font-term text-snow/20 text-xs">
        {formatHour(0)}
      </div>
    </div>
  );
}
