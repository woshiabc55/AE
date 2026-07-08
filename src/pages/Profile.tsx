import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Pencil, Languages, Calendar, Award, Zap } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useAchievementStore } from '@/store/useAchievementStore';
import { LANGUAGE_LIST, LEVELS } from '@/data/languages';
import { ACHIEVEMENTS } from '@/data/achievements';
import { LANG_HEX } from '@/lib/langStyles';
import { Card } from '@/components/common/Card';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { BadgeWall } from '@/components/profile/BadgeWall';
import { StatsChart } from '@/components/profile/StatsChart';
import { Leaderboard } from '@/components/profile/Leaderboard';

export function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { load: loadProgress, stats } = useProgressStore();
  const { unlocked, load: loadAch } = useAchievementStore();

  useEffect(() => {
    if (user) {
      loadProgress(user.id);
      loadAch(user.id);
    }
  }, [user, loadProgress, loadAch]);

  if (!user) return null;
  const s = stats(user.id);
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlocked.some((u) => u.achievementId === a.id)).length;

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="space-y-6">
      {/* 个人信息卡 */}
      <Card className="relative overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-ink-900 via-ink-800 to-ink-900">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(200,149,109,0.3),transparent_50%)]" />
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="rounded-full ring-4 ring-ivory-50">
                <Avatar name={user.username} color={user.avatar} size={80} />
              </div>
              <div className="pb-1">
                <h1 className="font-display text-2xl font-semibold text-ink-900">{user.username}</h1>
                <p className="text-sm text-ink-500">{user.email}</p>
                <div className="mt-1 flex items-center gap-1 text-xs text-ink-400">
                  <Calendar size={12} /> 加入于 {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm"><Pencil size={14} /> 编辑资料</Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut size={14} /> 退出</Button>
            </div>
          </div>

          {/* 数据概览 */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatBox icon={Zap} value={s.xpTotal} label="总经验值" color="#C8956D" />
            <StatBox icon={Award} value={`${unlockedCount}/${ACHIEVEMENTS.length}`} label="成就徽章" color="#8E7CC3" />
            <StatBox icon={Calendar} value={s.streak} label="连续天数" color="#E8826B" />
            <StatBox icon={Languages} value={s.completed} label="完成课时" color="#7FB069" />
          </div>
        </div>
      </Card>

      {/* 学习偏好 */}
      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Languages size={18} className="text-amber-600" />
          <h2 className="font-display text-lg font-semibold text-ink-900">学习偏好</h2>
        </div>
        <p className="text-xs text-ink-500">你的目标语言与定级</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {LANGUAGE_LIST.map((l) => {
            const isTarget = user.targetLanguages.includes(l.code);
            const placement = user.placement?.[l.code];
            return (
              <div
                key={l.code}
                className="rounded-xl p-4 ring-1 transition-all"
                style={{
                  background: isTarget ? `${LANG_HEX[l.code]}0d` : 'rgba(28,27,41,0.02)',
                  boxShadow: isTarget ? `inset 0 0 0 1px ${LANG_HEX[l.code]}40` : 'inset 0 0 0 1px rgba(28,27,41,0.06)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-display text-xl font-bold ${l.code === 'ja' ? 'font-jp' : l.code === 'ko' ? 'font-kr' : ''}`} style={{ color: LANG_HEX[l.code] }}>
                    {l.nativeName}
                  </span>
                  {isTarget ? (
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: LANG_HEX[l.code] }}>
                      {placement ?? 'A1'}
                    </span>
                  ) : (
                    <span className="text-[10px] text-ink-400">未选择</span>
                  )}
                </div>
                <div className="mt-1 text-xs text-ink-500">{l.name}</div>
                {isTarget && placement && (
                  <div className="mt-2 text-[11px] text-ink-500">
                    {LEVELS.find((lv) => lv.code === placement)?.desc}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* 统计 + 排行榜 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <StatsChart />
        <Leaderboard />
      </div>

      {/* 成就徽章墙 */}
      <BadgeWall unlocked={unlocked} />
    </div>
  );
}

function StatBox({ icon: Icon, value, label, color }: { icon: typeof Zap; value: number | string; label: string; color: string }) {
  return (
    <div className="rounded-xl bg-ink-900/[0.03] p-4">
      <Icon size={18} style={{ color }} />
      <div className="mt-2 font-display text-2xl font-bold text-ink-900 tabular-nums">{value}</div>
      <div className="text-[11px] text-ink-500">{label}</div>
    </div>
  );
}
