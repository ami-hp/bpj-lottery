import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import {
    ArrowRight,
    ChartNoAxesCombined,
    CircleCheck,
    Coffee,
    Disc3,
    Trophy,
    Users,
} from "lucide-react";

import { MetricCard } from
        "@/components/dashboard/metric-card";

import { getStatistics } from
        "@/features/statistics/services/statistics.service";

export const metadata: Metadata = {
    title: "Statistics",
};

function formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
}

interface DistributionBarProps {
    value: number;
    label: string;
}

function DistributionBar({
                             value,
                             label,
                         }: DistributionBarProps) {
    const percentage = Math.min(
        Math.max(value, 0),
        100
    );

    return (
        <div
            role="img"
            aria-label={`${label}: ${formatPercentage(percentage)}`}
            className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated"
        >
            <div
                className="h-full rounded-full bg-primary"
                style={{
                    width: `${percentage}%`,
                }}
            />
        </div>
    );
}

export default function StatisticsPage() {
    return (
        <Suspense fallback={<StatisticsLoading />}>
            <StatisticsContent />
        </Suspense>
    );
}

function StatisticsLoading() {
    return (
        <div
            role="status"
            aria-label="Loading statistics"
            className="animate-pulse space-y-7"
        >
            <div className="space-y-3">
                <div className="h-10 w-64 rounded-xl bg-surface" />
                <div className="h-4 w-80 max-w-full rounded-lg bg-surface" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <div
                        key={index}
                        className="h-32 rounded-2xl bg-surface"
                    />
                ))}
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <div className="h-72 rounded-2xl bg-surface" />
                <div className="h-72 rounded-2xl bg-surface" />
            </div>
        </div>
    );
}

