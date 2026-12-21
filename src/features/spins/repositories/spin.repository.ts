
import "server-only";

import { prisma } from "@/lib/prisma";
import type { PrismaTransaction } from "@/lib/prisma-types";

export const spinRepository = {
  findByRequestId(requestId: string) {
    return prisma.spin.findUnique({
      where: { requestId },
    });
  },

  findByRequestIdInTransaction(
      tx: PrismaTransaction,
      requestId: string
  ) {
    return tx.spin.findUnique({
      where: { requestId },
    });
  },

  createInTransaction(
      tx: PrismaTransaction,
      data: {
        requestId: string;
        roundId: string;
        participantId: string;
        winnerName: string;
      }
  ) {
    return tx.spin.create({
      data,
    });
  },

  countByRoundInTransaction(
      tx: PrismaTransaction,
      roundId: string
  ) {
    return tx.spin.count({
      where: { roundId },
    });
  },

  findByIdInTransaction(
      tx: PrismaTransaction,
      id: string
  ) {
    return tx.spin.findUnique({
      where: { id },
    });
  },

  deleteByIdInTransaction(
      tx: PrismaTransaction,
      id: string
  ) {
    return tx.spin.delete({
      where: { id },
    });
  },

  updateDrinkName(
      id: string,
      drinkName: string | null
  ) {
    return prisma.spin.update({
      where: { id },
      data: { drinkName },
    });
  },

  findRecent(take: number) {
    return prisma.spin.findMany({
      take,
      orderBy: {
        wonAt: "desc",
      },
      include: {
        round: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  },
};
