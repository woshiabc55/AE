import { LANGUAGE_LIST } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import { Card } from '@/components/common/Card';

export function LanguageShowcase() {
  return (
    <section className="container mx-auto max-w-[1280px] px-6 py-20 lg:py-28">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">三种语言 · 一个宇宙</div>
          <h2 className="mt-3 font-display text-display-md font-semibold text-ink-900">
            选择你的<span className="italic text-gradient-amber">语境</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink-500">
          每一种语言都拥有独立的课程体系、文化注解与互动模块，自由切换，进度互通。
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {LANGUAGE_LIST.map((lang, i) => (
          <Card
            key={lang.code}
            hover
            className="group relative overflow-hidden p-7 animate-fade-up"
            // 入场延迟
          >
            <span
              className="pointer-events-none absolute -right-6 -top-8 font-display text-[120px] font-bold leading-none opacity-[0.06] transition-opacity group-hover:opacity-[0.12]"
              style={{ color: LANG_HEX[lang.code] }}
            >
              {lang.characters[0]}
            </span>
            <div
              className="h-1.5 w-14 rounded-full"
              style={{ background: LANG_HEX[lang.code] }}
            />
            <div className="mt-6 flex items-baseline gap-3">
              <span
                className={`font-display text-3xl font-bold ${lang.code === 'ja' ? 'font-jp' : lang.code === 'ko' ? 'font-kr' : ''}`}
                style={{ color: LANG_HEX[lang.code] }}
              >
                {lang.nativeName}
              </span>
              <span className="text-sm font-medium text-ink-400">{lang.name}</span>
            </div>
            <p className="mt-3 font-display text-lg font-medium text-ink-900">{lang.tagline}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">{lang.blurb}</p>
            <div className="mt-6 flex items-center gap-1.5">
              {lang.characters.map((c) => (
                <span
                  key={c}
                  className="rounded-md bg-ink-900/[0.04] px-2 py-1 text-xs text-ink-600"
                >
                  {c}
                </span>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-ink-900/[0.06] pt-4 text-xs text-ink-500">
              <span>3 个分级课程</span>
              <span className="font-semibold" style={{ color: LANG_HEX[lang.code] }}>
                A1 — B1 可学 →
              </span>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
