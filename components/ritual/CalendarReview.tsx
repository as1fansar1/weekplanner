"use client";

import { useEffect, useState } from "react";
import type { CalendarEvent } from "@/lib/db/schema";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

interface Props {
  events: CalendarEvent[];
  setEvents: (e: CalendarEvent[]) => void;
}

export function CalendarReview({ events, setEvents }: Props) {
  const [loading, setLoading] = useState(events.length === 0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (events.length > 0) return; // Already pulled
    fetch("/api/calendar/last-week")
      .then(async (r) => {
        if (!r.ok) {
          const data = await r.json();
          throw new Error(data.error || "Failed to load calendar");
        }
        return r.json();
      })
      .then((data: { events: CalendarEvent[] }) => {
        setEvents(data.events);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleStarred(id: string) {
    setEvents(events.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e)));
  }

  function toggleDismissed(id: string) {
    setEvents(
      events.map((e) => (e.id === id ? { ...e, dismissed: !e.dismissed } : e))
    );
  }

  // Group by day
  const byDay = events.reduce<Record<string, CalendarEvent[]>>((acc, e) => {
    const day = e.start ? format(parseISO(e.start), "EEEE, MMM d") : "(no date)";
    (acc[day] ||= []).push(e);
    return acc;
  }, {});

  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        Step 1 — Last week
      </p>
      <h2 className="text-[24px] font-semibold tracking-tight text-gray-900 mb-2">
        What did your week actually look like?
      </h2>
      <p className="text-[14px] text-gray-600 mb-8 leading-relaxed">
        Pulled from your Google Calendar. Star the highlights, dismiss the
        noise. This shapes the reflection in the next step.
      </p>

      {loading && (
        <p className="text-[13px] text-gray-400 italic py-8 text-center">
          Loading last week&apos;s events...
        </p>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-[13px] text-red-700 mb-6">
          {error}
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-[14px] text-gray-500">
            No events on your calendar last week.
          </p>
          <p className="text-[12px] text-gray-400 mt-2">
            That&apos;s OK — go straight to reflection.
          </p>
        </div>
      )}

      <div className="space-y-5">
        {Object.entries(byDay).map(([day, dayEvents]) => (
          <div key={day}>
            <h3 className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
              {day}
            </h3>
            <ul className="space-y-1">
              {dayEvents.map((e) => (
                <li
                  key={e.id}
                  className={cn(
                    "group flex items-center gap-3 bg-white border border-gray-100 rounded-md px-3 py-2 transition-all",
                    e.dismissed && "opacity-40"
                  )}
                >
                  <button
                    onClick={() => toggleStarred(e.id)}
                    className={cn(
                      "text-[16px] transition-colors shrink-0",
                      e.starred
                        ? "text-amber-500"
                        : "text-gray-200 hover:text-amber-300"
                    )}
                    aria-label="Star event"
                  >
                    ★
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-[14px] truncate",
                        e.dismissed
                          ? "text-gray-400 line-through"
                          : "text-gray-900"
                      )}
                    >
                      {e.title}
                    </p>
                    {!e.isAllDay && e.start && (
                      <p className="text-[11px] text-gray-400 font-mono">
                        {format(parseISO(e.start), "h:mma").toLowerCase()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => toggleDismissed(e.id)}
                    className="opacity-0 group-hover:opacity-100 text-[11px] text-gray-300 hover:text-gray-600 transition-all font-mono"
                  >
                    {e.dismissed ? "restore" : "dismiss"}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
