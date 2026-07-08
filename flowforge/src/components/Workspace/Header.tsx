import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Columns2,
  Code2,
  Workflow,
  Save,
  Play,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import { useUIStore, type LayoutMode } from "@/store/useUIStore";
import Logo from "@/components/common/Logo";

const MODES: { id: LayoutMode; label: string; icon: typeof Columns2 }[] = [
  { id: "split", label: "分屏", icon: Columns2 },
  { id: "code", label: "代码", icon: Code2 },
  { id: "blueprint", label: "蓝图", icon: Workflow },
];

interface Props {
  onSave: () => void;
  onRun: () => void;
  onAIFocus: () => void;
  saving: boolean;
}

export default function Header({ onSave, onRun, onAIFocus, saving }: Props) {
  const navigate = useNavigate();
  const current = useProjectStore((s) => s.current);
  const updateCurrent = useProjectStore((s) => s.updateCurrent);
  const mode = useUIStore((s) => s.mode);
  const setMode = useUIStore((s) => s.setMode);
  const togglePalette = useUIStore((s) => s.togglePalette);
  const dirty = useUIStore((s) => s.dirty);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(current?.name ?? "");

  return (
    <header className="flex h-14 items-center gap-3 border-b border-edge bg-panel/80 px-4 backdrop-blur-md">
      <button
        onClick={() => navigate("/projects")}
        className="grid h-8 w-8 place-items-center rounded-md text-ink-secondary hover:bg-elevated hover:text-ink-primary transition-colors"
        title="返回项目"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="hidden md:block">
        <Logo size={24} />
      </div>

      <div className="mx-1 h-5 w-px bg-edge" />

      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            setEditing(false);
            if (name.trim() && name !== current?.name)
              updateCurrent({ name: name.trim() });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="bg-transparent font-display text-[15px] font-semibold text-ink-primary outline-none border-b border-brand/60 px-0.5"
        />
      ) : (
        <button
          onClick={() => {
            setName(current?.name ?? "");
            setEditing(true);
          }}
          className="font-display text-[15px] font-semibold text-ink-primary hover:text-brand transition-colors truncate max-w-[280px]"
          title="点击重命名"
        >
          {current?.name ?? "未命名"}
        </button>
      )}

      {dirty && (
        <span className="h-1.5 w-1.5 rounded-full bg-ai animate-pulse" title="未保存" />
      )}

      {/* 模式切换 */}
      <div className="ml-2 flex items-center rounded-lg border border-edge bg-base/60 p-0.5">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all ${
                active
                  ? "bg-elevated text-brand shadow-glow"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          );
        })}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={togglePalette}
          className="grid h-8 w-8 place-items-center rounded-md text-ink-secondary hover:bg-elevated hover:text-ink-primary transition-colors"
          title="节点库"
        >
          <LayoutGrid size={16} />
        </button>
        <button
          onClick={onAIFocus}
          className="flex items-center gap-1.5 rounded-md border border-ai/40 bg-ai/10 px-3 py-1.5 text-[12px] font-medium text-ai hover:bg-ai/20 transition-colors"
          title="AI 生成"
        >
          <Sparkles size={14} />
          <span className="hidden sm:inline">AI</span>
        </button>
        <button
          onClick={onRun}
          className="grid h-8 w-8 place-items-center rounded-md text-ink-secondary hover:bg-elevated hover:text-cat-variable transition-colors"
          title="模拟运行"
        >
          <Play size={16} />
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[12px] font-semibold text-base hover:shadow-glow disabled:opacity-60 transition-all"
        >
          <Save size={14} />
          <span className="hidden sm:inline">{saving ? "保存中" : "保存"}</span>
        </button>
      </div>
    </header>
  );
}
