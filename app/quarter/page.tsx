import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { users, weeks, habits, habitCompletions } from "@/lib/db/schema";
import { eq, and, inArray, gte, lte } from "drizzle-orm";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/shared/TopBar";
import { QuarterView } from "@/components/quarter/QuarterView";
import { last13WeekKeys } from "@/lib/week-utils";
import { format, addDays } from "date-fns";

export default async function QuarterPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  if (!user?.identityStatement) redirect("/onboarding");

  const weekKeys = last13WeekKeys();

  const userWeeks = await db
    .select()
    .from(weeks)
    .where(and(eq(weeks.userId, session.user.id), inArray(weeks.weekStart, weekKeys)));

  const userHabits = await db
    .select()
    .from(habits)
    .where(eq(habits.userId, session.user.id));

  let userCompletions: { habitId: string; date: string }[] = [];
  if (userHabits.length > 0) {
    const start = weekKeys[0];
    const end = format(addDays(new Date(weekKeys[weekKeys.length - 1]), 6), "yyyy-MM-dd");
    userCompletions = await db
      .select({ habitId: habitCompletions.habitId, date: habitCompletions.date })
      .from(habitCompletions)
      .where(
        and(
          inArray(
            habitCompletions.habitId,
            userHabits.map((h) => h.id)
          ),
          gte(habitCompletions.date, start),
          lte(habitCompletions.date, end)
        )
      );
  }

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <TopBar identity={user.identityStatement} />
      <QuarterView
        identity={user.identityStatement}
        weekKeys={weekKeys}
        weeks={userWeeks}
        habits={userHabits}
        completions={userCompletions}
      />
    </div>
  );
}
