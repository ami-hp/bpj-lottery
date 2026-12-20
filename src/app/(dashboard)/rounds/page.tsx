
import type { Metadata } from "next";

import { RoundManager } from
        "@/features/rounds/components/round-manager";

import { listRounds } from
        "@/features/rounds/services/round.service";

import type {
    RoundDTO,
} from "@/features/rounds/types/round.types";

export const metadata: Metadata = {
    title: "Rounds",
};

export default async function RoundsPage() {
    const records = await listRounds();

    const rounds: RoundDTO[] = records.map((round) => ({
        id: round.id,
        title: round.title,
        status: round.status,
        createdAt: round.createdAt.toISOString(),
        completedAt: round.completedAt?.toISOString() ?? null,
        spinCount: round._count.spins,
    }));

    // Reset the manager's local filters and form state when
    // its underlying server snapshot changes.
    const roundsVersion = JSON.stringify(rounds);

    return (
        <RoundManager
            key={roundsVersion}
            initialRounds={rounds}
        />
    );
}
