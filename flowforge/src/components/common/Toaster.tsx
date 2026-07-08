import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

export default function Toaster() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 flex flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.type === "success"
              ? CheckCircle2
              : t.type === "error"
              ? AlertTriangle
              : Info;
          const color =
            t.type === "success"
              ? "var(--cat-variable)"
              : t.type === "error"
              ? "var(--cat-event)"
              : "var(--accent)";
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-lg border border-edge-strong bg-elevated/95 px-4 py-2.5 shadow-node backdrop-blur"
            >
              <Icon size={16} style={{ color }} />
              <span className="text-[13px] text-ink-primary">{t.message}</span>
              <button
                onClick={() => dismiss(t.id)}
                className="ml-1 text-ink-muted hover:text-ink-primary transition-colors"
              >
                <X size={13} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
