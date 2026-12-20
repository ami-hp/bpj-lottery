
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
    Search,
    Users,
    UserPlus,
    UserRound,
    UserRoundCheck,
    UserRoundX,
    Pencil,
    Trophy,
    X,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
    setParticipantActiveAction,
} from "@/app/actions/participant.actions";

import type {
    ParticipantDTO,
} from "@/features/participants/types/participant.types";

import { ParticipantFormDialog } from
        "@/features/participants/components/participant-form-dialog";

import { DeactivateDialog } from
        "@/features/participants/components/deactivate-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ParticipantFilter = "ALL" | "ACTIVE" | "INACTIVE";

interface ParticipantManagerProps {
    initialParticipants: ParticipantDTO[];
}

function sortParticipants(
    participants: ParticipantDTO[]
): ParticipantDTO[] {
    return [...participants].sort((a, b) => {
        if (a.isActive !== b.isActive) {
            return Number(b.isActive) - Number(a.isActive);
        }

        return a.name.localeCompare(b.name);
    });
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);

    return parts
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase();
}

export function ParticipantManager({
                                       initialParticipants,
                                   }: ParticipantManagerProps) {
    const router = useRouter();

    const [participants, setParticipants] = useState(
        () => sortParticipants(initialParticipants)
    );

    const [search, setSearch] = useState("");

    const [filter, setFilter] =
        useState<ParticipantFilter>("ALL");

    const [formOpen, setFormOpen] = useState(false);

    const [editingParticipant, setEditingParticipant] =
        useState<ParticipantDTO | null>(null);

    const [deactivatingParticipant, setDeactivatingParticipant] =
        useState<ParticipantDTO | null>(null);

    const [pendingParticipantId, setPendingParticipantId] =
        useState<string | null>(null);

    const statistics = useMemo(() => {
        const activeCount = participants.filter(
            (participant) => participant.isActive
        ).length;

        const totalWins = participants.reduce(
            (total, participant) => total + participant.winCount,
            0
        );

        return {
            totalCount: participants.length,
            activeCount,
            inactiveCount: participants.length - activeCount,
            totalWins,
        };
    }, [participants]);

    const visibleParticipants = useMemo(() => {
        const normalizedSearch = search
            .trim()
            .toLocaleLowerCase();

        return participants.filter((participant) => {
            const matchesSearch = participant.name
                .toLocaleLowerCase()
                .includes(normalizedSearch);

            const matchesFilter =
                filter === "ALL" ||
                (filter === "ACTIVE" && participant.isActive) ||
                (filter === "INACTIVE" && !participant.isActive);

            return matchesSearch && matchesFilter;
        });
    }, [participants, search, filter]);

    function updateParticipant(updated: ParticipantDTO) {
        setParticipants((current) => {
            const exists = current.some(
                (item) => item.id === updated.id
            );

            const next = exists
                ? current.map((item) =>
                    item.id === updated.id ? updated : item
                )
                : [...current, updated];

            return sortParticipants(next);
        });

        router.refresh();
    }

    function openCreateDialog() {
        setEditingParticipant(null);
        setFormOpen(true);
    }

    function openEditDialog(participant: ParticipantDTO) {
        setEditingParticipant(participant);
        setFormOpen(true);
    }

    async function handleActivate(participant: ParticipantDTO) {
        if (pendingParticipantId) {
            return;
        }

        setPendingParticipantId(participant.id);

        try {
            const result = await setParticipantActiveAction({
                id: participant.id,
                isActive: true,
            });

            if (!result.ok) {
                toast.error(result.error.message);
                return;
            }

            updateParticipant(result.data);

            toast.success(
                `${result.data.name} is now eligible for future spins.`
            );
        } catch (error) {
            console.error("Participant activation failed:", error);

            toast.error(
                "Unable to activate this participant."
            );
        } finally {
            setPendingParticipantId(null);
        }
    }

    function handleDeactivated(updated: ParticipantDTO) {
        updateParticipant(updated);
        setDeactivatingParticipant(null);
    }

    const filters: {
        value: ParticipantFilter;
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
            value: "INACTIVE",
            label: "Inactive",
            count: statistics.inactiveCount,
        },
    ];

    return (
        <div className="space-y-7">

            {/* Page heading */}

            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users size={19} />
            </span>

                        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                            Participants
                        </h2>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-muted">
                        Manage the people eligible for your weekly lottery.
                    </p>
                </div>

                <Button
                    onClick={openCreateDialog}
                    className="w-full sm:w-auto"
                >
                    <UserPlus size={17} />
                    Add participant
                </Button>

            </section>

            {/* Summary cards */}

            <section
                aria-label="Participant statistics"
                className="grid gap-3 sm:grid-cols-3"
            >

                <article className="surface-card p-4">

                    <div className="flex items-center justify-between">

                        <p className="text-xs font-medium text-muted">
                            Total participants
                        </p>

                        <Users size={17} className="text-subtle" />

                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
                        {statistics.totalCount}
                    </p>

                    <p className="mt-1 text-[11px] text-subtle">
                        All registered group members
                    </p>

                </article>

                <article className="surface-card p-4">

                    <div className="flex items-center justify-between">

                        <p className="text-xs font-medium text-muted">
                            Active participants
                        </p>

                        <UserRoundCheck size={17} className="text-primary" />

                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-primary">
                        {statistics.activeCount}
                    </p>

                    <p className="mt-1 text-[11px] text-subtle">
                        Eligible for the next spin
                    </p>

                </article>

                <article className="surface-card p-4">

                    <div className="flex items-center justify-between">

                        <p className="text-xs font-medium text-muted">
                            Historical wins
                        </p>

                        <Trophy size={17} className="text-warning" />

                    </div>

                    <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
                        {statistics.totalWins}
                    </p>

                    <p className="mt-1 text-[11px] text-subtle">
                        Recorded across all participants
                    </p>

                </article>

            </section>

            {/* Participant list */}

            <section className="surface-card overflow-hidden">

                {/* Toolbar */}

                <div className="space-y-4 border-b border-border p-4 sm:p-5">

                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

                        <div>
                            <h3 className="text-sm font-semibold text-foreground">
                                Group members
                            </h3>

                            <p
                                className="mt-1 text-xs text-muted"
                                aria-live="polite"
                            >
                                Showing {visibleParticipants.length} of{" "}
                                {participants.length} participants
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
                                placeholder="Search participants..."
                                aria-label="Search participants"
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

                    <div
                        className="flex flex-wrap gap-2"
                        aria-label="Filter participants"
                    >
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
                                            : "inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-transparent px-3 text-xs font-medium text-muted transition hover:bg-surface-hover hover:text-foreground"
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

                {/* Desktop table */}

                <div className="hidden overflow-x-auto md:block">

                    <table className="w-full min-w-[700px] text-left">

                        <thead>
                        <tr className="border-b border-border bg-surface-elevated/50">

                            <th className="px-5 py-4 text-[10px] font-semibold tracking-wider text-subtle">
                                PARTICIPANT
                            </th>

                            <th className="px-5 py-4 text-[10px] font-semibold tracking-wider text-subtle">
                                STATUS
                            </th>

                            <th className="px-5 py-4 text-[10px] font-semibold tracking-wider text-subtle">
                                TOTAL WINS
                            </th>

                            <th className="px-5 py-4 text-[10px] font-semibold tracking-wider text-subtle">
                                JOINED
                            </th>

                            <th className="px-5 py-4 text-right text-[10px] font-semibold tracking-wider text-subtle">
                                ACTIONS
                            </th>

                        </tr>
                        </thead>

                        <tbody className="divide-y divide-border">

                        {visibleParticipants.map((participant) => {
                            const isPending =
                                pendingParticipantId === participant.id;

                            return (
                                <tr
                                    key={participant.id}
                                    className="transition-colors hover:bg-surface-elevated/40"
                                >

                                    <td className="px-5 py-4">

                                        <div className="flex items-center gap-3">

                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(participant.name)}
                        </span>

                                            <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {participant.name}
                          </span>

                          <span className="mt-1 block text-[10px] text-subtle">
                            Participant
                          </span>
                        </span>

                                        </div>

                                    </td>

                                    <td className="px-5 py-4">

                                        {participant.isActive ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                          <span className="size-1.5 rounded-full bg-primary" />
                          Active
                        </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated px-2.5 py-1 text-[10px] font-medium text-muted">
                          <span className="size-1.5 rounded-full bg-subtle" />
                          Inactive
                        </span>
                                        )}

                                    </td>

                                    <td className="px-5 py-4">

                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-foreground">
                        <Trophy
                            size={14}
                            className="text-warning"
                        />

                          {participant.winCount}
                      </span>

                                    </td>

                                    <td className="px-5 py-4 text-xs tabular-nums text-muted">
                                        <time dateTime={participant.createdAt}>
                                            {formatDate(participant.createdAt)}
                                        </time>
                                    </td>

                                    <td className="px-5 py-4">

                                        <div className="flex items-center justify-end gap-1">

                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => openEditDialog(participant)}
                                                aria-label={`Edit ${participant.name}`}
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </Button>

                                            {participant.isActive ? (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={isPending}
                                                    onClick={() =>
                                                        setDeactivatingParticipant(participant)
                                                    }
                                                >
                                                    <UserRoundX size={14} />
                                                    Deactivate
                                                </Button>
                                            ) : (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={Boolean(pendingParticipantId)}
                                                    onClick={() =>
                                                        handleActivate(participant)
                                                    }
                                                >
                                                    {isPending ? (
                                                        <LoaderCircle
                                                            size={14}
                                                            className="animate-spin"
                                                        />
                                                    ) : (
                                                        <UserRoundCheck size={14} />
                                                    )}

                                                    Activate
                                                </Button>
                                            )}

                                        </div>

                                    </td>

                                </tr>
                            );
                        })}

                        </tbody>

                    </table>

                </div>

                {/* Mobile participant cards */}

                <div className="divide-y divide-border md:hidden">

                    {visibleParticipants.map((participant) => {
                        const isPending =
                            pendingParticipantId === participant.id;

                        return (
                            <article
                                key={participant.id}
                                className="space-y-4 p-4"
                            >

                                <div className="flex items-center gap-3">

                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(participant.name)}
                  </span>

                                    <div className="min-w-0 flex-1">

                                        <h4 className="truncate text-sm font-semibold text-foreground">
                                            {participant.name}
                                        </h4>

                                        <p className="mt-1 text-[11px] text-muted">
                                            Joined {formatDate(participant.createdAt)}
                                        </p>

                                    </div>

                                    {participant.isActive ? (
                                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                      Active
                    </span>
                                    ) : (
                                        <span className="rounded-full bg-surface-elevated px-2.5 py-1 text-[10px] font-medium text-muted">
                      Inactive
                    </span>
                                    )}

                                </div>

                                <div className="flex items-center justify-between rounded-xl bg-surface-elevated px-3 py-2.5">

                  <span className="flex items-center gap-2 text-xs text-muted">
                    <Trophy size={14} className="text-warning" />
                    Historical wins
                  </span>

                                    <span className="text-sm font-semibold tabular-nums text-foreground">
                    {participant.winCount}
                  </span>

                                </div>

                                <div className="flex gap-2">

                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => openEditDialog(participant)}
                                    >
                                        <Pencil size={14} />
                                        Edit
                                    </Button>

                                    {participant.isActive ? (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1"
                                            onClick={() =>
                                                setDeactivatingParticipant(participant)
                                            }
                                        >
                                            <UserRoundX size={14} />
                                            Deactivate
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1"
                                            disabled={Boolean(pendingParticipantId)}
                                            onClick={() =>
                                                handleActivate(participant)
                                            }
                                        >
                                            {isPending ? (
                                                <LoaderCircle
                                                    size={14}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <UserRoundCheck size={14} />
                                            )}

                                            Activate
                                        </Button>
                                    )}

                                </div>

                            </article>
                        );
                    })}

                </div>

                {/* Empty states */}

                {visibleParticipants.length === 0 && (
                    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">

            <span className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-muted">
              <UserRound size={23} />
            </span>

                        <h3 className="text-sm font-semibold text-foreground">
                            {participants.length === 0
                                ? "Your group is empty"
                                : "No participants found"}
                        </h3>

                        <p className="mt-2 max-w-xs text-xs leading-6 text-muted">
                            {participants.length === 0
                                ? "Add your first participant to start building your lottery group."
                                : "Try another search term or change the selected filter."}
                        </p>

                        {participants.length === 0 && (
                            <Button
                                size="sm"
                                className="mt-5"
                                onClick={openCreateDialog}
                            >
                                <UserPlus size={15} />
                                Add first participant
                            </Button>
                        )}

                        {participants.length > 0 && (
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

            {/* Create / edit dialog */}

            <ParticipantFormDialog
                key={editingParticipant?.id ?? "new-participant"}
                open={formOpen}
                onOpenChange={(open) => {
                    setFormOpen(open);

                    if (!open) {
                        setEditingParticipant(null);
                    }
                }}
                participant={editingParticipant}
                onSaved={updateParticipant}
            />

            {/* Deactivation confirmation */}

            <DeactivateDialog
                participant={deactivatingParticipant}
                onClose={() => setDeactivatingParticipant(null)}
                onDeactivated={handleDeactivated}
            />

        </div>
    );
}
