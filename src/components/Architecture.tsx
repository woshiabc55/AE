import { useState } from "react";
import { PixelButton } from "./PixelButton";
import { useGameStore } from "@/store/useGameStore";

// 软件框架设计图：可视化展示项目分层架构与模块依赖
//
// 项目栈：React 18 + TypeScript + Vite + TailwindCSS + Three.js + Zustand
// 渲染：2渲3 像素管线（低分辨率 WebGL → 最近邻放大 + CSS 扫描线/暗角）
// 数据：可序列化 schema（为联机模式预留 WebSocket 同步）

type Layer = {
  id: string;
  name: string;
  code: string;
  accent: "tac" | "alpha" | "bravo" | "gold" | "warn";
  desc: string;
  modules: { name: string; path: string; role: string }[];
};

const LAYERS: Layer[] = [
  {
    id: "ui",
    name: "表现层 · UI Components",
    code: "UI LAYER",
    accent: "tac",
    desc: "React 组件树，纯展示与交互，不持有游戏状态",
    modules: [
      { name: "MainMenu", path: "components/MainMenu.tsx", role: "主菜单 / 模块入口" },
      { name: "ModeSelect", path: "components/ModeSelect.tsx", role: "模式 + 战区选择" },
      { name: "OperatorSelect", path: "components/OperatorSelect.tsx", role: "干员选择" },
      { name: "Inventory", path: "components/Inventory.tsx", role: "武器仓库" },
      { name: "Gunsmith", path: "components/Gunsmith.tsx", role: "枪匠改装（配件）" },
      { name: "Operations", path: "components/Operations.tsx", role: "行动任务面板" },
      { name: "Shop", path: "components/Shop.tsx", role: "商城（皮肤/特效）" },
      { name: "Architecture", path: "components/Architecture.tsx", role: "框架设计图" },
      { name: "GameCanvas", path: "components/GameCanvas.tsx", role: "游戏画布挂载" },
      { name: "HUD", path: "components/HUD.tsx", role: "战斗 HUD" },
      { name: "Minimap", path: "components/Minimap.tsx", role: "战术雷达" },
      { name: "ResultScreen", path: "components/ResultScreen.tsx", role: "对局结算" },
      { name: "SettingsPanel", path: "components/SettingsPanel.tsx", role: "设置面板" },
    ],
  },
  {
    id: "state",
    name: "状态层 · Store",
    code: "STATE LAYER",
    accent: "alpha",
    desc: "Zustand 单一 store，UI ↔ 游戏循环的桥梁",
    modules: [
      { name: "useGameStore", path: "store/useGameStore.ts", role: "全局游戏状态 + actions" },
      { name: "GameState", path: "store/useGameStore.ts", role: "场景路由状态机" },
      { name: "MatchInfo", path: "store/useGameStore.ts", role: "对局实时快照" },
    ],
  },
  {
    id: "game",
    name: "游戏逻辑层 · Game Engine",
    code: "GAME LOGIC",
    accent: "gold",
    desc: "Three.js 驱动的游戏循环，纯 TS 类，无 React 依赖",
    modules: [
      { name: "GameScene", path: "game/GameScene.ts", role: "主循环 / 装配 / 同步 store" },
      { name: "World", path: "game/World.ts", role: "地图几何 / 雾 / 光照 / 物资" },
      { name: "Player", path: "game/Player.ts", role: "玩家移动 / 视角 / 碰撞" },
      { name: "Weapon", path: "game/Weapon.ts", role: "武器 / 后坐力 / 晃动 / 皮肤" },
      { name: "Bot", path: "game/Bot.ts", role: "AI 干员 / 遮挡透视" },
      { name: "BotManager", path: "game/BotManager.ts", role: "Bot 池 / 遮挡射线" },
      { name: "MatchManager", path: "game/MatchManager.ts", role: "回合 / 票券 / 占领" },
      { name: "Targets", path: "game/Targets.ts", role: "靶场靶标系统" },
      { name: "Input", path: "game/Input.ts", role: "键鼠 / 指针锁输入" },
    ],
  },
  {
    id: "data",
    name: "数据层 · Definitions & Persistence",
    code: "DATA LAYER",
    accent: "warn",
    desc: "静态定义 + 可序列化档案，为联机同步预留",
    modules: [
      { name: "operators", path: "game/operators.ts", role: "干员 / 武器库定义" },
      { name: "modes", path: "game/modes.ts", role: "游戏模式定义" },
      { name: "maps", path: "game/maps.ts", role: "战场地图定义" },
      { name: "attachments", path: "game/attachments.ts", role: "枪匠配件定义" },
      { name: "operations", path: "game/operations.ts", role: "行动任务定义" },
      { name: "skins", path: "game/skins.ts", role: "皮肤 / 特效定义" },
      { name: "inventory", path: "lib/inventory.ts", role: "玩家档案（可序列化）" },
      { name: "storage", path: "lib/storage.ts", role: "localStorage 持久化" },
    ],
  },
  {
    id: "render",
    name: "渲染层 · Renderer",
    code: "RENDER LAYER",
    accent: "bravo",
    desc: "2渲3 像素管线：低分辨率 WebGL → 最近邻放大",
    modules: [
      { name: "RendererCore", path: "game/RendererCore.ts", role: "低分 WebGL + 像素放大" },
      { name: "textures", path: "game/textures.ts", role: "程序化 Canvas 贴图" },
    ],
  },
];

