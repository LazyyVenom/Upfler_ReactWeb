import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportError } from "@/lib/analytics";
import { FailureView } from "@/shared/components/Failure/FailureView";
import { isChunkLoadError } from "@/shared/components/Failure/failureKind";

interface Props {
  children: ReactNode;
  resetKey?: string;
}

interface State {
  error: unknown;
  failedKey: string | undefined;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, failedKey: undefined };

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error: error ?? new Error("Unknown render error") };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (state.error && state.failedKey === undefined) return { failedKey: props.resetKey };
    if (state.error && props.resetKey !== state.failedKey) {
      return { error: null, failedKey: undefined };
    }
    return null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError(error, {
      source: "error_boundary",
      chunk_load: isChunkLoadError(error),
      component_stack: info.componentStack?.slice(0, 2000) ?? null,
    });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <FailureView kind={isChunkLoadError(this.state.error) ? "update" : "crash"} />;
  }
}

export default ErrorBoundary;
