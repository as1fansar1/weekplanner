import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { habits, habitCompletions } from "@/lib/db/schema";
import { last13WeekKeys, mondayOf, sundayOf } from "@/lib/week-utils";
import { format, addDays } from "date-fns";
import { and, eq, gte, lte, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

interface ToggleCompletionPayload {
  habitId: string;
  date: string; // YYYY-MM-DD
}

/**
 * Returns the user's habit completions for a date range.
 * - GET /api/habits/completions          → this week
 * - GET /api/habits/completions?range=quarter → last 13 weeks
 */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const range = url.searchParams.get("range") ?? "week";

  let start: Date, end: Date;
  if (range === "quarter") {
    const keys = last13WeekKeys();
    start = new Date(keys[0]);
    end = addDays(new Date(keys[keys.length - 1]), 6);
  } else {
    start = mondayOf();
    end = sundayOf();
  }

  // Look up the user's habits first; we only fetch completions for them.
  const userHabits = await db
    .select({ id: habits.id })
    .from(habits)
    .where(eq(habits.userId, session.user.id));

  if (userHabits.length === 0) {
    return NextResponse.json({ completions: [] });
  }

  const completions = await db
    .select()
    .from(habitCompletions)
    .where(
      and(
        inArray(
          habitCompletions.habitId,
          userHabits.map((h) => h.id)
        ),
        gte(habitCompletions.date, format(start, "yyyy-MM-dd")),
        lte(habitCompletions.date, format(end, "yyyy-MM-dd"))
      )
    );

  return NextResponse.json({ completions });
}

/**
 * Toggle completion for a habit on a specific date.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as ToggleCompletionPayload;
  if (!body.habitId || !body.date) {
    return NextResponse.json({ error: "habitId and date required" }, { status: 400 });
  }

  // Verify habit belongs to this user.
  const [habit] = await db
    .select()
    .from(habits)
    .where(and(eq(habits.id, body.habitId), eq(habits.userId, session.user.id)))
    .limit(1);

  if (!habit) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Toggle: delete if exists, insert if not.
  const [existing] = await db
    .select()
    .from(habitCompletions)
    .where(
      and(
        eq(habitCompletions.habitId, body.habitId),
        eq(habitCompletions.date, body.date)
      )
    )
    .limit(1);

  if (existing) {
    await db
      .delete(habitCompletions)
      .where(
        and(
          eq(habitCompletions.habitId, body.habitId),
          eq(habitCompletions.date, body.date)
        )
      );
    return NextResponse.json({ completed: false });
  }

  await db.insert(habitCompletions).values({
    habitId: body.habitId,
    date: body.date,
  });
  return NextResponse.json({ completed: true });
}
