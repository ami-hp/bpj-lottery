
import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFoundPage() {
    return (
        <main className="flex min-h-[70vh] items-center justify-center px-5">

            <section className="max-w-md text-center">

                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-muted">
                    <SearchX size={25} />
                </div>

                <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-primary">
                    ERROR 404
                </p>

                <h1 className="mt-3 text-2xl font-semibold text-foreground">
                    Page not found
                </h1>

                <p className="mt-3 text-sm leading-7 text-muted">
                    The page you&#39;re looking for doesn&#39;t exist or may
                    have been moved.
                </p>

                <Link
                    href="/public"
                    className="mt-7 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
                >
                    <ArrowLeft size={16} />
                    Back to dashboard
                </Link>

            </section>

        </main>
    );
}
