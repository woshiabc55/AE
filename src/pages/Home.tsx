import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Cpu, Zap, Gamepad2, Flame, Download, Sparkles } from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { TerminalView } from '@/components/terminal/TerminalView'
import { StatCard } from '@/components/cards/StatCard'
import { SkillCard } from '@/components/cards/SkillCard'
import { GameCard } from '@/components/cards/GameCard'
import { MemeCard } from '@/components/cards/MemeCard'
import { NeonButton } from '@/components/common/NeonButton'
import { GlowCard } from '@/components/common/GlowCard'
import { api } from '@/api/client'
import type { Skill, Game, Meme } from '@/types'

export function Home() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [memes, setMemes] = useState<Meme[]>([])

  useEffect(() => {
    api.listSkills().then(setSkills).catch(() => {})
    api.listGames().then(setGames).catch(() => {})
    api.listMemes().then(setMemes).catch(() => {})
  }, [])

  const topSkills = skills.slice(0, 6)
  const hotGames = [...games].sort((a, b) => b.hot - a.hot).slice(0, 3)
  const hotMemes = [...memes].sort((a, b) => b.hot - a.hot).slice(0, 3)

  return (
    <PageShell
      title="AI 终端工坊"
      subtitle="多 CLI 聚合 · 技能卡片化 · 流行文化数据库"
    >
      {/* Hero 区 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <GlowCard glow="green" flow className="xl:col-span-2 !p-0 overflow-hidden">
          <div className="relative p-5">
            <div className="absolute inset-0 bg-grid-glow opacity-30 pointer-events-none" />
            <div className="relative flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neon-green/10 border border-neon-green/30 mb-2">
                  <Sparkles className="w-3 h-3 text-neon-green" />
                  <span className="text-[10px] font-mono text-neon-green uppercase tracking-widest">
                    system ready
                  </span>
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-black leading-tight">
                  <span className="gradient-text">AI Terminal Forge</span>
                </h1>
                <p className="text-sm text-zinc-400 mt-2 max-w-md">
                  一个界面统御 qwen / qoder / trae 三大 CLI，技能卡片化陈列，内置 48 款热门游戏与 65 条网络热梗数据库。
                </p>
              </div>
              <div className="hidden md:flex flex-col gap-2">
                <Link to="/terminal">
                  <NeonButton variant="green" size="md">
                    进入终端 <ArrowRight className="w-4 h-4" />
                  </NeonButton>
                </Link>
                <Link to="/skills">
                  <NeonButton variant="violet" size="md">
                    技能广场 <Zap className="w-4 h-4" />
                  </NeonButton>
                </Link>
              </div>
            </div>
            <TerminalView compact />
          </div>
        </GlowCard>

        <div className="grid grid-cols-2 gap-3">
          <StatCard icon="Cpu" label="CLI 接入" value="3" hint="qwen · qoder · trae" color="green" index={0} />
          <StatCard icon="Zap" label="技能卡片" value={skills.length || '—'} hint="已收录技能数" color="violet" index={1} />
          <StatCard icon="Gamepad2" label="游戏数据" value={games.length || '—'} hint="热门游戏收录" color="cyan" index={2} />
          <StatCard icon="Flame" label="热梗词条" value={memes.length || '—'} hint="网络热梗收录" color="pink" index={3} />
        </div>
      </div>

      {/* 技能卡片墙 */}
      <section className="mb-6">
        <SectionHeader
          title="核心技能卡片"
          icon={<Zap className="w-4 h-4 text-neon-violet" />}
          link="/skills"
          linkText="查看全部"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {topSkills.map((s, i) => (
            <SkillCard key={s.id} skill={s} index={i} />
          ))}
        </div>
      </section>

      {/* 今日推荐 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <SectionHeader
            title="🔥 热门游戏 Top 3"
            icon={<Gamepad2 className="w-4 h-4 text-neon-cyan" />}
            link="/games"
            linkText="游戏库"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {hotGames.map((g, i) => (
              <GameCard key={g.id} game={g} index={i} />
            ))}
          </div>
        </div>
        <div>
          <SectionHeader
            title="🔥 热门梗 Top 3"
            icon={<Flame className="w-4 h-4 text-neon-pink" />}
            link="/memes"
            linkText="热梗词典"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {hotMemes.map((m, i) => (
              <MemeCard key={m.id} meme={m} index={i} />
            ))}
          </div>
        </div>
      </section>

      <div className="mt-6">
        <Link to="/scraper">
          <GlowCard glow="orange" className="flex items-center justify-between gap-4 !p-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-neon-orange/15 border border-neon-orange/40 grid place-items-center text-neon-orange">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-zinc-100">抓取中心</p>
                <p className="text-xs text-zinc-500">查看抓取队列、实时日志、导出数据</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neon-orange" />
          </GlowCard>
        </Link>
      </div>
    </PageShell>
  )
}

function SectionHeader({
  title,
  icon,
  link,
  linkText,
}: {
  title: string
  icon: React.ReactNode
  link: string
  linkText: string
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="font-display text-lg font-bold text-zinc-100 inline-flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <Link to={link}>
        <span className="text-xs text-zinc-400 hover:text-neon-green inline-flex items-center gap-1">
          {linkText} <ArrowRight className="w-3 h-3" />
        </span>
      </Link>
    </div>
  )
}
