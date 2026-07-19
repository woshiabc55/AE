import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Terminal, Zap, TrendingUp } from 'lucide-react'
import type { Skill } from '@/types'
import { GlowCard } from '@/components/common/GlowCard'
import { NeonButton } from '@/components/common/NeonButton'
import { DynamicIcon } from '@/components/common/DynamicIcon'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const colorText = {
  green: 'text-neon-green',
  cyan: 'text-neon-cyan',
  violet: 'text-neon-violet',
  pink: 'text-neon-pink',
  orange: 'text-neon-orange',
}

const cliLabel = { qwen: 'Qwen', qoder: 'Qoder', trae: 'Trae' }

export function SkillCard({ skill, index = 0 }: { skill: Skill; index?: number }) {
  const navigate = useNavigate()
  const injectCommand = useAppStore((s) => s.injectCommand)
  const pushToast = useAppStore((s) => s.pushToast)

  const handleInvoke = () => {
    injectCommand(skill.cli, skill.command)
    pushToast(`已注入到 ${cliLabel[skill.cli]} 终端：${skill.command.slice(0, 40)}...`, 'success')
    navigate('/terminal')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <GlowCard glow={skill.color} className="h-full flex flex-col gap-3 group">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'shrink-0 w-12 h-12 rounded-xl grid place-items-center',
              'bg-ink-700/80 border border-white/10 group-hover:scale-110 transition-transform',
              colorText[skill.color],
            )}
          >
            <DynamicIcon name={skill.icon} size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-zinc-100 leading-tight truncate">{skill.name}</h3>
            <div className="flex items-center gap-2 mt-1 text-[11px]">
              <span className="inline-flex items-center gap-1 text-zinc-400">
                <Terminal className="w-3 h-3" />
                {cliLabel[skill.cli]}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <TrendingUp className="w-3 h-3" />
                {skill.calls.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3 flex-1">{skill.desc}</p>

        <code className="text-[11px] font-mono text-neon-green/80 bg-ink-900/80 border border-neon-green/10 rounded-md px-2 py-1.5 block truncate">
          <span className="text-zinc-500">$</span> {skill.command}
        </code>

        <NeonButton size="sm" variant={skill.color} onClick={handleInvoke} className="w-full">
          <Zap className="w-3.5 h-3.5" />
          一键调用
        </NeonButton>
      </GlowCard>
    </motion.div>
  )
}
