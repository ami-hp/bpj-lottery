import {
    createSpinSchema,
} from "@/features/spins/schemas/spin.schema";

import type {
    CreateSpinInput,
} from "@/features/spins/schemas/spin.schema";

const STORAGE_KEY = "weekly-spin:pending-request";
const CHANGE_EVENT = "weekly-spin:pending-changed";

export type PendingSpin = CreateSpinInput;

export function getPendingSnapshot(): string | null {
    if (typeof window === "undefined") {
        return null;
    }

    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

export function getServerPendingSnapshot(): null {
    return null;
}

export function parsePendingSpin(
    snapshot: string | null
): PendingSpin | null {
    if (!snapshot) {
        return null;
    }

    try {
        const data: unknown = JSON.parse(snapshot);

        const parsed = createSpinSchema.safeParse(data);

        return parsed.success ? parsed.data : null;
    } catch {
        return null;
    }
}

export function readPendingSpin(): PendingSpin | null {
    return parsePendingSpin(getPendingSnapshot());
}

export function writePendingSpin(
    pending: PendingSpin
): void {
    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(pending)
    );

    window.dispatchEvent(
        new Event(CHANGE_EVENT)
    );
}

export function clearPendingSpin(
    requestId: string
): void {
    const current = readPendingSpin();

    if (current?.requestId !== requestId) {
        return;
    }

    window.localStorage.removeItem(STORAGE_KEY);

    window.dispatchEvent(
        new Event(CHANGE_EVENT)
    );
}

export function subscribeToPendingSpin(
    callback: () => void
): () => void {
    function handleStorage(event: StorageEvent) {
        if (
            event.key === STORAGE_KEY ||
            event.key === null
        ) {
            callback();
        }
    }

    window.addEventListener(
        "storage",
        handleStorage
    );

    window.addEventListener(
        CHANGE_EVENT,
        callback
    );

    return () => {
        window.removeEventListener(
            "storage",
            handleStorage
        );

        window.removeEventListener(
            CHANGE_EVENT,
            callback
        );
    };
}