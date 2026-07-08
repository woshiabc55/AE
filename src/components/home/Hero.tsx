import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowRight, Globe2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useAuthStore } from '@/store/useAuthStore';

const ROTATING = [
  { text: 'Hello, world.', lang: 'English', font: 'font-display' },
  { text: 'こんにちは、世界。', lang: '日本語', font: 'font-jp' },
  { text: '안녕하세요, 세계.', lang: '한국어', font: 'font-kr' },
];

const FLOATING_CHARS = [
  { ch: 'A', x: '8%', y: '18%', size: 72, color: '#2C4A7C', delay: '0s' },
  { ch: 'あ', x: '72%', y: '12%', size: 88, color: '#C5483F', delay: '1.2s' },
  { ch: '가', x: '84%', y: '58%', size: 80, color: '#3D5A80', delay: '2.1s' },
  { ch: 'B', x: '20%', y: '72%', size: 60, color: '#C8956D', delay: '0.6s' },
  { ch: 'ん', x: '58%', y: '82%', size: 66, color: '#7FB069', delay: '1.8s' },
  { ch: '을', x: '38%', y: '38%', size: 54, color: '#8E7CC3', delay: '0.9s' },
];

export function Hero() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % ROTATING.length), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden bg-paper">
      {/* 浮动装饰字符 */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        {FLOATING_CHARS.map((c, i) => (
          <span
            key={i}
            className="absolute font-display font-bold opacity-[0.12] animate-float-slow"
            style={{
              left: c.x, top: c.y, fontSize: c.size, color: c.color,
              animationDelay: c.delay,
            }}
          >
            {c.ch}
          </span>
        ))}
      </div>

      {/* 渐变光晕 */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-amber-500/20 via-cinnabar-500/10 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-cambridge-500/15 to-transparent blur-3xl" />

      <div className="container relative mx-auto max-w-[1280px] px-6 pt-16 pb-20 lg:pt-24 lg:pb-32">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-ink-900/[0.05] px-3.5 py-1.5 text-xs font-medium text-ink-600 ring-1 ring-ink-900/[0.06]">
              <Globe2 size={14} className="text-amber-600" />
              英语 · 日语 · 韩语 — 一站式沉浸学习
            </div>

            <h1 className="animate-fade-up delay-1 mt-6 font-display text-display-xl font-semibold text-ink-900">
              让语言
              <br />
              <span className="text-gradient-amber italic">成为你的</span>
              <br />
              第二母语
            </h1>

            {/* 轮播多语种副标题 */}
            <div className="animate-fade-up delay-2 mt-7 h-16 sm:h-12">
              <div className="relative">
                {ROTATING.map((r, i) => (
                  <p
                    key={i}
                    className={`absolute inset-0 text-lg sm:text-2xl text-ink-600 transition-all duration-700 ${r.font} ${
                      i === idx ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                    }`}
                  >
                    {r.text}{' '}
                    <span className="ml-2 text-xs uppercase tracking-[0.18em] text-ink-400">
                      — {r.lang}
                    </span>
                  </p>
                ))}
              </div>
            </div>

            <div className="animate-fade-up delay-3 mt-9 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate(user ? '/dashboard' : '/login')}>
                {user ? '继续学习' : '免费开始学习'}
                <ArrowRight size={18} />
              </Button>
              <Link
                to="/courses"
                className="inline-flex h-13 items-center gap-2 rounded-[10px] px-6 text-base font-semibold text-ink-700 transition-colors hover:text-ink-900"
              >
                浏览课程
              </Link>
            </div>

            <div className="animate-fade-up delay-4 mt-10 flex items-center gap-6 text-sm text-ink-500">
              <div className="flex -space-x-2">
                {['#C5483F', '#2C4A7C', '#3D5A80', '#8E7CC3'].map((c, i) => (
                  <span key={i} className="h-7 w-7 rounded-full ring-2 ring-ivory-100" style={{ background: c }} />
                ))}
              </div>
              <span>已有 <strong className="text-ink-900">12,800+</strong> 学习者正在精进</span>
            </div>
          </div>

          {/* 右侧视觉：分级塔 */}
          <div className="animate-fade-in delay-3 lg:col-span-5">
            <div className="relative mx-auto max-w-sm">
              <div className="rounded-3xl bg-ivory-50 p-6 shadow-card-hover ring-1 ring-ink-900/[0.06]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">CEFR 分级体系</span>
                  <span className="rounded-full bg-mint-500/15 px-2 py-0.5 text-[10px] font-bold text-mint-500">A1 → C2</span>
                </div>
                <div className="mt-5 space-y-2">
                  {[
                    { lv: 'A1', name: '入门', w: '16%', color: 'bg-cambridge-400' },
                    { lv: 'A2', name: '初级', w: '28%', color: 'bg-cambridge-500' },
                    { lv: 'B1', name: '中级', w: '44%', color: 'bg-cinnabar-500' },
                    { lv: 'B2', name: '中高级', w: '60%', color: 'bg-amber-500' },
                    { lv: 'C1', name: '高级', w: '80%', color: 'bg-violet-500' },
                    { lv: 'C2', name: '精通', w: '100%', color: 'bg-ink-900' },
                  ].map((r) => (
                    <div key={r.lv} className="flex items-center gap-3">
                      <span className="w-8 font-mono text-xs font-bold text-ink-700">{r.lv}</span>
                      <div className="h-7 flex-1 overflow-hidden rounded-md bg-ink-900/[0.05]">
                        <div className={`flex h-full items-center justify-end rounded-md px-2 ${r.color}`}>
                          <span className="text-[10px] font-semibold text-white/90">{r.name}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-ink-900/[0.06] pt-4 text-xs">
                  <span className="text-ink-500">每日推荐课程</span>
                  <span className="font-semibold text-amber-600">3 节 · 约 45 分钟</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
