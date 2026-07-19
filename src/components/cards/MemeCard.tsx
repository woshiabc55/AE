import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Flame, Loader2, Check, BookOpen } from 'lucide-react'
import type { Meme } from '@/types'
import { GlowCard } from '@/components/common/GlowCard'
import { NeonButton } from '@/components/common/NeonButton'
import { ProgressBar } from '@/components/common/ProgressBar'
import { api } from '@/api/client'
import { useAppStore } from '@/store/useAppStore'

export function MemeCard({ meme, index = 0 }: { meme: Meme; index?: number }) {
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const pushToast = useAppStore((s) => s.pushToast)

  const handleScrape = async () => {
    if (status === 'running') return
    setStatus('running')
    pushToast(`已加入抓取队列：${meme.name}`, 'info')
    try {
      await api.createScrapeTask('meme', meme.id)
      setTimeout(() => {
        setStatus('done')
        pushToast(`${meme.name} 抓取完成`, 'success')
      }, 1500)
    } catch {
      setStatus('idle')
      pushToast(`抓取失败：${meme.name}`, 'error')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
    >
      <GlowCard glow="pink" className="group h-full flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-14 h-14 rounded-2xl grid place-items-center bg-gradient-to-br from-neon-pink/20 to-neon-violet/10 border border-neon-pink/30 text-3xl group-hover:scale-110 group-hover:rotate-6 transition-transform">
            {meme.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-base text-neon-pink truncate">{meme.name}</h3>
            <div className="flex items-center gap-2 mt-1 text-[11px]">
              <span className="px-1.5 py-0.5 rounded bg-neon-violet/15 text-neon-violet border border-neon-violet/30 font-mono">
                {meme.era}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <Flame className="w-3 h-3 text-neon-orange" />
                <span className="font-mono text-neon-orange">{meme.hot}</span>
              </span>
            </div>
          </div>
        </div>

        <div>
          <p
            className={`text-xs text-zinc-300 leading-relaxed ${
              expanded ? '' : 'line-clamp-2'
            }`}
          >
            {meme.meaning}
          </p>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-[11px] text-neon-cyan hover:underline mt-1 inline-flex items-center gap-1"
          >
            <BookOpen className="w-3 h-3" />
            {expanded ? '收起' : '展开详情'}
          </button>
        </div>

        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-2 text-[11px] border-t border-white/5 pt-2"
          >
            <div>
              <span className="text-zinc-500">出处：</span>
              <span className="text-zinc-300">{meme.origin}</span>
            </div>
            <div>
              <span className="text-zinc-500">示例：</span>
              <span className="text-neon-green/90 italic">"{meme.example}"</span>
            </div>
          </motion.div>
        )}

        <ProgressBar value={meme.hot} color="pink" size="xs" className="mt-auto" />

        <NeonButton
          size="sm"
          variant="pink"
          onClick={handleScrape}
          disabled={status === 'running'}
          className="w-full"
        >
          {status === 'done' ? (
            <>
              <Check className="w-3.5 h-3.5" /> 已抓取
            </>
          ) : status === 'running' ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> 抓取中
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" /> 抓取此梗
            </>
          )}
        </NeonButton>
      </GlowCard>
    </motion.div>
  )
}
