
import type { FallbackProps } from "react-error-boundary";

export function ErrorFallback({
                                  error,
                                  resetErrorBoundary,
                              }: FallbackProps) {
    const errorMessage =
        error instanceof Error
            ? error.message
            : "An unexpected error occurred.";

    const errorStack =
        error instanceof Error ? error.stack : undefined;

    return (
        <main
            role="alert"
            className="flex min-h-screen flex-col items-center justify-center gap-4 p-6"
        >
            <h1 className="text-2xl font-bold text-danger">
                Something went wrong!
            </h1>

            <p className="text-muted">
                We encountered an unexpected problem.
            </p>

            {import.meta.env.DEV && (
                <details className="w-full max-w-2xl rounded-lg bg-surface-elevated p-4">
                    <summary className="cursor-pointer font-semibold">
                        Development error details
                    </summary>

                    <pre className="mt-4 overflow-auto whitespace-pre-wrap text-sm text-danger">
            {errorMessage}
                        {"\n\n"}
                        {errorStack}
          </pre>
                </details>
            )}

            <button
                type="button"
                onClick={resetErrorBoundary}
                className="rounded-lg bg-primary px-5 py-2 text-primary-foreground hover:bg-primary-strong"
            >
                Try again
            </button>
        </main>
    );
}
