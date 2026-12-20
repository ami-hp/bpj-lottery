
"use client";

import { ErrorBoundary } from "react-error-boundary";
import type { FallbackProps } from "react-error-boundary";
import type { ReactNode } from "react";

function ErrorFallback({
                           resetErrorBoundary,
                       }: FallbackProps) {
    return (
        <div role="alert">
            <h2>Something went wrong.</h2>

            <p>
                An unexpected error occurred. Please try again.
            </p>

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
