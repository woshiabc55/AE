// AI 对话面板 —— 与画布沟通的桥梁

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  Settings2,
  Loader2,
  Check,
  AlertTriangle,
  Square,
} from "lucide-react";
import { useAIStore, type AIMessage } from "@/store/useAIStore";
import { useAIConfig } from "./useAIConfig";
import { PixelButton } from "@/components/common/PixelButton";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS = [
  "画一个爱心",
  "生成一只可爱的小猫",
  "用薄荷绿画个圆",
  "清空画布",
  "切换到 48 网格",
  "画个笑脸",
];

export function AIChatPanel() {
  const messages = useAIStore((s) => s.messages);
  const thinking = useAIStore((s) => s.thinking);
  const send = useAIStore((s) => s.send);
  const clear = useAIStore((s) => s.clear);
  const abort = useAIStore((s) => s.abort);
  const [input, setInput] = useState("");
  const [showConfig, setShowConfig] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking]);

  const handleSend = () => {
    if (!input.trim() || thinking) return;
    send(input);
    setInput("");
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-ink-800/95 backdrop-blur-md border-l border-ink-600/60">
      {/* 头部 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-ink-600/60 bg-ink-900/60">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ember-500 to-sun-500 flex items-center justify-center shadow-glow">
              <Bot size={16} className="text-ink-900" />
            </div>
            {thinking && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-mint-400 rounded-full animate-ping" />
            )}
            <span
              className={cn(
                "absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full",
                thinking ? "bg-mint-400" : "bg-ink-500",
              )}
            />
          </div>
          <div>
            <div className="font-pixel text-[10px] text-ember-400 text-glow-ember leading-none">
              AI ASSISTANT
            </div>
            <div className="font-mono text-[10px] text-ink-300 mt-0.5">
              {thinking ? "思考中…" : "在线 · 免费接入"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowConfig((v) => !v)}
            className={cn(
              "p-1.5 rounded-lg transition-colors",
              showConfig
                ? "bg-ember-500/20 text-ember-400"
                : "text-ink-300 hover:bg-ink-700 hover:text-ink-100",
            )}
            title="AI 接入设置"
          >
            <Settings2 size={14} />
          </button>
          <button
            onClick={clear}
            className="p-1.5 rounded-lg text-ink-300 hover:bg-ink-700 hover:text-ink-100 transition-colors"
            title="清空对话"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* 配置面板 */}
      {showConfig && <AIConfigPanel />}

      {/* 消息列表 */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-auto px-3 py-4 space-y-3 bg-bead-grid"
      >
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>

      {/* 快捷指令 */}
      <div className="px-3 py-2 border-t border-ink-600/60 bg-ink-900/40">
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles size={11} className="text-sun-500" />
          <span className="text-[10px] text-ink-300 font-mono uppercase tracking-wider">
            快捷指令
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              disabled={thinking}
              onClick={() => send(p)}
              className="px-2 py-1 rounded-md bg-ink-700 hover:bg-ember-500/20 hover:border-ember-500/50 border border-ink-600 text-[11px] font-mono text-ink-200 hover:text-ember-400 transition-all disabled:opacity-40"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 输入区 */}
      <div className="p-3 border-t border-ink-600/60 bg-ink-900/60">
        <div className="relative flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={2}
            placeholder="告诉 AI 你想画什么…（Enter 发送，Shift+Enter 换行）"
            className="flex-1 resize-none bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 pr-2 text-sm font-mono text-ink-100 placeholder:text-ink-400 focus:outline-none focus:border-ember-500 focus:ring-1 focus:ring-ember-500/30 min-h-[44px] max-h-32"
            disabled={thinking}
          />
          {thinking ? (
            <PixelButton
              variant="danger"
              size="sm"
              className="!px-3 h-[44px]"
              onClick={abort}
            >
              <Square size={14} />
            </PixelButton>
          ) : (
            <PixelButton
              variant="primary"
              size="sm"
              className="!px-3 h-[44px]"
              onClick={handleSend}
              disabled={!input.trim()}
            >
              <Send size={14} />
            </PixelButton>
          )}
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message: m }: { message: AIMessage }) {
  const isUser = m.role === "user";
  return (
    <div className={cn("flex animate-fade-in", isUser ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[88%] flex flex-col", isUser ? "items-end" : "items-start")}>
        {/* 头像标签 */}
        <div className="flex items-center gap-1.5 mb-1 px-1">
          {isUser ? (
            <span className="text-[9px] font-mono text-ink-400">你</span>
          ) : (
            <span className="text-[9px] font-mono text-ember-400 flex items-center gap-1">
              <Bot size={10} /> AI
            </span>
          )}
        </div>

        {/* 气泡 */}
        <div
          className={cn(
            "rounded-xl px-3 py-2 text-sm font-mono leading-relaxed break-words",
            isUser
              ? "bg-mint-500/15 border border-mint-500/40 text-ink-100 rounded-tr-sm"
              : m.error
                ? "bg-red-900/30 border border-red-700/50 text-red-200 rounded-tl-sm"
                : "bg-ink-700/80 border border-ink-600 text-ink-100 rounded-tl-sm",
          )}
        >
          {m.pending ? (
            <span className="flex items-center gap-2 text-ink-300">
              <Loader2 size={13} className="animate-spin" />
              正在思考…
            </span>
          ) : (
            m.content
          )}
        </div>

        {/* 动作执行徽章 */}
        {m.actions && m.actions.length > 0 && (
          <div className="mt-1.5 space-y-1 w-full">
            {m.actions.map((a, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono border",
                  a.result.ok
                    ? "bg-ember-500/10 border-ember-500/30 text-ember-400"
                    : "bg-red-900/20 border-red-700/40 text-red-300",
                )}
              >
                {a.result.ok ? (
                  <Check size={11} className="flex-shrink-0" />
                ) : (
                  <AlertTriangle size={11} className="flex-shrink-0" />
                )}
                <span className="font-bold">{a.action.tool}</span>
                <span className="text-ink-400">·</span>
                <span className="truncate">{a.result.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** AI 接入设置面板 */
function AIConfigPanel() {
  const { config, update, reset } = useAIConfig();
  return (
    <div className="px-4 py-3 border-b border-ink-600/60 bg-ink-900/70 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-pixel text-[9px] text-ember-400">AI 接入设置</span>
        <button
          onClick={reset}
          className="text-[10px] font-mono text-ink-400 hover:text-ember-400 transition-colors"
        >
          恢复默认
        </button>
      </div>
      <label className="flex items-center gap-2 text-[11px] font-mono text-ink-200 cursor-pointer">
        <input
          type="checkbox"
          checked={config.useCustom}
          onChange={(e) => update({ useCustom: e.target.checked })}
          className="accent-ember-500"
        />
        使用自定义 OpenAI 兼容端点（否则走免费 Pollinations）
      </label>
      {config.useCustom && (
        <div className="space-y-2">
          <div>
            <label className="text-[10px] text-ink-400 font-mono">文本端点 URL</label>
            <input
              value={config.textEndpoint}
              onChange={(e) => update({ textEndpoint: e.target.value })}
              className="w-full bg-ink-800 border border-ink-600 rounded px-2 py-1 text-[11px] font-mono text-ink-100 focus:outline-none focus:border-ember-500"
            />
          </div>
          <div>
            <label className="text-[10px] text-ink-400 font-mono">图像端点 URL</label>
            <input
              value={config.imageEndpoint}
              onChange={(e) => update({ imageEndpoint: e.target.value })}
              className="w-full bg-ink-800 border border-ink-600 rounded px-2 py-1 text-[11px] font-mono text-ink-100 focus:outline-none focus:border-ember-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-ink-400 font-mono">模型</label>
              <input
                value={config.model}
                onChange={(e) => update({ model: e.target.value })}
                className="w-full bg-ink-800 border border-ink-600 rounded px-2 py-1 text-[11px] font-mono text-ink-100 focus:outline-none focus:border-ember-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-ink-400 font-mono">API Key</label>
              <input
                type="password"
                value={config.apiKey}
                onChange={(e) => update({ apiKey: e.target.value })}
                placeholder="可选"
                className="w-full bg-ink-800 border border-ink-600 rounded px-2 py-1 text-[11px] font-mono text-ink-100 focus:outline-none focus:border-ember-500"
              />
            </div>
          </div>
        </div>
      )}
      {!config.useCustom && (
        <p className="text-[10px] font-mono text-mint-400/80 leading-relaxed">
          当前使用 Pollinations.AI 免费接口，无需 API Key，开箱即用。
        </p>
      )}
    </div>
  );
}
