
export interface SpinDTO {
  id: string;
  requestId: string;
  participantId: string;
  roundId: string;
  winnerName: string;
  drinkName: string | null;
  wonAt: string;
  createdAt: string;
  updatedAt: string;
}
