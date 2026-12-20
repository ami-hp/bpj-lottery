
"use server";

import { revalidatePath } from "next/cache";

import {
    createRound,
    renameRound,
    completeRound,
    reopenRound,
} from "@/features/rounds/services/round.service";

import {
    createRoundSchema,
    updateRoundTitleSchema,
    completeRoundSchema,
    reopenRoundSchema,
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

function toRoundDTO(round: RoundRecord): RoundDTO {
    return {
        id: round.id,
        title: round.title,
        status: round.status,
        createdAt: round.createdAt.toISOString(),
        completedAt: round.completedAt?.toISOString() ?? null,
        spinCount: round._count.spins,
    };
}

function revalidateRoundPages(roundId?: string) {
    revalidatePath("/");
    revalidatePath("/rounds");

    if (roundId) {
        revalidatePath(`/rounds/${roundId}`);
    }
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

        revalidateRoundPages(round.id);

        return {
            ok: true,
            data: toRoundDTO(round),
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function updateRoundTitleAction(
    input: unknown
): Promise<ActionResult<RoundDTO>> {
    const parsed = updateRoundTitleSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const round = await renameRound(parsed.data);

        revalidateRoundPages(round.id);
        revalidatePath("/history");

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

        revalidateRoundPages(round.id);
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

export async function reopenRoundAction(
    input: unknown
): Promise<ActionResult<RoundDTO>> {
    const parsed = reopenRoundSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const round = await reopenRound(parsed.data.roundId);

        revalidateRoundPages(round.id);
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
