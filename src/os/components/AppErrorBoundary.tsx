import { Component, type ErrorInfo, type ReactNode } from 'react';

export interface AppErrorBoundaryProps {
  readonly appTitle: string;
  readonly children: ReactNode;
}

interface AppErrorBoundaryState {
  readonly hasError: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  public override state: AppErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[AppErrorBoundary:${this.props.appTitle}]`, error.message, info.componentStack);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div role="alert" className="m-4 rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-4 shadow-[var(--shadow-hard-sm)]">
          <p className="font-mono text-sm font-semibold text-[var(--color-terracotta-text)]">
            Module boundary recovered from an unexpected error in {this.props.appTitle}.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
