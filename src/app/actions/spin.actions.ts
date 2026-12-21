"use server";

import { revalidatePath } from "next/cache";

import {
    createRandomSpin,
    deleteSpin,
    updateSpinDrink,
} from "@/features/spins/services/spin.service";

import {
    createSpinSchema,
    deleteSpinSchema,
    updateSpinDrinkSchema,
} from "@/features/spins/schemas/spin.schema";

import type {
    SpinDTO,
    SpinResultDTO,
} from "@/features/spins/types/spin.types";

import type { ActionResult } from
        "@/lib/action-result";

import {
    actionFailure,
    invalidInput,
} from "@/lib/action-utils";

type SpinRecord = Awaited<
    ReturnType<typeof updateSpinDrink>
>;

function toSpinDTO(spin: SpinRecord): SpinDTO {
    return {
        id: spin.id,
        requestId: spin.requestId,
        participantId: spin.participantId,
        roundId: spin.roundId,
        winnerName: spin.winnerName,
        drinkName: spin.drinkName,
        wonAt: spin.wonAt.toISOString(),
        createdAt: spin.createdAt.toISOString(),
        updatedAt: spin.updatedAt.toISOString(),
    };
}

function revalidateSpinPages(roundId: string) {
    revalidatePath("/");
    revalidatePath("/spin");
    revalidatePath("/participants");
    revalidatePath("/rounds");
    revalidatePath(`/rounds/${roundId}`);
    revalidatePath("/history");
    revalidatePath("/statistics");
}

export async function createRandomSpinAction(
    input: unknown
): Promise<ActionResult<SpinResultDTO>> {
    const parsed = createSpinSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const spin = await createRandomSpin(parsed.data);

        revalidateSpinPages(spin.roundId);

        return {
            ok: true,

            data: {
                ...toSpinDTO(spin),
                eligibleParticipants: spin.eligibleParticipants,
            },
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function updateSpinDrinkAction(
    input: unknown
): Promise<ActionResult<SpinDTO>> {
    const parsed = updateSpinDrinkSchema.safeParse(
        input
    );

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const spin = await updateSpinDrink(parsed.data);

        revalidateSpinPages(spin.roundId);

        return {
            ok: true,
            data: toSpinDTO(spin),
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function deleteSpinAction(
    input: unknown
): Promise<ActionResult<{
    spinId: string;
    roundId: string;
    roundReopened: boolean;
}>> {
    const parsed = deleteSpinSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const deletedSpin = await deleteSpin(parsed.data);

        revalidateSpinPages(deletedSpin.roundId);

        return {
            ok: true,
            data: {
                spinId: deletedSpin.id,
                roundId: deletedSpin.roundId,
                roundReopened: deletedSpin.roundReopened,
            },
        };
    } catch (error) {
        return actionFailure(error);
    }
}