
import "server-only";

import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/app-error";

import { roundRepository } from
        "@/features/rounds/repositories/round.repository";

import type {
    CreateRoundInput,
    UpdateRoundTitleInput,
} from "@/features/rounds/schemas/round.schema";

const transactionOptions = {
    maxWait: 5000,
    timeout: 10000,
} as const;

export async function listRounds() {
    return roundRepository.findAll();
}

export async function getRoundById(id: string) {
    const round = await roundRepository.findById(id);

    if (!round) {
        throw new AppError("NOT_FOUND", "Round not found.");
    }

    return round;
}

export async function createRound(
    input: CreateRoundInput
) {
    return roundRepository.create(input.title);
}

export async function renameRound(
    input: UpdateRoundTitleInput
) {
    return prisma.$transaction(
        async (tx) => {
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

            return roundRepository.updateTitleInTransaction(
                tx,
                input.roundId,
                input.title
            );
        },
        transactionOptions
    );
}

export async function completeRound(id: string) {
    return prisma.$transaction(
        async (tx) => {
            const round =
                await roundRepository.findByIdInTransaction(
                    tx,
                    id
                );

            if (!round) {
                throw new AppError(
                    "NOT_FOUND",
                    "Round not found."
                );
            }

            if (round.status === "COMPLETED") {
                return round;
            }

            if (round._count.spins === 0) {
                throw new AppError(
                    "INVALID_STATE",
                    "A round must contain at least one spin before completion."
                );
            }

            return roundRepository.completeInTransaction(
                tx,
                id,
                new Date()
            );
        },
        transactionOptions
    );
}

export async function reopenRound(id: string) {
    return prisma.$transaction(
        async (tx) => {
            const round =
                await roundRepository.findByIdInTransaction(
                    tx,
                    id
                );

            if (!round) {
                throw new AppError(
                    "NOT_FOUND",
                    "Round not found."
                );
            }

            if (round.status === "ACTIVE") {
                return round;
            }

            return roundRepository.reopenInTransaction(
                tx,
                id
            );
        },
        transactionOptions
    );
}
