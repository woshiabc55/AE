import { useEffect, useRef, useState } from 'react'
import { Send, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react'
import { NeonButton } from '@/components/common/NeonButton'
import type { CliName } from '@/types'
import { cn } from '@/lib/utils'

interface CommandInputProps {
  cli: CliName
  onSubmit: (command: string) => void
  onClear?: () => void
  injected?: { command: string; ts: number } | null
  onConsumeInjected?: () => void
}

const presets: Record<CliName, string[]> = {
  qwen: [
    'qwen code complete --file src/App.tsx',
    'qwen debug --repo . --trace error.log',
    'qwen review --pr 42 --rules style,security',
    'qwen sql optimize --query "SELECT * FROM users"',
  ],
  qoder: [
    'qoder test gen --target src/utils --coverage 80',
    'qoder perf analyze --profile cpu.prof',
    'qoder deps audit --fix',
    'qoder scaffold --template react-express-ts --name demo',
  ],
  trae: [
    'trae refactor --smell all --apply',
    'trae docs api --format openapi',
    'trae security audit --owasp top10',
    'trae git commit --conventional --emoji',
  ],
}

export function CommandInput({
  cli,
  onSubmit,
  onClear,
  injected,
  onConsumeInjected,
}: CommandInputProps) {
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [showPresets, setShowPresets] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (injected) {
      setValue(injected.command)
      onConsumeInjected?.()
      inputRef.current?.focus()
    }
  }, [injected, onConsumeInjected])

  const submit = () => {
    const cmd = value.trim()
    if (!cmd) return
    onSubmit(cmd)
    setHistory((h) => [cmd, ...h].slice(0, 50))
    setHistoryIdx(-1)
    setValue('')
    setShowPresets(false)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length === 0) return
      const next = Math.min(historyIdx + 1, history.length - 1)
      setHistoryIdx(next)
      setValue(history[next] || '')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = Math.max(historyIdx - 1, -1)
      setHistoryIdx(next)
      setValue(next === -1 ? '' : history[next] || '')
    } else if (e.key === 'Tab') {
      e.preventDefault()
      setShowPresets((v) => !v)
    }
  }

  const cliColor = {
    qwen: 'text-neon-green',
    qoder: 'text-neon-cyan',
    trae: 'text-neon-violet',
  }[cli]

  return (
    <div className="relative">
      {showPresets && (
        <div className="absolute bottom-full mb-2 left-0 right-0 glass-card rounded-xl p-2 z-10 max-h-60 overflow-y-auto">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-1 px-1">
            命令模板 · {cli}
          </p>
          {presets[cli].map((p) => (
            <button
              key={p}
              onClick={() => {
                setValue(p)
                setShowPresets(false)
                inputRef.current?.focus()
              }}
              className="w-full text-left px-2 py-1.5 rounded text-xs font-mono text-zinc-300 hover:bg-neon-green/10 hover:text-neon-green"
            >
              <span className="text-zinc-600">$</span> {p}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-ink-900/80 border border-neon-green/20 focus-within:border-neon-green/60 focus-within:shadow-neon-green transition-all">
        <span className={cn('font-mono text-sm font-bold', cliColor)}>
          {cli} ❯
        </span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          placeholder={`输入 ${cli} 命令…（Tab 调出模板，↑↓ 历史）`}
          className="flex-1 bg-transparent outline-none font-mono text-sm text-zinc-100 placeholder:text-zinc-600"
        />
        <button
          onClick={() => setHistoryIdx((i) => Math.min(i + 1, history.length - 1))}
          disabled={history.length === 0}
          className="text-zinc-600 hover:text-zinc-300 disabled:opacity-30"
          title="上一条"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <button
          onClick={() => setHistoryIdx((i) => Math.max(i - 1, -1))}
          disabled={history.length === 0}
          className="text-zinc-600 hover:text-zinc-300 disabled:opacity-30"
          title="下一条"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        {onClear && (
          <button
            onClick={onClear}
            className="text-zinc-600 hover:text-neon-pink"
            title="清空"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
        <NeonButton size="sm" variant="green" onClick={submit} disabled={!value.trim()}>
          <Send className="w-3.5 h-3.5" />
          执行
        </NeonButton>
      </div>
    </div>
  )
}
