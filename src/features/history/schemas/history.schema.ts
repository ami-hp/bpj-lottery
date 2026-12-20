import { z } from "zod";

export const historyFiltersSchema = z.object({
    q: z.string().trim().max(100).catch(""),

    roundId: z.string().trim().max(64).catch(""),

    drink: z
        .enum(["all", "recorded", "missing"])
        .catch("all"),

    page: z
        .coerce
        .number()
        .int()
        .positive()
        .max(Number.MAX_SAFE_INTEGER)
        .catch(1),
});