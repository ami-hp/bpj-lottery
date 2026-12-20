
"use client";

import { useEffect } from "react";
import Link from "next/link";

import {
    AlertTriangle,
    RefreshCcw,
} from "lucide-react";

interface ErrorPageProps {
    error: Error & {
        digest?: string;
    };

    reset: () => void;
}

export default function ErrorPage({
                                      error,
                                      reset,
                                  }: ErrorPageProps) {
    useEffect(() => {
        console.error("Weekly Spin application error:", error);
    }, [error]);

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-5">

            <section className="max-w-md text-center">

                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-danger/20 bg-danger/10 text-danger">
                    <AlertTriangle size={25} />
                </div>

                <h1 className="mt-6 text-xl font-semibold text-foreground">
                    Something went wrong
                </h1>

                <p className="mt-3 text-sm leading-7 text-muted">
                    The application encountered an unexpected error.
                    You can try again or return to your dashboard.
                </p>

                {error.digest && (
                    <p className="mt-3 text-xs text-subtle">
                        Reference: {error.digest}
                    </p>
                )}

                <div className="mt-7 flex flex-wrap justify-center gap-3">

                    <button
                        type="button"
                        onClick={reset}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
                    >
                        <RefreshCcw size={15} />
                        Try again
                    </button>

                    <Link
                        href="/public"
                        className="inline-flex h-10 items-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground transition hover:bg-surface-hover"
                    >
                        Dashboard
                    </Link>

                </div>

            </section>

        </main>
    );
}
