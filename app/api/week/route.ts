import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { weeks, type RetroItem, type Priority, type CalendarEvent } from "@/lib/db/schema";
import { weekKey } from "@/lib/week-utils";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

const MAX_PRIORITIES = 3;

interface WeekPayload {
  weekStart?: string; // YYYY-MM-DD; defaults to current week's Monday
  retroWins?: RetroItem[];
  retroFriction?: RetroItem[];
  retroLearnings?: RetroItem[];
  identityReflection?: string;
  priorities?: Priority[];
  calendarEventsSnapshot?: CalendarEvent[];
  ritualCompleted?: boolean;
}

/**
 * Get the active week (the one currently being planned — i.e., the week
 * containing today). Created lazily if it doesn't exist.
 */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const targetWeek = url.searchParams.get("weekStart") ?? weekKey();

  let [week] = await db
    .select()
    .from(weeks)
    .where(and(eq(weeks.userId, session.user.id), eq(weeks.weekStart, targetWeek)))
    .limit(1);

  if (!week) {
    [week] = await db
      .insert(weeks)
      .values({ userId: session.user.id, weekStart: targetWeek })
      .returning();
  }

  return NextResponse.json({ week });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as WeekPayload;
  const targetWeek = body.weekStart ?? weekKey();

  // Enforce the 3-priority cap on the server. Atomic Habits "make it easy."
  if (body.priorities && body.priorities.length > MAX_PRIORITIES) {
    return NextResponse.json(
      { error: `Max ${MAX_PRIORITIES} priorities. Pick the ones that matter most.` },
      { status: 400 }
    );
  }

  // Find or create the row.
  let [week] = await db
    .select()
    .from(weeks)
    .where(and(eq(weeks.userId, session.user.id), eq(weeks.weekStart, targetWeek)))
    .limit(1);

  if (!week) {
    [week] = await db
      .insert(weeks)
      .values({ userId: session.user.id, weekStart: targetWeek })
      .returning();
  }

  const update: Partial<typeof weeks.$inferInsert> = { updatedAt: new Date() };
  if (body.retroWins !== undefined) update.retroWins = body.retroWins;
  if (body.retroFriction !== undefined) update.retroFriction = body.retroFriction;
  if (body.retroLearnings !== undefined) update.retroLearnings = body.retroLearnings;
  if (body.identityReflection !== undefined) update.identityReflection = body.identityReflection;
  if (body.priorities !== undefined) update.priorities = body.priorities;
  if (body.calendarEventsSnapshot !== undefined)
    update.calendarEventsSnapshot = body.calendarEventsSnapshot;
  if (body.ritualCompleted) update.ritualCompletedAt = new Date();

  const [updated] = await db
    .update(weeks)
    .set(update)
    .where(eq(weeks.id, week.id))
    .returning();

  return NextResponse.json({ week: updated });
}
