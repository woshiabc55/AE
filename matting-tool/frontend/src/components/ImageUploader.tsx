// 图片上传组件：支持点击上传和拖拽上传
import { useState } from 'react'
import type { DragEvent, KeyboardEvent } from 'react'
import { ACCEPT_ATTR, MAX_FILE_SIZE, SUPPORTED_FORMATS } from '../lib/constants'
import { formatFileSize } from '../lib/format'

interface ImageUploaderProps {
  /** 选择文件后的回调（校验由父组件完成） */
  onFileSelect: (file: File) => void
  /** 点击上传区域时打开文件选择对话框 */
  onPickClick: () => void
  /** 是否禁用（正在抠图时禁用） */
  disabled?: boolean
}

/** 上传拖拽区域：点击或拖拽图片到此处上传 */
export default function ImageUploader({ onFileSelect, onPickClick, disabled = false }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)

  /** 处理拖拽放下 */
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files?.[0]
    if (file) onFileSelect(file)
  }

  /** 键盘可达性：回车 / 空格触发选择 */
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPickClick()
    }
  }

  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-brand-500" />
        <h3 className="text-sm font-semibold text-gray-700">原图</h3>
      </div>
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        aria-label="上传图片，点击或拖拽"
        onClick={() => !disabled && onPickClick()}
        onKeyDown={handleKeyDown}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={[
          'flex min-h-[340px] cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-10 text-center transition',
          isDragging
            ? 'border-brand-500 bg-brand-50'
            : 'border-gray-300 bg-gray-50 hover:border-brand-400 hover:bg-brand-50/50',
          disabled ? 'cursor-not-allowed opacity-60' : '',
        ].join(' ')}
        data-accept={ACCEPT_ATTR}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 16V4m0 0L7 9m5-5l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <p className="text-base font-medium text-gray-700">点击上传或拖拽图片到此处</p>
          <p className="mt-1 text-xs text-gray-400">
            支持 {SUPPORTED_FORMATS.join(' / ')}，单个文件不超过 {formatFileSize(MAX_FILE_SIZE)}
          </p>
        </div>
      </div>
    </div>
  )
}
