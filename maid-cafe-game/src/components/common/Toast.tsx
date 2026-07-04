import { create } from 'zustand';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Heart, Coins } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'heart' | 'gold';

export interface ToastItem {
  id: number;
  type: ToastType;
  text: string;
}

interface ToastStore {
  toasts: ToastItem[];
  push: (type: ToastType, text: string) => void;
  remove: (id: number) => void;
}

let counter = 0;
export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (type, text) => {
    counter += 1;
    const id = counter;
    set(s => ({ toasts: [...s.toasts, { id, type, text }] }));
    setTimeout(() => {
      set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
    }, 2400);
  },
  remove: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}));

export function toast(type: ToastType, text: string) {
  useToastStore.getState().push(type, text);
}

const ICONS: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  heart: Heart,
  gold: Coins,
};

const COLORS: Record<ToastType, string> = {
  success: 'text-mint-500',
  error: 'text-sakura-500',
  heart: 'text-sakura-400',
  gold: 'text-honey-500',
};

export function ToastContainer() {
  const toasts = useToastStore(s => s.toasts);
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => {
          const Icon = ICONS[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="panel px-4 py-2.5 flex items-center gap-2 shadow-chubby pointer-events-auto"
            >
              <Icon size={18} className={COLORS[t.type]} />
              <span className="text-sm font-medium text-wood-600">{t.text}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// 飘落爱心动画特效（点击好感度增加时触发）
export function HeartBurst({ trigger }: { trigger: number }) {
  useEffect(() => { /* noop, 仅触发重渲染 */ }, [trigger]);
  if (trigger === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={`${trigger}-${i}`}
          initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.4, 1.2, 0.8],
            x: Math.cos((i / 8) * Math.PI * 2) * 80,
            y: Math.sin((i / 8) * Math.PI * 2) * 80 - 40,
          }}
          transition={{ duration: 1.2, delay: i * 0.04 }}
          className="absolute text-3xl"
        >
          💗
        </motion.div>
      ))}
    </div>
  );
}
