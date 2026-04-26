import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { users, weeks, habits } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/shared/TopBar";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { weekKey } from "@/lib/week-utils";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user?.identityStatement) redirect("/onboarding");

  const userHabits = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, session.user.id), eq(habits.archived, false)));

  // Look up this week's row (if it exists yet)
  const [thisWeek] = await db
    .select()
    .from(weeks)
    .where(and(eq(weeks.userId, session.user.id), eq(weeks.weekStart, weekKey())))
    .limit(1);

  // Get all weeks for streak calc
  const allWeeks = await db
    .select()
    .from(weeks)
    .where(eq(weeks.userId, session.user.id));

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <TopBar identity={user.identityStatement} />
      <Dashboard
        habits={userHabits}
        thisWeek={thisWeek ?? null}
        allWeeks={allWeeks}
      />
    </div>
  );
}
