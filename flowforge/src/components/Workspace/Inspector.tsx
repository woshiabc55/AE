import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, AlignLeft } from "lucide-react";
import { useBlueprintStore } from "@/store/useBlueprintStore";
import { useUIStore } from "@/store/useUIStore";
import { CATEGORY_META, type ParamDef } from "@/types";
import { getNodeIcon } from "@/components/nodes/nodeIcons";

export default function Inspector() {
  const open = useUIStore((s) => s.inspectorOpen);
  const setInspector = useUIStore((s) => s.setInspector);
  const nodes = useBlueprintStore((s) => s.nodes);
  const selectedId = useBlueprintStore((s) => s.selectedId);
  const updateNodeParams = useBlueprintStore((s) => s.updateNodeParams);
  const updateNodeLabel = useBlueprintStore((s) => s.updateNodeLabel);
  const removeSelected = useBlueprintStore((s) => s.removeSelected);

  const node = nodes.find((n) => n.id === selectedId);
  const meta = node ? CATEGORY_META[node.data.category] : null;
  const Icon = node ? getNodeIcon(node.data.icon) : null;

  return (
    <AnimatePresence>
      {open && node && meta && Icon && (
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-3 top-3 z-20 w-[248px] rounded-xl border border-edge-strong bg-elevated/95 shadow-node backdrop-blur-md"
        >
          <div
            className="flex items-center gap-2 border-b border-edge px-3 py-2.5"
            style={{ background: `linear-gradient(90deg, ${meta.color}22, transparent 80%)` }}
          >
            <span
              className="grid h-7 w-7 place-items-center rounded-md"
              style={{ background: `${meta.color}22`, color: meta.color }}
            >
              <Icon size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                {meta.label}
              </div>
              <input
                value={node.data.label}
                onChange={(e) => updateNodeLabel(node.id, e.target.value)}
                className="w-full bg-transparent font-display text-[14px] font-semibold text-ink-primary outline-none"
              />
            </div>
            <button
              onClick={() => setInspector(false)}
              className="text-ink-muted hover:text-ink-primary transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <div className="max-h-[calc(100vh-260px)] overflow-y-auto p-3 space-y-3">
            {node.data.params && Object.keys(node.data.params).length > 0 ? (
              Object.entries(node.data.params).map(([key, value]) => (
                <ParamField
                  key={key}
                  paramKey={key}
                  value={value}
                  onChange={(v) => updateNodeParams(node.id, { [key]: v })}
                />
              ))
            ) : (
              <div className="flex items-center gap-1.5 py-3 text-[12px] text-ink-muted">
                <AlignLeft size={13} />
                该节点无可配置参数
              </div>
            )}
          </div>

          <div className="border-t border-edge p-2.5">
            <button
              onClick={removeSelected}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-cat-event/30 bg-cat-event/10 py-1.5 text-[12px] font-medium text-cat-event hover:bg-cat-event/20 transition-colors"
            >
              <Trash2 size={13} />
              删除节点
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ParamField({
  paramKey,
  value,
  onChange,
}: {
  paramKey: string;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const label = paramKey.replace(/_/g, " ");
  const isLong = String(value ?? "").length > 24 || paramKey === "expression" || paramKey === "prompt" || paramKey === "schema";

  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium text-ink-secondary">
        {label}
      </span>
      {isLong ? (
        <textarea
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-md border border-edge bg-base/60 px-2 py-1.5 font-mono text-[12px] text-ink-primary outline-none focus:border-brand/60"
        />
      ) : typeof value === "boolean" ? (
        <button
          onClick={() => onChange(!value)}
          className={`flex h-7 w-full items-center rounded-md border border-edge px-2 text-[12px] ${
            value ? "text-cat-variable" : "text-ink-muted"
          }`}
        >
          {value ? "true" : "false"}
        </button>
      ) : typeof value === "number" ? (
        <input
          type="number"
          value={Number(value ?? 0)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full rounded-md border border-edge bg-base/60 px-2 py-1.5 text-[12px] text-ink-primary outline-none focus:border-brand/60"
        />
      ) : (
        <input
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border border-edge bg-base/60 px-2 py-1.5 text-[12px] text-ink-primary outline-none focus:border-brand/60"
        />
      )}
    </label>
  );
}

export type { ParamDef };
