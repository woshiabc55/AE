// 图片预览组件
import type { CSSProperties } from 'react'
import LoadingSpinner from './LoadingSpinner'

interface ImageViewerProps {
  /** 图片地址（object URL 或远程地址），为 null 时显示空状态 */
  src: string | null
  /** 面板标题 */
  title: string
  /** 是否使用棋盘格背景显示透明区域 */
  transparent?: boolean
  /** 空状态提示文案 */
  emptyText?: string
  /** 是否处于加载中 */
  loading?: boolean
  /** 加载提示文案 */
  loadingMessage?: string
}

/** 透明背景棋盘格样式 */
const checkerboardStyle: CSSProperties = {
  backgroundImage:
    'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)',
  backgroundSize: '20px 20px',
  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
}

/** 图片预览面板：支持加载态、空态、棋盘格透明背景显示 */
export default function ImageViewer({
  src,
  title,
  transparent = false,
  emptyText = '暂无图片',
  loading = false,
  loadingMessage,
}: ImageViewerProps) {
  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-brand-500" />
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      <div
        className="relative flex min-h-[340px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
        style={transparent ? checkerboardStyle : undefined}
      >
        {loading ? (
          <LoadingSpinner message={loadingMessage ?? '加载中...'} />
        ) : src ? (
          <img
            src={src}
            alt={title}
            className="max-h-[480px] max-w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 text-center text-gray-400">
            <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
              <path d="M21 16l-5-5L5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-sm">{emptyText}</p>
          </div>
        )}
      </div>
    </div>
  )
}
