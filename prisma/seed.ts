
import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured.");
}

if (process.env.NODE_ENV === "production") {
  throw new Error("Development seed data cannot be used in production.");
}

const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});

const prisma = new PrismaClient({ adapter });

const participants = [
  { id: "demo-alex", name: "Alex" },
  { id: "demo-jordan", name: "Jordan" },
  { id: "demo-taylor", name: "Taylor" },
  { id: "demo-morgan", name: "Morgan" },
  { id: "demo-casey", name: "Casey" },
];

async function main(): Promise<void> {
  for (const participant of participants) {
    await prisma.participant.upsert({
      where: {
        id: participant.id,
      },
      update: {
        name: participant.name,
      },
      create: participant,
    });
  }

  console.log(
      `Successfully seeded ${participants.length} participants.`
  );
}

main()
    .catch((error: unknown) => {
      console.error("Database seeding failed:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
