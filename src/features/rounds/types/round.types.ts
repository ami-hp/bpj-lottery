
export type RoundStatus = "ACTIVE" | "COMPLETED";

export interface RoundDTO {
  id: string;
  title: string | null;
  status: RoundStatus;
  createdAt: string;
  completedAt: string | null;
  spinCount: number;
}

export interface RoundSpinDTO {
  id: string;
  winnerName: string;
  drinkName: string | null;
  wonAt: string;
}

export interface RoundDetailDTO extends RoundDTO {
  spins: RoundSpinDTO[];
}
