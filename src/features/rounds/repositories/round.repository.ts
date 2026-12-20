
import "server-only";

import { prisma } from "@/lib/prisma";
import type { PrismaTransaction } from "@/lib/prisma-types";

const includeSpinCount = {
  _count: {
    select: {
      spins: true,
    },
  },
} as const;

export const roundRepository = {
  findAll() {
    return prisma.round.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: includeSpinCount,
    });
  },

  findById(id: string) {
    return prisma.round.findUnique({
      where: { id },
      include: {
        ...includeSpinCount,
        spins: {
          orderBy: {
            wonAt: "asc",
          },
        },
      },
    });
  },

  create(title?: string) {
    return prisma.round.create({
      data: {
        title: title ?? null,
      },
      include: includeSpinCount,
    });
  },

  findByIdInTransaction(
      tx: PrismaTransaction,
      id: string
  ) {
    return tx.round.findUnique({
      where: { id },
      include: includeSpinCount,
    });
  },

  updateTitleInTransaction(
      tx: PrismaTransaction,
      id: string,
      title?: string
  ) {
    return tx.round.update({
      where: { id },
      data: {
        title: title ?? null,
      },
      include: includeSpinCount,
    });
  },

  completeInTransaction(
      tx: PrismaTransaction,
      id: string,
      completedAt: Date
  ) {
    return tx.round.update({
      where: { id },
      data: {
        status: "COMPLETED",
        completedAt,
      },
      include: includeSpinCount,
    });
  },

  reopenInTransaction(
      tx: PrismaTransaction,
      id: string
  ) {
    return tx.round.update({
      where: { id },
      data: {
        status: "ACTIVE",
        completedAt: null,
      },
      include: includeSpinCount,
    });
  },
};
