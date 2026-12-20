import "server-only";

import { prisma } from "@/lib/prisma";

export const statisticsRepository = {
    async getOverview() {
        return prisma.$transaction(async (tx) => {
            const totalSpins = await tx.spin.count();

            const totalRounds = await tx.round.count();

            const completedRounds = await tx.round.count({
                where: {
                    status: "COMPLETED",
                },
            });

            const recordedDrinks = await tx.spin.count({
                where: {
                    drinkName: {
                        not: null,
                    },
                },
            });

            const participants =
                await tx.participant.findMany({
                    select: {
                        id: true,
                        name: true,
                        isActive: true,

                        _count: {
                            select: {
                                spins: true,
                            },
                        },
                    },
                });

            const drinks = await tx.spin.groupBy({
                by: ["drinkName"],

                where: {
                    drinkName: {
                        not: null,
                    },
                },

                _count: {
                    drinkName: true,
                },
            });

            return {
                totalSpins,
                totalRounds,
                completedRounds,
                recordedDrinks,
                participants,
                drinks,
            };
        });
    },
};