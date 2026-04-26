"use client";

import { useState } from "react";
import Link from "next/link";
import type { Habit, Week } from "@/lib/db/schema";
import { calculateStreak, dashboardGreeting } from "@/lib/streak";
import { HabitGrid } from "./HabitGrid";
import { LastWeekRecap } from "./LastWeekRecap";

interface Props {
  habits: Habit[];
  thisWeek: Week | null;
  allWeeks: Week[];
}

export function Dashboard({ habits, thisWeek, allWeeks }: Props) {
  const [habitList, setHabitList] = useState(habits);

  const ritualDone = !!thisWeek?.ritualCompletedAt;
  const streak = calculateStreak(allWeeks);
  const greeting = dashboardGreeting(new Date(), ritualDone);

  // Find last week's data for the recap card.
  const sortedWeeks = [...allWeeks]
    .filter((w) => !!w.ritualCompletedAt)
    .sort((a, b) => b.weekStart.localeCompare(a.weekStart));
  const lastCompletedWeek = sortedWeeks[0];

  return (
    <main className="max-w-3xl mx-auto px-8 py-12">
      {/* Streak + greeting */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          {streak > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
              <span>🔥</span> {streak} week{streak !== 1 ? "s" : ""}
            </span>
          )}
          <span className="text-[12px] text-gray-400 font-mono">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
        <h1 className="font-serif text-[32px] font-semibold tracking-tight text-gray-900 mb-2 leading-[1.1] text-balance">
          {greeting.headline}
        </h1>
        <p className="text-[15px] text-gray-600">{greeting.subline}</p>
      </div>

      {/* CTA */}
      {!ritualDone && (
        <Link
          href="/ritual"
          className="block bg-gray-900 hover:bg-gray-800 text-white text-center font-medium px-6 py-4 rounded-lg transition-colors text-[15px] mb-12"
        >
          Start your weekly ritual →
        </Link>
      )}

      {ritualDone && thisWeek && (
        <div className="bg-white border border-gray-200 rounded-lg p-5 mb-12">
          <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-3">
            This week&apos;s priorities
          </p>
          {thisWeek.priorities.length === 0 ? (
            <p className="text-[14px] text-gray-400 italic">
              No priorities set this week.
            </p>
          ) : (
            <ul className="space-y-2">
              {thisWeek.priorities.map((p) => (
                <li key={p.id} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-900 mt-2 shrink-0" />
                  <div>
                    <p className="text-[14px] text-gray-900">{p.title}</p>
                    {p.firstAction && (
                      <p className="text-[12px] text-gray-500 mt-0.5">
                        First action: {p.firstAction}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/ritual"
            className="text-[12px] text-gray-400 hover:text-gray-700 transition-colors mt-4 inline-block font-mono"
          >
            edit →
          </Link>
        </div>
      )}

      {/* Habits */}
      <section className="mb-12">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-[15px] font-semibold tracking-tight text-gray-900">
            This week&apos;s habits
          </h2>
          <span className="text-[11px] uppercase tracking-widest text-gray-400 font-mono">
            don&apos;t break the chain
          </span>
        </div>

        {habitList.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-200 rounded-lg p-8 text-center">
            <p className="text-[14px] text-gray-500 mb-2">No habits yet.</p>
            <p className="text-[12px] text-gray-400 mb-4">
              Habits are added during the weekly ritual.
            </p>
            <Link
              href="/ritual"
              className="text-[13px] text-gray-700 hover:text-gray-900 underline"
            >
              Start the ritual to add one
            </Link>
          </div>
        ) : (
          <HabitGrid habits={habitList} onArchive={(id) => setHabitList(habitList.filter((h) => h.id !== id))} />
        )}
      </section>

      {/* Last week recap */}
      {lastCompletedWeek && <LastWeekRecap week={lastCompletedWeek} />}
    </main>
  );
}
