import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportError } from "@/lib/analytics";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError(error, {
      source: "error_boundary",
      component_stack: info.componentStack?.slice(0, 2000) ?? null,
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 bg-ui-base text-ui-text p-6 text-center">
        <h1 className="text-2xl font-semibold">Something broke</h1>
        <p className="text-sm text-ui-text-secondary max-w-md">
          This page failed to load. If the app was updated a moment ago,
          reloading will fetch the latest version.
        </p>
        <div className="flex gap-3">
          <button
            onClick={this.handleRetry}
            className="px-4 py-2 rounded-lg bg-ui-hover hover:bg-ui-active transition-colors"
          >
            Try again
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-opacity"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
