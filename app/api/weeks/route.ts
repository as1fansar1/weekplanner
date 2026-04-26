import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { weeks } from "@/lib/db/schema";
import { last13WeekKeys } from "@/lib/week-utils";
import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

/**
 * Returns the last 13 weeks for the quarter view. Sparse — only weeks that
 * have rows in the DB are returned. The client fills in empty slots.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const keys = last13WeekKeys();

  const rows = await db
    .select()
    .from(weeks)
    .where(and(eq(weeks.userId, session.user.id), inArray(weeks.weekStart, keys)));

  return NextResponse.json({ weeks: rows, weekKeys: keys });
}
