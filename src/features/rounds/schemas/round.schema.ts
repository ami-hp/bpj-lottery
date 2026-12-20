
import { z } from "zod";

export const roundIdSchema = z
    .string()
    .trim()
    .min(1, "Round ID is required.")
    .max(64);

const roundTitleSchema = z.preprocess(
    (value) => {
        if (
            typeof value === "string" &&
            value.trim() === ""
        ) {
            return undefined;
        }

        return value;
    },
    z
        .string()
        .trim()
        .min(1, "Round title cannot be empty.")
        .max(80, "Round title cannot exceed 80 characters.")
        .optional()
        .transform((value) => value?.normalize("NFC"))
);

export const createRoundSchema = z.object({
    title: roundTitleSchema,
});

export const updateRoundTitleSchema = z.object({
    roundId: roundIdSchema,
    title: roundTitleSchema,
});

export const completeRoundSchema = z.object({
    roundId: roundIdSchema,
});

export const reopenRoundSchema = z.object({
    roundId: roundIdSchema,
});

export type CreateRoundInput = z.infer<
    typeof createRoundSchema
>;

export type UpdateRoundTitleInput = z.infer<
    typeof updateRoundTitleSchema
>;

export type CompleteRoundInput = z.infer<
    typeof completeRoundSchema
>;

export type ReopenRoundInput = z.infer<
    typeof reopenRoundSchema
>;
