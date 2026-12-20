
import "server-only";

import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/app-error";

import { roundRepository } from
      "@/features/rounds/repositories/round.repository";

import { spinRepository } from
      "@/features/spins/repositories/spin.repository";

import type {
  CreateRoundInput,
} from "@/features/rounds/schemas/round.schema";

export async function listRounds() {
  return roundRepository.findAll();
}

export async function getRoundById(id: string) {
  const round = await roundRepository.findById(id);

  if (!round) {
    throw new AppError(
        "NOT_FOUND",
        "Round not found."
    );
  }

  return round;
}

export async function createRound(
    input: CreateRoundInput
) {
  return roundRepository.create(input.title);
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

        // Completing an already completed round
        // is an idempotent operation.
        if (round.status === "COMPLETED") {
          return round;
        }

        const spinCount =
            await spinRepository.countByRoundInTransaction(
                tx,
                id
            );

        if (spinCount === 0) {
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
      {
        maxWait: 5000,
        timeout: 10000,
      }
  );
}
