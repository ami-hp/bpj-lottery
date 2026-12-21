import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Coffee,
    History,
    Search,
    Trophy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    EditDrinkDialog,
} from "@/features/history/components/edit-drink-dialog";

import { getHistory } from
        "@/features/history/services/history.service";

import type {
    HistoryFilters,
} from "@/features/history/types/history.types";

import {
    formatDateTime,
    getAppTimeZone,
} from "@/lib/format-date";

export const metadata: Metadata = {
    title: "History",
};

interface HistoryPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

function buildPageUrl(
    filters: HistoryFilters,
    page: number
): string {
    const params = new URLSearchParams();

    if (filters.q) {
        params.set("q", filters.q);
    }

    if (filters.roundId) {
        params.set("roundId", filters.roundId);
    }

    if (filters.drink !== "all") {
        params.set("drink", filters.drink);
    }

    if (page > 1) {
        params.set("page", String(page));
    }

    const query = params.toString();

    return query ? `/history?${query}` : "/history";
}

const selectClassName =
    "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground transition focus:border-primary focus:ring-2 focus:ring-primary/15";

export default async function HistoryPage({
                                              searchParams,
                                          }: HistoryPageProps) {

    const params = await searchParams;
    await connection();
    const { filters, result } = await getHistory(params);

    const hasFilters =
        filters.q !== "" ||
        filters.roundId !== "" ||
        filters.drink !== "all";

    const firstItem =
        result.total === 0
            ? 0
            : (result.page - 1) * result.pageSize + 1;

    const lastItem = Math.min(
        result.page * result.pageSize,
        result.total
    );

    return (
        <div className="space-y-7">
            {/* Page heading */}

            <section>
                <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <History size={21} />
          </span>

                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                        Spin history
                    </h2>
                </div>

                <p className="mt-2 text-sm text-muted">
                    Browse previous winners and manage drink records.
                </p>
            </section>

            {/* Search and filters */}

            <section className="surface-card p-5">
                <form
                    key={JSON.stringify(filters)}
                    action="/history"
                    method="get"
                    className="grid items-end gap-4 lg:grid-cols-[2fr_1fr_1fr_auto]"
                >
                    <div className="min-w-0 space-y-2">
                        <label
                            htmlFor="history-search"
                            className="text-xs font-medium text-muted"
                        >
                            Search
                        </label>

                        <div className="relative">
                            <Search
                                size={16}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                            />

                            <Input
                                id="history-search"
                                name="q"
                                defaultValue={filters.q}
                                placeholder="Winner, drink, or round..."
                                maxLength={100}
                                className="pl-9"
                            />
                        </div>
                    </div>

                    <div className="min-w-0 space-y-2">
                        <label
                            htmlFor="history-round"
                            className="text-xs font-medium text-muted"
                        >
                            Round
                        </label>

                        <select
                            id="history-round"
                            name="roundId"
                            defaultValue={filters.roundId}
                            className={selectClassName}
                        >
                            <option value="">All rounds</option>

                            {result.rounds.map((round) => (
                                <option
                                    key={round.id}
                                    value={round.id}
                                >
                                    {round.title ?? "Untitled round"}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="history-drink"
                            className="text-xs font-medium text-muted"
                        >
                            Drink status
                        </label>

                        <select
                            id="history-drink"
                            name="drink"
                            defaultValue={filters.drink}
                            className={selectClassName}
                        >
                            <option value="all">All results</option>
                            <option value="recorded">
                                Drink recorded
                            </option>
                            <option value="missing">
                                Drink missing
                            </option>
                        </select>
                    </div>

                    <Button
                        type="submit"
                        className="h-11 w-full"
                    >
                        <Search size={16} />
                        Apply filters
                    </Button>
                </form>

                {hasFilters && (
                    <div className="mt-4 border-t border-border pt-4">
                        <Link
                            href="/history"
                            className="text-xs font-medium text-primary hover:underline"
                        >
                            Clear all filters
                        </Link>
                    </div>
                )}
            </section>

            {/* History results */}

            <section className="surface-card overflow-hidden">
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
                    <div>
                        <h3 className="text-base font-semibold text-foreground">
                            Lottery results
                        </h3>

                        <p className="mt-1 text-xs text-muted">
                            Showing {firstItem}–{lastItem} of{" "}
                            {result.total} results
                        </p>
                    </div>

                    <span className="flex items-center gap-2 text-xs text-muted">
            <CalendarDays size={14} />
                        {getAppTimeZone()}
          </span>
                </header>

                {result.items.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-surface-elevated text-muted">
              <History size={25} />
            </span>

                        <h3 className="mt-4 text-base font-semibold text-foreground">
                            {hasFilters
                                ? "No matching results"
                                : "No spins recorded yet"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                            {hasFilters
                                ? "Try a different search term or change your filters."
                                : "Your lottery results will appear here after your first spin."}
                        </p>

                        <Link
                            href={hasFilters ? "/history" : "/spin"}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
                        >
                            {hasFilters
                                ? "Clear filters"
                                : "Start spinning"}

                            <ArrowRight size={16} />
                        </Link>
                    </div>
                ) : (
                    <div>
                        {/* Desktop column headings */}

                        <div className="hidden grid-cols-[1.2fr_1fr_1fr_auto] gap-4 border-b border-border bg-surface-elevated/50 px-5 py-3 lg:grid">
              <span className="text-xs font-semibold text-muted">
                Winner
              </span>

                            <span className="text-xs font-semibold text-muted">
                Round / date
              </span>

                            <span className="text-xs font-semibold text-muted">
                Drink
              </span>

                            <span className="min-w-28 text-right text-xs font-semibold text-muted">
                Actions
              </span>
                        </div>

                        {/* Responsive result rows */}

                        <ul className="divide-y divide-border">
                            {result.items.map((spin) => (
                                <li
                                    key={spin.id}
                                    className="grid min-w-0 gap-4 px-5 py-5 transition-colors hover:bg-surface-elevated/30 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-center"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
                      <Trophy size={18} />
                    </span>

                                        <p className="min-w-0 break-words text-sm font-semibold text-foreground">
                                            {spin.winnerName}
                                        </p>
                                    </div>

                                    <div className="min-w-0 space-y-1">
                    <span className="block text-xs text-subtle lg:hidden">
                      Round
                    </span>

                                        <Link
                                            href={`/rounds/${spin.round.id}`}
                                            className="block break-words text-sm font-medium text-primary hover:underline"
                                        >
                                            {spin.round.title ?? "Untitled round"}
                                        </Link>

                                        <time
                                            dateTime={spin.wonAt}
                                            className="block text-xs text-muted"
                                        >
                                            {formatDateTime(spin.wonAt)}
                                        </time>
                                    </div>

                                    <div className="min-w-0 space-y-1">
                    <span className="block text-xs text-subtle lg:hidden">
                      Drink
                    </span>

                                        {spin.drinkName ? (
                                            <span className="inline-flex max-w-full items-start gap-2 text-sm text-foreground">
                        <Coffee
                            size={16}
                            className="mt-0.5 shrink-0 text-primary"
                        />

                        <span className="break-all">
                          {spin.drinkName}
                        </span>
                      </span>
                                        ) : (
                                            <span className="inline-flex rounded-full bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
                        Not recorded
                      </span>
                                        )}
                                    </div>

                                    <div className="flex lg:min-w-28 lg:justify-end">
                                        <EditDrinkDialog
                                            spinId={spin.id}
                                            winnerName={spin.winnerName}
                                            drinkName={spin.drinkName}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Pagination */}

                {result.totalPages > 1 && (
                    <nav
                        aria-label="History pagination"
                        className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5"
                    >
            <span className="text-xs text-muted">
              Page {result.page} of {result.totalPages}
            </span>

                        <div className="flex gap-2">
                            {result.page > 1 ? (
                                <Link
                                    href={buildPageUrl(
                                        filters,
                                        result.page - 1
                                    )}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-surface-hover"
                                >
                                    <ArrowLeft size={14} />
                                    Previous
                                </Link>
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled
                                >
                                    <ArrowLeft size={14} />
                                    Previous
                                </Button>
                            )}

                            {result.page < result.totalPages ? (
                                <Link
                                    href={buildPageUrl(
                                        filters,
                                        result.page + 1
                                    )}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-surface-hover"
                                >
                                    Next
                                    <ArrowRight size={14} />
                                </Link>
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled
                                >
                                    Next
                                    <ArrowRight size={14} />
                                </Button>
                            )}
                        </div>
                    </nav>
                )}
            </section>
        </div>
    );
}