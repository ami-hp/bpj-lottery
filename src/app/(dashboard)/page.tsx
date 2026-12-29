
import type { Metadata } from "next";
import Link from "next/link";

import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    CirclePlus,
    Disc3,
    History,
    Trophy,
    Users,
} from "lucide-react";

import { MetricCard } from "@/components/dashboard/metric-card";

import { getDashboardOverview } from
        "@/features/dashboard/services/dashboard.service";

export const metadata: Metadata = {
    title: "Dashboard",
};

function formatDate(date: Date): string {
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

export default async function DashboardPage() {
    const overview = await getDashboardOverview();

    const {
        activeParticipantCount,
        totalSpinCount,
        totalRoundCount,
        completedRoundCount,
    } = overview.stats;

    return (
        <div className="space-y-8">

            {/* Welcome section */}

            <section className="relative isolate overflow-hidden rounded-[28px] border border-primary/15 bg-gradient-to-br from-surface-elevated via-surface to-background p-6 primary-glow sm:p-9 lg:p-10">

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 rounded-full border border-primary/10"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-16 -z-10 size-64 rounded-full border border-primary/10"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 -top-7 -z-10 size-44 rounded-full border border-primary/10"
                />

                <div className="relative max-w-2xl">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-primary">
                        <Disc3 size={13} />
                        YOUR WEEKLY RITUAL
                    </div>

                    <h2 className="text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[44px]">
                        Make this week&apos;s
                        <br />

                        <span className="text-primary">
              gift exchange memorable.
            </span>
                    </h2>

                    <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
                        Bring your crew together, spin the wheel, and
                        discover who is bringing a gift this week.
                        Every winner becomes part of your history.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">

                        <Link
                            href="/rounds"
                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
                        >
                            <CirclePlus size={17} />
                            Start a round
                            <ArrowRight size={16} />
                        </Link>

                        <Link
                            href="/participants"
                            className="inline-flex h-11 items-center gap-2 rounded-xl border border-foreground/10 bg-foreground/5 px-5 text-sm font-medium text-foreground transition hover:bg-foreground/10"
                        >
                            Manage your crew
                            <ArrowUpRight size={16} />
                        </Link>

                    </div>

                </div>

            </section>

            {/* Statistics */}

            <section>

                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-foreground">
                            At a glance
                        </h2>

                        <p className="mt-1 text-xs text-muted">
                            An overview of your lottery activity.
                        </p>
                    </div>

                    <span className="hidden items-center gap-2 text-[11px] text-subtle sm:flex">
            <CalendarDays size={14} />
            All-time overview
          </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    <MetricCard
                        label="Active participants"
                        value={activeParticipantCount}
                        description="People eligible for the next spin."
                        icon={Users}
                    />

                    <MetricCard
                        label="Total spins"
                        value={totalSpinCount}
                        description="All recorded lottery results."
                        icon={Disc3}
                    />

                    <MetricCard
                        label="Completed rounds"
                        value={completedRoundCount}
                        description={`${totalRoundCount} rounds created in total.`}
                        icon={Trophy}
                    />

                </div>

            </section>

            {/* Activity and getting started */}

            <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">

                {/* Recent activity */}

                <article className="surface-card min-w-0 p-5 sm:p-6">

                    <div className="mb-6 flex items-center justify-between">

                        <div>
                            <div className="flex items-center gap-2">
                                <History size={17} className="text-primary" />

                                <h2 className="text-base font-semibold text-foreground">
                                    Recent spins
                                </h2>
                            </div>

                            <p className="mt-1 text-xs text-muted">
                                Your latest lottery results.
                            </p>
                        </div>

                        <Link
                            href="/history"
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary transition hover:text-primary-strong"
                        >
                            View history
                            <ArrowUpRight size={14} />
                        </Link>

                    </div>

                    {overview.recentSpins.length === 0 ? (
                        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border px-5 py-8 text-center">

              <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-surface-elevated text-muted">
                <History size={22} />
              </span>

                            <h3 className="text-sm font-semibold text-foreground">
                                No spins recorded yet
                            </h3>

                            <p className="mt-2 max-w-xs text-xs leading-6 text-muted">
                                Your previous winners will appear here after you complete your first spin.
                            </p>

                            <Link
                                href="/rounds"
                                className="mt-4 text-xs font-semibold text-primary hover:text-primary-strong"
                            >
                                Create your first round
                            </Link>

                        </div>
                    ) : (

                        <div className="divide-y divide-border">

                            {overview.recentSpins.map((spin) => (

                                <div
                                    key={spin.id}
                                    className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
                                >

                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Trophy size={18} />
                  </span>

                                    <div className="min-w-0 flex-1">

                                        <p className="truncate text-sm font-semibold text-foreground">
                                            {spin.winnerName}
                                        </p>

                                        <p className="mt-1 truncate text-xs text-muted">
                                            {spin.round.title ?? "Untitled round"}
                                            {" · "}
                                            {spin.drinkName ?? "Gift not recorded"}
                                        </p>

                                    </div>

                                    <time
                                        dateTime={spin.wonAt.toISOString()}
                                        className="shrink-0 text-[11px] text-subtle"
                                    >
                                        {formatDate(spin.wonAt)}
                                    </time>

                                </div>

                            ))}

                        </div>

                    )}

                </article>

                {/* Quick start */}

                <article className="surface-card p-5 sm:p-6">

                    <div className="mb-6 flex items-center gap-2">
                        <CheckCircle2 size={17} className="text-primary" />

                        <h2 className="text-base font-semibold text-foreground">
                            Getting started
                        </h2>
                    </div>

                    <div className="space-y-5">

                        <Link
                            href="/participants"
                            className="group flex gap-3"
                        >

              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-primary">
                <span className="text-xs font-semibold">01</span>
              </span>

                            <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground transition group-hover:text-primary">
                  Add your participants
                </span>

                <span className="mt-1 block text-xs leading-5 text-muted">
                  Build the list of people eligible for the draw.
                </span>
              </span>

                            <ArrowUpRight
                                size={15}
                                className="mt-1 text-subtle transition group-hover:text-primary"
                            />

                        </Link>

                        <Link
                            href="/rounds"
                            className="group flex gap-3"
                        >

              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-primary">
                <span className="text-xs font-semibold">02</span>
              </span>

                            <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground transition group-hover:text-primary">
                  Create a round
                </span>

                <span className="mt-1 block text-xs leading-5 text-muted">
                  Organize one or more spins into a round.
                </span>
              </span>

                            <ArrowUpRight
                                size={15}
                                className="mt-1 text-subtle transition group-hover:text-primary"
                            />

                        </Link>

                        <div className="flex gap-3">

              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-primary">
                <span className="text-xs font-semibold">03</span>
              </span>

                            <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">
                  Spin and reveal the winner
                </span>

                <span className="mt-1 block text-xs leading-5 text-muted">
                  Let the lottery decide who brings the gift.
                </span>
              </span>

                        </div>

                    </div>

                    <div className="mt-7 rounded-xl border border-primary/15 bg-primary/5 p-4">
                        <p className="text-xs font-semibold text-primary">
                            The goal is simple
                        </p>

                        <p className="mt-2 text-xs leading-6 text-muted">
                            Every spin is saved. Every winner stays in your history,
                            even when people leave the group.
                        </p>
                    </div>

                </article>

            </section>

        </div>
    );
}
