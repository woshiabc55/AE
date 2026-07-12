// 入口/最近存档
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Plus, ArrowRight, Activity, Wand2, MessageCircle } from 'lucide-react';
import { useArchiveStore } from '@/store/useArchiveStore';
import { formatTime } from '@/lib/utils';

export default function Home() {
  const list = useArchiveStore((s) => s.list);
  const refresh = useArchiveStore((s) => s.refresh);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="min-h-screen w-screen overflow-y-auto bg-space-900 text-space-100">
      {/* 背景装饰 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #22d3ee44, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-[700px] h-[700px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #a855f744, transparent 70%)' }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-12 md:py-20">
        {/* Hero */}
        <section className="mb-16 md:mb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-glow/10 border border-cyan-glow/30 text-cyan-glow text-xs mb-6 animate-fade-in">
            <Sparkles size={12} />
            AI 驱动 · 对话即操作
          </div>
          <h1 className="font-display font-bold text-5xl md:text-7xl text-space-100 leading-[1.05] tracking-tight mb-6 text-balance">
            会说就会画
            <br />
            <span className="bg-gradient-to-r from-cyan-glow via-node-mind to-coral-500 bg-clip-text text-transparent">
              AI 思维流画布
            </span>
          </h1>
          <p className="text-space-300 text-lg md:text-xl max-w-2xl leading-relaxed mb-8">
            用一句话生成流程图、思维导图；通过对话增删改节点；让 AI 分析画布结构并给出优化建议。
            纯前端、零后端、本地存档。
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 px-5 py-3 bg-cyan-glow text-space-950 font-semibold rounded-lg hover:shadow-glow hover:scale-[1.02] transition-all"
            >
              <Plus size={18} />
              开始创作
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 px-5 py-3 bg-space-800/60 border border-space-600 text-space-100 font-medium rounded-lg hover:border-space-400 transition"
            >
              进入工作台
            </Link>
          </div>
        </section>

        {/* 四种 AI 模式 */}
        <section className="mb-16 md:mb-24">
          <h2 className="font-display font-semibold text-2xl md:text-3xl mb-2">四种 AI 模式</h2>
          <p className="text-space-400 mb-8">同一个对话框，按需切换工作方式</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Wand2, name: '操作', desc: '把指令翻译为画布命令', color: '#22d3ee' },
              { icon: MessageCircle, name: '问答', desc: 'AI 助手回答问题', color: '#3b82f6' },
              { icon: Sparkles, name: '生成', desc: '描述需求生成结构', color: '#a855f7' },
              { icon: Activity, name: '分析', desc: '评估画布并给建议', color: '#fb923c' },
            ].map((m) => (
              <div
                key={m.name}
                className="p-5 rounded-xl bg-space-800/50 border border-space-700 hover:border-space-500 transition group"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-3 transition group-hover:scale-110"
                  style={{ background: `${m.color}22`, border: `1px solid ${m.color}55` }}
                >
                  <m.icon size={18} style={{ color: m.color }} />
                </div>
                <div className="font-display font-semibold text-lg mb-1">{m.name}</div>
                <div className="text-sm text-space-400">{m.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 最近存档 */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-semibold text-2xl md:text-3xl">最近存档</h2>
            <Link
              to="/studio"
              className="text-sm text-cyan-glow hover:underline flex items-center gap-1"
            >
              全部存档 <ArrowRight size={14} />
            </Link>
          </div>
          {list.length === 0 ? (
            <div className="p-10 rounded-xl border border-dashed border-space-700 text-center">
              <div className="text-space-400 text-sm mb-3">暂无存档</div>
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-glow/15 text-cyan-glow border border-cyan-glow/30 rounded-lg hover:bg-cyan-glow/25 transition text-sm"
              >
                <Plus size={14} />
                创建第一个画布
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {list.slice(0, 6).map((a) => (
                <Link
                  key={a.id}
                  to="/studio"
                  className="block p-4 rounded-xl bg-space-800/50 border border-space-700 hover:border-cyan-glow/40 transition group"
                >
                  <div className="aspect-video rounded-md bg-space-900 border border-space-700 mb-3 flex items-center justify-center text-space-500 text-xs">
                    {a.data.nodes.length} 节点 · {a.data.edges.length} 连线
                  </div>
                  <div className="font-medium text-space-100 truncate group-hover:text-cyan-glow transition">
                    {a.name}
                  </div>
                  <div className="text-xs text-space-400 mt-0.5">{formatTime(a.updatedAt)}</div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-20 pt-8 border-t border-space-800 text-center text-xs text-space-500">
          AI FlowMind · 纯前端 AI 画布 · 数据存于本地浏览器
        </footer>
      </div>
    </div>
  );
}
