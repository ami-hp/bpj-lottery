export interface SpinParticipant {
    id: string;
    name: string;
}

export function selectSpinParticipants<T extends SpinParticipant>(
    participants: T[],
    participantIds?: string[]
): T[] {
    if (!participantIds) {
        return participants;
    }

    const selectedIds = new Set(participantIds);

    return participants.filter(
        (participant) => selectedIds.has(participant.id)
    );
}