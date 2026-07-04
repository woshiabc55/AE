import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  emoji?: string;
  right?: ReactNode;
}

export default function PageHeader({ title, subtitle, emoji, right }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-end justify-between gap-3 mb-5 flex-wrap"
    >
      <div className="flex items-center gap-3">
        {emoji && (
          <div className="w-12 h-12 rounded-chubby bg-white shadow-soft flex items-center justify-center text-2xl animate-floaty">
            {emoji}
          </div>
        )}
        <div>
          <h1 className="font-title font-black text-2xl text-sakura-700 leading-tight">{title}</h1>
          {subtitle && <p className="text-sm text-wood-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {right}
    </motion.div>
  );
}
