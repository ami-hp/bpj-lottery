function normalizeAngle(angle: number): number {
    return ((angle % 360) + 360) % 360;
}

export function getTargetRotation(
    currentRotation: number,
    winnerIndex: number,
    participantCount: number,
    extraTurns = 6
): number {
    if (!Number.isFinite(currentRotation)) {
        throw new RangeError("Invalid current rotation.");
    }

    if (
        !Number.isInteger(participantCount) ||
        participantCount < 1
    ) {
        throw new RangeError(
            "Participant count must be a positive integer."
        );
    }

    if (
        !Number.isInteger(winnerIndex) ||
        winnerIndex < 0 ||
        winnerIndex >= participantCount
    ) {
        throw new RangeError("Invalid winner index.");
    }

    if (
        !Number.isInteger(extraTurns) ||
        extraTurns < 0
    ) {
        throw new RangeError("Invalid rotation count.");
    }

    const segmentAngle = 360 / participantCount;

    const targetAngle =
        participantCount === 1
            ? 0
            : normalizeAngle(
                -(winnerIndex + 0.5) * segmentAngle
            );

    const currentAngle = normalizeAngle(
        currentRotation
    );

    const alignment = normalizeAngle(
        targetAngle - currentAngle
    );

    return (
        currentRotation +
        extraTurns * 360 +
        alignment
    );
}