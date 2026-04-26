import { google } from "googleapis";
import { getGoogleAccessToken } from "./auth";
import type { CalendarEvent } from "./db/schema";

/**
 * Fetches events from the user's primary calendar in [start, end].
 * Returns the events normalized for storage in our `weeks.calendarEventsSnapshot`.
 */
export async function fetchEventsForRange(
  userId: string,
  start: Date,
  end: Date
): Promise<CalendarEvent[]> {
  const accessToken = await getGoogleAccessToken(userId);
  if (!accessToken) {
    throw new Error("CALENDAR_NOT_CONNECTED");
  }

  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const calendar = google.calendar({ version: "v3", auth });

  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: start.toISOString(),
    timeMax: end.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 250,
  });

  const items = res.data.items ?? [];

  return items
    .filter((e) => e.status !== "cancelled")
    .map((e): CalendarEvent => {
      const isAllDay = !!e.start?.date && !e.start?.dateTime;
      return {
        id: e.id ?? crypto.randomUUID(),
        title: e.summary ?? "(no title)",
        start: e.start?.dateTime ?? e.start?.date ?? "",
        end: e.end?.dateTime ?? e.end?.date ?? "",
        isAllDay,
      };
    });
}
