// 生成 text_to_image API 的 URL
// 用作梗卡片的配图，每个梗有独立的视觉提示词
const BASE = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image'

export type ImageSize =
  | 'square_hd'
  | 'square'
  | 'portrait_4_3'
  | 'portrait_16_9'
  | 'landscape_4_3'
  | 'landscape_16_9'

export function memeImageUrl(prompt: string, size: ImageSize = 'square'): string {
  return `${BASE}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`
}
