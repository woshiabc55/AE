// AI 接入配置 React Hook —— 同步 localStorage 与组件状态

import { useCallback, useEffect, useState } from "react";
import { type AIConfig, DEFAULT_CONFIG, loadConfig, saveConfig } from "@/ai/client";

export function useAIConfig() {
  const [config, setConfig] = useState<AIConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    setConfig(loadConfig());
  }, []);

  const update = useCallback((patch: Partial<AIConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      saveConfig(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    saveConfig(DEFAULT_CONFIG);
    setConfig(DEFAULT_CONFIG);
  }, []);

  return { config, update, reset };
}
