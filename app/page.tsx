import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Splash } from "@/components/Splash";

export default async function Home() {
  const session = await auth();

  if (!session?.user?.id) {
    return <Splash />;
  }

  // Signed in: route based on whether onboarding is complete.
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user?.identityStatement) {
    redirect("/onboarding");
  }

  redirect("/dashboard");
}
