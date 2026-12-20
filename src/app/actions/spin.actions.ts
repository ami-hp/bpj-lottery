
"use server";

import { revalidatePath } from "next/cache";

import {
    createRandomSpin,
    updateSpinDrink,
} from "@/features/spins/services/spin.service";

import {
    createSpinSchema,
    updateSpinDrinkSchema,
} from "@/features/spins/schemas/spin.schema";

import type {
    SpinDTO,
} from "@/features/spins/types/spin.types";

import type {
    ActionResult,
} from "@/lib/action-result";

import {
    actionFailure,
    invalidInput,
} from "@/lib/action-utils";

type SpinRecord = Awaited<
    ReturnType<typeof createRandomSpin>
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

export async function createRandomSpinAction(
    input: unknown
): Promise<ActionResult<SpinDTO>> {
    const parsed = createSpinSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const spin = await createRandomSpin(parsed.data);

        revalidatePath("/");
        revalidatePath("/rounds");
        revalidatePath(`/rounds/${spin.roundId}`);
        revalidatePath("/history");
        revalidatePath("/statistics");

        return {
            ok: true,
            data: toSpinDTO(spin),
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function updateSpinDrinkAction(
    input: unknown
): Promise<ActionResult<SpinDTO>> {
    const parsed = updateSpinDrinkSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const spin = await updateSpinDrink(parsed.data);

        revalidatePath("/");
        revalidatePath("/participants");
        revalidatePath("/rounds");
        revalidatePath(`/rounds/${spin.roundId}`);
        revalidatePath("/history");
        revalidatePath("/statistics");

        return {
            ok: true,
            data: toSpinDTO(spin),
        };
    } catch (error) {
        return actionFailure(error);
    }
}
