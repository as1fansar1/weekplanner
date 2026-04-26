import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { habits } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

interface CreateHabitPayload {
  name: string;
  implementationIntention: string;
  targetDaysPerWeek?: number;
}

interface UpdateHabitPayload {
  id: string;
  name?: string;
  implementationIntention?: string;
  targetDaysPerWeek?: number;
  archived?: boolean;
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, session.user.id), eq(habits.archived, false)));

  return NextResponse.json({ habits: rows });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as CreateHabitPayload;

  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  if (!body.implementationIntention?.trim()) {
    return NextResponse.json(
      { error: "Implementation intention is required (research shows 2-3x stickiness)" },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(habits)
    .values({
      userId: session.user.id,
      name: body.name.trim(),
      implementationIntention: body.implementationIntention.trim(),
      targetDaysPerWeek: body.targetDaysPerWeek ?? 7,
    })
    .returning();

  return NextResponse.json({ habit: created });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as UpdateHabitPayload;
  if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const update: Partial<typeof habits.$inferInsert> = {};
  if (body.name !== undefined) update.name = body.name.trim();
  if (body.implementationIntention !== undefined)
    update.implementationIntention = body.implementationIntention.trim();
  if (body.targetDaysPerWeek !== undefined) update.targetDaysPerWeek = body.targetDaysPerWeek;
  if (body.archived !== undefined) update.archived = body.archived;

  const [updated] = await db
    .update(habits)
    .set(update)
    .where(and(eq(habits.id, body.id), eq(habits.userId, session.user.id)))
    .returning();

  return NextResponse.json({ habit: updated });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  // Soft delete via archived flag — keeps history for the quarter view.
  await db
    .update(habits)
    .set({ archived: true })
    .where(and(eq(habits.id, id), eq(habits.userId, session.user.id)));

  return NextResponse.json({ ok: true });
}
