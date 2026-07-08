import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NODE_DEFINITIONS, listByCategory } from "@/engine/nodeRegistry";
import { CATEGORY_META, type NodeCategory } from "@/types";
import { getNodeIcon } from "@/components/nodes/nodeIcons";
import { useUIStore } from "@/store/useUIStore";

const ORDER: NodeCategory[] = ["event", "function", "control", "variable", "ai"];

export default function NodePalette() {
  const open = useUIStore((s) => s.paletteOpen);
  const setOpen = useUIStore((s) => s.setPalette);
  const [q, setQ] = useState("");

  const grouped = useMemo(() => {
    const query = q.trim().toLowerCase();
    return ORDER.map((cat) => ({
      cat,
      items: listByCategory(cat).filter(
        (d) =>
          !query ||
          d.label.toLowerCase().includes(query) ||
          d.description.toLowerCase().includes(query)
      ),
    })).filter((g) => g.items.length > 0);
  }, [q]);

  const onDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData("application/flowforge-node", type);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-3 top-3 z-20 w-[230px] rounded-xl border border-edge-strong bg-elevated/95 shadow-node backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-edge px-3 py-2.5">
            <span className="font-display text-[12px] font-semibold tracking-wider text-ink-secondary">
              节点库
            </span>
            <button
              onClick={() => setOpen(false)}
              className="text-ink-muted hover:text-ink-primary transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <div className="px-2.5 pt-2.5">
            <div className="relative">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="搜索节点…"
                className="w-full rounded-md border border-edge bg-base/60 py-1.5 pl-7 pr-2 text-[12px] text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand/60"
              />
            </div>
          </div>

          <div className="max-h-[calc(100vh-260px)] overflow-y-auto p-2.5 space-y-3">
            {grouped.map(({ cat, items }) => {
              const meta = CATEGORY_META[cat];
              return (
                <div key={cat}>
                  <div className="mb-1.5 flex items-center gap-1.5 px-1">
                    <span
                      className="h-2 w-2 rounded-sm"
                      style={{ background: meta.color }}
                    />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      {meta.label}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {items.map((def) => {
                      const Icon = getNodeIcon(def.icon);
                      return (
                        <div
                          key={def.type}
                          draggable
                          onDragStart={(e) => onDragStart(e, def.type)}
                          className="group flex cursor-grab items-center gap-2 rounded-md border border-transparent bg-base/40 px-2 py-1.5 hover:border-edge-strong hover:bg-base active:cursor-grabbing transition-colors"
                        >
                          <span
                            className="grid h-6 w-6 place-items-center rounded-md shrink-0"
                            style={{ background: `${meta.color}1f`, color: meta.color }}
                          >
                            <Icon size={13} />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[12px] font-medium text-ink-primary truncate">
                              {def.label}
                            </div>
                            <div className="text-[10px] text-ink-muted truncate">
                              {def.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {grouped.length === 0 && (
              <div className="py-6 text-center text-[12px] text-ink-muted">
                无匹配节点
              </div>
            )}
          </div>
          <div className="border-t border-edge px-3 py-2 text-[10px] text-ink-muted">
            拖拽到画布添加节点
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { NODE_DEFINITIONS };
