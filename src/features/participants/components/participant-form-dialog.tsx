
"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle, UserRoundPlus } from "lucide-react";
import { toast } from "sonner";

import {
    createParticipantAction,
    renameParticipantAction,
} from "@/app/actions/participant.actions";

import {
    participantNameSchema,
} from "@/features/participants/schemas/participant.schema";

import type {
    ParticipantDTO,
} from "@/features/participants/types/participant.types";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Only the name is editable in this form.
// The participant ID comes from the selected record.
const participantFormSchema = z.object({
    name: participantNameSchema,
});

interface ParticipantFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    participant: ParticipantDTO | null;
    onSaved: (participant: ParticipantDTO) => void;
}

export function ParticipantFormDialog({
                                          open,
                                          onOpenChange,
                                          participant,
                                          onSaved,
                                      }: ParticipantFormDialogProps) {
    const isEditing = participant !== null;

    const form = useForm({
        resolver: zodResolver(participantFormSchema),

        defaultValues: {
            name: participant?.name ?? "",
        },

        mode: "onBlur",
    });

    const {
        control,
        register,
        handleSubmit,
        reset,
        setError,
        formState: {
            errors,
            isSubmitting,
        },
    } = form;

    // Reset the form whenever a new dialog session begins.
    useEffect(() => {
        if (open) {
            reset({
                name: participant?.name ?? "",
            });
        }
    }, [open, participant?.id, participant?.name, reset]);

    const currentName = useWatch({
        control,
        name: "name",
    }) ?? "";

    async function onSubmit(
        values: z.output<typeof participantFormSchema>
    ) {
        try {
            const result = isEditing
                ? await renameParticipantAction({
                    id: participant.id,
                    name: values.name,
                })
                : await createParticipantAction({
                    name: values.name,
                });

            if (!result.ok) {
                const nameError =
                    result.error.fieldErrors?.name?.[0];

                if (nameError) {
                    setError("name", {
                        type: "server",
                        message: nameError,
                    });
                }

                toast.error(result.error.message);
                return;
            }

            toast.success(
                isEditing
                    ? "Participant updated successfully."
                    : "Participant added successfully."
            );

            onSaved(result.data);
            onOpenChange(false);

            reset({ name: "" });
        } catch (error) {
            console.error("Participant form submission failed:", error);

            toast.error(
                "Unable to save the participant. Please try again."
            );
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!isSubmitting) {
                    onOpenChange(nextOpen);
                }
            }}
        >
            <DialogContent>

                <div className="mb-6 flex items-start gap-3 pr-7">

          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
            <UserRoundPlus size={21} />
          </span>

                    <div className="space-y-1">

                        <DialogTitle className="text-lg font-semibold text-foreground">
                            {isEditing
                                ? "Edit participant"
                                : "Add participant"}
                        </DialogTitle>

                        <DialogDescription className="text-xs leading-5 text-muted">
                            {isEditing
                                ? "Update this participant's display name."
                                : "Add someone to your weekly lottery group."}
                        </DialogDescription>

                    </div>

                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5"
                    noValidate
                >

                    <div className="space-y-2">

                        <div className="flex items-center justify-between">

                            <label
                                htmlFor="participant-name"
                                className="text-xs font-semibold text-foreground"
                            >
                                Participant name
                            </label>

                            <span className="text-[11px] text-subtle tabular-nums">
                {currentName.length}/48
              </span>

                        </div>

                        <Input
                            id="participant-name"
                            placeholder="Enter a participant name"
                            autoComplete="off"
                            maxLength={48}
                            autoFocus
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={
                                errors.name
                                    ? "participant-name-error"
                                    : "participant-name-help"
                            }
                            {...register("name")}
                        />

                        {errors.name ? (
                            <p
                                id="participant-name-error"
                                role="alert"
                                className="text-xs text-danger"
                            >
                                {errors.name.message}
                            </p>
                        ) : (
                            <p
                                id="participant-name-help"
                                className="text-xs text-subtle"
                            >
                                Between 1 and 48 characters.
                            </p>
                        )}

                    </div>

                    {isEditing && (
                        <div className="rounded-xl border border-primary/15 bg-primary/5 p-3">

                            <p className="text-xs leading-5 text-muted">
                                Historical winners will keep their original
                                recorded names. Changing this name only affects
                                future spins.
                            </p>

                        </div>
                    )}

                    <div className="flex justify-end gap-2 border-t border-border pt-5">

                        <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="min-w-[115px]"
                        >

                            {isSubmitting ? (
                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />
                            ) : null}

                            {isSubmitting
                                ? "Saving..."
                                : isEditing
                                    ? "Save changes"
                                    : "Add participant"}

                        </Button>

                    </div>

                </form>

            </DialogContent>
        </Dialog>
    );
}
