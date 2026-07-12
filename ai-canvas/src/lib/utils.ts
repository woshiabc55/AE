import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// 类名合并
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 生成唯一 ID
export function uid(prefix = 'n'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// 节点类型对应的主题色
export const NODE_TYPE_COLOR: Record<string, string> = {
  process: '#3b82f6',
  decision: '#facc15',
  note: '#22c55e',
  mind: '#a855f7',
  input: '#06b6d4',
  output: '#ec4899',
};

export const NODE_TYPE_LABEL: Record<string, string> = {
  process: '流程',
  decision: '判断',
  note: '注释',
  mind: '思维',
  input: '输入',
  output: '输出',
};

// 节点类型中文标签
export function nodeTypeLabel(type: string): string {
  return NODE_TYPE_LABEL[type] ?? '节点';
}

// 颜色
export function nodeTypeColor(type: string): string {
  return NODE_TYPE_COLOR[type] ?? '#64748b';
}

// 格式化时间
export function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - ts;
  if (diff < 60_000) return '刚刚';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  const sameYear = d.getFullYear() === now.getFullYear();
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    year: sameYear ? undefined : 'numeric',
  });
}

// 限制字符串
export function truncate(s: string, n: number): string {
  if (s.length <= n) return s;
  return s.slice(0, n) + '…';
}

// 防抖
export function debounce<T extends (...args: never[]) => void>(fn: T, wait = 200) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

// 复制文本
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// 下载文件
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 下载文本
export function downloadText(text: string, filename: string, mime = 'application/json') {
  downloadBlob(new Blob([text], { type: `${mime};charset=utf-8` }), filename);
}
