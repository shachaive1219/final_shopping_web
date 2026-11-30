import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070D19] text-[#F1F6FF] grid place-items-center p-6">
          <div className="max-w-md w-full bg-[#0E172A] border border-white/15 rounded-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-white">
              일시적인 오류가 발생했습니다
            </h1>
            <p className="text-sm text-[#94A8C7]">
              페이지를 새로고침하여 스토어 세션을 다시 불러와 주세요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-bold text-sm px-5 py-2.5 rounded-lg cursor-pointer"
            >
              새로고침
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
