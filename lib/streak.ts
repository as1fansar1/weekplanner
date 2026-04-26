import type { Week } from "./db/schema";
import { last13WeekKeys } from "./week-utils";
import { format, subWeeks, startOfWeek } from "date-fns";

const MONDAY = 1;

/**
 * Counts consecutive recent weeks (going backwards from this week or last
 * week) where the user completed the ritual. The current week counts if
 * its ritual is complete; otherwise we start counting from last week.
 */
export function calculateStreak(weeks: Week[], now: Date = new Date()): number {
  const completedKeys = new Set(
    weeks.filter((w) => w.ritualCompletedAt).map((w) => w.weekStart)
  );

  let streak = 0;
  const thisWeekStart = format(startOfWeek(now, { weekStartsOn: MONDAY }), "yyyy-MM-dd");

  // Start from this week if it's complete, otherwise from last week.
  let cursor = completedKeys.has(thisWeekStart) ? now : subWeeks(now, 1);

  while (true) {
    const key = format(startOfWeek(cursor, { weekStartsOn: MONDAY }), "yyyy-MM-dd");
    if (completedKeys.has(key)) {
      streak++;
      cursor = subWeeks(cursor, 1);
    } else {
      break;
    }
    // Safety bound — never look back beyond 13 weeks for now.
    if (streak >= last13WeekKeys().length) break;
  }

  return streak;
}

/**
 * Day-aware copy for the dashboard CTA.
 * Monday/Sunday → strong nudge, mid-week → softer.
 */
export function dashboardGreeting(
  now: Date = new Date(),
  thisWeeksRitualComplete = false
): { headline: string; subline: string } {
  const day = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

  if (thisWeeksRitualComplete) {
    return {
      headline: "Ritual done for the week.",
      subline: "Check in with your habits, and come back next Monday.",
    };
  }

  if (day === 1) {
    return {
      headline: "It's Monday. Plan your week.",
      subline: "10 minutes now beats 10 hours of drift.",
    };
  }
  if (day === 0) {
    return {
      headline: "Sunday. Get ahead of the week.",
      subline: "A short ritual now means Monday opens with focus.",
    };
  }
  if (day >= 2 && day <= 4) {
    return {
      headline: "You haven't done this week's ritual yet.",
      subline: "Better mid-week than not at all.",
    };
  }
  return {
    headline: "The week's slipping by.",
    subline: "Even a 5-minute reflection saves the week.",
  };
}
