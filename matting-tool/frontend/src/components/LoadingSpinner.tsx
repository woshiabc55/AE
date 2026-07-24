// 加载动画组件

interface LoadingSpinnerProps {
  /** 加载提示文案 */
  message?: string
}

/** 转圈加载动画，配合可选提示文案 */
export default function LoadingSpinner({ message = '加载中...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  )
}
