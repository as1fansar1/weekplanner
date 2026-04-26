import { auth } from "@/lib/auth";
import { fetchEventsForRange } from "@/lib/google-calendar";
import { lastWeekRange } from "@/lib/week-utils";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { start, end } = lastWeekRange();

  try {
    const events = await fetchEventsForRange(session.user.id, start, end);
    return NextResponse.json({ events, range: { start, end } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    if (msg === "CALENDAR_NOT_CONNECTED") {
      return NextResponse.json(
        { error: "Calendar not connected. Sign out and sign back in." },
        { status: 400 }
      );
    }
    console.error("Calendar fetch failed", e);
    return NextResponse.json({ error: "Failed to fetch calendar" }, { status: 500 });
  }
}
