
"use client";

import { useEffect } from "react";

import "./globals.css";

interface GlobalErrorProps {
    error: Error & { digest?: string };
    retry: () => void;
}

export default function GlobalError({
                                        error,
                                        retry,
                                    }: GlobalErrorProps) {
    useEffect(() => {
        console.error("[Global Application Error]", error);

        if (error.digest) {
            console.error("Error digest:", error.digest);
        }
    }, [error]);

    return (
        <html lang="en">
        <head>
            <title>Application Error | Weekly Spin</title>
        </head>

        <body className="flex min-h-screen items-center justify-center bg-background font-sans text-foreground antialiased">
        <main className="w-full max-w-[480px] p-8 text-center">
            <h1>Something went wrong!</h1>

            <p>
                An unexpected application error occurred.
                Please try again.
            </p>

            {process.env.NODE_ENV === "development" && (
                <pre className="overflow-auto whitespace-pre-wrap break-words rounded-lg bg-surface-elevated p-4 text-left">
              {error.message}
                    {"\n\n"}
                    {error.stack}
            </pre>
            )}

            <button
                type="button"
                onClick={retry}
                className="rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary-strong"
            >
                Try again
            </button>
        </main>
        </body>
        </html>
    );
}
