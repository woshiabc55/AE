import { useGameStore } from '@/store/useGameStore'
import { AlertTriangle, X } from 'lucide-react'
import { useEffect } from 'react'

export default function Toasts() {
  const toast = useGameStore((s) => s.toast)
  const error = useGameStore((s) => s.error)
  const setError = useGameStore((s) => s.setError)

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 3500)
      return () => clearTimeout(t)
    }
  }, [error, setError])

  return (
    <div className="pointer-events-none absolute bottom-6 left-1/2 z-50 -translate-x-1/2 space-y-2">
      {toast && (
        <div className="panel animate-pop pointer-events-auto flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-grass-light">
          {toast}
        </div>
      )}
      {error && (
        <div className="panel animate-pop pointer-events-auto flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-300">
          <AlertTriangle size={16} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-1 opacity-70 hover:opacity-100"><X size={14} /></button>
        </div>
      )}
    </div>
  )
}
