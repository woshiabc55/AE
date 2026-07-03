// 轻量桥接 —— 由 GameCanvas 写入当前 Game 实例，供菜单调用 resume/restart 等
import type { Game } from "@/game/Game";

export const gameBridge: { current: Game | null } = { current: null };
