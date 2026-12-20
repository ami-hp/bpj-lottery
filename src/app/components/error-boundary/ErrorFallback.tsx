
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
            <h1 className="text-2xl font-bold text-red-600">
                Something went wrong!
            </h1>

            <p className="text-gray-600">
                We encountered an unexpected problem.
            </p>

            {import.meta.env.DEV && (
                <details className="w-full max-w-2xl rounded-lg bg-gray-100 p-4">
                    <summary className="cursor-pointer font-semibold">
                        Development error details
                    </summary>

                    <pre className="mt-4 overflow-auto whitespace-pre-wrap text-sm text-red-600">
            {errorMessage}
                        {"\n\n"}
                        {errorStack}
          </pre>
                </details>
            )}

            <button
                type="button"
                onClick={resetErrorBoundary}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
                Try again
            </button>
        </main>
    );
}
