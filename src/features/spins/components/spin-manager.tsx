
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "motion/react";

import {
    ArrowRight,
    CheckCircle2,
    Coffee,
    Dices,
    LoaderCircle,
    RotateCcw,
    Trophy,
    Users,
} from "lucide-react";

import { toast } from "sonner";

import {
    createRandomSpinAction,
    updateSpinDrinkAction,
} from "@/app/actions/spin.actions";

import type {
    SpinDTO,
} from "@/features/spins/types/spin.types";

import type {
    WheelParticipant,
} from "@/features/spins/components/lottery-wheel";

import {
    LotteryWheel,
} from "@/features/spins/components/lottery-wheel";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    "#6EE7A1",
    "#F5C879",
    "#60A5FA",
    "#D8B4FE",
];

function getTargetRotation(
    currentRotation: number,
    winnerIndex: number,
    participantCount: number
): number {
    const segmentAngle = 360 / participantCount;

    // The wheel starts at -90 degrees.
    // We need the center of the selected segment
    // to align with the fixed pointer at the top.
    const segmentCenterOffset =
        (winnerIndex + 0.5) * segmentAngle;

    const targetModulo =
        (360 - (segmentCenterOffset % 360)) % 360;

    const currentModulo =
        ((currentRotation % 360) + 360) % 360;

    const alignment =
        (targetModulo - currentModulo + 360) % 360;

    // Extra turns only affect the visual animation.
    // They never influence winner selection.
    const extraTurns = 5 + Math.floor(Math.random() * 3);

    return (
        currentRotation +
        extraTurns * 360 +
        alignment
    );
}

