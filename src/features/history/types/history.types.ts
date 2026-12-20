export type DrinkFilter =
    | "all"
    | "recorded"
    | "missing";

export interface HistoryFilters {
    q: string;
    roundId: string;
    drink: DrinkFilter;
    page: number;
}

export interface HistorySpinDTO {
    id: string;
    participantId: string;
    winnerName: string;
    drinkName: string | null;
    wonAt: string;
    round: {
        id: string;
        title: string | null;
    };
}

export interface HistoryRoundOption {
    id: string;
    title: string | null;
}

export interface HistoryResult {
    items: HistorySpinDTO[];
    rounds: HistoryRoundOption[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}