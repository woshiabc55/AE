import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Info, XCircle, X } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const iconMap = {
  success: <CheckCircle2 className="w-4 h-4 text-neon-green" />,
  error: <XCircle className="w-4 h-4 text-neon-pink" />,
  info: <Info className="w-4 h-4 text-neon-cyan" />,
}

const borderMap = {
  success: 'border-neon-green/40 shadow-neon-green',
  error: 'border-neon-pink/40 shadow-neon-pink',
  info: 'border-neon-cyan/40 shadow-neon-cyan',
}

export function ToastStack() {
  const { toasts, dismissToast } = useAppStore()
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            className={cn(
              'glass-card pointer-events-auto rounded-xl border px-4 py-3 min-w-[240px] max-w-[360px]',
              'flex items-start gap-2 text-sm',
              borderMap[t.type],
            )}
          >
            <div className="mt-0.5">{iconMap[t.type]}</div>
            <div className="flex-1 text-zinc-100">{t.text}</div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-zinc-500 hover:text-zinc-200"
              aria-label="关闭"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

// 自动滚动到底部的容器
export function AutoScroll({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }, [children])
  return (
    <div ref={ref} className={cn('overflow-y-auto', className)}>
      {children}
    </div>
  )
}
