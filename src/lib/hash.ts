// 简单密码 hash（仅用于本地模拟，非安全用途）
export function hashPassword(pw: string): string {
  let h = 5381;
  for (let i = 0; i < pw.length; i++) {
    h = ((h << 5) + h + pw.charCodeAt(i)) >>> 0;
  }
  // 加盐混淆
  return `lv$${h.toString(16)}$${pw.length}`;
}

export function verifyPassword(pw: string, hash: string): boolean {
  return hashPassword(pw) === hash;
}
