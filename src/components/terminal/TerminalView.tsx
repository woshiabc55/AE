import { useEffect, useState } from 'react'
import { Trash2, Loader2, Circle } from 'lucide-react'
import { CliTabs } from './CliTabs'
import { CommandInput } from './CommandInput'
import { OutputPane } from './OutputPane'
import { NeonButton } from '@/components/common/NeonButton'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/api/client'
import type { CliName, TerminalLine } from '@/types'

interface TerminalViewProps {
  compact?: boolean
}

export function TerminalView({ compact = false }: TerminalViewProps) {
  const activeCli = useAppStore((s) => s.activeCli)
  const setActiveCli = useAppStore((s) => s.setActiveCli)
  const cliStatus = useAppStore((s) => s.cliStatus)
  const histories = useAppStore((s) => s.histories)
  const appendHistory = useAppStore((s) => s.appendHistory)
  const clearHistory = useAppStore((s) => s.clearHistory)
  const pendingCommand = useAppStore((s) => s.pendingCommand)
  const consumePendingCommand = useAppStore((s) => s.consumePendingCommand)
  const pushToast = useAppStore((s) => s.pushToast)

  const [running, setRunning] = useState(false)

  const handleSubmit = async (command: string) => {
    const cli = activeCli
    const cmdLine: TerminalLine = {
      id: `cmd_${Date.now()}`,
      text: `${cli} ${command.replace(new RegExp(`^${cli}\\s*`), '')}`,
      type: 'cmd',
    }
    appendHistory(cli, cmdLine)

    setRunning(true)
    try {
      const { sessionId } = await api.runCli(cli, command)
      let buffer = ''
      const bufLineId = `out_${Date.now()}`
      const flushBuffer = () => {
        if (buffer) {
          appendHistory(cli, { id: bufLineId, text: buffer, type: 'out' })
          buffer = ''
        }
      }
      const unsubscribe = api.subscribeCliStream(sessionId, {
        onData: (text) => {
          buffer += text
          // 简单按行 flush
          const lines = buffer.split('\n')
          if (lines.length > 1) {
            buffer = lines.pop() || ''
            lines.forEach((l, i) => {
              if (l || i < lines.length) {
                appendHistory(cli, {
                  id: `out_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
                  text: l,
                  type: 'out',
                })
              }
            })
          }
        },
        onEnd: (status) => {
          flushBuffer()
          appendHistory(cli, {
            id: `end_${Date.now()}`,
            text: status === 'done' ? '✓ 执行完成' : '✗ 执行失败',
            type: status === 'done' ? 'info' : 'err',
          })
          setRunning(false)
          pushToast(
            status === 'done' ? `${cli} 命令执行完成` : `${cli} 命令执行失败`,
            status === 'done' ? 'success' : 'error',
          )
        },
      })
      return unsubscribe
    } catch (e) {
      appendHistory(cli, {
        id: `err_${Date.now()}`,
        text: (e as Error).message,
        type: 'err',
      })
      setRunning(false)
      pushToast(`CLI 调用失败：${(e as Error).message}`, 'error')
    }
  }

  // 自动消费 pendingCommand（在 Terminal 页面）
  useEffect(() => {
    if (pendingCommand && pendingCommand.cli === activeCli) {
      // CommandInput 内部会消费并填充
    }
  }, [pendingCommand, activeCli])

  const injected =
    pendingCommand && pendingCommand.cli === activeCli
      ? { command: pendingCommand.command, ts: pendingCommand.ts }
      : null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <CliTabs
          active={activeCli}
          onChange={(c) => !running && setActiveCli(c)}
          statusMap={
            cliStatus
              ? {
                  qwen: cliStatus.qwen.status,
                  qoder: cliStatus.qoder.status,
                  trae: cliStatus.trae.status,
                }
              : undefined
          }
        />
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono">
            {running ? (
              <>
                <Loader2 className="w-3 h-3 text-neon-yellow animate-spin" />
                <span className="text-neon-yellow">RUNNING</span>
              </>
            ) : (
              <>
                <Circle className="w-2.5 h-2.5 text-neon-green fill-neon-green" />
                <span className="text-neon-green">READY</span>
              </>
            )}
          </span>
          <NeonButton
            size="sm"
            variant="ghost"
            onClick={() => clearHistory(activeCli)}
            disabled={running}
          >
            <Trash2 className="w-3.5 h-3.5" />
            清空
          </NeonButton>
        </div>
      </div>

      <OutputPane lines={histories[activeCli]} running={running} />

      {!compact && (
        <CommandInput
          cli={activeCli}
          onSubmit={handleSubmit}
          onClear={() => clearHistory(activeCli)}
          injected={injected}
          onConsumeInjected={consumePendingCommand}
        />
      )}
    </div>
  )
}
