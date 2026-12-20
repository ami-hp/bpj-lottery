
"use client";

import { useState } from "react";

import {
    UserRoundX,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
    setParticipantActiveAction,
} from "@/app/actions/participant.actions";

import type {
    ParticipantDTO,
} from "@/features/participants/types/participant.types";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

interface DeactivateDialogProps {
    participant: ParticipantDTO | null;
    onClose: () => void;
    onDeactivated: (participant: ParticipantDTO) => void;
}

export function DeactivateDialog({
                                     participant,
                                     onClose,
                                     onDeactivated,
                                 }: DeactivateDialogProps) {
    const [isPending, setIsPending] = useState(false);

    async function handleDeactivate() {
        if (!participant || isPending) {
            return;
        }

        setIsPending(true);

        try {
            const result = await setParticipantActiveAction({
                id: participant.id,
                isActive: false,
            });

            if (!result.ok) {
                toast.error(result.error.message);
                return;
            }

            toast.success(
                `${result.data.name} is no longer eligible for future spins.`
            );

            onDeactivated(result.data);
            onClose();
        } catch (error) {
            console.error("Participant deactivation failed:", error);

            toast.error(
                "Unable to deactivate this participant."
            );
        } finally {
            setIsPending(false);
        }
    }

    return (
        <AlertDialog
            open={participant !== null}
            onOpenChange={(open) => {
                if (!open && !isPending) {
                    onClose();
                }
            }}
        >
            <AlertDialogContent>

                <div className="flex items-start gap-3">

          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-danger/15 bg-danger/10 text-danger">
            <UserRoundX size={21} />
          </span>

                    <div className="space-y-2">

                        <AlertDialogTitle className="text-lg font-semibold text-foreground">
                            Deactivate participant?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="text-sm leading-6 text-muted">
                            {participant
                                ? `Are you sure you want to deactivate ${participant.name}? This participant will no longer be eligible for future spins.`
                                : "Are you sure you want to deactivate this participant?"}
                        </AlertDialogDescription>

                    </div>

                </div>

                <div className="my-5 rounded-xl border border-border bg-surface-elevated p-3">

                    <p className="text-xs leading-6 text-muted">
                        <strong className="text-foreground">
                            Historical records are safe.
                        </strong>
                        {" "}
                        Previous wins and drink records will remain
                        unchanged. You can reactivate this participant later.
                    </p>

                </div>

                <div className="flex justify-end gap-2">

                    <AlertDialogCancel asChild>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                        >
                            Cancel
                        </Button>
                    </AlertDialogCancel>

                    <Button
                        type="button"
                        variant="danger"
                        disabled={isPending || participant === null}
                        onClick={handleDeactivate}
                    >

                        {isPending ? (
                            <LoaderCircle
                                size={15}
                                className="animate-spin"
                            />
                        ) : (
                            <UserRoundX size={15} />
                        )}

                        {isPending ? "Deactivating..." : "Deactivate"}

                    </Button>

                </div>

            </AlertDialogContent>
        </AlertDialog>
    );
}
