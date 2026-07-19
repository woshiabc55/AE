/**
 * CLI 服务层：封装 qwen / qoder / trae CLI 调用
 * 若环境未安装对应 CLI，则回退到内置模拟输出流
 */
import { spawn, execSync, type ChildProcessWithoutNullStreams } from 'child_process'
import { EventEmitter } from 'events'

export type CliName = 'qwen' | 'qoder' | 'trae'

export interface CliSession {
  id: string
  cli: CliName
  command: string
  output: string[]
  status: 'running' | 'done' | 'failed'
  process?: ChildProcessWithoutNullStreams
  emitter: EventEmitter
  startedAt: number
}

const sessions = new Map<string, CliSession>()

// CLI 安装探测缓存
const cliAvailability: Record<CliName, boolean | null> = {
  qwen: null,
  qoder: null,
  trae: null,
}

function checkCli(cli: CliName): boolean {
  if (cliAvailability[cli] !== null) return cliAvailability[cli] as boolean
  try {
    execSync(`command -v ${cli} >/dev/null 2>&1`, { stdio: 'ignore' })
    cliAvailability[cli] = true
    return true
  } catch {
    cliAvailability[cli] = false
    return false
  }
}

// 内置模拟输出，按 CLI 生成不同风格的回复
function buildMockOutput(cli: CliName, command: string): string[] {
  const ts = new Date().toISOString()
  const lines: string[] = []
  lines.push(`[${ts}] ▸ ${cli} cli v1.0.0`)
  lines.push(`[${ts}] ▸ executing: ${command}`)
  lines.push('')

  if (cli === 'qwen') {
    lines.push('🤖 qwen 思考中...')
    lines.push('→ 解析代码上下文...')
    lines.push('→ 加载模型 qwen2.5-coder-32b...')
    lines.push('→ 推理完成，耗时 1.42s')
    lines.push('')
    lines.push('```ts')
    lines.push('// 推荐实现：')
    lines.push('export function debounce<T extends (...args: any[]) => void>(')
    lines.push('  fn: T,')
    lines.push('  delay = 300')
    lines.push('): (...args: Parameters<T>) => void {')
    lines.push('  let timer: ReturnType<typeof setTimeout>')
    lines.push('  return (...args) => {')
    lines.push('    clearTimeout(timer)')
    lines.push('    timer = setTimeout(() => fn(...args), delay)')
    lines.push('  }')
    lines.push('}')
    lines.push('```')
    lines.push('')
    lines.push('✅ 已生成 1 个建议，置信度 92%')
  } else if (cli === 'qoder') {
    lines.push('⚡ qoder 启动...')
    lines.push('→ 扫描项目结构 (src/, api/, test/)...')
    lines.push('→ 识别 12 个目标模块')
    lines.push('→ 生成测试用例 38 条')
    lines.push('→ 覆盖率：86.4% ↑ 12.3%')
    lines.push('')
    lines.push('  ✓ src/utils/math.ts        8/8  100%')
    lines.push('  ✓ src/store/useApp.ts     6/6   98%')
    lines.push('  ⚠ src/api/client.ts       4/6   72%')
    lines.push('  ✓ src/lib/utils.ts        5/5  100%')
    lines.push('')
    lines.push('✅ 测试已写入 __tests__/ 目录')
  } else {
    lines.push('⌘ trae 引擎就绪...')
    lines.push('→ 索引 1,247 个文件')
    lines.push('→ 启用规则集：style, security, perf')
    lines.push('→ 分析中...')
    lines.push('')
    lines.push('[HIGH] src/api/app.ts:42')
    lines.push('  ⚠ 缺少 try/catch 包装异步处理')
    lines.push('  建议：使用 asyncHandler 高阶函数')
    lines.push('')
    lines.push('[MID] src/components/Home.tsx:18')
    lines.push('  ⚠ useEffect 缺少依赖项')
    lines.push('  建议：补充 [loading] 依赖')
    lines.push('')
    lines.push('✅ 审查完成：2 项建议，0 个严重错误')
  }
  lines.push('')
  lines.push(`[${new Date().toISOString()}] ▸ exit code 0`)
  return lines
}

export function runCli(cli: CliName, command: string): CliSession {
  const id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const emitter = new EventEmitter()
  const session: CliSession = {
    id,
    cli,
    command,
    output: [],
    status: 'running',
    emitter,
    startedAt: Date.now(),
  }
  sessions.set(id, session)

  // 优先尝试真实 CLI；不可用则使用模拟输出
  const useReal = checkCli(cli)
  if (useReal) {
    try {
      const args = command.split(/\s+/).filter(Boolean).slice(1) // 去掉 cli 名
      const proc = spawn(cli, args, { shell: false })
      session.process = proc
      proc.stdout.on('data', (chunk) => {
        const text = chunk.toString()
        session.output.push(...text.split('\n'))
        emitter.emit('data', text)
      })
      proc.stderr.on('data', (chunk) => {
        const text = chunk.toString()
        session.output.push(...text.split('\n'))
        emitter.emit('data', text)
      })
      proc.on('close', (code) => {
        session.status = code === 0 ? 'done' : 'failed'
        emitter.emit('end', { code, status: session.status })
      })
      proc.on('error', () => {
        session.status = 'failed'
        emitter.emit('end', { code: -1, status: 'failed' })
      })
    } catch {
      runMock(session, cli, command)
    }
  } else {
    runMock(session, cli, command)
  }

  return session
}

function runMock(session: CliSession, cli: CliName, command: string) {
  const lines = buildMockOutput(cli, command)
  let idx = 0
  const tick = () => {
    if (idx >= lines.length) {
      session.status = 'done'
      session.emitter.emit('end', { code: 0, status: 'done' })
      return
    }
    const line = lines[idx]
    session.output.push(line)
    session.emitter.emit('data', line + '\n')
    idx += 1
    setTimeout(tick, 90 + Math.random() * 80)
  }
  setTimeout(tick, 120)
}

export function getSession(id: string): CliSession | undefined {
  return sessions.get(id)
}

export function listSessions(): CliSession[] {
  return Array.from(sessions.values()).slice(-20)
}

export function getCliStatus(): Record<CliName, { installed: boolean; status: 'ready' | 'running' | 'offline' }> {
  return {
    qwen: { installed: checkCli('qwen'), status: checkCli('qwen') ? 'ready' : 'offline' },
    qoder: { installed: checkCli('qoder'), status: checkCli('qoder') ? 'ready' : 'offline' },
    trae: { installed: checkCli('trae'), status: checkCli('trae') ? 'ready' : 'offline' },
  }
}
