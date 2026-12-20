
import "server-only";

import { prisma } from "@/lib/prisma";
import type { PrismaTransaction } from "@/lib/prisma-types";

const includeWinCount = {
  _count: {
    select: {
      spins: true,
    },
  },
} as const;

export const participantRepository = {
  findAll() {
    return prisma.participant.findMany({
      orderBy: [
        { isActive: "desc" },
        { name: "asc" },
      ],
      include: includeWinCount,
    });
  },

  findById(id: string) {
    return prisma.participant.findUnique({
      where: { id },
    });
  },

  create(name: string) {
    return prisma.participant.create({
      data: { name },
      include: includeWinCount,
    });
  },

  updateName(id: string, name: string) {
    return prisma.participant.update({
      where: { id },
      data: { name },
      include: includeWinCount,
    });
  },

  setActive(id: string, isActive: boolean) {
    return prisma.participant.update({
      where: { id },
      data: { isActive },
      include: includeWinCount,
    });
  },

  findActiveForSpin(tx: PrismaTransaction) {
    return tx.participant.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        id: "asc",
      },
    });
  },
};
