import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { TopBar } from './TopBar'

interface PageShellProps {
  title: string
  subtitle?: string
  onSearch?: (q: string) => void
  children: ReactNode
}

export function PageShell({ title, subtitle, onSearch, children }: PageShellProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopBar title={title} subtitle={subtitle} onSearch={onSearch} />
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-1 p-4 md:p-6 overflow-y-auto pb-20 md:pb-6"
      >
        {children}
      </motion.main>
    </div>
  )
}
