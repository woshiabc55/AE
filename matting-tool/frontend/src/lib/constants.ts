// 常量定义

/** 最大文件大小：20MB（字节） */
export const MAX_FILE_SIZE = 20 * 1024 * 1024

/** 支持的图片格式（扩展名，小写） */
export const SUPPORTED_FORMATS: string[] = ['jpg', 'jpeg', 'png', 'webp']

/** 支持的图片 MIME 类型 */
export const SUPPORTED_MIME_TYPES: string[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

/** <input accept> 属性值 */
export const ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'

/** 后端抠图接口地址（开发环境通过 Vite proxy 代理到 http://localhost:8000） */
export const MATTING_API_URL = '/api/matting'
