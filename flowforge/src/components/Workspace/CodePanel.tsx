import { useMemo, useState } from "react";
import { Copy, Check, FileCode2, Sparkles, Lock } from "lucide-react";
import CodeEditor from "@/components/common/CodeEditor";
import { useBlueprintStore } from "@/store/useBlueprintStore";
import { generateCode } from "@/engine/codeSync";

export default function CodePanel() {
  const nodes = useBlueprintStore((s) => s.nodes);
  const edges = useBlueprintStore((s) => s.edges);
  const code = useMemo(() => generateCode(nodes, edges), [nodes, edges]);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex h-full flex-col bg-panel">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-edge px-3">
        <FileCode2 size={14} className="text-brand" />
        <span className="font-mono text-[12px] text-ink-secondary">main.js</span>
        <span className="flex items-center gap-1 rounded-full border border-ai/30 bg-ai/5 px-1.5 py-0.5 text-[10px] text-ai">
          <Sparkles size={9} />
          自动生成
        </span>
        <span className="flex items-center gap-1 text-[10px] text-ink-muted">
          <Lock size={10} />
          只读
        </span>
        <button
          onClick={copy}
          className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-ink-secondary hover:bg-elevated hover:text-ink-primary transition-colors"
        >
          {copied ? (
            <>
              <Check size={12} className="text-cat-variable" />
              已复制
            </>
          ) : (
            <>
              <Copy size={12} />
              复制
            </>
          )}
        </button>
      </div>
      <div className="flex-1 overflow-hidden px-1 py-1">
        <CodeEditor value={code} readOnly />
      </div>
    </div>
  );
}
