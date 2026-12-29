import { connection } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        await connection();
        await prisma.$queryRaw`SELECT 1`;
        return Response.json({ status: "ok" });
    } catch {
        return Response.json({ status: "unavailable" }, { status: 503 });
    }
}