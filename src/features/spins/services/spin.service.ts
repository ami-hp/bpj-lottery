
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

function getDatabaseErrorCode(error: unknown): string | undefined {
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
                // 1. Check whether this request was already processed.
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

                    return existingSpin;
                }

                // 2. Verify that the round exists.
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

                // 3. Do not allow spins in completed rounds.
                if (round.status !== "ACTIVE") {
                    throw new AppError(
                        "INVALID_STATE",
                        "This round has already been completed."
                    );
                }

                // 4. Retrieve eligible participants.
                const participants =
                    await participantRepository.findActiveForSpin(tx);

                if (participants.length === 0) {
                    throw new AppError(
                        "NO_ACTIVE_PARTICIPANTS",
                        "There are no active participants."
                    );
                }

                // 5. Select the winner using cryptographic randomness.
                const winnerIndex = randomInt(0, participants.length);
                const winner = participants[winnerIndex];

                if (!winner) {
                    throw new Error("Winner selection failed.");
                }

                // 6. Persist the result.
                return spinRepository.createInTransaction(tx, {
                    requestId: input.requestId,
                    roundId: input.roundId,
                    participantId: winner.id,
                    winnerName: winner.name,
                });
            },
            {
                maxWait: 5000,
                timeout: 10000,
            }
        );
    } catch (error) {
        // A concurrent retry may have inserted the same request ID.
        // Return its original result instead of creating another spin.
        if (getDatabaseErrorCode(error) === "P2002") {
            const existingSpin =
                await spinRepository.findByRequestId(input.requestId);

            if (existingSpin?.roundId === input.roundId) {
                return existingSpin;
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
    const safeLimit = Math.min(
        Math.max(Math.trunc(limit), 1),
        100
    );

    return spinRepository.findRecent(safeLimit);
}
