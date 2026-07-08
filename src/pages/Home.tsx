import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { Hero } from '@/components/home/Hero';
import { LanguageShowcase } from '@/components/home/LanguageShowcase';
import { FeatureGrid } from '@/components/home/FeatureGrid';
import { StatsBand } from '@/components/home/StatsBand';
import { CoursePreview } from '@/components/home/CoursePreview';

function PublicNav() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  return (
    <header className="absolute top-0 inset-x-0 z-30">
      <div className="container mx-auto max-w-[1280px] px-6">
        <div className="flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-ink-900">
              <span className="font-display text-lg font-bold italic text-amber-500">L</span>
            </div>
            <div className="leading-none">
              <div className="font-display text-lg font-semibold tracking-tight text-ink-900">
                Lingua<span className="text-amber-500">Verse</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-ink-500">多语境</div>
            </div>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
            <a href="#languages" className="transition-colors hover:text-ink-900">语言</a>
            <a href="#features" className="transition-colors hover:text-ink-900">能力</a>
            <a href="#courses" className="transition-colors hover:text-ink-900">课程</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button size="sm" onClick={() => navigate('/dashboard')}>
                进入学习 <ArrowRight size={16} />
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  登录
                </Button>
                <Button size="sm" onClick={() => navigate('/login')}>
                  免费注册
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function FooterCTA() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  return (
    <section className="bg-ivory-100 pb-24 pt-4">
      <div className="container mx-auto max-w-[1280px] px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 px-8 py-16 text-center sm:px-16 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(200,149,109,0.25),transparent_60%)]" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-display-md font-semibold text-ivory-100">
              今天的第一句话，<span className="italic text-amber-400">从现在开始</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-ink-300">
              注册即享全部课程与互动模块，5 分钟完成定级，立刻进入你的专属学习路径。
            </p>
            <div className="mt-8 flex justify-center">
              <Button size="lg" variant="amber" onClick={() => navigate(user ? '/dashboard' : '/login')}>
                {user ? '回到学习仪表盘' : '立即开启学习之旅'}
                <ArrowRight size={18} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink-900/[0.08] bg-ivory-100 py-10">
      <div className="container mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col items-center justify-between gap-4 text-sm text-ink-500 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900">
              <span className="font-display text-base font-bold italic text-amber-500">L</span>
            </div>
            <span className="font-display font-semibold text-ink-900">LinguaVerse</span>
            <span className="text-xs">· 多语境沉浸式语言学习</span>
          </div>
          <div className="text-xs">© {new Date().getFullYear()} LinguaVerse. 让世界听见你的声音。</div>
        </div>
      </div>
    </footer>
  );
}

export function HomePage() {
  return (
    <div className="min-h-screen bg-paper">
      <PublicNav />
      <Hero />
      <div id="languages">
        <LanguageShowcase />
      </div>
      <div id="features">
        <FeatureGrid />
      </div>
      <StatsBand />
      <div id="courses">
        <CoursePreview />
      </div>
      <FooterCTA />
      <Footer />
    </div>
  );
}
