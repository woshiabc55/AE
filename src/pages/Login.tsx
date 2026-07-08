import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Mail, Lock, User, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { LANGUAGE_LIST, LEVELS } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import type { LanguageCode, CEFRLevel } from '@/types';
import { cn } from '@/lib/utils';

type Mode = 'login' | 'register';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, setPlacement } = useAuthStore();
  const from = (location.state as { from?: string })?.from ?? '/dashboard';

  const [mode, setMode] = useState<Mode>('login');
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pendingUser, setPendingUser] = useState(false); // 已注册待定级

  // 定级状态
  const [selLangs, setSelLangs] = useState<Set<LanguageCode>>(new Set());
  const [placements, setPlacements] = useState<Partial<Record<LanguageCode, CEFRLevel>>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const r = login(identifier, password);
      if (!r.ok) { setError(r.error ?? '登录失败'); return; }
      const cur = useAuthStore.getState().user;
      if (cur && cur.targetLanguages.length === 0) {
        setPendingUser(true);
      } else {
        navigate(from, { replace: true });
      }
    } else {
      const r = register(username, email, password);
      if (!r.ok) { setError(r.error ?? '注册失败'); return; }
      setPendingUser(true); // 进入定级引导
    }
  };

  const finishPlacement = () => {
    if (selLangs.size === 0) return;
    setPlacement(Array.from(selLangs), placements);
    navigate('/dashboard', { replace: true });
  };

  const toggleLang = (code: LanguageCode) => {
    const next = new Set(selLangs);
    if (next.has(code)) {
      next.delete(code);
      const p = { ...placements };
      delete p[code];
      setPlacements(p);
    } else {
      next.add(code);
      setPlacements({ ...placements, [code]: 'A1' });
    }
    setSelLangs(next);
  };

  // 定级引导步骤
  if (pendingUser) {
    return (
      <div className="min-h-screen bg-paper">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-12">
          <button
            onClick={() => setPendingUser(false)}
            className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900"
          >
            <ArrowLeft size={16} /> 返回修改信息
          </button>

          <div className="rounded-3xl bg-ivory-50 p-8 shadow-card-hover ring-1 ring-ink-900/[0.06] sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/12 px-3 py-1 text-xs font-semibold text-amber-600">
              <Sparkles size={13} /> 定级引导
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold text-ink-900">
              欢迎！让我们为你<span className="italic text-gradient-amber">量身定制</span>
            </h1>
            <p className="mt-2 text-sm text-ink-600">
              选择想学的语言并自评当前水平，我们会立即生成你的专属学习路径。
            </p>

            {/* 语言选择 */}
            <div className="mt-8">
              <label className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
                1 · 选择目标语言（可多选）
              </label>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {LANGUAGE_LIST.map((lang) => {
                  const active = selLangs.has(lang.code);
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => toggleLang(lang.code)}
                      className={cn(
                        'relative rounded-2xl border p-4 text-left transition-all',
                        active
                          ? 'border-transparent shadow-card'
                          : 'border-ink-900/[0.1] hover:border-ink-900/25',
                      )}
                      style={active ? { background: `${LANG_HEX[lang.code]}10`, boxShadow: `inset 0 0 0 1.5px ${LANG_HEX[lang.code]}` } : undefined}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-display text-2xl font-bold ${lang.code === 'ja' ? 'font-jp' : lang.code === 'ko' ? 'font-kr' : ''}`}
                          style={{ color: LANG_HEX[lang.code] }}
                        >
                          {lang.nativeName}
                        </span>
                        {active && (
                          <span className="grid h-5 w-5 place-items-center rounded-full text-white" style={{ background: LANG_HEX[lang.code] }}>
                            <Check size={12} />
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-ink-500">{lang.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 自评等级 */}
            {selLangs.size > 0 && (
              <div className="mt-8">
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
                  2 · 自评当前水平
                </label>
                <div className="mt-3 space-y-4">
                  {Array.from(selLangs).map((code) => {
                    const meta = LANGUAGE_LIST.find((l) => l.code === code)!;
                    return (
                      <div key={code} className="rounded-xl bg-ink-900/[0.03] p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-900">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_HEX[code] }} />
                          {meta.name} · {meta.nativeName}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {LEVELS.map((lv) => {
                            const active = placements[code] === lv.code;
                            return (
                              <button
                                key={lv.code}
                                type="button"
                                onClick={() => setPlacements({ ...placements, [code]: lv.code })}
                                className={cn(
                                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                                  active
                                    ? 'bg-ink-900 text-ivory-100'
                                    : 'bg-ivory-50 text-ink-600 ring-1 ring-ink-900/[0.08] hover:ring-ink-900/20',
                                )}
                                title={lv.desc}
                              >
                                {lv.code} · {lv.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <Button
              className="mt-8 w-full"
              size="lg"
              disabled={selLangs.size === 0}
              onClick={finishPlacement}
            >
              生成我的学习路径 <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 登录 / 注册表单
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-2">
      {/* 左侧装饰 */}
      <div className="relative hidden overflow-hidden bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(200,149,109,0.22),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(44,74,124,0.2),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.08]">
          <span className="absolute left-[12%] top-[18%] font-display text-9xl font-bold text-ivory-100 animate-float-slow">A</span>
          <span className="absolute right-[18%] top-[40%] font-jp font-display text-[140px] font-bold text-cinnabar-400 animate-float-slow" style={{ animationDelay: '1.5s' }}>あ</span>
          <span className="absolute left-[40%] bottom-[16%] font-kr font-display text-[120px] font-bold text-indigo-400 animate-float-slow" style={{ animationDelay: '0.8s' }}>가</span>
        </div>

        <Link to="/" className="relative flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-amber-500">
            <span className="font-display text-xl font-bold italic text-ink-900">L</span>
          </div>
          <div className="leading-none">
            <div className="font-display text-xl font-semibold tracking-tight text-ivory-100">
              Lingua<span className="text-amber-400">Verse</span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-ink-400">多语境</div>
          </div>
        </Link>

        <div className="relative">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">沉浸式语言学习</div>
          <h2 className="mt-4 font-display text-display-lg font-semibold text-ivory-100">
            一句话
            <br />
            <span className="italic text-amber-400">通往</span>
            <br />
            另一个世界
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-300">
            英语、日语、韩语——分级课程、互动练习、个性化路径与社区激励，让你的每一次开口都有回响。
          </p>
        </div>

        <div className="relative flex items-center gap-6 text-xs text-ink-400">
          <div><span className="font-display text-2xl font-bold text-ivory-100">12.8K+</span><br />学习者</div>
          <div className="h-8 w-px bg-ink-700" />
          <div><span className="font-display text-2xl font-bold text-ivory-100">9</span><br />分级课程</div>
          <div className="h-8 w-px bg-ink-700" />
          <div><span className="font-display text-2xl font-bold text-ivory-100">4.9</span><br />满意度</div>
        </div>
      </div>

      {/* 右侧表单 */}
      <div className="flex min-h-screen items-center justify-center px-6 py-12 lg:min-h-0">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 lg:hidden">
            <ArrowLeft size={16} /> 返回首页
          </Link>

          <div className="flex rounded-xl bg-ink-900/[0.05] p-1">
            {(['login', 'register'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={cn(
                  'flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all',
                  mode === m ? 'bg-ivory-50 text-ink-900 shadow-card' : 'text-ink-500 hover:text-ink-700',
                )}
              >
                {m === 'login' ? '登录' : '注册'}
              </button>
            ))}
          </div>

          <h1 className="mt-8 font-display text-3xl font-semibold text-ink-900">
            {mode === 'login' ? '欢迎回来' : '开启你的学习之旅'}
          </h1>
          <p className="mt-2 text-sm text-ink-600">
            {mode === 'login' ? '继续你未完成的语言探索。' : '5 分钟完成定级，立即进入专属路径。'}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === 'register' && (
              <Field icon={User} label="用户名" value={username} onChange={setUsername} placeholder="如何称呼你" />
            )}
            {mode === 'login' ? (
              <Field icon={Mail} label="邮箱或用户名" value={identifier} onChange={setIdentifier} placeholder="name@example.com" />
            ) : (
              <Field icon={Mail} label="邮箱" value={email} onChange={setEmail} placeholder="name@example.com" type="email" />
            )}
            <Field icon={Lock} label="密码" value={password} onChange={setPassword} placeholder="至少 6 位" type="password" />

            {error && (
              <div className="rounded-lg bg-cinnabar-500/10 px-3 py-2 text-sm text-cinnabar-600">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full">
              {mode === 'login' ? '登录' : '注册并开始'}
              <ArrowRight size={18} />
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-ink-400">
            {mode === 'login' ? (
              <>还没有账号？<button onClick={() => { setMode('register'); setError(''); }} className="font-semibold text-amber-600 hover:underline">立即注册</button></>
            ) : (
              <>已有账号？<button onClick={() => { setMode('login'); setError(''); }} className="font-semibold text-amber-600 hover:underline">去登录</button></>
            )}
          </p>

          <div className="mt-8 rounded-xl bg-ink-900/[0.03] p-3 text-center text-xs text-ink-500">
            演示提示：可直接注册新账号体验，数据保存在本地浏览器中。
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon: Icon, label, value, onChange, placeholder, type = 'text',
}: {
  icon: typeof Mail; label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">{label}</span>
      <div className="mt-1.5 flex items-center gap-2.5 rounded-xl bg-ivory-50 px-3.5 ring-1 ring-ink-900/[0.1] transition-all focus-within:ring-2 focus-within:ring-amber-500/50">
        <Icon size={17} className="text-ink-400" />
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-12 flex-1 bg-transparent text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
        />
      </div>
    </label>
  );
}
