// 下载按钮组件

interface DownloadButtonProps {
  /** 下载链接（通常为 object URL） */
  href: string
  /** 下载文件名 */
  fileName: string
  /** 是否禁用，禁用时渲染为不可点击的按钮 */
  disabled?: boolean
}

/** 下载结果按钮：可用时为带 download 属性的链接，禁用时为置灰按钮 */
export default function DownloadButton({ href, fileName, disabled = false }: DownloadButtonProps) {
  const baseClass =
    'inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition shadow-sm'
  const enabledClass = 'bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98]'
  const disabledClass = 'cursor-not-allowed bg-gray-200 text-gray-400'

  if (disabled) {
    return (
      <button type="button" disabled className={`${baseClass} ${disabledClass}`}>
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        下载结果
      </button>
    )
  }

  return (
    <a
      href={href}
      download={fileName}
      className={`${baseClass} ${enabledClass}`}
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      下载结果
    </a>
  )
}
