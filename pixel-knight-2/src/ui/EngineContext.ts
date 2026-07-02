// 引擎实例的 React 上下文：UI 组件通过 useEngine() 获取引擎引用以调用公共 API
import { createContext, useContext } from "react";
import type { GameEngine } from "@/game/GameEngine";

export const EngineContext = createContext<GameEngine | null>(null);

export function useEngine(): GameEngine {
  const e = useContext(EngineContext);
  if (!e) throw new Error("useEngine 必须在 EngineContext.Provider 内使用");
  return e;
}
