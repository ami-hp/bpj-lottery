
import { z } from "zod";

const idSchema = z
    .string()
    .trim()
    .min(1, "ID is required.")
    .max(64);

export const createSpinSchema = z.object({
    roundId: idSchema,

    requestId: z
        .string()
        .uuid("A valid request ID is required."),
});

const drinkNameSchema = z.preprocess(
    (value) => {
        if (
            typeof value === "string" &&
            value.trim() === ""
        ) {
            return null;
        }

        return value;
    },
    z
        .string()
        .trim()
        .max(80, "Drink name cannot exceed 80 characters.")
        .nullable()
        .transform((value) => value?.normalize("NFC") ?? null)
);

export const updateSpinDrinkSchema = z.object({
    spinId: idSchema,
    drinkName: drinkNameSchema,
});

export const deleteSpinSchema = z.object({
    spinId: idSchema,
});

export type CreateSpinInput = z.infer<
    typeof createSpinSchema
>;

export type UpdateSpinDrinkInput = z.infer<
    typeof updateSpinDrinkSchema
>;

export type DeleteSpinInput = z.infer<
    typeof deleteSpinSchema
>;
