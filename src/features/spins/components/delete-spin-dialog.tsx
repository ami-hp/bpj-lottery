"use client";

import { useState } from "react";

import {
    LoaderCircle,
    Trash2,
} from "lucide-react";

import { toast } from "sonner";

import {
    deleteSpinAction,
} from "@/app/actions/spin.actions";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

interface DeleteSpinDialogProps {
    spinId: string;
    winnerName: string;
    willReopenRound: boolean;
}

export function DeleteSpinDialog({
                                     spinId,
                                     winnerName,
                                     willReopenRound,
                                 }: DeleteSpinDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    async function handleDelete() {
        if (isPending) {
            return;
        }

        setIsPending(true);

        try {
            const result = await deleteSpinAction({ spinId });

            if (!result.ok) {
                toast.error(result.error.message);
                return;
            }

            toast.success(
                result.data.roundReopened
                    ? "Spin record deleted. The completed round was reopened because it has no remaining results."
                    : "Spin record deleted."
            );

            setOpen(false);
        } catch (error) {
            console.error("Spin deletion failed:", error);

            toast.error(
                "Unable to delete this spin record. Please try again."
            );
        } finally {
            setIsPending(false);
        }
    }

    return (
        <AlertDialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!isPending) {
                    setOpen(nextOpen);
                }
            }}
        >
            <AlertDialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted hover:text-danger"
                    aria-label={`Delete ${winnerName}'s spin record`}
                    title="Delete spin record"
                >
                    <Trash2 size={17} />
                </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
                <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-danger/15 bg-danger/10 text-danger">
                        <Trash2 size={21} />
                    </span>

                    <div className="space-y-2">
                        <AlertDialogTitle className="text-lg font-semibold text-foreground">
                            Delete this spin record?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="text-sm leading-6 text-muted">
                            This permanently removes {winnerName}&apos;s result from this round and updates its history and statistics.
                            {willReopenRound && " Since this is the last result in a completed round, the round will be reopened."}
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
                        variant="danger"
                        disabled={isPending}
                        onClick={handleDelete}
                    >
                        {isPending ? (
                            <LoaderCircle
                                size={15}
                                className="animate-spin"
                            />
                        ) : (
                            <Trash2 size={15} />
                        )}
                        {isPending ? "Deleting..." : "Delete record"}
                    </Button>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}