import "server-only";

import { historyRepository } from
        "@/features/history/repositories/history.repository";

import { historyFiltersSchema } from
        "@/features/history/schemas/history.schema";

import type {
    HistoryFilters,
    HistoryResult,
} from "@/features/history/types/history.types";

export async function getHistory(
    input: Record<string, unknown>
): Promise<{
    filters: HistoryFilters;
    result: HistoryResult;
}> {
    const filters = historyFiltersSchema.parse(input);

    const data = await historyRepository.findPage(
        filters
    );

    return {
        filters: {
            ...filters,
            page: data.page,
        },

        result: {
            ...data,
            items: data.items.map((spin) => ({
                ...spin,
                wonAt: spin.wonAt.toISOString(),
            })),
        },
    };
}