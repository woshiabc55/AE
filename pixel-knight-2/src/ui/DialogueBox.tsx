// 对话框：像素肖像 + 打字机文本 + 选项分支
// 接收一段对话节点序列，线性推进；末节点选项给予奖励，对话结束回调 onEnd(reward)
import { useEffect, useRef, useState, useCallback } from "react";
import { drawPortrait } from "@/sprites/portraits";
import { useKeyActions } from "@/ui/useKeyActions";
import { sfx } from "@/engine/Audio";
import type { DialogueNode, DialogueReward } from "@/data/npcs";

interface Props {
  nodes: DialogueNode[];
  accentColor: string;
  onEnd: (reward: DialogueReward) => void;
}

export function DialogueBox({ nodes, accentColor, onEnd }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [done, setDone] = useState(false); // 当前节点是否打字完毕
  const [showChoices, setShowChoices] = useState(false);
  const [reply, setReply] = useState<string | null>(null);

  const node = nodes[idx];
  const fullText = reply ?? node?.text ?? "";

  // 打字机效果
  useEffect(() => {
    setTyped("");
    setDone(false);
    setShowChoices(false);
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setTyped(fullText.slice(0, i));
      if (i >= fullText.length) {
        window.clearInterval(id);
        setDone(true);
        if (!reply) setShowChoices(!!node?.choices?.length);
      }
    }, 28);
    return () => window.clearInterval(id);
  }, [idx, reply, fullText, node]);

  // 绘制肖像
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !node) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    drawPortrait(ctx, node.portrait, 0, 0, 4);
  }, [node]);

  const advance = useCallback(() => {
    // 若打字未完成 → 直接显示全文
    if (!done) {
      setTyped(fullText);
      setDone(true);
      if (!reply) setShowChoices(!!node?.choices?.length);
      return;
    }
    // 若正在显示 reply → 回到选项
    if (reply) {
      setReply(null);
      setShowChoices(!!node?.choices?.length);
      return;
    }
    // 若有选项 → 不自动推进（等玩家选）
    if (node?.choices?.length) return;
    // 推进到下一节点，或结束
    if (idx + 1 < nodes.length) {
      setIdx(idx + 1);
    } else {
      onEnd({ kind: "none" });
    }
  }, [done, fullText, reply, node, idx, nodes.length, onEnd]);

  useKeyActions({
    Space: advance,
    Enter: advance,
    Digit1: () => { if (showChoices && node?.choices?.[0]) pickChoice(0); },
    Digit2: () => { if (showChoices && node?.choices?.[1]) pickChoice(1); },
    Digit3: () => { if (showChoices && node?.choices?.[2]) pickChoice(2); },
  }, [done, fullText, reply, node, idx, showChoices]);

  const pickChoice = (choiceIdx: number) => {
    const ch = node?.choices?.[choiceIdx];
    if (!ch) return;
    sfx.play("ui");
    if (ch.reply) {
      setReply(ch.reply);
    } else if (ch.next !== undefined) {
      setIdx(ch.next);
    } else {
      onEnd(ch.reward ?? { kind: "none" });
    }
  };

  if (!node) return null;

  return (
    <div
      className="absolute inset-0 flex items-end justify-center bg-abyss-950/80 backdrop-blur-[2px] pb-[8%] animate-in"
      onClick={advance}
    >
      <div
        className="relative w-[78%] max-w-3xl bg-abyss-900/95 border-2 flex gap-4 p-5"
        style={{ borderColor: `${accentColor}66`, boxShadow: `0 0 24px ${accentColor}33` }}
      >
        {/* 肖像 */}
        <div
          className="shrink-0 border-2 bg-abyss-950"
          style={{ borderColor: accentColor, boxShadow: `0 0 12px ${accentColor}55` }}
        >
          <canvas ref={canvasRef} width={56} height={64} className="block" />
        </div>

        {/* 文本区 */}
        <div className="flex-1 flex flex-col gap-2 min-h-[120px]">
          <div className="flex items-baseline gap-2">
            <span className="font-gothic text-lg" style={{ color: accentColor }}>
              {node.speaker}
            </span>
            {done && !reply && !showChoices && (
              <span className="font-term text-[9px] text-moon/40 animate-flicker">▼</span>
            )}
          </div>
          <p className="font-term text-sm text-moon/90 leading-relaxed min-h-[60px]">
            {typed}
            {!done && <span className="animate-flicker text-stigmata-300">▌</span>}
          </p>

          {/* 选项 */}
          {showChoices && node.choices && (
            <div className="flex flex-col gap-1.5 mt-1">
              {node.choices.map((ch, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); pickChoice(i); }}
                  className="group flex items-center gap-2 px-3 py-1.5 text-left bg-abyss-800 border border-abyss-600 hover:border-stigmata-300/50 hover:bg-abyss-700 transition-all"
                >
                  <span className="font-term text-[10px] text-stigmata-300/70 w-4">{i + 1}.</span>
                  <span className="font-term text-xs text-moon/80 group-hover:text-stigmata-300">{ch.text}</span>
                  {ch.reward && ch.reward.kind !== "none" && (
                    <span className="ml-auto font-term text-[9px] text-halo-400/70">
                      {rewardLabel(ch.reward)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* reply 显示时提示 */}
          {reply && done && (
            <p className="font-term text-[9px] text-moon/40">点击继续…</p>
          )}
        </div>

        {/* 数字键选项提示 */}
        {showChoices && node.choices && (
          <p className="absolute -bottom-6 right-0 font-term text-[9px] text-moon/30">
            按数字键选择 · 空格跳过文字
          </p>
        )}
      </div>
    </div>
  );
}

function rewardLabel(r: DialogueReward): string {
  switch (r.kind) {
    case "heal": return "满血治愈";
    case "shards": return `+${r.amount} 圣痕晶`;
    case "buff": return r.label;
    case "focus": return `+${r.amount} 专注`;
    default: return "";
  }
}
