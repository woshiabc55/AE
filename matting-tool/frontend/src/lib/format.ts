// 格式化工具函数

/**
 * 将字节数格式化为友好的文件大小字符串（B / KB / MB）。
 * @param bytes 文件字节数
 * @returns 形如 "1.23 MB" 的字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 B'

  const KB = 1024
  const MB = KB * 1024

  if (bytes < KB) {
    return `${bytes} B`
  }
  if (bytes < MB) {
    return `${(bytes / KB).toFixed(2)} KB`
  }
  return `${(bytes / MB).toFixed(2)} MB`
}

/**
 * 根据原图文件名生成抠图结果的下载文件名：去掉扩展名后追加 "_matting.png"。
 * @param fileName 原图文件名
 * @returns 形如 "photo_matting.png" 的下载文件名
 */
export function buildMattingFileName(fileName: string): string {
  const baseName = fileName.replace(/\.[^.]+$/, '')
  return `${baseName || 'image'}_matting.png`
}
