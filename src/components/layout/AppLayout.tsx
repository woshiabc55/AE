import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Users, Award } from 'lucide-react';
import { TopBar, SideNav } from './TopBar';
import { cn } from '@/lib/utils';

const MOBILE_NAV = [
  { to: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
  { to: '/courses', label: '课程', icon: BookOpen },
  { to: '/community', label: '社区', icon: Users },
  { to: '/profile', label: '我的', icon: Award },
];

export function AppLayout() {
  return (
    <div className="min-h-screen bg-paper">
      <TopBar />
      <div className="mx-auto flex w-full max-w-[1400px] gap-6 px-4 sm:px-6 lg:px-10">
        <SideNav />
        <main className="min-w-0 flex-1 py-6 pb-24 lg:pb-6">
          <Outlet />
        </main>
      </div>

      {/* 移动端底部导航 */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-ink-900/[0.07] bg-ivory-100/95 backdrop-blur-md">
        <div className="flex items-center justify-around h-16 px-2">
          {MOBILE_NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 text-[11px] font-medium transition-colors',
                  isActive ? 'text-amber-600' : 'text-ink-500',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <n.icon size={20} className={isActive ? 'text-amber-600' : 'text-ink-400'} />
                  {n.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
