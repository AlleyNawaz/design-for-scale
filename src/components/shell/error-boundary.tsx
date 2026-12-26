import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { BrandMark } from './brand-mark';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Design for Scale] Uncaught UI error:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetWorkspace = () => {
    try {
      for (const key of [
        'dfs-workbench-v1',
        'dfs-learning-v2',
        'dfs-projects-portfolio-v1',
        'dfs-career-prep-v1',
        'dfs-leadership-growth-v1',
        'dfs-practices-v1',
        'dfs-collaboration-v1',
        'dfs-knowledge-v1',
      ]) {
        localStorage.removeItem(key);
      }
    } catch {
      // Storage unavailable
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] p-6 text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-xs)]">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="text-sm font-semibold tracking-[-0.015em]">
              Design for Scale
            </span>
          </div>

          <h1 className="mt-5 text-base font-semibold tracking-[-0.015em]">
            Something went wrong
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {this.state.message}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={this.handleReload}>
              Reload workbench
            </Button>
            <Button variant="secondary" size="sm" onClick={this.handleResetWorkspace}>
              Clear all local data &amp; reload
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
