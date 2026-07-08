import { forwardRef, useState } from "react";
import { Sparkles, ArrowUp, Square, Wand2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AI_SUGGESTIONS } from "@/engine/aiGenerator";
import { useUIStore } from "@/store/useUIStore";

interface Props {
  onGenerate: (prompt: string) => void;
  onStop: () => void;
}

const AIBar = forwardRef<HTMLInputElement, Props>(({ onGenerate, onStop }, ref) => {
  const [value, setValue] = useState("");
  const [showSuggest, setShowSuggest] = useState(true);
  const busy = useUIStore((s) => s.aiBusy);
  const progress = useUIStore((s) => s.aiProgress);

  const submit = () => {
    const v = value.trim();
    if (!v || busy) return;
    setShowSuggest(false);
    onGenerate(v);
    setValue("");
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {showSuggest && !busy && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute bottom-full left-0 right-0 mb-2 flex flex-wrap gap-1.5"
          >
            {AI_SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setValue(s);
                  setShowSuggest(false);
                }}
                className="flex items-center gap-1.5 rounded-full border border-ai/30 bg-ai/5 px-2.5 py-1 text-[11px] text-ai/90 hover:bg-ai/15 transition-colors"
              >
                <Wand2 size={11} />
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`flex items-end gap-2 rounded-xl border bg-elevated/90 px-3 py-2 backdrop-blur-md transition-all ${
          busy
            ? "border-ai/60 shadow-glow-ai"
            : "border-edge-strong focus-within:border-ai/50 focus-within:shadow-glow-ai"
        }`}
      >
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
            busy ? "bg-ai/20 text-ai animate-pulse-glow" : "bg-ai/15 text-ai"
          }`}
        >
          <Sparkles size={16} />
        </span>

        <div className="flex-1">
          <input
            ref={ref}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setShowSuggest(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={
              busy ? progress || "AI 正在生成蓝图…" : "描述你想构建的流程，AI 自动生成蓝图…"
            }
            disabled={busy}
            className="w-full bg-transparent py-1.5 text-[13px] text-ink-primary placeholder:text-ink-muted outline-none disabled:opacity-70"
          />
        </div>

        {busy ? (
          <button
            onClick={onStop}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ai/20 text-ai hover:bg-ai/30 transition-colors"
            title="停止"
          >
            <Square size={14} />
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={!value.trim()}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ai text-base hover:shadow-glow-ai disabled:opacity-30 disabled:hover:shadow-none transition-all"
            title="生成"
          >
            <ArrowUp size={16} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  );
});

AIBar.displayName = "AIBar";
export default AIBar;
