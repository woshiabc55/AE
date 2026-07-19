import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { TerminalLine } from '@/types'
import { cn } from '@/lib/utils'

const lineClass = {
  cmd: 'text-neon-cyan',
  out: 'text-zinc-300',
  err: 'text-neon-pink',
  info: 'text-zinc-500',
}

const linePrefix = {
  cmd: '$ ',
  out: '  ',
  err: '✗ ',
  info: '▸ ',
}

interface OutputPaneProps {
  lines: TerminalLine[]
  running?: boolean
}

export function OutputPane({ lines, running = false }: OutputPaneProps) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [lines, running])

  return (
    <div className="relative rounded-xl overflow-hidden bg-ink-900/90 border border-neon-green/10">
      {/* 顶部窗口栏 */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5 bg-ink-900/80">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full bg-neon-pink/80" />
          <span className="w-3 h-3 rounded-full bg-neon-yellow/80" />
          <span className="w-3 h-3 rounded-full bg-neon-green/80" />
        </div>
        <div className="flex-1 text-center text-[11px] font-mono text-zinc-500">
          {running ? '执行中…' : '就绪'}
        </div>
        <div className="text-[10px] font-mono text-zinc-600">{lines.length} 行</div>
      </div>

      {/* 输出区域 */}
      <div
        ref={ref}
        className="terminal-text text-[13px] leading-relaxed p-4 h-[420px] md:h-[520px] overflow-y-auto"
      >
        <AnimatePresence initial={false}>
          {lines.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn('whitespace-pre-wrap break-all', lineClass[line.type])}
            >
              <span className="text-zinc-600 select-none">{linePrefix[line.type]}</span>
              {line.text}
            </motion.div>
          ))}
        </AnimatePresence>
        {running && (
          <div className="inline-flex items-center gap-1 text-neon-green mt-1">
            <span className="cursor-blink" />
          </div>
        )}
      </div>
    </div>
  )
}
