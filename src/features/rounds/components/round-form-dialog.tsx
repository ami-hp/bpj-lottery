
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

import {
    LoaderCircle,
    PlusCircle,
    Pencil,
} from "lucide-react";

import { toast } from "sonner";

import {
    createRoundAction,
    updateRoundTitleAction,
} from "@/app/actions/round.actions";

import {
    createRoundSchema,
} from "@/features/rounds/schemas/round.schema";

import type {
    RoundDTO,
} from "@/features/rounds/types/round.types";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RoundFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    round: RoundDTO | null;
    onSaved: (round: RoundDTO) => void;
}

type RoundFormValues = z.output<typeof createRoundSchema>;

export function RoundFormDialog({
                                    open,
                                    onOpenChange,
                                    round,
                                    onSaved,
                                }: RoundFormDialogProps) {
    const isEditing = round !== null;

    const form = useForm({
        resolver: zodResolver(createRoundSchema),

        defaultValues: {
            title: round?.title ?? "",
        },

        mode: "onBlur",
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
        },
    } = form;

    async function onSubmit(values: RoundFormValues) {
        try {
            const result = isEditing
                ? await updateRoundTitleAction({
                    roundId: round.id,
                    title: values.title,
                })
                : await createRoundAction(values);

            if (!result.ok) {
                const titleError =
                    result.error.fieldErrors?.title?.[0];

                if (titleError) {
                    form.setError("title", {
                        type: "server",
                        message: titleError,
                    });
                }

                toast.error(result.error.message);
                return;
            }

            toast.success(
                isEditing
                    ? "Round title updated successfully."
                    : "Round created successfully."
            );

            onSaved(result.data);

            reset({ title: round?.title ?? "" });
            onOpenChange(false);
        } catch (error) {
            console.error("Round form submission failed:", error);

            toast.error(
                "Unable to save the round. Please try again."
            );
        }
    }

    function handleDialogChange(nextOpen: boolean) {
        if (isSubmitting) {
            return;
        }

        if (!nextOpen) {
            reset({
                title: round?.title ?? "",
            });
        }

        onOpenChange(nextOpen);
    }

    return (
        <Dialog
            open={open}
            onOpenChange={handleDialogChange}
        >
            <DialogContent>

                <div className="mb-6 flex items-start gap-3 pr-7">

          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
            {isEditing ? (
                <Pencil size={20} />
            ) : (
                <PlusCircle size={20} />
            )}
          </span>

                    <div className="space-y-1">

                        <DialogTitle className="text-lg font-semibold text-foreground">
                            {isEditing ? "Edit round" : "Create a round"}
                        </DialogTitle>

                        <DialogDescription className="text-xs leading-5 text-muted">
                            {isEditing
                                ? "Change the title of your lottery round."
                                : "Create a new round to organize your lottery spins."}
                        </DialogDescription>

                    </div>

                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5"
                    noValidate
                >

                    <div className="space-y-2">

                        <label
                            htmlFor="round-title"
                            className="text-xs font-semibold text-foreground"
                        >
                            Round title
                            <span className="ml-1 font-normal text-muted">
                (Optional)
              </span>
                        </label>

                        <Input
                            id="round-title"
                            placeholder="e.g. Friday Drinks"
                            maxLength={80}
                            autoComplete="off"
                            aria-invalid={Boolean(errors.title)}
                            aria-describedby={
                                errors.title
                                    ? "round-title-error"
                                    : "round-title-help"
                            }
                            {...register("title")}
                        />

                        {errors.title ? (
                            <p
                                id="round-title-error"
                                role="alert"
                                className="text-xs text-danger"
                            >
                                {errors.title.message}
                            </p>
                        ) : (
                            <p
                                id="round-title-help"
                                className="text-xs leading-5 text-subtle"
                            >
                                Leave empty to use an automatically displayed title.
                            </p>
                        )}

                    </div>

                    {isEditing && (
                        <div className="rounded-xl border border-primary/15 bg-primary/5 p-3">

                            <p className="text-xs leading-6 text-muted">
                                Changing a round title will not modify its
                                historical spins, winners, or drink records.
                            </p>

                        </div>
                    )}

                    <div className="flex justify-end gap-2 border-t border-border pt-5">

                        <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => handleDialogChange(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="min-w-[120px]"
                        >

                            {isSubmitting && (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            )}

                            {isSubmitting
                                ? "Saving..."
                                : isEditing
                                    ? "Save changes"
                                    : "Create round"}

                        </Button>

                    </div>

                </form>

            </DialogContent>
        </Dialog>
    );
}
