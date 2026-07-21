// src/ui/pages/Menu.tsx
import { useUIStore } from '../../store/uiStore';

export function Menu() {
  const goto = useUIStore(s => s.goto);

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-steel-900 grid-bg">
      {/* 背景装甲纹理 */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            'radial-gradient(ellipse at 30% 20%, rgba(156,140,74,0.4) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(124,192,67,0.2) 0%, transparent 50%)',
        }}
      />
      {/* 扫描线 */}
      <div className="absolute inset-0 scanline pointer-events-none" />

      {/* 顶部 */}
      <div className="absolute top-0 left-0 right-0 px-8 py-4 flex justify-between items-center border-b border-steel-500/30">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border-2 border-brass flex items-center justify-center text-stencil text-brass-light text-xl">
            ⚙
          </div>
          <div>
            <div className="text-stencil text-2xl text-bone tracking-widest">战争雷霆</div>
            <div className="text-mono text-xs text-ash tracking-[0.3em]">WAR THUNDER · WEB EDITION</div>
          </div>
        </div>
        <div className="text-mono text-xs text-ash">
          <div>v0.1.0 // BUILD 2026.07</div>
        </div>
      </div>

      {/* 中央主菜单 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <div
            className="text-stencil text-[120px] leading-none tracking-wider text-bone/90"
            style={{ textShadow: '0 0 40px rgba(156,140,74,0.4), 0 4px 0 rgba(0,0,0,0.6)' }}
          >
            战争
          </div>
          <div
            className="text-stencil text-[120px] leading-none tracking-wider text-brass-light -mt-4"
            style={{ textShadow: '0 0 50px rgba(196,179,112,0.6), 0 4px 0 rgba(0,0,0,0.6)' }}
          >
            雷霆
          </div>
          <div className="text-mono text-xs text-ash tracking-[0.5em] mt-4 ml-2">
            ARMOR · BALLISTICS · DAMAGE
          </div>

          <div className="mt-12 flex flex-col gap-3 w-72">
            <button className="btn-mil primary text-lg" onClick={() => goto('hangar')}>
              进入车库 →
            </button>
            <button className="btn-mil" onClick={() => goto('techtree')}>
              研发树
            </button>
            <button className="btn-mil" onClick={() => goto('settings')}>
              设置
            </button>
          </div>
        </div>
      </div>

      {/* 底部说明 */}
      <div className="absolute bottom-0 left-0 right-0 px-8 py-3 border-t border-steel-500/30 flex justify-between text-mono text-xs text-ash">
        <div>OPERATION: POLAND HILLS</div>
        <div className="flex gap-6">
          <span>UNIT COUNT: 6</span>
          <span>MAP SIZE: 800m × 800m</span>
          <span className="text-military">SYSTEM: READY</span>
        </div>
      </div>
    </div>
  );
}
