"use client";

import type { Week, Habit } from "@/lib/db/schema";
import { HabitHeatmap } from "./HabitHeatmap";
import { CompoundVisualization } from "./CompoundVisualization";
import { shortDate } from "@/lib/week-utils";

interface Props {
  identity: string;
  weekKeys: string[];
  weeks: Week[];
  habits: Habit[];
  completions: { habitId: string; date: string }[];
}

export function QuarterView({ identity, weekKeys, weeks, habits, completions }: Props) {
  const weeksByKey = new Map(weeks.map((w) => [w.weekStart, w]));
  const completedCount = weeks.filter((w) => w.ritualCompletedAt).length;

  // Curate top wins / learnings — most recent across all 13 weeks, capped at 5 each
  const allWins = weeks
    .flatMap((w) =>
      w.retroWins.map((wn) => ({ ...wn, weekStart: w.weekStart }))
    )
    .sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    .slice(0, 5);

  const allLearnings = weeks
    .flatMap((w) =>
      w.retroLearnings.map((l) => ({ ...l, weekStart: w.weekStart }))
    )
    .sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    .slice(0, 5);

  const totalPriorities = weeks.reduce((sum, w) => sum + w.priorities.length, 0);

  return (
    <main className="max-w-4xl mx-auto px-8 py-12">
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        Last 13 weeks
      </p>
      <h1 className="text-[28px] font-semibold tracking-tight text-gray-900 mb-2 leading-tight">
        Your quarter, compounded.
      </h1>
      <p className="text-[15px] text-gray-600 italic mb-12">
        &ldquo;{identity}&rdquo;
      </p>

      {/* Stat row */}
      <div className="grid grid-cols-3 gap-4 mb-12">
        <Stat label="Rituals completed" value={`${completedCount} / 13`} />
        <Stat label="Priorities set" value={String(totalPriorities)} />
        <Stat label="Active habits" value={String(habits.filter((h) => !h.archived).length)} />
      </div>

      {/* Compound visualization */}
      <section className="mb-12">
        <h2 className="text-[15px] font-semibold tracking-tight text-gray-900 mb-4">
          The compound
        </h2>
        <CompoundVisualization weeksCompleted={completedCount} />
      </section>

      {/* Habit heatmap */}
      {habits.length > 0 && (
        <section className="mb-12">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-gray-900">
              Habit heatmap
            </h2>
            <span className="text-[11px] uppercase tracking-widest text-gray-400 font-mono">
              13 weeks × 7 days
            </span>
          </div>
          <HabitHeatmap habits={habits} weekKeys={weekKeys} completions={completions} />
        </section>
      )}

      {/* Top wins */}
      {allWins.length > 0 && (
        <section className="mb-12">
          <h2 className="text-[15px] font-semibold tracking-tight text-gray-900 mb-4">
            Recent wins
          </h2>
          <ul className="space-y-1.5">
            {allWins.map((w) => (
              <li
                key={w.id}
                className="bg-white border border-gray-100 border-l-[3px] border-l-emerald-400 rounded-md px-3 py-2 flex items-baseline justify-between gap-3"
              >
                <span className="text-[13px] text-gray-700">{w.text}</span>
                <span className="text-[10px] text-gray-300 font-mono shrink-0">
                  {shortDate(w.weekStart)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Learnings */}
      {allLearnings.length > 0 && (
        <section className="mb-12">
          <h2 className="text-[15px] font-semibold tracking-tight text-gray-900 mb-4">
            Recent learnings
          </h2>
          <ul className="space-y-1.5">
            {allLearnings.map((l) => (
              <li
                key={l.id}
                className="bg-white border border-gray-100 border-l-[3px] border-l-blue-400 rounded-md px-3 py-2 flex items-baseline justify-between gap-3"
              >
                <span className="text-[13px] text-gray-700">{l.text}</span>
                <span className="text-[10px] text-gray-300 font-mono shrink-0">
                  {shortDate(l.weekStart)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Week-by-week */}
      <section>
        <h2 className="text-[15px] font-semibold tracking-tight text-gray-900 mb-4">
          Weeks
        </h2>
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {weekKeys.map((key, i) => {
            const w = weeksByKey.get(key);
            const isComplete = !!w?.ritualCompletedAt;
            return (
              <div
                key={key}
                className="grid grid-cols-[100px_60px_1fr] gap-4 items-center px-4 py-2.5 border-b border-gray-100 last:border-b-0 text-[13px]"
              >
                <span className="text-gray-500 font-mono text-[12px]">
                  {shortDate(key)}
                </span>
                <span
                  className={
                    isComplete
                      ? "text-emerald-600 text-[11px] font-mono"
                      : i === weekKeys.length - 1
                        ? "text-amber-600 text-[11px] font-mono"
                        : "text-gray-300 text-[11px] font-mono"
                  }
                >
                  {isComplete ? "● done" : i === weekKeys.length - 1 ? "○ now" : "○ —"}
                </span>
                <span className="text-gray-600 truncate">
                  {w?.priorities[0]?.title || (
                    <span className="text-gray-300 italic">no priorities</span>
                  )}
                  {w && w.priorities.length > 1 && (
                    <span className="text-gray-400">
                      {" "}
                      · +{w.priorities.length - 1} more
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono mb-1">
        {label}
      </p>
      <p className="text-[24px] font-semibold tracking-tight text-gray-900 font-mono">
        {value}
      </p>
    </div>
  );
}
