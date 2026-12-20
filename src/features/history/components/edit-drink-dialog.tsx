"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
    Coffee,
    LoaderCircle,
    Pencil,
    Plus,
} from "lucide-react";

import { toast } from "sonner";

import {
    updateSpinDrinkAction,
} from "@/app/actions/spin.actions";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface EditDrinkDialogProps {
    spinId: string;
    winnerName: string;
    drinkName: string | null;
}

export function EditDrinkDialog({
                                    spinId,
                                    winnerName,
                                    drinkName,
                                }: EditDrinkDialogProps) {
    const inputId = useId();
    const errorId = `${inputId}-error`;

    const [open, setOpen] = useState(false);

    const [value, setValue] = useState(
        drinkName ?? ""
    );

    const [errorMessage, setErrorMessage] =
        useState<string | null>(null);

    const [isPending, setIsPending] =
        useState(false);

    const submitting = useRef(false);

    function handleOpenChange(nextOpen: boolean) {
        if (submitting.current) {
            return;
        }

        if (nextOpen) {
            setValue(drinkName ?? "");
            setErrorMessage(null);
        }

        setOpen(nextOpen);
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (submitting.current) {
            return;
        }

        const normalizedValue = value.trim();

        if (normalizedValue.length > 80) {
            setErrorMessage(
                "Drink name cannot exceed 80 characters."
            );

            return;
        }

        submitting.current = true;
        setIsPending(true);
        setErrorMessage(null);

        try {
            const result = await updateSpinDrinkAction({
                spinId,

                drinkName: normalizedValue || null,
            });

            if (!result.ok) {
                const message =
                    result.error.fieldErrors?.drinkName?.[0] ??
                    result.error.message;

                setErrorMessage(message);
                toast.error(message);

                return;
            }

            setValue(result.data.drinkName ?? "");

            toast.success(
                result.data.drinkName
                    ? "Drink information saved."
                    : "Drink information cleared."
            );

            setOpen(false);
        } catch (error) {
            console.error("Drink update failed:", error);

            setErrorMessage(
                "Unable to update the drink. Please try again."
            );

            toast.error("Unable to save drink information.");
        } finally {
            submitting.current = false;
            setIsPending(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={handleOpenChange}
        >
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Edit drink for ${winnerName}`}
                >
                    {drinkName ? (
                        <Pencil size={14} />
                    ) : (
                        <Plus size={14} />
                    )}

                    {drinkName ? "Edit drink" : "Add drink"}
                </Button>
            </DialogTrigger>

            <DialogContent>
                <div className="mb-6 flex items-start gap-3 pr-7">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Coffee size={21} />
          </span>

                    <div className="space-y-1">
                        <DialogTitle className="text-lg font-semibold text-foreground">
                            Record the drink
                        </DialogTitle>

                        <DialogDescription className="text-sm leading-6 text-muted">
                            Update the drink purchased by {winnerName}.
                            The original winner and winning date will
                            remain unchanged.
                        </DialogDescription>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                    aria-busy={isPending}
                >
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor={inputId}
                                className="text-sm font-medium text-foreground"
                            >
                                Drink name
                            </label>

                            <span className="text-xs tabular-nums text-muted">
                {value.length}/80
              </span>
                        </div>

                        <Input
                            id={inputId}
                            value={value}
                            maxLength={80}
                            disabled={isPending}
                            autoComplete="off"
                            placeholder="e.g. Cappuccino"
                            aria-invalid={Boolean(errorMessage)}
                            aria-describedby={
                                errorMessage ? errorId : undefined
                            }
                            onChange={(event) => {
                                setValue(event.target.value);
                                setErrorMessage(null);
                            }}
                        />

                        {errorMessage ? (
                            <p
                                id={errorId}
                                role="alert"
                                className="text-xs text-danger"
                            >
                                {errorMessage}
                            </p>
                        ) : (
                            <p className="text-xs leading-5 text-muted">
                                Leave empty to remove the recorded drink.
                            </p>
                        )}
                    </div>

                    {drinkName && (
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={isPending}
                            onClick={() => setValue("")}
                            className="text-danger hover:text-danger"
                        >
                            Clear drink
                        </Button>
                    )}

                    <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
                        <Button
                            variant="outline"
                            disabled={isPending}
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isPending}
                        >
                            {isPending && (
                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />
                            )}

                            {isPending ? "Saving..." : "Save changes"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}