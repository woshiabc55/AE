import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/store/useGameStore'
import { Swords, Shield, Castle, User, Lock, Loader2 } from 'lucide-react'

export default function Login() {
  const nav = useNavigate()
  const register = useGameStore((s) => s.register)
  const login = useGameStore((s) => s.login)
  const token = useGameStore((s) => s.token)
  const error = useGameStore((s) => s.error)
  const setError = useGameStore((s) => s.setError)

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [localErr, setLocalErr] = useState<string | null>(null)

  useEffect(() => {
    if (token) nav('/game', { replace: true })
  }, [token, nav])

  useEffect(() => { setError(null); setLocalErr(null) }, [mode, setError])

  const validate = (): string | null => {
    if (username.trim().length < 3) return '用户名至少 3 个字符'
    if (username.trim().length > 16) return '用户名最多 16 个字符'
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username.trim())) return '用户名仅允许字母、数字、下划线、中文'
    if (password.length < 6) return '密码至少 6 位'
    if (mode === 'register' && password !== confirm) return '两次输入的密码不一致'
    return null
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const v = validate()
    if (v) { setLocalErr(v); return }
    setLocalErr(null)
    setLoading(true)
    const ok = mode === 'login' ? await login(username.trim(), password) : await register(username.trim(), password)
    setLoading(false)
    if (ok) nav('/game', { replace: true })
  }

  const shownErr = localErr || error

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 背景层：渐变天空 + 山影 */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#7eb8e8] via-[#a9d0a0] to-[#4f8a32]" />
      <div className="absolute inset-0 opacity-30"
        style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(255,255,255,.4), transparent 40%), radial-gradient(circle at 80% 20%, rgba(255,255,255,.3), transparent 35%)' }} />
      {/* 远山剪影 */}
      <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1200 300" preserveAspectRatio="none" style={{ height: '40%' }}>
        <polygon points="0,300 0,180 150,90 300,160 450,70 600,150 780,60 920,140 1080,80 1200,160 1200,300" fill="#3a5a28" opacity="0.7" />
        <polygon points="0,300 0,220 200,150 400,200 580,140 760,190 940,130 1100,180 1200,150 1200,300" fill="#2a4a1e" opacity="0.85" />
      </svg>
      {/* 浮动云 */}
      <div className="absolute top-[12%] left-[8%] text-white/70 animate-floaty" style={{ animationDuration: '6s' }}>
        <Cloud />
      </div>
      <div className="absolute top-[22%] right-[12%] text-white/60 animate-floaty" style={{ animationDuration: '8s', animationDelay: '1s' }}>
        <Cloud small />
      </div>

      {/* 登录卡片 */}
      <div className="relative z-10 flex h-full items-center justify-center px-4">
        <div className="panel w-full max-w-md p-8 animate-pop">
          {/* 标题徽章 */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-gold to-wood-light shadow-wood border-2 border-wood-dark">
              <Castle size={32} className="text-wood-dark" />
            </div>
            <h1 className="font-display text-3xl font-bold text-gold drop-shadow-[0_2px_0_rgba(0,0,0,.5)]">部落冲突</h1>
            <p className="font-body text-sm text-parchment/70 mt-1">Clash of Clans · 3D</p>
          </div>

          {/* 模式切换 */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-black/40 p-1 border border-wood-dark/50">
            <button type="button" onClick={() => setMode('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition-all ${mode === 'login' ? 'bg-gold text-wood-dark shadow-wood' : 'text-parchment/70 hover:text-parchment'}`}>
              登录
            </button>
            <button type="button" onClick={() => setMode('register')}
              className={`rounded-lg py-2 text-sm font-semibold transition-all ${mode === 'register' ? 'bg-gold text-wood-dark shadow-wood' : 'text-parchment/70 hover:text-parchment'}`}>
              注册
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-body text-xs font-semibold text-parchment/80">用户名</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment/50" />
                <input className="field pl-9" placeholder="输入用户名" value={username}
                  onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={16} />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block font-body text-xs font-semibold text-parchment/80">密码</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment/50" />
                <input type="password" className="field pl-9" placeholder="输入密码" value={password}
                  onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              </div>
            </div>
            {mode === 'register' && (
              <div className="animate-pop">
                <label className="mb-1.5 block font-body text-xs font-semibold text-parchment/80">确认密码</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment/50" />
                  <input type="password" className="field pl-9" placeholder="再次输入密码" value={confirm}
                    onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
                </div>
              </div>
            )}

            {shownErr && (
              <div className="animate-pop rounded-lg border border-red-900/60 bg-red-950/50 px-3 py-2 text-sm font-semibold text-red-300">
                {shownErr}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="btn-gold w-full py-3 text-base disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <Loader2 size={18} className="animate-spin" /> : (mode === 'login' ? <Shield size={18} /> : <Swords size={18} />)}
              {mode === 'login' ? '进入战场' : '建立部落'}
            </button>
          </form>

          <p className="mt-5 text-center font-body text-xs text-parchment/50">
            {mode === 'login' ? '还没有部落？' : '已有账号？'}{' '}
            <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="font-semibold text-gold hover:underline">
              {mode === 'login' ? '立即注册' : '去登录'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

function Cloud({ small }: { small?: boolean }) {
  const s = small ? 0.7 : 1
  return (
    <svg width={120 * s} height={50 * s} viewBox="0 0 120 50" fill="currentColor">
      <ellipse cx="30" cy="32" rx="22" ry="16" />
      <ellipse cx="55" cy="25" rx="26" ry="20" />
      <ellipse cx="85" cy="32" rx="22" ry="16" />
      <rect x="30" y="32" width="55" height="16" rx="8" />
    </svg>
  )
}
