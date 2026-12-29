"use client";

import {
    useRef,
    useState,
    useSyncExternalStore,
} from "react";

import type {FormEvent} from "react";

import Link from "next/link";

import {
    motion,
    useReducedMotion,
} from "motion/react";

import {
    ArrowRight,
    Coffee,
    Dices,
    LoaderCircle,
    RotateCcw,
    Trophy,
    Users,
} from "lucide-react";

import {toast} from "sonner";

import {
    createRandomSpinAction,
    updateSpinDrinkAction,
} from "@/app/actions/spin.actions";

import type {
    SpinDTO,
    WheelParticipant,
} from "@/features/spins/types/spin.types";

import {LotteryWheel} from
        "@/features/spins/components/lottery-wheel";

import {getTargetRotation} from
        "@/features/spins/utils/wheel-rotation";

import {
    clearPendingSpin,
    getPendingSnapshot,
    getServerPendingSnapshot,
    parsePendingSpin,
    readPendingSpin,
    subscribeToPendingSpin,
    writePendingSpin,
} from "@/features/spins/utils/pending-spin";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {getCryptoService} from "@/lib/crypto";

type SpinPhase =
    | "IDLE"
    | "SAVING"
    | "SPINNING"
    | "RESULT";

interface ActiveRoundOption {
    id: string;
    title: string | null;
}

interface SpinManagerProps {
    participants: WheelParticipant[];
    rounds: ActiveRoundOption[];
}

const confettiColors = [
    "var(--color-primary)",
    "var(--color-warning)",
    "var(--color-info)",
    "var(--color-decorative)",
];

