// 顶部标题栏组件

/** 应用顶部标题栏：应用名称 + 副标题 */
export default function Header() {
  return (
    <header className="bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 shadow-lg">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-6 py-8 text-center">
        <div className="mb-2 flex items-center gap-2">
          <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 5a1 1 0 011-1h4l2 2h8a1 1 0 011 1v3l-9 9-8-8V5z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="9" cy="10" r="1.4" fill="currentColor" />
          </svg>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">AI 抠图工具</h1>
        </div>
        <p className="text-sm text-brand-50 sm:text-base">上传图片，自动去除背景</p>
      </div>
    </header>
  )
}
