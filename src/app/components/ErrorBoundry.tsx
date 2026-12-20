
import { ErrorBoundary } from "react-error-boundary";
import type { FallbackProps } from "react-error-boundary";
import {ReactNode} from "react";

function ErrorFallback({
                         error,
                         resetErrorBoundary,
                       }: FallbackProps) {
  return (
      <div role="alert">
        <h2>Something went wrong.</h2>

        {/*<pre>{error?.message ?? ""}</pre>*/}

        <button onClick={resetErrorBoundary}>
          Try again
        </button>
      </div>
  );
}

interface AppErrorBoundaryProps {
  children: ReactNode;
}

export function AppErrorBoundary({
                                   children,
                                 }: AppErrorBoundaryProps) {
  return (
      <ErrorBoundary
          FallbackComponent={ErrorFallback}
          onError={(error, info) => {
            console.error("React rendering error:", error);
            console.error("Component stack:", info.componentStack);
          }}
      >
        {children}
      </ErrorBoundary>
  );
}
