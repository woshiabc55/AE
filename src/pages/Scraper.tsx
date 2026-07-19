import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Play,
  Terminal,
  XCircle,
} from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { GlowCard } from '@/components/common/GlowCard'
import { NeonButton } from '@/components/common/NeonButton'
import { ProgressBar } from '@/components/common/ProgressBar'
import { AutoScroll } from '@/components/common/Toast'
import { api } from '@/api/client'
import { useAppStore } from '@/store/useAppStore'
import type { ScrapeTask } from '@/types'
import { cn } from '@/lib/utils'

const statusMap = {
  pending: { label: '等待', color: 'text-zinc-400', bg: 'bg-zinc-500/20 border-zinc-400/30', icon: Clock },
  running: { label: '进行中', color: 'text-neon-yellow', bg: 'bg-neon-yellow/20 border-neon-yellow/40', icon: Loader2 },
  done: { label: '完成', color: 'text-neon-green', bg: 'bg-neon-green/20 border-neon-green/40', icon: CheckCircle2 },
  failed: { label: '失败', color: 'text-neon-pink', bg: 'bg-neon-pink/20 border-neon-pink/40', icon: XCircle },
}

export function Scraper() {
  const [tasks, setTasks] = useState<ScrapeTask[]>([])
  const [logs, setLogs] = useState<{ taskId: string; line: string }[]>([])
  const pushToast = useAppStore((s) => s.pushToast)

  const refresh = () => {
    api.listScrapeTasks().then(setTasks).catch(() => {})
  }

  useEffect(() => {
    refresh()
    const unsubscribe = api.subscribeScrape({
      onInit: (t) => setTasks(t),
      onUpdate: (task) => {
        setTasks((prev) => {
          const idx = prev.findIndex((p) => p.id === task.id)
          if (idx >= 0) {
            const next = [...prev]
            next[idx] = task
            return next
          }
          return [task, ...prev]
        })
      },
      onLog: (payload) => {
        setLogs((l) => [...l.slice(-200), payload])
      },
    })
    return unsubscribe
  }, [])

  const handleExport = (format: 'json' | 'md') => {
    const blob = new Blob(
      [
        format === 'json'
          ? JSON.stringify(tasks, null, 2)
          : tasks
              .map(
                (t) =>
                  `## ${t.target} (${t.type})\n- 状态: ${statusMap[t.status].label}\n- 进度: ${t.progress}%\n- 创建: ${new Date(t.createdAt).toLocaleString('zh-CN')}\n\n\`\`\`\n${t.log.join('\n')}\n\`\`\``,
              )
              .join('\n\n'),
      ],
      { type: format === 'json' ? 'application/json' : 'text/markdown' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scrape-tasks.${format}`
    a.click()
    URL.revokeObjectURL(url)
    pushToast(`已导出 ${tasks.length} 条任务为 ${format.toUpperCase()}`, 'success')
  }

  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'done').length
  const running = tasks.filter((t) => t.status === 'running').length

  return (
    <PageShell
      title="抓取中心"
      subtitle={`${total} 个任务 · ${done} 完成 · ${running} 进行中`}
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-zinc-100 inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-neon-orange" />
              任务队列
            </h3>
            <div className="flex items-center gap-2">
              <NeonButton size="sm" variant="ghost" onClick={refresh}>
                刷新
              </NeonButton>
              <NeonButton size="sm" variant="green" onClick={() => handleExport('json')}>
                <Download className="w-3.5 h-3.5" /> JSON
              </NeonButton>
              <NeonButton size="sm" variant="cyan" onClick={() => handleExport('md')}>
                <Download className="w-3.5 h-3.5" /> MD
              </NeonButton>
            </div>
          </div>

          <AnimatePresence>
            {tasks.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <GlowCard glow="orange" className="text-center py-12">
                  <Play className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                  <p className="text-zinc-400">还没有抓取任务</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    前往 <a href="/games" className="text-neon-cyan hover:underline">游戏库</a> 或{' '}
                    <a href="/memes" className="text-neon-pink hover:underline">热梗词典</a> 触发抓取
                  </p>
                </GlowCard>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            {tasks.map((t, i) => {
              const s = statusMap[t.status]
              const SIcon = s.icon
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <GlowCard glow={t.status === 'done' ? 'green' : t.status === 'running' ? 'orange' : 'none'}>
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-xl grid place-items-center border',
                          s.bg,
                          s.color,
                        )}
                      >
                        <SIcon className={cn('w-4 h-4', t.status === 'running' && 'animate-spin')} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-100 truncate">{t.target}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-ink-700/80 border border-white/10 text-zinc-400 uppercase">
                            {t.type}
                          </span>
                        </div>
                        <div className="mt-1.5">
                          <ProgressBar
                            value={t.progress}
                            color={t.status === 'done' ? 'green' : t.status === 'failed' ? 'pink' : 'orange'}
                            size="xs"
                            showLabel
                            label={t.status === 'done' ? '已完成' : t.status === 'running' ? '进行中' : '等待中'}
                          />
                        </div>
                      </div>
                      <div className="text-right text-[10px] font-mono text-zinc-500 shrink-0">
                        <div>{new Date(t.createdAt).toLocaleTimeString('zh-CN', { hour12: false })}</div>
                        <div className="mt-1">{t.log.length} 行日志</div>
                      </div>
                    </div>
                  </GlowCard>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* 日志面板 */}
        <div>
          <GlowCard glow="green" className="!p-0 overflow-hidden sticky top-20">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-ink-900/80">
              <Terminal className="w-4 h-4 text-neon-green" />
              <h3 className="font-display font-bold text-zinc-100 text-sm">实时日志</h3>
              <span className="ml-auto text-[10px] font-mono text-zinc-500">{logs.length} 行</span>
            </div>
            <AutoScroll className="terminal-text text-[12px] p-3 h-[600px] bg-ink-900/60">
              {logs.length === 0 ? (
                <div className="text-zinc-600 text-center py-8 text-xs">
                  等待抓取任务触发…
                </div>
              ) : (
                logs.map((l, i) => {
                  const line = l.line
                  const isError = line.includes('[ERROR]')
                  const isWarn = line.includes('[WARN]')
                  return (
                    <div
                      key={i}
                      className={cn(
                        'whitespace-pre-wrap break-all leading-relaxed',
                        isError ? 'text-neon-pink' : isWarn ? 'text-neon-yellow' : 'text-zinc-300',
                      )}
                    >
                      {line}
                    </div>
                  )
                })
              )}
            </AutoScroll>
          </GlowCard>
        </div>
      </div>
    </PageShell>
  )
}
