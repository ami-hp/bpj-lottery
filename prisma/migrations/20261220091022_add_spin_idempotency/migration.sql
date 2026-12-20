/*
  Warnings:

  - Added the required column `requestId` to the `Spin` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Spin" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestId" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "roundId" TEXT NOT NULL,
    "winnerName" TEXT NOT NULL,
    "drinkName" TEXT,
    "wonAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Spin_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Spin_roundId_fkey" FOREIGN KEY ("roundId") REFERENCES "Round" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Spin" ("createdAt", "drinkName", "id", "participantId", "roundId", "winnerName", "wonAt") SELECT "createdAt", "drinkName", "id", "participantId", "roundId", "winnerName", "wonAt" FROM "Spin";
DROP TABLE "Spin";
ALTER TABLE "new_Spin" RENAME TO "Spin";
CREATE UNIQUE INDEX "Spin_requestId_key" ON "Spin"("requestId");
CREATE INDEX "Spin_participantId_wonAt_idx" ON "Spin"("participantId", "wonAt");
CREATE INDEX "Spin_roundId_wonAt_idx" ON "Spin"("roundId", "wonAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
