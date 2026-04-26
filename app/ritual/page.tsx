import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { users, weeks, habits } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/shared/TopBar";
import { RitualFlow } from "@/components/ritual/RitualFlow";
import { weekKey } from "@/lib/week-utils";

export default async function RitualPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  if (!user?.identityStatement) redirect("/onboarding");

  // Load or create this week's row.
  let [thisWeek] = await db
    .select()
    .from(weeks)
    .where(and(eq(weeks.userId, session.user.id), eq(weeks.weekStart, weekKey())))
    .limit(1);

  if (!thisWeek) {
    [thisWeek] = await db
      .insert(weeks)
      .values({ userId: session.user.id, weekStart: weekKey() })
      .returning();
  }

  const userHabits = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, session.user.id), eq(habits.archived, false)));

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <TopBar identity={user.identityStatement} />
      <RitualFlow
        identity={user.identityStatement}
        initialWeek={thisWeek}
        initialHabits={userHabits}
      />
    </div>
  );
}