async function StatisticsContent() {
    await connection();
    const statistics = await getStatistics();

    const leadingWins =
        statistics.participants[0]?.wins ?? 0;

    const leaderCount = leadingWins > 0
        ? statistics.participants.filter(
            (participant) =>
                participant.wins === leadingWins
        ).length
        : 0;

    return (
        <div className="space-y-7">
            {/* Page heading */}

            <section>
                <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ChartNoAxesCombined size={21} />
          </span>

                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                        Lottery statistics
                    </h2>
                </div>

                <p className="mt-2 text-sm text-muted">
                    An all-time overview of your lottery activity
                    and recorded winners.
                </p>
            </section>

            {/* Metrics */}

            <section
                aria-label="Lottery overview"
                className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4"
            >
                <MetricCard
                    label="Total spins"
                    value={statistics.totalSpins}
                    description="All recorded lottery results."
                    icon={Disc3}
                />

                <MetricCard
                    label="Completed rounds"
                    value={statistics.completedRounds}
                    description={`${statistics.totalRounds} rounds created.`}
                    icon={CircleCheck}
                />

                <MetricCard
                    label="Active participants"
                    value={statistics.activeParticipants}
                    description={`${statistics.totalParticipants} registered participants.`}
                    icon={Users}
                />

                <MetricCard
                    label="Recorded drinks"
                    value={statistics.recordedDrinks}
                    description={`${statistics.missingDrinks} spins without a drink.`}
                    icon={Coffee}
                />
            </section>

            {/* Win distribution */}

            <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
                <article className="surface-card min-w-0 p-5 sm:p-6">
                    <header className="mb-6">
                        <div className="flex items-center gap-2">
                            <Trophy
                                size={18}
                                className="text-warning"
                            />

                            <h3 className="text-base font-semibold text-foreground">
                                Win distribution
                            </h3>
                        </div>

                        <p className="mt-1 text-xs leading-5 text-muted">
                            Each bar represents a share of all recorded wins.
                        </p>
                    </header>

                    {statistics.participants.length === 0 ? (
                        <div className="flex min-h-52 flex-col items-center justify-center text-center">
                            <Users
                                size={28}
                                className="text-muted"
                            />

                            <p className="mt-3 text-sm font-medium text-foreground">
                                No participants yet
                            </p>

                            <Link
                                href="/participants"
                                className="mt-3 text-xs font-semibold text-primary hover:underline"
                            >
                                Add participants
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {statistics.participants.map((participant) => (
                                <div
                                    key={participant.id}
                                    className="space-y-2"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="break-all text-sm font-medium text-foreground">
                        {participant.name}
                      </span>

                                            {!participant.isActive && (
                                                <span className="rounded-full bg-surface-elevated px-2 py-0.5 text-[10px] text-muted">
                          Inactive
                        </span>
                                            )}

                                            {leadingWins > 0 &&
                                                participant.wins === leadingWins && (
                                                    <Trophy
                                                        size={13}
                                                        aria-label="Most wins"
                                                        className="text-warning"
                                                    />
                                                )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs tabular-nums text-muted">
                        {formatPercentage(
                            participant.winShare
                        )}
                      </span>

                                            <span className="min-w-7 text-right text-sm font-semibold tabular-nums text-foreground">
                        {participant.wins}
                      </span>
                                        </div>
                                    </div>

                                    <DistributionBar
                                        value={participant.winShare}
                                        label={`${participant.name} win share`}
                                    />
                                </div>
                            ))}

                            {statistics.totalSpins === 0 && (
                                <p className="rounded-xl border border-border bg-background p-3 text-xs leading-6 text-muted">
                                    Win distribution will become available
                                    after your first lottery spin.
                                </p>
                            )}
                        </div>
                    )}

                    <p className="mt-6 border-t border-border pt-4 text-xs leading-6 text-muted">
                        Historical win shares include inactive participants.
                        They do not predict the probability of winning
                        the next spin.
                    </p>
                </article>

                <div className="space-y-5">
                    {/* Most wins */}

                    <article className="surface-card p-5 sm:p-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-foreground">
                                Most wins
                            </h3>

                            <span className="flex size-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
                <Trophy size={19} />
              </span>
                        </div>

                        {leadingWins === 0 ? (
                            <p className="mt-5 text-sm text-muted">
                                No winners recorded yet.
                            </p>
                        ) : (
                            <>
                                <p className="mt-5 break-words text-2xl font-bold tracking-tight text-foreground">
                                    {leaderCount > 1
                                        ? `${leaderCount} tied participants`
                                        : statistics.participants[0].name}
                                </p>

                                <p className="mt-2 text-sm font-medium text-warning">
                                    {leadingWins}{" "}
                                    {leadingWins === 1 ? "win" : "wins"}
                                </p>

                                {leaderCount > 1 && (
                                    <ul className="mt-3 space-y-1">
                                        {statistics.participants
                                            .filter(
                                                (participant) =>
                                                    participant.wins === leadingWins
                                            )
                                            .map((participant) => (
                                                <li
                                                    key={participant.id}
                                                    className="break-words text-xs text-muted"
                                                >
                                                    {participant.name}
                                                </li>
                                            ))}
                                    </ul>
                                )}
                            </>
                        )}
                    </article>

                    {/* Drink coverage */}

                    <article className="surface-card p-5 sm:p-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-foreground">
                                Drink records
                            </h3>

                            <Coffee
                                size={19}
                                className="text-primary"
                            />
                        </div>

                        <p className="mt-5 text-3xl font-semibold tabular-nums text-primary">
                            {formatPercentage(
                                statistics.drinkCoverage
                            )}
                        </p>

                        <p className="mt-2 text-xs text-muted">
                            {statistics.recordedDrinks} of{" "}
                            {statistics.totalSpins} spins have a drink recorded.
                        </p>

                        <div className="mt-4">
                            <DistributionBar
                                value={statistics.drinkCoverage}
                                label="Spins with a recorded drink"
                            />
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-surface-elevated p-3">
                <span className="text-xs text-muted">
                  Recorded
                </span>

                                <p className="mt-1 text-lg font-semibold text-primary">
                                    {statistics.recordedDrinks}
                                </p>
                            </div>

                            <div className="rounded-xl bg-surface-elevated p-3">
                <span className="text-xs text-muted">
                  Missing
                </span>

                                <p className="mt-1 text-lg font-semibold text-warning">
                                    {statistics.missingDrinks}
                                </p>
                            </div>
                        </div>

                        {statistics.missingDrinks > 0 && (
                            <Link
                                href="/history?drink=missing"
                                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                            >
                                Complete missing drink records
                                <ArrowRight size={14} />
                            </Link>
                        )}
                    </article>
                </div>
            </section>

            {/* Popular drinks */}

            <section className="surface-card p-5 sm:p-6">
                <header className="mb-6">
                    <div className="flex items-center gap-2">
                        <Coffee
                            size={18}
                            className="text-primary"
                        />

                        <h3 className="text-base font-semibold text-foreground">
                            Most popular drinks
                        </h3>
                    </div>

                    <p className="mt-1 text-xs text-muted">
                        Top five drinks by number of recorded spins.
                    </p>
                </header>

                {statistics.popularDrinks.length === 0 ? (
                    <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border p-5 text-center">
                        <Coffee
                            size={26}
                            className="text-muted"
                        />

                        <p className="mt-3 text-sm text-muted">
                            No drinks have been recorded yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 lg:grid-cols-2">
                        {statistics.popularDrinks.map((drink) => (
                            <div
                                key={drink.name}
                                className="space-y-3 rounded-xl border border-border bg-background p-4"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Coffee size={17} />
                    </span>

                                        <p className="break-all text-sm font-semibold text-foreground">
                                            {drink.name}
                                        </p>
                                    </div>

                                    <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                    {drink.count}
                  </span>
                                </div>

                                <DistributionBar
                                    value={drink.share}
                                    label={`${drink.name} share of recorded drinks`}
                                />

                                <p className="text-xs text-muted">
                                    {formatPercentage(drink.share)} of
                                    recorded drinks
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Round activity */}

            <section className="surface-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h3 className="text-base font-semibold text-foreground">
                            Round activity
                        </h3>

                        <p className="mt-1 text-xs text-muted">
                            Current status of all lottery rounds.
                        </p>
                    </div>

                    <Link
                        href="/rounds"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                    >
                        Manage rounds
                        <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
                        <p className="text-xs font-medium text-muted">
                            Active rounds
                        </p>

                        <p className="mt-2 text-2xl font-semibold tabular-nums text-primary">
                            {statistics.activeRounds}
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-surface-elevated p-4">
                        <p className="text-xs font-medium text-muted">
                            Completed rounds
                        </p>

                        <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
                            {statistics.completedRounds}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}