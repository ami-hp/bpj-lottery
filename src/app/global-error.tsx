
"use client";

import { useEffect } from "react";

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

        <body
            style={{
                margin: 0,
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Arial, sans-serif",
                background: "#fafafa",
                color: "#18181b",
            }}
        >
        <main
            style={{
                maxWidth: "480px",
                padding: "32px",
                textAlign: "center",
            }}
        >
            <h1>Something went wrong!</h1>

            <p>
                An unexpected application error occurred.
                Please try again.
            </p>

            {process.env.NODE_ENV === "development" && (
                <pre
                    style={{
                        padding: "16px",
                        background: "#eee",
                        borderRadius: "8px",
                        textAlign: "left",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                    }}
                >
              {error.message}
                    {"\n\n"}
                    {error.stack}
            </pre>
            )}

            <button
                type="button"
                onClick={retry}
                style={{
                    padding: "12px 24px",
                    border: 0,
                    borderRadius: "8px",
                    background: "#18181b",
                    color: "#fff",
                    cursor: "pointer",
                }}
            >
                Try again
            </button>
        </main>
        </body>
        </html>
    );
}
