import { NavLink, useLocation } from 'react-router-dom';
import { Home, UtensilsCrossed, Shirt, MessageCircleHeart, Gamepad2, Store } from 'lucide-react';
import type { ReactNode } from 'react';
import CurrencyBar from './CurrencyBar';
import PetalLayer from './PetalLayer';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/home', label: '店长主页', icon: Home, color: 'text-sakura-500' },
  { to: '/service', label: '接客营业', icon: UtensilsCrossed, color: 'text-honey-500' },
  { to: '/dressing', label: '更衣室', icon: Shirt, color: 'text-berry-500' },
  { to: '/lounge', label: '休息室', icon: MessageCircleHeart, color: 'text-sakura-400' },
  { to: '/games', label: '活动室', icon: Gamepad2, color: 'text-mint-500' },
  { to: '/shop', label: '店铺升级', icon: Store, color: 'text-wood-500' },
];

export default function Layout({ children }: LayoutProps) {
  const loc = useLocation();
  return (
    <div className="relative min-h-screen flex">
      <PetalLayer />
      {/* 侧边栏 */}
      <aside className="hidden md:flex md:flex-col w-56 lg:w-64 shrink-0 p-4 gap-2 relative z-10">
        <div className="panel p-5 mb-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-chubby bg-gradient-to-br from-sakura-300 to-sakura-400 flex items-center justify-center text-2xl shadow-soft">
              🌸
            </div>
            <div>
              <h1 className="font-title font-black text-lg text-sakura-700 leading-tight">樱见咖啡厅</h1>
              <p className="text-[10px] text-sakura-400 tracking-widest">SAKURA MAID CAFÉ</p>
            </div>
          </div>
        </div>
        <nav className="panel p-3 flex flex-col gap-1">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-pill font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-white shadow-soft text-sakura-700'
                      : 'text-wood-600 hover:bg-white/60'
                  }`
                }
              >
                <Icon size={18} className={item.color} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="panel p-4 text-xs text-sakura-400 leading-relaxed mt-auto">
          <p className="font-title text-sakura-500 font-bold mb-1">店长手记</p>
          <p>欢迎回来～今天也要和小女仆们一起努力经营这家樱花街角的咖啡馆哦！</p>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 min-w-0 relative z-10 flex flex-col">
        {/* 顶部状态栏 */}
        <header className="sticky top-0 z-20 px-4 sm:px-6 py-3 backdrop-blur-md bg-white/60 border-b border-white/60">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 md:hidden">
              <span className="text-2xl">🌸</span>
              <span className="font-title font-black text-sakura-700">樱见咖啡厅</span>
            </div>
            <CurrencyBar />
          </div>
          {/* 移动端导航 */}
          <nav className="md:hidden flex gap-1 mt-3 overflow-x-auto pb-1">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const active = loc.pathname === item.to || loc.pathname.startsWith(item.to + '/');
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-pill text-xs font-medium whitespace-nowrap transition-all ${
                    active ? 'bg-white shadow-soft text-sakura-700' : 'text-wood-600 bg-white/40'
                  }`}
                >
                  <Icon size={14} className={item.color} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
