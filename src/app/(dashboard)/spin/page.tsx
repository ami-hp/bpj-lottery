
import type { Metadata } from "next";

import { SpinManager } from
        "@/features/spins/components/spin-manager";

import { listParticipants } from
        "@/features/participants/services/participant.service";

import { listRounds } from
        "@/features/rounds/services/round.service";

export const metadata: Metadata = {
    title: "Lottery",
};

export default async function SpinPage() {
    const [participantRecords, roundRecords] =
        await Promise.all([
            listParticipants(),
            listRounds(),
        ]);

    const participants = participantRecords
        .filter((participant) => participant.isActive)
        .map((participant) => ({
            id: participant.id,
            name: participant.name,
        }));

    const rounds = roundRecords
        .filter((round) => round.status === "ACTIVE")
        .map((round) => ({
            id: round.id,
            title: round.title,
        }));

    return (
        <SpinManager
            participants={participants}
            rounds={rounds}
        />
    );
}