export function SpinManager({
                                participants,
                                rounds,
                            }: SpinManagerProps) {
    const reducedMotion = useReducedMotion();

    const pendingSnapshot = useSyncExternalStore(
        subscribeToPendingSpin,
        getPendingSnapshot,
        getServerPendingSnapshot
    );

    const pendingSpin = parsePendingSpin(
        pendingSnapshot
    );

    const [selectedRoundId, setSelectedRoundId] =
        useState(rounds[0]?.id ?? "");

    const [selectedParticipantIds, setSelectedParticipantIds] =
        useState<string[]>(() =>
            participants.map((participant) => participant.id)
        );

    const [phase, setPhase] =
        useState<SpinPhase>("IDLE");

    const [winner, setWinner] =
        useState<SpinDTO | null>(null);

    const [rotation, setRotation] = useState(0);

    const [wheelRoster, setWheelRoster] =
        useState<WheelParticipant[] | null>(null);

    const [recovered, setRecovered] =
        useState(false);

    const [drinkName, setDrinkName] = useState("");

    const [savingDrink, setSavingDrink] =
        useState(false);

    const spinLock = useRef(false);
    const drinkLock = useRef(false);

    const selectedRound =
        rounds.find(
            (round) => round.id === selectedRoundId
        ) ?? rounds[0];

    const effectiveSelectedParticipantIds =
        pendingSpin?.participantIds ?? selectedParticipantIds;

    const selectedParticipants = participants.filter(
        (participant) =>
            effectiveSelectedParticipantIds.includes(participant.id)
    );

    const isBusy =
        phase === "SAVING" ||
        phase === "SPINNING" ||
        savingDrink;

    const canSpin =
        !isBusy &&
        (
            pendingSpin !== null ||
            (
                selectedRound !== undefined &&
                selectedParticipants.length > 0
            )
        );

    const displayedParticipants =
        wheelRoster ?? selectedParticipants;

    function clearResolvedRequest(requestId: string) {
        try {
            clearPendingSpin(requestId);
        } catch (error) {
            console.error(
                "Unable to clear pending request:",
                error
            );

            toast.warning(
                "The result is saved. Browser storage could not be cleared."
            );
        }
    }

    function finishAnimation() {
        if (
            phase !== "SPINNING" ||
            !spinLock.current
        ) {
            return;
        }

        spinLock.current = false;
        setPhase("RESULT");

        if (winner) {
            toast.success(
                `${winner.winnerName} is the winner!`
            );
        }
    }

    async function handleSpin() {
        if (
            spinLock.current ||
            drinkLock.current ||
            !canSpin
        ) {
            return;
        }

        spinLock.current = true;

        let animationStarted = false;

        try {
            let request = readPendingSpin();

            if (!request) {
                if (
                    !selectedRound ||
                    selectedParticipants.length === 0
                ) {
                    return;
                }

                request = {
                    roundId: selectedRound.id,
                    requestId: getCryptoService().randomUUID(),
                    participantIds: selectedParticipants.map(
                        (participant) => participant.id
                    ),
                };

                // Persist before sending the server request.
                writePendingSpin(request);
            }

            setPhase("SAVING");
            setWinner(null);
            setRecovered(false);
            setDrinkName("");

            const result =
                await createRandomSpinAction(request);

            if (!result.ok) {
                // INTERNAL errors may occur after a commit.
                // Retain the request ID for safe recovery.
                if (result.error.code !== "INTERNAL") {
                    clearResolvedRequest(request.requestId);
                }

                setPhase("IDLE");
                toast.error(result.error.message);

                return;
            }

            clearResolvedRequest(request.requestId);

            setWinner(result.data);
            setDrinkName(result.data.drinkName ?? "");

            const roster =
                result.data.eligibleParticipants;

            // A recovered result has no historical roster.
            // Show the saved winner without a false animation.
            if (!roster) {
                setRecovered(true);
                setPhase("RESULT");

                toast.success(
                    `Recovered winner: ${result.data.winnerName}`
                );

                return;
            }

            const winnerIndex = roster.findIndex(
                (participant) =>
                    participant.id === result.data.participantId
            );

            if (winnerIndex < 0) {
                setRecovered(true);
                setPhase("RESULT");

                toast.warning(
                    "The winner was saved, but the wheel could not display the result."
                );

                return;
            }

            setWheelRoster(roster);

            const target = getTargetRotation(
                rotation,
                winnerIndex,
                roster.length,
                reducedMotion ? 0 : 6
            );

            setRotation(target);

            if (reducedMotion) {
                setPhase("RESULT");

                toast.success(
                    `${result.data.winnerName} is the winner!`
                );

                return;
            }

            animationStarted = true;
            setPhase("SPINNING");
        } catch (error) {
            console.error("Spin request failed:", error);

            setPhase("IDLE");

            toast.error(
                "Unable to finish the request. If a pending spin exists, use Recover pending spin."
            );
        } finally {
            if (!animationStarted) {
                spinLock.current = false;
            }
        }
    }

    function handleRoundChange(value: string) {
        if (
            isBusy ||
            spinLock.current ||
            pendingSpin
        ) {
            return;
        }

        setSelectedRoundId(value);
        setWinner(null);
        setWheelRoster(null);
        setRecovered(false);
        setDrinkName("");
        setRotation(0);
        setPhase("IDLE");
    }

    function handleParticipantToggle(participantId: string) {
        if (
            isBusy ||
            spinLock.current ||
            pendingSpin
        ) {
            return;
        }

        setSelectedParticipantIds((current) =>
            current.includes(participantId)
                ? current.filter((id) => id !== participantId)
                : [...current, participantId]
        );
        setWinner(null);
        setWheelRoster(null);
        setRecovered(false);
        setDrinkName("");
        setRotation(0);
        setPhase("IDLE");
    }

    async function handleSaveDrink(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (
            !winner ||
            drinkLock.current ||
            spinLock.current
        ) {
            return;
        }

        drinkLock.current = true;
        setSavingDrink(true);

        try {
            const result = await updateSpinDrinkAction({
                spinId: winner.id,
                drinkName: drinkName.trim() || null,
            });

            if (!result.ok) {
                toast.error(result.error.message);
                return;
            }

            setWinner(result.data);
            setDrinkName(result.data.drinkName ?? "");

            toast.success("Drink information updated.");
        } catch (error) {
            console.error("Drink update failed:", error);

            toast.error(
                "Unable to update drink information."
            );
        } finally {
            drinkLock.current = false;
            setSavingDrink(false);
        }
    }

    return (
        <div className="space-y-7">
            <header>
                <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Dices size={21}/>
          </span>

                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                        The lottery
                    </h2>
                </div>

                <p className="mt-2 text-sm text-muted">
                    Spin to find out who is buying the drinks.
                </p>
            </header>

            {pendingSpin && (
                <section
                    role="status"
                    className="rounded-2xl border border-warning/25 bg-warning/5 p-4"
                >
                    <h3 className="text-sm font-semibold text-warning">
                        Unresolved spin request
                    </h3>

                    <p className="mt-1 text-xs leading-6 text-muted">
                        Recover the pending request before starting
                        another spin. Its original request ID will
                        be reused.
                    </p>
                </section>
            )}

            <section className="surface-card space-y-3 p-5 sm:flex sm:items-center sm:justify-between sm:space-y-0">
                <label
                    htmlFor="lottery-round"
                    className="text-sm font-medium text-foreground"
                >
                    Active round
                </label>

                <select
                    id="lottery-round"
                    value={selectedRound?.id ?? ""}
                    disabled={
                        isBusy ||
                        Boolean(pendingSpin) ||
                        rounds.length === 0
                    }
                    onChange={(event) =>
                        handleRoundChange(event.target.value)
                    }
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground disabled:opacity-50 sm:max-w-xs"
                >
                    {rounds.length === 0 && (
                        <option value="">
                            No active rounds
                        </option>
                    )}

                    {rounds.map((round) => (
                        <option
                            key={round.id}
                            value={round.id}
                        >
                            {round.title ?? "Untitled round"}
                        </option>
                    ))}
                </select>
            </section>

            {!selectedRound && !pendingSpin && (
                <section className="surface-card p-5">
                    <p className="text-sm text-muted">
                        Create or reopen a round to start spinning.
                    </p>

                    <Link
                        href="/rounds"
                        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                    >
                        Manage rounds
                        <ArrowRight size={15}/>
                    </Link>
                </section>
            )}

            {participants.length === 0 && !pendingSpin && (
                <section className="surface-card p-5">
                    <p className="text-sm text-muted">
                        Activate at least one participant to spin.
                    </p>

                    <Link
                        href="/participants"
                        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                    >
                        Manage participants
                        <ArrowRight size={15}/>
                    </Link>
                </section>
            )}

            <section className="surface-card overflow-hidden p-5 text-center sm:p-8">
                {!recovered ? (
                    <LotteryWheel
                        participants={displayedParticipants}
                        rotation={rotation}
                        isSpinning={phase === "SPINNING"}
                        onAnimationComplete={finishAnimation}
                    />
                ) : (
                    <div className="mx-auto flex min-h-40 max-w-md flex-col items-center justify-center">
                        <Trophy
                            size={42}
                            className="text-warning"
                        />

                        <p className="mt-4 text-sm text-muted">
                            Showing the saved result without replaying
                            the original wheel.
                        </p>
                    </div>
                )}

                <div
                    aria-live="polite"
                    className="mt-5 min-h-6 text-sm text-muted"
                >
                    {phase === "SAVING" &&
                        "Selecting and saving the winner..."}

                    {phase === "SPINNING" &&
                        "Revealing the winner..."}

                    {phase === "RESULT" &&
                        "The result has been saved."}

                    {phase === "IDLE" &&
                        `${selectedParticipants.length} of ${participants.length} participants selected`}
                </div>

                <Button
                    size="lg"
                    disabled={!canSpin}
                    onClick={handleSpin}
                    className="mt-5 w-full max-w-xs"
                >
                    {isBusy ? (
                        <LoaderCircle
                            size={19}
                            className="animate-spin"
                        />
                    ) : (
                        <Dices size={19}/>
                    )}

                    {phase === "SAVING"
                        ? "Saving result..."
                        : phase === "SPINNING"
                            ? "Spinning..."
                            : pendingSpin
                                ? "Recover pending spin"
                                : phase === "RESULT"
                                    ? "Spin again"
                                    : "Spin the wheel"}
                </Button>
            </section>

            {phase === "RESULT" && winner && (
                <motion.section
                    key={winner.id}
                    initial={
                        reducedMotion
                            ? false
                            : {opacity: 0, y: 12}
                    }
                    animate={{opacity: 1, y: 0}}
                    transition={{
                        duration: reducedMotion ? 0 : 0.35,
                    }}
                    className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-surface-elevated to-surface p-6 text-center sm:p-8"
                >
                    {!reducedMotion && !recovered && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 overflow-hidden"
                        >
                            {Array.from(
                                {length: 20},
                                (_, index) => (
                                    <motion.span
                                        key={index}
                                        className="absolute size-2 rounded-sm"
                                        initial={{
                                            opacity: 0,
                                            y: 0,
                                        }}
                                        animate={{
                                            opacity: [0, 1, 0],
                                            y: [0, -100, 120],
                                            rotate: 360 + index * 30,
                                        }}
                                        transition={{
                                            duration: 1.5,
                                            delay: (index % 5) * 0.05,
                                        }}
                                        style={{
                                            left: `${10 + (index * 37) % 80}%`,
                                            top: "30%",
                                            backgroundColor:
                                                confettiColors[
                                                index % confettiColors.length
                                                    ],
                                        }}
                                    />
                                )
                            )}
                        </div>
                    )}

                    <div className="relative">
                        <Trophy
                            size={38}
                            className="mx-auto text-warning"
                        />

                        <p className="mt-4 text-sm font-medium text-primary">
                            Winner
                        </p>

                        <h3 className="mt-2 break-words text-3xl font-bold text-foreground sm:text-4xl">
                            {winner.winnerName}
                        </h3>

                        <form
                            onSubmit={handleSaveDrink}
                            className="mx-auto mt-7 max-w-md space-y-3 rounded-xl border border-border bg-background p-4 text-left"
                        >
                            <label
                                htmlFor="winner-drink"
                                className="flex items-center gap-2 text-sm font-medium text-foreground"
                            >
                                <Coffee
                                    size={16}
                                    className="text-primary"
                                />

                                Drink name (optional)
                            </label>

                            <Input
                                id="winner-drink"
                                value={drinkName}
                                maxLength={80}
                                disabled={savingDrink}
                                placeholder="e.g. Latte"
                                onChange={(event) =>
                                    setDrinkName(event.target.value)
                                }
                            />

                            <Button
                                type="submit"
                                disabled={savingDrink}
                                className="w-full"
                            >
                                {savingDrink
                                    ? "Saving..."
                                    : "Save drink"}
                            </Button>
                        </form>

                        <Link
                            href={`/rounds/${winner.roundId}`}
                            className="mt-5 inline-flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                            View round
                            <ArrowRight size={15}/>
                        </Link>
                    </div>
                </motion.section>
            )}

            <section className="surface-card p-5">
                <div className="flex items-center gap-2">
                    <Users size={18} className="text-primary"/>

                    <h3 className="text-sm font-semibold text-foreground">
                        Currently eligible participants
                    </h3>
                </div>

                <p className="mt-2 text-xs leading-5 text-muted">
                    Check the people who can win this spin. This does not
                    change their eligibility for future spins.
                </p>

                <div
                    role="group"
                    aria-label="Participants included in this spin"
                >
                    <ul className="mt-4 flex flex-wrap gap-2">
                        {participants.map((participant) => {
                            const isSelected =
                                effectiveSelectedParticipantIds.includes(
                                    participant.id
                                );

                            return (
                                <li key={participant.id}>
                                    <label
                                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                                            isSelected
                                                ? "border-primary/30 bg-primary/5 text-foreground"
                                                : "border-border bg-surface-elevated text-muted"
                                        } ${
                                            isBusy || pendingSpin
                                                ? "cursor-not-allowed opacity-60"
                                                : "cursor-pointer"
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            disabled={
                                                isBusy || Boolean(pendingSpin)
                                            }
                                            onChange={() =>
                                                handleParticipantToggle(
                                                    participant.id
                                                )
                                            }
                                            className="size-4 accent-primary"
                                        />
                                        {participant.name}
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                {participants.length > 0 &&
                    selectedParticipants.length === 0 && (
                        <p role="status" className="mt-3 text-xs text-warning">
                            Select at least one participant to spin.
                        </p>
                    )}

                {!isBusy && phase === "RESULT" && !pendingSpin && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setWheelRoster(null);
                            setRecovered(false);
                            setWinner(null);
                            setRotation(0);
                            setPhase("IDLE");
                        }}
                        className="mt-4"
                    >
                        <RotateCcw size={14}/>
                        Reset wheel
                    </Button>
                )}
            </section>
        </div>
    );
}
