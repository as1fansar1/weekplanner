"use client";

import { useEffect, useState } from "react";
import type { Habit } from "@/lib/db/schema";
import { weekDays, dayLabel, dayIndex } from "@/lib/week-utils";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Props {
  habits: Habit[];
  onArchive: (id: string) => void;
}

interface CompletionRecord {
  habitId: string;
  date: string;
}

export function HabitGrid({ habits, onArchive }: Props) {
  const [completions, setCompletions] = useState<Set<string>>(new Set()); // "habitId|date"
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), "yyyy-MM-dd");
  const todayIdx = dayIndex();
  const days = weekDays();

  useEffect(() => {
    fetch("/api/habits/completions")
      .then((r) => r.json())
      .then((data: { completions: CompletionRecord[] }) => {
        setCompletions(
          new Set(data.completions.map((c) => `${c.habitId}|${c.date}`))
        );
        setLoading(false);
      });
  }, []);

  async function toggle(habitId: string, date: string) {
    const key = `${habitId}|${date}`;
    // Optimistic update
    setCompletions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

    await fetch("/api/habits/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habitId, date }),
    });
  }

  async function archiveHabit(id: string) {
    if (!confirm("Archive this habit? It won't show on the dashboard anymore.")) return;
    await fetch(`/api/habits?id=${id}`, { method: "DELETE" });
    onArchive(id);
  }

  if (loading) {
    return <div className="text-[13px] text-gray-400 py-4">Loading habits...</div>;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Header row: day labels */}
      <div className="grid grid-cols-[1fr_repeat(7,32px)_24px] gap-2 px-4 py-2.5 border-b border-gray-100 bg-gray-50">
        <div />
        {days.map((d, i) => (
          <div
            key={d}
            className={cn(
              "text-center text-[10px] uppercase tracking-wider font-mono",
              i === todayIdx ? "text-gray-900 font-semibold" : "text-gray-400"
            )}
          >
            {dayLabel(d)}
          </div>
        ))}
        <div />
      </div>

      {/* Habit rows */}
      {habits.map((habit) => {
        const weekCount = days.filter((d) =>
          completions.has(`${habit.id}|${d}`)
        ).length;

        return (
          <div
            key={habit.id}
            className="group grid grid-cols-[1fr_repeat(7,32px)_24px] gap-2 px-4 py-3 border-b border-gray-100 last:border-b-0 items-center hover:bg-gray-50 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14px] text-gray-900 font-medium truncate">
                {habit.name}
              </p>
              <p className="text-[11px] text-gray-400 truncate">
                {habit.implementationIntention}
              </p>
              <p className="text-[10px] text-gray-300 font-mono mt-0.5">
                {weekCount}/{habit.targetDaysPerWeek} this week
              </p>
            </div>

            {days.map((d, i) => {
              const isDone = completions.has(`${habit.id}|${d}`);
              const isFuture = i > todayIdx;
              return (
                <button
                  key={d}
                  onClick={() => !isFuture && toggle(habit.id, d)}
                  disabled={isFuture}
                  className={cn(
                    "w-7 h-7 rounded-md border transition-all",
                    isFuture
                      ? "border-gray-100 bg-gray-50 cursor-not-allowed"
                      : isDone
                        ? "bg-emerald-500 border-emerald-500 hover:bg-emerald-600"
                        : "bg-white border-gray-200 hover:border-gray-400",
                    !isFuture && i === todayIdx && !isDone && "border-gray-400 ring-2 ring-gray-100"
                  )}
                  aria-label={`${habit.name} on ${d}`}
                >
                  {isDone && (
                    <svg
                      className="w-3 h-3 text-white mx-auto"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}

            <button
              onClick={() => archiveHabit(habit.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs transition-all"
              aria-label="Archive habit"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
