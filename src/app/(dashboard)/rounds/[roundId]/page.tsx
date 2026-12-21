
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Coffee,
    Disc3,
    History,
    Trophy,
} from "lucide-react";

import { AppError } from "@/lib/app-error";

import { getRoundById } from
        "@/features/rounds/services/round.service";

import { RoundStatusControls } from
        "@/features/rounds/components/round-status-controls";

import { DeleteSpinDialog } from
        "@/features/spins/components/delete-spin-dialog";

export const metadata: Metadata = {
    title: "Round details",
};

interface RoundDetailsPageProps {
    params: Promise<{
        roundId: string;
    }>;
}

const TIME_ZONE =
    process.env.APP_TIME_ZONE ?? "UTC";

function formatDate(value: Date): string {
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: TIME_ZONE,
    }).format(value);
}

function formatDateTime(value: Date): string {
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: TIME_ZONE,
    }).format(value);
}

export default function RoundDetailsPage({
                                             params,
                                         }: RoundDetailsPageProps) {
    return (
        <Suspense fallback={<RoundDetailsFallback />}>
            <RoundDetailsContent params={params} />
        </Suspense>
    );
}

function RoundDetailsFallback() {
    return (
        <div
            role="status"
            aria-label="Loading round details"
            className="animate-pulse space-y-7"
        >
            <div className="h-4 w-28 rounded bg-surface" />

            <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="space-y-3">
                    <div className="h-10 w-40 rounded-xl bg-surface" />
                    <div className="h-8 w-56 rounded-lg bg-surface" />
                    <div className="h-3 w-40 rounded bg-surface" />
                </div>
                <div className="h-9 w-32 rounded-xl bg-surface" />
            </section>

            <section className="grid gap-3 sm:grid-cols-3">
                {[0, 1, 2].map((item) => (
                    <div key={item} className="surface-card space-y-3 p-4">
                        <div className="h-3 w-20 rounded bg-surface" />
                        <div className="h-7 w-24 rounded bg-surface" />
                    </div>
                ))}
            </section>

            <section className="surface-card overflow-hidden">
                <div className="space-y-3 border-b border-border p-5 sm:px-6">
                    <div className="h-5 w-32 rounded bg-surface" />
                    <div className="h-3 w-48 rounded bg-surface" />
                </div>
                <div className="divide-y divide-border">
                    {[0, 1, 2].map((item) => (
                        <div key={item} className="flex gap-3 px-5 py-5">
                            <div className="size-10 shrink-0 rounded-xl bg-surface" />
                            <div className="flex-1 space-y-3 py-1">
                                <div className="h-4 w-36 rounded bg-surface" />
                                <div className="h-3 w-48 rounded bg-surface" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

async function RoundDetailsContent({
                                      params,
                                  }: RoundDetailsPageProps) {
    const { roundId } = await params;

    let round;

    try {
        round = await getRoundById(roundId);
    } catch (error) {
        if (
            error instanceof AppError &&
            error.code === "NOT_FOUND"
        ) {
            notFound();
        }

        throw error;
    }

    const isActive = round.status === "ACTIVE";

    const title = round.title ?? "Untitled round";

    return (
        <div className="space-y-7">

            {/* Navigation */}

            <Link
                href="/rounds"
                className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-primary"
            >
                <ArrowLeft size={15} />
                Back to rounds
            </Link>

            {/* Header */}

            <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

                <div className="min-w-0">

                    <div className="flex flex-wrap items-center gap-2">

            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Disc3 size={21} />
            </span>

                        <span className="text-xs font-semibold tracking-wider text-subtle">
              ROUND DETAILS
            </span>

                        {isActive ? (
                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                Active
              </span>
                        ) : (
                            <span className="rounded-full bg-surface-elevated px-2.5 py-1 text-[10px] font-semibold text-muted">
                Completed
              </span>
                        )}

                    </div>

                    <h1 className="mt-4 break-words text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                        {title}
                    </h1>

                    <p className="mt-2 text-xs text-muted">
                        Created {formatDate(round.createdAt)}
                    </p>

                </div>

                <RoundStatusControls
                    roundId={round.id}
                    status={round.status}
                    spinCount={round.spins.length}
                />

            </section>

            {/* Statistics */}

            <section className="grid gap-3 sm:grid-cols-3">

                <article className="surface-card p-4">
                    <div className="flex items-center justify-between">
            <span className="text-xs text-muted">
              Total spins
            </span>
                        <Trophy size={17} className="text-warning" />
                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
                        {round.spins.length}
                    </p>
                </article>

                <article className="surface-card p-4">
                    <div className="flex items-center justify-between">
            <span className="text-xs text-muted">
              Created
            </span>
                        <CalendarDays size={17} className="text-primary" />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-foreground">
                        {formatDateTime(round.createdAt)}
                    </p>
                </article>

                <article className="surface-card p-4">
                    <div className="flex items-center justify-between">
            <span className="text-xs text-muted">
              Completed
            </span>
                        <CheckCircle2 size={17} className="text-primary" />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-foreground">
                        {round.completedAt
                            ? formatDateTime(round.completedAt)
                            : "Not completed"}
                    </p>
                </article>

            </section>

            {/* Spin history */}

            <section className="surface-card overflow-hidden">

                <header className="flex items-center justify-between border-b border-border p-5 sm:px-6">

                    <div>
                        <div className="flex items-center gap-2">
                            <History size={17} className="text-primary" />

                            <h2 className="text-base font-semibold text-foreground">
                                Spin history
                            </h2>
                        </div>

                        <p className="mt-1 text-xs text-muted">
                            All lottery results in this round.
                        </p>
                    </div>

                    <span className="rounded-lg bg-surface-elevated px-3 py-1.5 text-xs font-semibold tabular-nums text-foreground">
            {round.spins.length} results
          </span>

                </header>

                {round.spins.length === 0 ? (

                    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center">

            <span className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-muted">
              <Trophy size={23} />
            </span>

                        <h3 className="text-sm font-semibold text-foreground">
                            No spins recorded yet
                        </h3>

                        <p className="mt-2 max-w-xs text-xs leading-6 text-muted">
                            {isActive
                                ? "This round is ready for its first spin. Your first winner will appear here."
                                : "This round was completed without any recorded spins."}
                        </p>

                    </div>

                ) : (

                    <ol className="divide-y divide-border">

                        {round.spins.map((spin, index) => (

                            <li
                                key={spin.id}
                                className="flex items-center gap-3 px-5 py-5 transition-colors hover:bg-surface-elevated/30 sm:px-6"
                            >

                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-sm font-semibold tabular-nums text-primary">
                  {index + 1}
                </span>

                                <div className="min-w-0 flex-1">

                                    <div className="flex flex-wrap items-center gap-2">

                                        <h3 className="text-sm font-semibold text-foreground">
                                            {spin.winnerName}
                                        </h3>

                                        <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">
                      Winner
                    </span>

                                    </div>

                                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">

                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <Coffee size={13} />
                        {spin.drinkName ?? "Drink not recorded"}
                    </span>

                                        <time
                                            dateTime={spin.wonAt.toISOString()}
                                            className="inline-flex items-center gap-1.5 text-xs text-subtle"
                                        >
                                            <CalendarDays size={13} />
                                            {formatDateTime(spin.wonAt)}
                                        </time>

                                    </div>

                                </div>

                                <Trophy
                                    size={18}
                                    className="hidden shrink-0 text-warning sm:block"
                                />

                                <DeleteSpinDialog
                                    spinId={spin.id}
                                    winnerName={spin.winnerName}
                                    willReopenRound={
                                        !isActive &&
                                        round.spins.length === 1
                                    }
                                />

                            </li>

                        ))}

                    </ol>

                )}

            </section>

            {/* Status information */}

            <section className="rounded-2xl border border-primary/15 bg-primary/5 p-5">

                <div className="flex gap-3">

          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CheckCircle2 size={17} />
          </span>

                    <div>

                        <h2 className="text-sm font-semibold text-foreground">
                            {isActive
                                ? "This round is open"
                                : "This round is completed"}
                        </h2>

                        <p className="mt-1 text-xs leading-6 text-muted">
                            {isActive
                                ? "Additional spins can be added to this round. Existing historical results remain unchanged."
                                : "This round is closed to new spins. You can reopen it without losing historical records."}
                        </p>

                    </div>

                </div>

            </section>

        </div>
    );
}
