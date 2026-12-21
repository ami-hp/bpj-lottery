import "server-only";

import { randomInt } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/app-error";

import { participantRepository } from
        "@/features/participants/repositories/participant.repository";

import { roundRepository } from
        "@/features/rounds/repositories/round.repository";

import { spinRepository } from
        "@/features/spins/repositories/spin.repository";

import type {
    CreateSpinInput,
    UpdateSpinDrinkInput,
} from "@/features/spins/schemas/spin.schema";

function getDatabaseErrorCode(
    error: unknown
): string | undefined {
    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "string"
    ) {
        return error.code;
    }

    return undefined;
}

export async function createRandomSpin(
    input: CreateSpinInput
) {
    try {
        return await prisma.$transaction(
            async (tx) => {
                const existingSpin =
                    await spinRepository.findByRequestIdInTransaction(
                        tx,
                        input.requestId
                    );

                if (existingSpin) {
                    if (existingSpin.roundId !== input.roundId) {
                        throw new AppError(
                            "CONFLICT",
                            "This request ID has already been used."
                        );
                    }

                    return {
                        ...existingSpin,
                        eligibleParticipants: null,
                    };
                }

                const round =
                    await roundRepository.findByIdInTransaction(
                        tx,
                        input.roundId
                    );

                if (!round) {
                    throw new AppError(
                        "NOT_FOUND",
                        "Round not found."
                    );
                }

                if (round.status !== "ACTIVE") {
                    throw new AppError(
                        "INVALID_STATE",
                        "This round has already been completed."
                    );
                }

                const participants =
                    await participantRepository.findActiveForSpin(tx);

                if (participants.length === 0) {
                    throw new AppError(
                        "NO_ACTIVE_PARTICIPANTS",
                        "There are no active participants."
                    );
                }

                const winner =
                    participants[randomInt(participants.length)];

                const spin =
                    await spinRepository.createInTransaction(
                        tx,
                        {
                            requestId: input.requestId,
                            roundId: input.roundId,
                            participantId: winner.id,
                            winnerName: winner.name,
                        }
                    );

                return {
                    ...spin,
                    eligibleParticipants: participants,
                };
            },
            {
                maxWait: 5000,
                timeout: 10000,
            }
        );
    } catch (error) {
        if (getDatabaseErrorCode(error) === "P2002") {
            const existingSpin =
                await spinRepository.findByRequestId(
                    input.requestId
                );

            if (existingSpin?.roundId === input.roundId) {
                return {
                    ...existingSpin,
                    eligibleParticipants: null,
                };
            }

            if (existingSpin) {
                throw new AppError(
                    "CONFLICT",
                    "This request ID has already been used."
                );
            }
        }

        throw error;
    }
}

export async function updateSpinDrink(
    input: UpdateSpinDrinkInput
) {
    return spinRepository.updateDrinkName(
        input.spinId,
        input.drinkName
    );
}

export async function listRecentSpins(limit = 50) {
    const safeLimit = Number.isFinite(limit)
        ? Math.min(Math.max(Math.trunc(limit), 1), 100)
        : 50;

    return spinRepository.findRecent(safeLimit);
}