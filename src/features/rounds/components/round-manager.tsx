
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    Search,
    Disc3,
    Trophy,
    CalendarDays,
    Plus,
    ArrowRight,
    Pencil,
    CircleCheck,
    CircleDot,
    X,
} from "lucide-react";

import type {
    RoundDTO,
} from "@/features/rounds/types/round.types";

import { RoundFormDialog } from
        "@/features/rounds/components/round-form-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type RoundFilter = "ALL" | "ACTIVE" | "COMPLETED";

interface RoundManagerProps {
    initialRounds: RoundDTO[];
}

function sortRounds(rounds: RoundDTO[]): RoundDTO[] {
    return [...rounds].sort((a, b) => {
        return b.createdAt.localeCompare(a.createdAt);
    });
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeZone: "UTC",
    }).format(new Date(value));
}

function getRoundTitle(
    round: RoundDTO,
    index?: number
): string {
    return round.title?.trim() || (
        index === undefined
            ? "Untitled round"
            : `Round ${index + 1}`
    );
}

export function RoundManager({
                                 initialRounds,
                             }: RoundManagerProps) {
    const router = useRouter();

    const [rounds, setRounds] = useState(
        () => sortRounds(initialRounds)
    );

    const [search, setSearch] = useState("");

    const [filter, setFilter] =
        useState<RoundFilter>("ALL");

    const [formOpen, setFormOpen] = useState(false);

    const [editingRound, setEditingRound] =
        useState<RoundDTO | null>(null);

    const statistics = useMemo(() => {
        const activeCount = rounds.filter(
            (round) => round.status === "ACTIVE"
        ).length;

        const completedCount = rounds.filter(
            (round) => round.status === "COMPLETED"
        ).length;

        const totalSpins = rounds.reduce(
            (total, round) => total + round.spinCount,
            0
        );

        return {
            totalCount: rounds.length,
            activeCount,
            completedCount,
            totalSpins,
        };
    }, [rounds]);

    const visibleRounds = useMemo(() => {
        const normalizedSearch = search
            .trim()
            .toLocaleLowerCase();

        return rounds.filter((round) => {
            const titleMatches = (
                round.title ?? ""
            )
                .toLocaleLowerCase()
                .includes(normalizedSearch);

            const statusMatches =
                filter === "ALL" ||
                (filter === "ACTIVE" && round.status === "ACTIVE") ||
                (filter === "COMPLETED" && round.status === "COMPLETED");

            return titleMatches && statusMatches;
        });
    }, [rounds, search, filter]);

    function updateRound(updated: RoundDTO) {
        setRounds((current) => {
            const exists = current.some(
                (round) => round.id === updated.id
            );

            const next = exists
                ? current.map((round) =>
                    round.id === updated.id ? updated : round
                )
                : [...current, updated];

            return sortRounds(next);
        });

        router.refresh();
    }

    function openCreateDialog() {
        setEditingRound(null);
        setFormOpen(true);
    }

    function openEditDialog(round: RoundDTO) {
        setEditingRound(round);
        setFormOpen(true);
    }

    const filters: {
        value: RoundFilter;
        label: string;
        count: number;
    }[] = [
        {
            value: "ALL",
            label: "All",
            count: statistics.totalCount,
        },
        {
            value: "ACTIVE",
            label: "Active",
            count: statistics.activeCount,
        },
        {
            value: "COMPLETED",
            label: "Completed",
            count: statistics.completedCount,
        },
    ];

    return (
        <div className="space-y-7">

            {/* Header */}

            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <div className="flex items-center gap-2">

            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Disc3 size={19} />
            </span>

                        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                            Rounds
                        </h2>

                    </div>

                    <p className="mt-2 text-sm leading-6 text-muted">
                        Organize your lottery spins into rounds.
                    </p>
                </div>

                <Button
                    onClick={openCreateDialog}
                    className="w-full sm:w-auto"
                >
                    <Plus size={17} />
                    Create round
                </Button>

            </section>

            {/* Statistics */}

            <section className="grid gap-3 sm:grid-cols-3">

                <article className="surface-card p-4">

                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-muted">
                            Total rounds
                        </p>

                        <Disc3 size={17} className="text-subtle" />
                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
                        {statistics.totalCount}
                    </p>

                    <p className="mt-1 text-[11px] text-subtle">
                        All created rounds
                    </p>

                </article>

                <article className="surface-card p-4">

                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-muted">
                            Active rounds
                        </p>

                        <CircleDot size={17} className="text-primary" />
                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-primary">
                        {statistics.activeCount}
                    </p>

                    <p className="mt-1 text-[11px] text-subtle">
                        Available for additional spins
                    </p>

                </article>

                <article className="surface-card p-4">

                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-muted">
                            Total spins
                        </p>

                        <Trophy size={17} className="text-warning" />
                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
                        {statistics.totalSpins}
                    </p>

                    <p className="mt-1 text-[11px] text-subtle">
                        Across all rounds
                    </p>

                </article>

            </section>

            {/* Round listing */}

            <section className="surface-card overflow-hidden">

                {/* Toolbar */}

                <div className="space-y-4 border-b border-border p-4 sm:p-5">

                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

                        <div>
                            <h3 className="text-sm font-semibold text-foreground">
                                Your rounds
                            </h3>

                            <p
                                aria-live="polite"
                                className="mt-1 text-xs text-muted"
                            >
                                Showing {visibleRounds.length} of {rounds.length} rounds
                            </p>
                        </div>

                        <div className="relative w-full lg:max-w-xs">

                            <Search
                                size={16}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
                            />

                            <Input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search rounds..."
                                aria-label="Search rounds"
                                className="pl-9 pr-9"
                            />

                            {search && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setSearch("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-foreground"
                                >
                                    <X size={15} />
                                </button>
                            )}

                        </div>

                    </div>

                    {/* Filters */}

                    <div className="flex flex-wrap gap-2" aria-label="Filter rounds">

                        {filters.map((item) => {
                            const selected = filter === item.value;

                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setFilter(item.value)}
                                    className={
                                        selected
                                            ? "inline-flex h-9 items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-3 text-xs font-semibold text-primary"
                                            : "inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-muted transition hover:bg-surface-hover hover:text-foreground"
                                    }
                                >

                                    {item.label}

                                    <span
                                        className={
                                            selected
                                                ? "rounded-md bg-primary/15 px-1.5 py-0.5 text-[10px]"
                                                : "rounded-md bg-surface-elevated px-1.5 py-0.5 text-[10px]"
                                        }
                                    >
                    {item.count}
                  </span>

                                </button>
                            );
                        })}

                    </div>

                </div>

                {/* Cards */}

                {visibleRounds.length > 0 ? (
                    <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">

                        {visibleRounds.map((round) => {
                            const isActive = round.status === "ACTIVE";

                            return (
                                <article
                                    key={round.id}
                                    className="surface-card-interactive flex min-w-0 flex-col p-5"
                                >

                                    <div className="flex items-start justify-between gap-3">

                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
                      <Disc3 size={21} />
                    </span>

                                        {isActive ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                        <span className="size-1.5 rounded-full bg-primary" />
                        Active
                      </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated px-2.5 py-1 text-[10px] font-medium text-muted">
                        <CircleCheck size={12} />
                        Completed
                      </span>
                                        )}

                                    </div>

                                    <div className="mt-5 min-w-0">

                                        <h4 className="truncate text-base font-semibold text-foreground">
                                            {round.title || "Untitled round"}
                                        </h4>

                                        <p className="mt-1 break-all text-[10px] text-subtle">
                                            ID: {round.id}
                                        </p>

                                    </div>

                                    <div className="mt-5 grid grid-cols-2 gap-3">

                                        <div className="rounded-xl bg-surface-elevated p-3">
                                            <div className="flex items-center gap-1.5 text-subtle">
                                                <Trophy size={13} />
                                                <span className="text-[10px]">
                          Spins
                        </span>
                                            </div>

                                            <p className="mt-2 text-lg font-semibold tabular-nums text-foreground">
                                                {round.spinCount}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-surface-elevated p-3">
                                            <div className="flex items-center gap-1.5 text-subtle">
                                                <CalendarDays size={13} />
                                                <span className="text-[10px]">
                          Created
                        </span>
                                            </div>

                                            <p className="mt-2 text-xs font-semibold text-foreground">
                                                {formatDate(round.createdAt)}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4">

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => openEditDialog(round)}
                                        >
                                            <Pencil size={13} />
                                            Rename
                                        </Button>

                                        <Link
                                            href={`/rounds/${round.id}`}
                                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary/10 px-3 text-xs font-semibold text-primary transition hover:bg-primary/15"
                                        >
                                            View details
                                            <ArrowRight size={14} />
                                        </Link>

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                ) : (

                    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">

            <span className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-muted">
              <Disc3 size={23} />
            </span>

                        <h3 className="text-sm font-semibold text-foreground">
                            {rounds.length === 0
                                ? "No rounds created yet"
                                : "No matching rounds"}
                        </h3>

                        <p className="mt-2 max-w-xs text-xs leading-6 text-muted">
                            {rounds.length === 0
                                ? "Create your first round to start organizing lottery spins."
                                : "Try a different search term or change the selected filter."}
                        </p>

                        {rounds.length === 0 ? (
                            <Button
                                size="sm"
                                className="mt-5"
                                onClick={openCreateDialog}
                            >
                                <Plus size={15} />
                                Create first round
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                variant="ghost"
                                className="mt-4"
                                onClick={() => {
                                    setSearch("");
                                    setFilter("ALL");
                                }}
                            >
                                Clear filters
                            </Button>
                        )}

                    </div>

                )}

            </section>

            {/* Form dialog */}

            <RoundFormDialog
                key={editingRound?.id ?? "new-round"}
                open={formOpen}
                onOpenChange={(open) => {
                    setFormOpen(open);

                    if (!open) {
                        setEditingRound(null);
                    }
                }}
                round={editingRound}
                onSaved={updateRound}
            />

        </div>
    );
}
