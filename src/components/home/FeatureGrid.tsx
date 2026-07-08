import { Layers, Repeat, Compass, Users, type LucideIcon } from 'lucide-react';

interface Feature {
  no: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  color: string;
}

const FEATURES: Feature[] = [
  {
    no: '01', icon: Layers, title: '分级课程体系',
    desc: '依据国际 CEFR 标准构建 A1 到 C2 六级课程，循序渐进，每级配套词汇、语法、口语、听力四大模块。',
    color: '#2C4A7C',
  },
  {
    no: '02', icon: Repeat, title: '互动式学习',
    desc: '卡片翻面记忆、选择填空语法、录音跟读评分、听写原文对照，告别被动观看，每一步都在练习。',
    color: '#C5483F',
  },
  {
    no: '03', icon: Compass, title: '个性化路径推荐',
    desc: '基于你的定级结果、学习节奏与薄弱环节，动态生成今日计划与下一步学习路径，让努力有的放矢。',
    color: '#C8956D',
  },
  {
    no: '04', icon: Users, title: '社区与成就激励',
    desc: '学习打卡、心得分享、互助问答；连击徽章、经验排行、铂金成就，让坚持变成习惯，让习惯变成热爱。',
    color: '#8E7CC3',
  },
];

export function FeatureGrid() {
  return (
    <section className="relative bg-ink-900 py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(200,149,109,0.12),transparent_50%)]" />
      <div className="container relative mx-auto max-w-[1280px] px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="sticky top-10">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">核心能力</div>
              <h2 className="mt-4 font-display text-display-md font-semibold text-ivory-100">
                四大支柱
                <br />
                <span className="italic text-amber-400">撑起沉浸</span>
              </h2>
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-300">
                不是视频的堆砌，而是一套完整的学习闭环——从输入到输出，从练习到反馈，从孤独到共鸣。
              </p>
            </div>
          </div>

          <div className="grid gap-px overflow-hidden rounded-2xl bg-ink-700/40 sm:grid-cols-2 lg:col-span-8">
            {FEATURES.map((f) => (
              <div
                key={f.no}
                className="group relative bg-ink-900 p-8 transition-colors hover:bg-ink-800"
              >
                <div className="flex items-start justify-between">
                  <span className="deco-number text-5xl text-ink-700 transition-colors group-hover:text-amber-500/40">
                    {f.no}
                  </span>
                  <div
                    className="grid h-11 w-11 place-items-center rounded-xl"
                    style={{ background: `${f.color}22`, color: f.color }}
                  >
                    <f.icon size={20} />
                  </div>
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold text-ivory-100">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-300">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
