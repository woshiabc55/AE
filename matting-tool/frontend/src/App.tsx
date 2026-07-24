// 抠图工具主页面
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import Header from './components/Header'
import ImageUploader from './components/ImageUploader'
import ImageViewer from './components/ImageViewer'
import ErrorAlert from './components/ErrorAlert'
import DownloadButton from './components/DownloadButton'
import {
  ACCEPT_ATTR,
  MATTING_API_URL,
  MAX_FILE_SIZE,
  SUPPORTED_FORMATS,
} from './lib/constants'
import { buildMattingFileName, formatFileSize } from './lib/format'

export default function App() {
  // 原图预览地址
  const [originalSrc, setOriginalSrc] = useState<string | null>(null)
  // 抠图结果地址（由 Blob 生成的 object URL）
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  // 原图文件名（用于生成下载文件名）
  const [originalFileName, setOriginalFileName] = useState<string>('')
  // 是否正在抠图
  const [loading, setLoading] = useState<boolean>(false)
  // 错误信息
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  /** 打开文件选择对话框 */
  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  /** 重置到初始状态 */
  const handleReset = useCallback(() => {
    setOriginalSrc(null)
    setResultUrl(null)
    setOriginalFileName('')
    setError(null)
    setLoading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [])

  /** 调用后端抠图接口 */
  const requestMatting = useCallback(async (file: File) => {
    setLoading(true)
    setError(null)
    setResultUrl(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(MATTING_API_URL, { method: 'POST', body: formData })
      if (!res.ok) {
        // 尝试解析后端错误信息（FastAPI 风格 { detail: ... }）
        let detail = `抠图失败（HTTP ${res.status}）`
        try {
          const data = await res.json()
          if (data?.detail) {
            detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
          }
        } catch {
          // 响应非 JSON，忽略
        }
        throw new Error(detail)
      }
      const blob = await res.blob()
      if (!blob.size) throw new Error('抠图结果为空，请更换图片重试')
      setResultUrl(URL.createObjectURL(blob))
    } catch (e) {
      const msg = e instanceof Error ? e.message : '抠图请求失败，请检查网络或后端服务是否正常'
      setError(msg)
      setResultUrl(null)
    } finally {
      setLoading(false)
    }
  }, [])

  /** 处理用户选择的文件：校验格式与大小，预览原图并触发抠图 */
  const handleFileSelect = useCallback(
    (file: File) => {
      setError(null)

      // 校验格式
      const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
      if (!SUPPORTED_FORMATS.includes(ext)) {
        setError(`不支持的图片格式 .${ext || '?'}，请上传 ${SUPPORTED_FORMATS.join(' / ')} 格式`)
        return
      }
      // 校验大小
      if (file.size > MAX_FILE_SIZE) {
        setError(`文件过大（${formatFileSize(file.size)}），最大支持 ${formatFileSize(MAX_FILE_SIZE)}`)
        return
      }

      // 设置原图预览
      setOriginalSrc(URL.createObjectURL(file))
      setOriginalFileName(file.name)
      // 触发抠图
      void requestMatting(file)
    },
    [requestMatting],
  )

  /** 文件选择框 change 事件 */
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
    // 清空 value，便于重复选择同一文件
    e.target.value = ''
  }

  // 组件卸载或地址更新时释放 object URL，避免内存泄漏
  useEffect(() => {
    return () => {
      if (originalSrc) URL.revokeObjectURL(originalSrc)
    }
  }, [originalSrc])

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl)
    }
  }, [resultUrl])

  const downloadFileName = buildMattingFileName(originalFileName || 'image.png')
  const canDownload = !!resultUrl && !loading

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-gray-100 text-gray-800">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* 错误提示 */}
        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onClose={() => setError(null)} />
          </div>
        )}

        {/* 左右两栏对比布局 */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 左栏：原图预览（带上传区域） */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            {originalSrc ? (
              <ImageViewer
                src={originalSrc}
                title="原图"
                emptyText="暂无原图"
              />
            ) : (
              <ImageUploader
                onFileSelect={handleFileSelect}
                onPickClick={openFilePicker}
                disabled={loading}
              />
            )}
            {originalFileName && (
              <p className="mt-3 truncate text-xs text-gray-400">文件：{originalFileName}</p>
            )}
          </div>

          {/* 右栏：抠图结果预览（透明背景棋盘格） */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <ImageViewer
              src={resultUrl}
              title="抠图结果"
              transparent
              loading={loading}
              loadingMessage="正在抠图..."
              emptyText={loading ? '正在抠图...' : '等待上传图片后自动抠图'}
            />
          </div>
        </div>

        {/* 底部操作按钮区 */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={openFilePicker}
            disabled={loading}
            className={[
              'inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition shadow-sm',
              loading
                ? 'cursor-not-allowed bg-gray-200 text-gray-400'
                : 'bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98]',
            ].join(' ')}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 16V4m0 0L7 9m5-5l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {originalSrc ? '重新上传' : '上传图片'}
          </button>

          <DownloadButton
            href={resultUrl ?? '#'}
            fileName={downloadFileName}
            disabled={!canDownload}
          />

          <button
            type="button"
            onClick={handleReset}
            disabled={loading || (!originalSrc && !resultUrl)}
            className={[
              'inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition',
              loading || (!originalSrc && !resultUrl)
                ? 'cursor-not-allowed border-gray-200 text-gray-300'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 active:scale-[0.98]',
            ].join(' ')}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 4v6h6M20 20v-6h-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M20 10a8 8 0 00-14.9-3M4 14a8 8 0 0014.9 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            重置
          </button>
        </div>

        {/* 说明文字 */}
        <p className="mt-6 text-center text-xs text-gray-400">
          支持格式：{SUPPORTED_FORMATS.join(' / ')} · 单文件 ≤ {formatFileSize(MAX_FILE_SIZE)} · 结果为透明背景 PNG
        </p>
      </main>

      {/* 隐藏的文件选择输入框 */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  )
}
