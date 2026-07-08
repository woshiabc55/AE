import { useEffect } from "react";
import { useUIStore } from "@/store/useUIStore";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

/** 全局提示组件：监听 useUIStore.toast 自动消失 */
export function Toast() {
  const toast = useUIStore((s) => s.toast);
  const clearToast = useUIStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => clearToast(), 3000);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  // 简单语义判断：包含"失败/错误"显示警告色
  const isError = /失败|错误|不足|请先/.test(toast);
  const Icon = isError ? AlertCircle : toast.includes("成功") ? CheckCircle2 : Info;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div
        className={`glass-panel rounded-full pl-3 pr-2 py-1.5 flex items-center gap-2 ${
          isError ? "border-magenta/40" : "border-cyan/40"
        }`}
        style={{
          boxShadow: isError
            ? "0 0 16px rgba(255, 46, 136, 0.3), 0 8px 32px rgba(0, 0, 0, 0.5)"
            : "0 0 16px rgba(0, 217, 255, 0.3), 0 8px 32px rgba(0, 0, 0, 0.5)",
        }}
      >
        <Icon className={`w-3.5 h-3.5 ${isError ? "text-magenta" : "text-cyan"}`} />
        <span className="text-xs text-ink-50">{toast}</span>
        <button
          onClick={clearToast}
          className="ml-1 p-0.5 rounded-full hover:bg-cyan/10 text-ink-300 hover:text-ink-50"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
