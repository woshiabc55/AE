import { PageShell } from '@/components/layout/PageShell'
import { TerminalView } from '@/components/terminal/TerminalView'
import { GlowCard } from '@/components/common/GlowCard'
import { Terminal, BookOpen, Lightbulb } from 'lucide-react'

const tips = [
  { cli: 'qwen', cmd: 'qwen code complete --file src/App.tsx --line 42', desc: '让 qwen 补全指定文件的代码' },
  { cli: 'qoder', cmd: 'qoder test gen --target src/utils --coverage 80', desc: '为 utils 目录生成 80% 覆盖率的测试' },
  { cli: 'trae', cmd: 'trae security audit --owasp top10 --report html', desc: 'trae 进行 OWASP Top 10 安全审计' },
  { cli: 'qwen', cmd: 'qwen review --pr 42 --rules style,security,perf', desc: '对 PR #42 进行多维度审查' },
  { cli: 'qoder', cmd: 'qoder scaffold --template react-express-ts --name demo', desc: '用 qoder 脚手架生成新项目' },
  { cli: 'trae', cmd: 'trae refactor --smell all --apply', desc: 'trae 自动重构所有坏味道代码' },
]

const shortcuts = [
  { key: 'Enter', desc: '执行命令' },
  { key: 'Tab', desc: '展开命令模板' },
  { key: '↑ / ↓', desc: '浏览历史命令' },
  { key: '⌘K', desc: '全局搜索' },
]

export function TerminalPage() {
  return (
    <PageShell
      title="AI 终端"
      subtitle="qwen cli · qoder cli · trae cli 三终端自由切换"
    >
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-3">
          <TerminalView />
        </div>

        <div className="space-y-4">
          <GlowCard glow="cyan">
            <div className="flex items-center gap-2 mb-3">
              <Terminal className="w-4 h-4 text-neon-cyan" />
              <h3 className="font-display font-bold text-zinc-100">快捷键</h3>
            </div>
            <div className="space-y-2">
              {shortcuts.map((s) => (
                <div key={s.key} className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{s.desc}</span>
                  <kbd className="font-mono text-[11px] px-2 py-0.5 rounded bg-ink-700/80 border border-white/10 text-neon-cyan">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          </GlowCard>

          <GlowCard glow="violet">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-neon-violet" />
              <h3 className="font-display font-bold text-zinc-100">命令模板</h3>
            </div>
            <div className="space-y-2">
              {tips.map((t) => (
                <div
                  key={t.cmd}
                  className="p-2 rounded-lg bg-ink-900/60 border border-white/5 hover:border-neon-violet/40 transition-colors"
                >
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neon-violet/15 text-neon-violet border border-neon-violet/30">
                      {t.cli}
                    </span>
                  </div>
                  <code className="text-[11px] font-mono text-neon-green/80 block truncate">
                    $ {t.cmd}
                  </code>
                  <p className="text-[11px] text-zinc-500 mt-1">{t.desc}</p>
                </div>
              ))}
            </div>
          </GlowCard>

          <GlowCard glow="green">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-neon-green" />
              <h3 className="font-display font-bold text-zinc-100">说明</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              若环境未安装对应 CLI，将自动使用内置模拟输出流（带打字机效果），用于演示与体验。
              已安装 CLI 时会真实调用 <code className="font-mono text-neon-green">child_process.spawn</code>。
            </p>
          </GlowCard>
        </div>
      </div>
    </PageShell>
  )
}
