
export type RoundStatus = "ACTIVE" | "COMPLETED";

export interface RoundDTO {
  id: string;
  title: string | null;
  status: RoundStatus;
  createdAt: string;
  completedAt: string | null;
  spinCount: number;
}

