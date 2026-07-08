// 日期处理工具

export function todayStr(): string {
  return toDateStr(new Date());
}

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

// 生成最近 N 天的日期串（含今天），从早到晚
export function lastNDays(n: number): string[] {
  const out: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    out.push(toDateStr(addDays(today, -i)));
  }
  return out;
}

// 计算连续打卡天数（基于已有的学习日期集合，含今天则计今天）
export function computeStreak(studyDates: Set<string>): number {
  let streak = 0;
  let cursor = new Date();
  // 若今天没学，从昨天起算（保持已获得的连击）
  if (!studyDates.has(toDateStr(cursor))) {
    cursor = addDays(cursor, -1);
  }
  while (studyDates.has(toDateStr(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return '刚刚';
  if (min < 60) return `${min} 分钟前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小时前`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} 天前`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

// 周标签
export function weekdayLabel(dateStr: string): string {
  const d = new Date(dateStr);
  return ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
}
