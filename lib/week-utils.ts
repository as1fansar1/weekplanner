import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  format,
  isSameDay,
  parseISO,
  differenceInCalendarDays,
} from "date-fns";

const MONDAY = 1;

/** Returns the Monday of the week containing `d` (or today by default). */
export function mondayOf(d: Date = new Date()): Date {
  return startOfWeek(d, { weekStartsOn: MONDAY });
}

/** Returns the Sunday of the week containing `d`. */
export function sundayOf(d: Date = new Date()): Date {
  return endOfWeek(d, { weekStartsOn: MONDAY });
}

/** ISO date string for the Monday of the week containing `d`. */
export function weekKey(d: Date = new Date()): string {
  return format(mondayOf(d), "yyyy-MM-dd");
}

export function lastWeekRange(now: Date = new Date()): { start: Date; end: Date } {
  const lastMonday = mondayOf(subWeeks(now, 1));
  const lastSunday = sundayOf(subWeeks(now, 1));
  return { start: lastMonday, end: lastSunday };
}

export function thisWeekRange(now: Date = new Date()): { start: Date; end: Date } {
  return { start: mondayOf(now), end: sundayOf(now) };
}

export function nextWeekRange(now: Date = new Date()): { start: Date; end: Date } {
  return { start: mondayOf(addWeeks(now, 1)), end: sundayOf(addWeeks(now, 1)) };
}

/** All 7 day strings (YYYY-MM-DD) for the week containing `d`. */
export function weekDays(d: Date = new Date()): string[] {
  const start = mondayOf(d);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return format(day, "yyyy-MM-dd");
  });
}

export function dayLabel(d: Date | string): string {
  const dt = typeof d === "string" ? parseISO(d) : d;
  return format(dt, "EEE");
}

export function shortDate(d: Date | string): string {
  const dt = typeof d === "string" ? parseISO(d) : d;
  return format(dt, "MMM d");
}

/** Day of week, 0=Mon ... 6=Sun. */
export function dayIndex(d: Date = new Date()): number {
  // JS: 0=Sun, 1=Mon, ... 6=Sat. Convert to Monday-first.
  return (d.getDay() + 6) % 7;
}

export function dayOfWeekName(d: Date = new Date()): string {
  return format(d, "EEEE");
}

/** Whether two dates fall on the same calendar day. */
export function sameDay(a: Date | string, b: Date | string): boolean {
  const da = typeof a === "string" ? parseISO(a) : a;
  const db = typeof b === "string" ? parseISO(b) : b;
  return isSameDay(da, db);
}

export function daysSince(d: Date | string, now: Date = new Date()): number {
  const dt = typeof d === "string" ? parseISO(d) : d;
  return differenceInCalendarDays(now, dt);
}

/** Last 13 week-keys ending with the current week. Oldest first. */
export function last13WeekKeys(now: Date = new Date()): string[] {
  const out: string[] = [];
  for (let i = 12; i >= 0; i--) {
    out.push(format(mondayOf(subWeeks(now, i)), "yyyy-MM-dd"));
  }
  return out;
}
