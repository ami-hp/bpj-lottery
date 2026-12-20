
import "server-only";

import { participantRepository } from
        "@/features/participants/repositories/participant.repository";

import { roundRepository } from
        "@/features/rounds/repositories/round.repository";

import { spinRepository } from
        "@/features/spins/repositories/spin.repository";

export async function getDashboardOverview() {
    const [
        participants,
        rounds,
        recentSpins,
    ] = await Promise.all([
        participantRepository.findAll(),
        roundRepository.findAll(),
        spinRepository.findRecent(5),
    ]);

    const activeParticipantCount = participants.filter(
        (participant) => participant.isActive
    ).length;

    const completedRoundCount = rounds.filter(
        (round) => round.status === "COMPLETED"
    ).length;

    const totalSpinCount = rounds.reduce(
        (total, round) => total + round._count.spins,
        0
    );

    return {
        stats: {
            activeParticipantCount,
            totalSpinCount,
            totalRoundCount: rounds.length,
            completedRoundCount,
        },

        recentSpins,
    };
}