const ACCENT: Record<string, { border: string; text: string; bg: string; dot: string }> = {
  tac: { border: "border-tac-500", text: "text-tac-400", bg: "bg-tac-500/10", dot: "bg-tac-500" },
  alpha: { border: "border-alpha-500", text: "text-alpha-400", bg: "bg-alpha-500/10", dot: "bg-alpha-500" },
  gold: { border: "border-gold-500", text: "text-gold", bg: "bg-gold-500/10", dot: "bg-gold-500" },
  warn: { border: "border-warn-500", text: "text-warn-500", bg: "bg-warn-500/10", dot: "bg-warn-500" },
  bravo: { border: "border-bravo-500", text: "text-bravo-400", bg: "bg-bravo-500/10", dot: "bg-bravo-500" },
};

export function Architecture() {
  const goTo = useGameStore((s) => s.goTo);
  const [active, setActive] = useState<string>("ui");

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />

      <div className="relative z-10 w-[min(98vw,1080px)] max-h-[94vh] flex flex-col animate-fade-in">
        {/* 标题 */}
        <div className="flex items-end justify-between mb-4 border-b-2 border-void-600 pb-3">
          <div>
            <h2 className="font-pixel text-lg md:text-xl text-tac-400 text-glow-tac">
              软件框架设计图
            </h2>
            <p className="font-term text-lg text-tac-400/50">ARCHITECTURE · 五层分层架构</p>
          </div>
          <div className="text-right font-pixel text-[9px] text-tac-400/50 leading-relaxed">
            <div>React 18 · TS · Vite</div>
            <div>Three.js · Zustand · Tailwind</div>
            <div className="text-tac-400/40">2渲3 像素管线 · 可序列化 schema</div>
          </div>
        </div>

        {/* 数据流向示意 */}
        <div className="mb-4 border-2 border-void-600 bg-void-800/50 p-3">
          <div className="font-pixel text-[9px] text-tac-400/60 mb-2">数据流向 · DATA FLOW</div>
          <div className="flex items-center gap-2 flex-wrap font-pixel text-[9px]">
            <span className="px-2 py-1 border border-tac-500 text-tac-400 bg-tac-500/10">UI 交互</span>
            <span className="text-tac-400/40">→</span>
            <span className="px-2 py-1 border border-alpha-500 text-alpha-400 bg-alpha-500/10">Store</span>
            <span className="text-tac-400/40">→</span>
            <span className="px-2 py-1 border border-gold-500 text-gold bg-gold-500/10">GameScene</span>
            <span className="text-tac-400/40">→</span>
            <span className="px-2 py-1 border border-warn-500 text-warn-500 bg-warn-500/10">Data/Profile</span>
            <span className="text-tac-400/40">→</span>
            <span className="px-2 py-1 border border-bravo-500 text-bravo-400 bg-bravo-500/10">Renderer</span>
            <span className="text-tac-400/40">→</span>
            <span className="px-2 py-1 border border-tac-500 text-tac-400 bg-tac-500/10">HUD 反馈</span>
          </div>
          <div className="font-term text-sm text-tac-400/50 mt-2">
            游戏循环每帧把内部状态快照同步到 Zustand，React 订阅触发 HUD 重渲染；UI 操作经 store actions 改变 GameState 路由。
          </div>
        </div>

        {/* 层级标签 */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {LAYERS.map((l) => {
            const a = ACCENT[l.accent];
            const isActive = active === l.id;
            return (
              <button
                key={l.id}
                onClick={() => setActive(l.id)}
                className={`font-pixel text-[10px] px-3 py-2 border-2 transition-all ${isActive ? `${a.border} ${a.text} ${a.bg}` : "border-void-600 text-tac-400/50 hover:text-tac-400"}`}
              >
                <span className={`inline-block h-2 w-2 mr-1.5 align-middle ${a.dot}`} />
                {l.name.split(" · ")[0]}
              </button>
            );
          })}
        </div>

        {/* 当前层详情 */}
        <div className="flex-1 overflow-y-auto pr-1">
          {LAYERS.map((l) => {
            if (l.id !== active) return null;
            const a = ACCENT[l.accent];
            return (
              <div key={l.id} className={`border-2 ${a.border} ${a.bg} p-3 animate-fade-in`}>
                <div className="flex items-baseline justify-between mb-2">
                  <div className={`font-pixel text-xs ${a.text}`}>{l.name}</div>
                  <div className="font-pixel text-[9px] text-tac-400/40">{l.code}</div>
                </div>
                <p className="font-term text-sm text-tac-400/70 mb-3">{l.desc}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {l.modules.map((m) => (
                    <div key={m.name} className="border border-void-600 bg-void-800/60 p-2 flex items-center gap-2">
                      <div className={`h-2 w-2 ${a.dot} flex-shrink-0`} />
                      <div className="flex-1 min-w-0">
                        <div className="font-pixel text-[10px] text-tac-400">{m.name}</div>
                        <div className="font-term text-xs text-tac-400/50 truncate">{m.path}</div>
                      </div>
                      <div className="font-term text-xs text-tac-400/60 text-right max-w-[50%]">
                        {m.role}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部说明 + 返回 */}
        <div className="mt-3 flex items-center justify-between border-t-2 border-void-600 pt-3">
          <div className="font-term text-sm text-tac-400/50">
            <span className="text-tac-400">设计原则</span>：表现层无状态 · 游戏层无 React · 数据层可序列化 · 渲染层独立可替换
          </div>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>
            返回
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
