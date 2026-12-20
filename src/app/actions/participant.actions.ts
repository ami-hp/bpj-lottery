
"use server";

import { revalidatePath } from "next/cache";

import {
    createParticipant,
    renameParticipant,
    setParticipantActive,
} from "@/features/participants/services/participant.service";

import {
    createParticipantSchema,
    renameParticipantSchema,
    setParticipantActiveSchema,
} from "@/features/participants/schemas/participant.schema";

import type {
    ParticipantDTO,
} from "@/features/participants/types/participant.types";

import type {
    ActionResult,
} from "@/lib/action-result";

import {
    actionFailure,
    invalidInput,
} from "@/lib/action-utils";

type ParticipantRecord = Awaited<
    ReturnType<typeof createParticipant>
>;

function toParticipantDTO(
    participant: ParticipantRecord
): ParticipantDTO {
    return {
        id: participant.id,
        name: participant.name,
        isActive: participant.isActive,
        createdAt: participant.createdAt.toISOString(),
        updatedAt: participant.updatedAt.toISOString(),
        winCount: participant._count.spins,
    };
}

export async function createParticipantAction(
    input: unknown
): Promise<ActionResult<ParticipantDTO>> {
    const parsed = createParticipantSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const participant = await createParticipant(parsed.data);

        revalidatePath("/");
        revalidatePath("/participants");

        return {
            ok: true,
            data: toParticipantDTO(participant),
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function renameParticipantAction(
    input: unknown
): Promise<ActionResult<ParticipantDTO>> {
    const parsed = renameParticipantSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const participant = await renameParticipant(parsed.data);

        revalidatePath("/");
        revalidatePath("/participants");
        revalidatePath("/history");
        revalidatePath("/statistics");

        return {
            ok: true,
            data: toParticipantDTO(participant),
        };
    } catch (error) {
        return actionFailure(error);
    }
}

export async function setParticipantActiveAction(
    input: unknown
): Promise<ActionResult<ParticipantDTO>> {
    const parsed = setParticipantActiveSchema.safeParse(input);

    if (!parsed.success) {
        return invalidInput(parsed.error.issues);
    }

    try {
        const participant = await setParticipantActive(parsed.data);

        revalidatePath("/");
        revalidatePath("/participants");

        return {
            ok: true,
            data: toParticipantDTO(participant),
        };
    } catch (error) {
        return actionFailure(error);
    }
}
