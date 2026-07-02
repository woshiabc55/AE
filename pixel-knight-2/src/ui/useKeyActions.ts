// 共享键盘快捷键 hook：挂载窗口监听，按键 → 动作映射
import { useEffect } from "react";

/** 按键映射表：code → 回调。组件卸载时自动解绑。 */
export function useKeyActions(map: Record<string, () => void>, deps: unknown[] = []) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const fn = map[e.code];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
