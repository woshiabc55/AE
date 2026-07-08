import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Users, Award, Flame, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { Avatar } from '@/components/common/Avatar';

const NAV = [
  { to: '/dashboard', label: '学习仪表盘', icon: LayoutDashboard },
  { to: '/courses', label: '课程中心', icon: BookOpen },
  { to: '/community', label: '社区广场', icon: Users },
  { to: '/profile', label: '成就与我的', icon: Award },
];

export function TopBar() {
  const user = useAuthStore((s) => s.user);
  const stats = useProgressStore((s) => s.stats(user?.id ?? ''));

  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/[0.07] bg-ivory-100/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-10">
        <NavLink to="/dashboard" className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-ink-900">
            <span className="font-display text-lg font-bold italic text-amber-500">L</span>
          </div>
          <div className="leading-none">
            <div className="font-display text-lg font-semibold tracking-tight text-ink-900">
              Lingua<span className="text-amber-500">Verse</span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-ink-500">多语境</div>
          </div>
        </NavLink>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-coral-500/10 px-3 py-1.5 text-sm font-semibold text-coral-500">
            <Flame size={15} />
            <span className="tabular-nums">{stats.streak}</span>
            <span className="text-xs font-medium text-coral-500/70">天连击</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-amber-500/12 px-3 py-1.5 text-sm font-semibold text-amber-600">
            <Star size={15} />
            <span className="tabular-nums">{stats.xpTotal}</span>
            <span className="hidden sm:inline text-xs font-medium text-amber-600/70">XP</span>
          </div>
          <NavLink
            to="/profile"
            className="flex items-center gap-2 rounded-full p-0.5 pr-1 hover:bg-ink-900/[0.05] transition-colors"
          >
            <Avatar name={user?.username ?? '?'} color={user?.avatar} size={36} />
          </NavLink>
        </div>
      </div>
    </header>
  );
}

export function SideNav() {
  return (
    <nav className="hidden lg:flex w-56 shrink-0 flex-col gap-1 px-3 py-6">
      <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
        导航
      </div>
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-ink-900 text-ivory-100 shadow-card'
                : 'text-ink-600 hover:bg-ink-900/[0.05] hover:text-ink-900',
            )
          }
        >
          {({ isActive }) => (
            <>
              <n.icon size={18} className={isActive ? 'text-amber-400' : 'text-ink-400 group-hover:text-ink-700'} />
              {n.label}
            </>
          )}
        </NavLink>
      ))}
      <div className="mt-6 rounded-2xl bg-gradient-to-br from-amber-500/10 to-cambridge-500/10 p-4 ring-1 ring-amber-500/15">
        <div className="font-display text-sm font-semibold text-ink-900">每日一句</div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
          “语言是存在的家。”
        </p>
        <p className="mt-1 text-[10px] italic text-ink-400">—— 海德格尔</p>
      </div>
    </nav>
  );
}
