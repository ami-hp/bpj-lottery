import "server-only";

import { statisticsRepository } from
        "@/features/statistics/repositories/statistics.repository";

function calculatePercentage(
    part: number,
    total: number
): number {
    if (total === 0) {
        return 0;
    }

    return (part / total) * 100;
}

export async function getStatistics() {
    const data = await statisticsRepository.getOverview();

    const activeParticipants = data.participants.filter(
        (participant) => participant.isActive
    ).length;

    const participants = data.participants
        .map((participant) => ({
            id: participant.id,
            name: participant.name,
            isActive: participant.isActive,
            wins: participant._count.spins,

            winShare: calculatePercentage(
                participant._count.spins,
                data.totalSpins
            ),
        }))
        .sort((a, b) => {
            return (
                b.wins - a.wins ||
                a.name.localeCompare(b.name) ||
                a.id.localeCompare(b.id)
            );
        });

    // Normalize drink names for statistics without
    // changing their original historical records.
    const drinkCounts = new Map<
        string,
        {
            name: string;
            count: number;
        }
    >();

    for (const drink of data.drinks) {
        const name = drink.drinkName?.trim();

        if (!name) {
            continue;
        }

        const key = name
            .normalize("NFC")
            .toLowerCase();

        const existing = drinkCounts.get(key);

        drinkCounts.set(key, {
            name: existing?.name ?? name,

            count:
                (existing?.count ?? 0) +
                drink._count.drinkName,
        });
    }

    const popularDrinks = [...drinkCounts.values()]
        .sort((a, b) => {
            return (
                b.count - a.count ||
                a.name.localeCompare(b.name)
            );
        })
        .slice(0, 5)
        .map((drink) => ({
            ...drink,

            share: calculatePercentage(
                drink.count,
                data.recordedDrinks
            ),
        }));

    return {
        totalSpins: data.totalSpins,

        totalRounds: data.totalRounds,

        completedRounds: data.completedRounds,

        activeRounds:
            data.totalRounds - data.completedRounds,

        activeParticipants,

        totalParticipants: data.participants.length,

        recordedDrinks: data.recordedDrinks,

        missingDrinks:
            data.totalSpins - data.recordedDrinks,

        drinkCoverage: calculatePercentage(
            data.recordedDrinks,
            data.totalSpins
        ),

        participants,

        popularDrinks,
    };
}