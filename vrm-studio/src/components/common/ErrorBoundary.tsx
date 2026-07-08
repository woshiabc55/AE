import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/** 通用错误边界：用于包裹会抛异常的子树（如 WebGL Canvas） */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error): void {
    console.error("[ErrorBoundary]", error);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-space-900">
        <div className="w-12 h-12 rounded-full border-2 border-magenta/50 flex items-center justify-center">
          <span className="text-magenta text-xl">!</span>
        </div>
        <p className="font-display text-sm text-ink-50">视口初始化失败</p>
        <p className="text-[11px] text-ink-300 max-w-xs leading-relaxed">
          {this.state.error?.message ?? "未知错误"}
          <br />
          请确认浏览器支持 WebGL，或尝试刷新页面。
        </p>
        <button onClick={this.handleRetry} className="btn-primary mt-1">
          重试
        </button>
      </div>
    );
  }
}
