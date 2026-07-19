import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Flame, Gamepad2, Loader2, Check } from 'lucide-react'
import type { Game } from '@/types'
import { GlowCard } from '@/components/common/GlowCard'
import { NeonButton } from '@/components/common/NeonButton'
import { ProgressBar } from '@/components/common/ProgressBar'
import { api } from '@/api/client'
import { useAppStore } from '@/store/useAppStore'

export function GameCard({ game, index = 0 }: { game: Game; index?: number }) {
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const pushToast = useAppStore((s) => s.pushToast)

  const handleScrape = async () => {
    if (status === 'running') return
    setStatus('running')
    pushToast(`已加入抓取队列：${game.name}`, 'info')
    try {
      await api.createScrapeTask('game', game.id)
      setTimeout(() => {
        setStatus('done')
        pushToast(`${game.name} 抓取完成`, 'success')
      }, 1800)
    } catch {
      setStatus('idle')
      pushToast(`抓取失败：${game.name}`, 'error')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
    >
      <GlowCard glow="cyan" className="p-0 overflow-hidden group h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={game.cover}
            alt={game.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            {game.category.slice(0, 2).map((c) => (
              <span
                key={c}
                className="text-[10px] px-1.5 py-0.5 rounded bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30 backdrop-blur-sm"
              >
                {c}
              </span>
            ))}
          </div>
          {status === 'done' && (
            <div className="absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-neon-green/20 text-neon-green border border-neon-green/50">
              <Check className="w-3 h-3" /> 已抓取
            </div>
          )}
          {status === 'running' && (
            <div className="absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-neon-yellow/20 text-neon-yellow border border-neon-yellow/50">
              <Loader2 className="w-3 h-3 animate-spin" /> 抓取中
            </div>
          )}
          <div className="absolute bottom-2 left-3 right-3">
            <h3 className="font-display font-bold text-lg text-white drop-shadow-lg truncate">
              {game.name}
            </h3>
            {game.alias && (
              <p className="text-[11px] text-zinc-300 font-mono truncate">{game.alias}</p>
            )}
          </div>
        </div>

        <div className="p-3 flex flex-col gap-2 flex-1">
          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2 flex-1">{game.desc}</p>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <Flame className="w-3 h-3 text-neon-orange" /> 热度
              </span>
              <span className="font-mono text-neon-orange">{game.hot}</span>
            </div>
            <ProgressBar value={game.hot} color="orange" size="xs" />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1 text-[10px] text-zinc-500">
              <Gamepad2 className="w-3 h-3" />
              {game.platform.join(' · ')}
            </div>
            <NeonButton
              size="sm"
              variant="cyan"
              onClick={handleScrape}
              disabled={status === 'running'}
            >
              {status === 'done' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> 完成
                </>
              ) : status === 'running' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> 抓取中
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" /> 抓取
                </>
              )}
            </NeonButton>
          </div>
        </div>
      </GlowCard>
    </motion.div>
  )
}
