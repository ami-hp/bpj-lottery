
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    CircleCheck,
    RotateCcw,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
    completeRoundAction,
    reopenRoundAction,
} from "@/app/actions/round.actions";

import type {
    RoundStatus,
} from "@/features/rounds/types/round.types";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

interface RoundStatusControlsProps {
    roundId: string;
    status: RoundStatus;
    spinCount: number;
}

export function RoundStatusControls({
                                        roundId,
                                        status,
                                        spinCount,
                                    }: RoundStatusControlsProps) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    const isActive = status === "ACTIVE";

    const canComplete = spinCount > 0;

    async function handleConfirm() {
        if (isPending) {
            return;
        }

        setIsPending(true);

        try {
            const result = isActive
                ? await completeRoundAction({ roundId })
                : await reopenRoundAction({ roundId });

            if (!result.ok) {
                toast.error(result.error.message);
                return;
            }

            toast.success(
                isActive
                    ? "Round completed successfully."
                    : "Round reopened successfully."
            );

            setOpen(false);

            router.refresh();
        } catch (error) {
            console.error("Round status update failed:", error);

            toast.error(
                "Unable to update the round. Please try again."
            );
        } finally {
            setIsPending(false);
        }
    }

    return (
        <>
            {isActive ? (
                <Button
                    disabled={!canComplete}
                    onClick={() => setOpen(true)}
                    title={
                        canComplete
                            ? "Complete this round"
                            : "Add at least one spin before completing this round"
                    }
                >
                    <CircleCheck size={16} />
                    Complete round
                </Button>
            ) : (
                <Button
                    variant="outline"
                    onClick={() => setOpen(true)}
                >
                    <RotateCcw size={16} />
                    Reopen round
                </Button>
            )}

            <AlertDialog
                open={open}
                onOpenChange={(nextOpen) => {
                    if (!isPending) {
                        setOpen(nextOpen);
                    }
                }}
            >
                <AlertDialogContent>

                    <div className="flex items-start gap-3">

            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
              {isActive ? (
                  <CircleCheck size={21} />
              ) : (
                  <RotateCcw size={21} />
              )}
            </span>

                        <div className="space-y-2">

                            <AlertDialogTitle className="text-lg font-semibold text-foreground">
                                {isActive
                                    ? "Complete this round?"
                                    : "Reopen this round?"}
                            </AlertDialogTitle>

                            <AlertDialogDescription className="text-sm leading-6 text-muted">
                                {isActive
                                    ? "This round will no longer accept new spins. All existing winners and drink records will remain unchanged."
                                    : "This round will become active again and will accept additional spins. All historical results will remain unchanged."}
                            </AlertDialogDescription>

                        </div>

                    </div>

                    <div className="mt-6 flex justify-end gap-2">

                        <AlertDialogCancel asChild>
                            <Button
                                variant="outline"
                                disabled={isPending}
                            >
                                Cancel
                            </Button>
                        </AlertDialogCancel>

                        <Button
                            variant={isActive ? "primary" : "secondary"}
                            disabled={isPending}
                            onClick={handleConfirm}
                        >
                            {isPending && (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            )}

                            {isPending
                                ? "Processing..."
                                : isActive
                                    ? "Complete round"
                                    : "Reopen round"}
                        </Button>

                    </div>

                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