export function SpinManager({
                                participants,
                                rounds,
                            }: SpinManagerProps) {
    const router = useRouter();

    const prefersReducedMotion = useReducedMotion();

    const [selectedRoundId, setSelectedRoundId] =
        useState(rounds[0]?.id ?? "");

    const [phase, setPhase] =
        useState<SpinPhase>("IDLE");

    const [wheelRotation, setWheelRotation] =
        useState(0);

    const [winner, setWinner] =
        useState<SpinDTO | null>(null);

    const [drinkName, setDrinkName] = useState("");

    const [isSavingDrink, setIsSavingDrink] =
        useState(false);

    const [requestFailed, setRequestFailed] =
        useState(false);

    // Keep the same request ID for retries of the same
    // logical spin, even if the request times out.
    const pendingRequestIds = useRef(
        new Map<string, string>()
    );

    const isBusy =
        phase === "SAVING" ||
        phase === "SPINNING";

    const selectedRound = rounds.find(
        (round) => round.id === selectedRoundId
    );

    const canSpin =
        selectedRound !== undefined &&
        participants.length > 0 &&
        !isBusy;

    function handleRoundChange(value: string) {
        if (isBusy) {
            return;
        }

        setSelectedRoundId(value);
        setWinner(null);
        setDrinkName("");
        setRequestFailed(false);
        setPhase("IDLE");
    }

    function handleAnimationComplete() {
        // Motion may also invoke completion during
        // initial rendering or non-spinning states.
        if (phase !== "SPINNING") {
            return;
        }

        setPhase("RESULT");
        setRequestFailed(false);

        router.refresh();

        if (winner) {
            toast.success(`${winner.winnerName} is the winner!`);
        }
    }

    async function handleSpin() {
        if (!selectedRound || !canSpin) {
            return;
        }

        if (!pendingRequestIds.current.has(selectedRoundId)) {
            pendingRequestIds.current.set(
                selectedRoundId,
                crypto.randomUUID()
            );
        }

        const requestId = pendingRequestIds.current.get(
            selectedRoundId
        );

        if (!requestId) {
            toast.error("Unable to create a spin request.");
            return;
        }

        setPhase("SAVING");
        setWinner(null);
        setDrinkName("");
        setRequestFailed(false);

        try {
            const result = await createRandomSpinAction({
                roundId: selectedRoundId,
                requestId,
            });

            if (!result.ok) {
                setPhase("IDLE");
                setRequestFailed(true);

                toast.error(result.error.message);
                return;
            }

            // The server successfully saved the spin.
            pendingRequestIds.current.delete(selectedRoundId);

            setWinner(result.data);

            const winnerIndex = participants.findIndex(
                (participant) =>
                    participant.id === result.data.participantId
            );

            // The participant list might have changed after
            // the page was loaded. Never display a false result.
            if (winnerIndex < 0) {
                setPhase("RESULT");

                router.refresh();

                toast.warning(
                    "The winner was saved, but the participant list changed. The recorded result is authoritative."
                );

                return;
            }

            const targetRotation = getTargetRotation(
                wheelRotation,
                winnerIndex,
                participants.length
            );

            if (prefersReducedMotion) {
                setWheelRotation(targetRotation);
                setPhase("RESULT");

                router.refresh();

                toast.success(
                    `${result.data.winnerName} is the winner!`
                );

                return;
            }

            // Start the wheel only after the actual winner
            // has been selected and saved on the server.
            setPhase("SPINNING");
            setWheelRotation(targetRotation);
        } catch (error) {
            console.error("Spin request failed:", error);

            // Keep the request ID so retrying the same
            // round can safely recover an already saved result.
            setPhase("IDLE");
            setRequestFailed(true);

            toast.error(
                "The spin request failed. Retry to recover the result."
            );
        }
    }

    async function handleSaveDrink(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!winner || isSavingDrink) {
            return;
        }

        setIsSavingDrink(true);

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

            toast.success(
                result.data.drinkName
                    ? "Drink information saved."
                    : "Drink information cleared."
            );

            router.refresh();
        } catch (error) {
            console.error("Drink update failed:", error);

            toast.error(
                "Unable to save drink information."
            );
        } finally {
            setIsSavingDrink(false);
        }
    }

    const showEmptyParticipants =
        participants.length === 0;

    const showEmptyRounds =
        rounds.length === 0;

    return (
        <div className="space-y-7">

            {/* Heading */}

            <section>

                <div className="flex items-center gap-2">

          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Dices size={20} />
          </span>

                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                        The Lottery
                    </h2>

                </div>

                <p className="mt-2 text-sm leading-6 text-muted">
                    Let the wheel decide who's buying the drinks this time.
                </p>

            </section>

            {/* Missing configuration */}

            {showEmptyRounds ? (
                <section className="surface-card flex min-h-72 flex-col items-center justify-center px-6 py-10 text-center">

          <span className="flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-muted">
            <Dices size={26} />
          </span>

                    <h3 className="mt-5 text-lg font-semibold text-foreground">
                        No active rounds
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                        Create a round before starting a lottery.
                    </p>

                    <Link href="/rounds" className="mt-5">
                        <Button>
                            Create a round
                            <ArrowRight size={16} />
                        </Button>
                    </Link>

                </section>
            ) : showEmptyParticipants ? (
                <section className="surface-card flex min-h-72 flex-col items-center justify-center px-6 py-10 text-center">

          <span className="flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-muted">
            <Users size={26} />
          </span>

                    <h3 className="mt-5 text-lg font-semibold text-foreground">
                        No eligible participants
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                        Add and activate at least one participant before spinning.
                    </p>

                    <Link href="/participants" className="mt-5">
                        <Button>
                            Manage participants
                            <ArrowRight size={16} />
                        </Button>
                    </Link>

                </section>
            ) : (

                <>

                    {/* Round selection */}

                    <section className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">

                        <div>
                            <p className="text-sm font-semibold text-foreground">
                                Select your round
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                The result will be saved in this round.
                            </p>
                        </div>

                        <select
                            value={selectedRoundId}
                            disabled={isBusy}
                            onChange={(event) =>
                                handleRoundChange(event.target.value)
                            }
                            aria-label="Select lottery round"
                            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50 sm:max-w-xs"
                        >

                            {rounds.map((round) => (
                                <option key={round.id} value={round.id}>
                                    {round.title ?? "Untitled round"}
                                </option>
                            ))}

                        </select>

                    </section>

                    {/* Lottery interface */}

                    <section className="surface-card overflow-hidden p-4 sm:p-7 lg:p-9">

                        <div className="mx-auto max-w-3xl">

                            <div className="mb-8 text-center">

                                <p className="text-[10px] font-semibold tracking-[0.2em] text-primary">
                                    THE WEEKLY DRAW
                                </p>

                                <h3 className="mt-2 text-xl font-semibold text-foreground">
                                    Who's buying this week?
                                </h3>

                                <p className="mt-2 text-xs text-muted">
                                    {participants.length} participants · Equal chances
                                </p>

                            </div>

                            {/* Wheel */}

                            <div className="mx-auto w-full max-w-[490px]">

                                <LotteryWheel
                                    participants={participants}
                                    rotation={wheelRotation}
                                    isSpinning={phase === "SPINNING"}
                                    onAnimationComplete={handleAnimationComplete}
                                />

                            </div>

                            {/* Wheel status */}

                            <div
                                className="mt-8 min-h-10 text-center"
                                aria-live="polite"
                                aria-atomic="true"
                            >

                                {phase === "SAVING" && (
                                    <div className="inline-flex items-center gap-2 text-xs font-medium text-muted">
                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin text-primary"
                                        />
                                        Selecting and saving your winner...
                                    </div>
                                )}

                                {phase === "SPINNING" && (
                                    <p className="text-sm font-medium text-primary">
                                        The wheel is spinning...
                                    </p>
                                )}

                                {phase === "IDLE" && requestFailed && (
                                    <p className="text-xs text-warning">
                                        Previous request was unsuccessful. Retry will reuse its request ID.
                                    </p>
                                )}

                                {phase === "RESULT" && winner && (
                                    <p className="text-xs font-medium text-primary">
                                        Your winner has been saved successfully.
                                    </p>
                                )}

                            </div>

                            {/* Spin control */}

                            <div className="mt-5 flex justify-center">

                                <Button
                                    size="lg"
                                    disabled={!canSpin}
                                    onClick={handleSpin}
                                    className="w-full max-w-xs shadow-[0_8px_30px_rgba(110,231,161,0.15)]"
                                >

                                    {phase === "SAVING" ? (
                                        <>
                                            <LoaderCircle
                                                size={19}
                                                className="animate-spin"
                                            />
                                            Saving result...
                                        </>
                                    ) : phase === "SPINNING" ? (
                                        <>
                                            <Dices size={19} />
                                            Spinning...
                                        </>
                                    ) : phase === "RESULT" ? (
                                        <>
                                            <RotateCcw size={19} />
                                            Spin again
                                        </>
                                    ) : (
                                        <>
                                            <Dices size={19} />
                                            {requestFailed ? "Retry spin" : "Spin the wheel"}
                                        </>
                                    )}

                                </Button>

                            </div>

                        </div>

                    </section>

                    {/* Result announcement */}

                    <AnimatePresence mode="wait">

                        {phase === "RESULT" && winner && (

                            <motion.section
                                key={winner.id}
                                initial={{
                                    opacity: 0,
                                    y: 25,
                                    scale: 0.96,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -10,
                                    scale: 0.98,
                                }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                                aria-live="polite"
                                aria-atomic="true"
                                className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-[#193829] via-[#14251A] to-[#101B14] p-6 text-center sm:p-8"
                            >

                                {/* Celebration particles */}

                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 overflow-hidden"
                                >

                                    {Array.from(
                                        { length: 18 },
                                        (_, index) => (
                                            <motion.span
                                                key={index}
                                                className="absolute size-2 rounded-sm"
                                                initial={{
                                                    opacity: 0,
                                                    y: 10,
                                                    rotate: 0,
                                                    scale: 0,
                                                }}
                                                animate={{
                                                    opacity: [0, 1, 1, 0],
                                                    y: [10, -70, -145, -190],
                                                    rotate: 360 + index * 35,
                                                    scale: [0, 1, 1, 0],
                                                }}
                                                transition={{
                                                    duration: 1.8,
                                                    delay: (index % 6) * 0.06,
                                                    ease: "easeOut",
                                                }}
                                                style={{
                                                    left: `${10 + ((index * 37) % 80)}%`,
                                                    top: "48%",
                                                    backgroundColor:
                                                        confettiColors[
                                                        index % confettiColors.length
                                                            ],
                                                }}
                                            />
                                        )
                                    )}

                                </div>

                                <div className="relative">

                  <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-warning/20 bg-warning/10 text-warning">
                    <Trophy size={28} />
                  </span>

                                    <p className="mt-5 text-[10px] font-semibold tracking-[0.2em] text-primary">
                                        WE HAVE A WINNER
                                    </p>

                                    <h3 className="mt-3 break-words text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                        {winner.winnerName}
                                    </h3>

                                    <p className="mt-3 text-sm text-[#A6BBAB]">
                                        Congratulations! You're buying the drinks.
                                    </p>

                                    <div className="mx-auto mt-7 max-w-md rounded-xl border border-white/10 bg-black/15 p-4 text-left">

                                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                                            <Coffee size={16} className="text-primary" />
                                            Record the drink
                                        </div>

                                        <p className="mt-1 text-xs leading-5 text-[#A6BBAB]">
                                            Optional. You can also update this information later.
                                        </p>

                                        <form
                                            onSubmit={handleSaveDrink}
                                            className="mt-4 flex flex-col gap-2 sm:flex-row"
                                        >

                                            <Input
                                                value={drinkName}
                                                onChange={(event) =>
                                                    setDrinkName(event.target.value)
                                                }
                                                placeholder="e.g. Cappuccino"
                                                maxLength={80}
                                                aria-label="Drink name"
                                                className="border-white/10 bg-black/20"
                                            />

                                            <Button
                                                type="submit"
                                                disabled={isSavingDrink}
                                                variant="primary"
                                            >
                                                {isSavingDrink ? (
                                                    <LoaderCircle
                                                        size={15}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <CheckCircle2 size={15} />
                                                )}

                                                Save drink
                                            </Button>

                                        </form>

                                        {winner.drinkName && (
                                            <p className="mt-3 text-xs text-primary">
                                                Recorded: {winner.drinkName}
                                            </p>
                                        )}

                                    </div>

                                    <p className="mt-6 text-[10px] text-[#82998A]">
                                        This spin has been permanently recorded.
                                    </p>

                                </div>

                            </motion.section>

                        )}

                    </AnimatePresence>

                    {/* Participant roster */}

                    <section className="surface-card p-5 sm:p-6">

                        <div className="flex items-center justify-between gap-3">

                            <div>
                                <h3 className="text-sm font-semibold text-foreground">
                                    Eligible participants
                                </h3>

                                <p className="mt-1 text-xs text-muted">
                                    Everyone has an equal chance of winning.
                                </p>
                            </div>

                            <span className="rounded-lg bg-surface-elevated px-3 py-1.5 text-xs font-semibold tabular-nums text-foreground">
                {participants.length}
              </span>

                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">

                            {participants.map((participant) => (
                                <span
                                    key={participant.id}
                                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-elevated px-3 py-2 text-xs font-medium text-muted"
                                >
                  <span className="size-1.5 rounded-full bg-primary" />
                                    {participant.name}
                </span>
                            ))}

                        </div>

                        <div className="mt-5 border-t border-border pt-4">

                            <Link
                                href="/participants"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-primary"
                            >
                                Manage participants
                                <ArrowRight size={14} />
                            </Link>

                        </div>

                    </section>

                </>

            )}

        </div>
    );
}
