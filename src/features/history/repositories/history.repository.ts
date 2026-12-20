import "server-only";

import { prisma } from "@/lib/prisma";

import type { Prisma } from
        "@/generated/prisma/client";

import type {
    HistoryFilters,
} from "@/features/history/types/history.types";

const PAGE_SIZE = 15;

function buildWhere(
    filters: HistoryFilters
): Prisma.SpinWhereInput {
    const conditions: Prisma.SpinWhereInput[] = [];

    if (filters.q) {
        conditions.push({
            OR: [
                {
                    winnerName: {
                        contains: filters.q,
                    },
                },
                {
                    drinkName: {
                        contains: filters.q,
                    },
                },
                {
                    round: {
                        is: {
                            title: {
                                contains: filters.q,
                            },
                        },
                    },
                },
            ],
        });
    }

    if (filters.roundId) {
        conditions.push({
            roundId: filters.roundId,
        });
    }

    if (filters.drink === "recorded") {
        conditions.push({
            drinkName: {
                not: null,
            },
        });
    }

    if (filters.drink === "missing") {
        conditions.push({
            drinkName: null,
        });
    }

    return conditions.length > 0
        ? { AND: conditions }
        : {};
}

export const historyRepository = {
    async findPage(filters: HistoryFilters) {
        const where = buildWhere(filters);

        return prisma.$transaction(async (tx) => {
            const total = await tx.spin.count({
                where,
            });

            const totalPages = Math.max(
                1,
                Math.ceil(total / PAGE_SIZE)
            );

            const page = Math.min(
                filters.page,
                totalPages
            );

            const items = await tx.spin.findMany({
                where,

                skip: (page - 1) * PAGE_SIZE,
                take: PAGE_SIZE,

                orderBy: [
                    { wonAt: "desc" },
                    { id: "desc" },
                ],

                select: {
                    id: true,
                    participantId: true,
                    winnerName: true,
                    drinkName: true,
                    wonAt: true,

                    round: {
                        select: {
                            id: true,
                            title: true,
                        },
                    },
                },
            });

            const rounds = await tx.round.findMany({
                select: {
                    id: true,
                    title: true,
                },

                orderBy: [
                    { createdAt: "desc" },
                    { id: "desc" },
                ],
            });

            return {
                items,
                rounds,
                total,
                page,
                pageSize: PAGE_SIZE,
                totalPages,
            };
        });
    },
};