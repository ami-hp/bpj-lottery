
"use server";

import { revalidatePath } from "next/cache";

import {
    createRound,
    completeRound,
} from "@/features/rounds/services/round.service";

import {
    createRoundSchema,
    completeRoundSchema,
} from "@/features/rounds/schemas/round.schema";

import type {
    RoundDTO,
} from "@/features/rounds/types/round.types";

import type {
    ActionResult,
} from "@/lib/action-result";

import {
    actionFailure,
    invalidInput,
} from "@/lib/action-utils";

type RoundRecord = Awaited<
    ReturnType<typeof createRound>
>;

function toRoundDTO(
    round: RoundRecord
): RoundDTO {
    return {
        id: round.id,
        title: round.title,
        status: round.status,
        createdAt: round.createdAt.toISOString(),
        completedAt: round.completedAt?.toISOString() ?? null,
        spinCount: round._count.spins,
    };
}

export async function createRoundAction(
    input: unknown
): Promise<ActionResult<RoundDTO>> {
    const parsed = createRoundSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const round = await createRound(parsed.data);

        revalidatePath("/");
        revalidatePath("/rounds");

        return {
            ok: true,
            data: toRoundDTO(round),
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function completeRoundAction(
    input: unknown
): Promise<ActionResult<RoundDTO>> {
    const parsed = completeRoundSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const round = await completeRound(parsed.data.roundId);

        revalidatePath("/");
        revalidatePath("/rounds");
        revalidatePath(`/rounds/${round.id}`);
        revalidatePath("/history");
        revalidatePath("/statistics");

        return {
            ok: true,
            data: toRoundDTO(round),
        };
    } catch (error) {
        return actionFailure(error);
    }
}
