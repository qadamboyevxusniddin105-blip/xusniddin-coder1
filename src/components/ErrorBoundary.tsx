import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('App crashed:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center bg-[#0a0d14] text-zinc-100">
        <p className="text-lg font-semibold">Something went wrong / Xatolik yuz berdi</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-[#E2F16D] px-5 py-2 text-sm font-semibold text-[#111111]"
        >
          Reload / Qayta yuklash
        </button>
      </div>
    );
  }
}
