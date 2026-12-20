
import type { Metadata } from "next";

import { ParticipantManager } from
        "@/features/participants/components/participant-manager";

import { listParticipants } from
        "@/features/participants/services/participant.service";

import type {
    ParticipantDTO,
} from "@/features/participants/types/participant.types";

export const metadata: Metadata = {
    title: "Participants",
};

export default async function ParticipantsPage() {
    const records = await listParticipants();

    const participants: ParticipantDTO[] = records.map(
        (participant) => ({
            id: participant.id,
            name: participant.name,
            isActive: participant.isActive,
            createdAt: participant.createdAt.toISOString(),
            updatedAt: participant.updatedAt.toISOString(),
            winCount: participant._count.spins,
        })
    );

    // A changed server snapshot creates a fresh manager instance.
    const participantVersion = JSON.stringify(
        participants.map((participant) => ({
            id: participant.id,
            name: participant.name,
            isActive: participant.isActive,
            updatedAt: participant.updatedAt,
            winCount: participant.winCount,
        }))
    );

    return (
        <ParticipantManager
            key={participantVersion}
            initialParticipants={participants}
        />
    );
}
