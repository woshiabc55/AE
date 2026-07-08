import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { COURSES } from '@/data/courses';
import { LANGUAGES } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import { Card } from '@/components/common/Card';

export function CoursePreview() {
  const featured = COURSES.slice(0, 6);

  return (
    <section className="bg-ivory-100 py-20 lg:py-28">
      <div className="container mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">精选课程</div>
            <h2 className="mt-3 font-display text-display-md font-semibold text-ink-900">
              从第一课<span className="italic text-gradient-amber">出发</span>
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-700 transition-colors hover:text-amber-600"
          >
            查看全部课程 <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => {
            const meta = LANGUAGES[c.language];
            return (
              <Card key={c.id} hover className="overflow-hidden">
                <div className="relative h-32" style={{ background: c.cover }}>
                  <span className="absolute right-4 top-4 rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                    {c.level}
                  </span>
                  <span className="absolute bottom-3 left-4 font-display text-3xl font-bold text-white/90">
                    {meta.characters[0]}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-ink-500">
                    <span className="h-2 w-2 rounded-full" style={{ background: LANG_HEX[c.language] }} />
                    {meta.name} · {meta.nativeName}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-ink-900">{c.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-ink-600">{c.subtitle}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-ink-900/[0.06] pt-3 text-xs text-ink-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {c.estimatedHours} 小时
                    </span>
                    <span>{c.lessons.length} 节课</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
