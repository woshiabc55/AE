// 时间与数字格式化

// 0-6 → "12 AM".."6 AM"
export function formatHour(hour: number): string {
  if (hour <= 0) return "12 AM";
  return `${hour} AM`;
}

// 0-100 → "100%"
export function formatPower(percent: number): string {
  return `${Math.max(0, Math.round(percent))}%`;
}

// 1-4 → 用电等级条数
export function usageBars(level: number): number {
  return Math.max(1, Math.min(4, level));
}
