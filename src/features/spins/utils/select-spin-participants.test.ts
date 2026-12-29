import assert from "node:assert/strict";
import test from "node:test";

import {createSpinSchema} from
        "@/features/spins/schemas/spin.schema";

import {selectSpinParticipants} from
        "@/features/spins/utils/select-spin-participants";

const participants = [
    {id: "participant-1", name: "Alex"},
    {id: "participant-2", name: "Blair"},
    {id: "participant-3", name: "Casey"},
];

test("uses all active participants when no selection is provided", () => {
    assert.deepEqual(
        selectSpinParticipants(participants),
        participants
    );
});

test("includes only the selected active participants", () => {
    assert.deepEqual(
        selectSpinParticipants(
            participants,
            ["participant-1", "participant-3"]
        ),
        [participants[0], participants[2]]
    );
});

test("returns no participants when none of the selected IDs are active", () => {
    assert.deepEqual(
        selectSpinParticipants(
            participants,
            ["inactive-participant"]
        ),
        []
    );
});

test("accepts pending spin requests created before participant selection", () => {
    const result = createSpinSchema.safeParse({
        roundId: "round-1",
        requestId: "11111111-1111-4111-8111-111111111111",
    });

    assert.equal(result.success, true);
});

test("rejects empty or duplicate participant selections", () => {
    const request = {
        roundId: "round-1",
        requestId: "11111111-1111-4111-8111-111111111111",
    };

    assert.equal(
        createSpinSchema.safeParse({
            ...request,
            participantIds: [],
        }).success,
        false
    );

    assert.equal(
        createSpinSchema.safeParse({
            ...request,
            participantIds: ["participant-1", "participant-1"],
        }).success,
        false
    );
});