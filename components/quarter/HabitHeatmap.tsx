"use client";

import type { Habit } from "@/lib/db/schema";
import { format, addDays } from "date-fns";
import { cn } from "@/lib/utils";

interface Props {
  habits: Habit[];
  weekKeys: string[]; // 13 Mondays, oldest first
  completions: { habitId: string; date: string }[];
}

export function HabitHeatmap({ habits, weekKeys, completions }: Props) {
  const completionSet = new Set(completions.map((c) => `${c.habitId}|${c.date}`));

  // For each habit, build a 13×7 grid (oldest week first, Mon-Sun within each week)
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 overflow-x-auto">
      <div className="space-y-3 min-w-[680px]">
        {habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            weekKeys={weekKeys}
            completionSet={completionSet}
          />
        ))}
      </div>
    </div>
  );
}

function HabitRow({
  habit,
  weekKeys,
  completionSet,
}: {
  habit: Habit;
  weekKeys: string[];
  completionSet: Set<string>;
}) {
  const allDays: { date: string; done: boolean }[] = [];
  for (const wkStart of weekKeys) {
    for (let i = 0; i < 7; i++) {
      const date = format(addDays(new Date(wkStart), i), "yyyy-MM-dd");
      allDays.push({
        date,
        done: completionSet.has(`${habit.id}|${date}`),
      });
    }
  }

  const totalDone = allDays.filter((d) => d.done).length;
  const totalDays = allDays.length;
  const pct = Math.round((totalDone / totalDays) * 100);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <p className="text-[13px] text-gray-700 font-medium">{habit.name}</p>
        <p className="text-[10px] text-gray-400 font-mono">
          {totalDone} / {totalDays} ({pct}%)
        </p>
      </div>
      <div className="flex gap-[2px]">
        {allDays.map((d) => (
          <div
            key={d.date}
            title={`${d.date} — ${d.done ? "done" : "missed"}`}
            className={cn(
              "w-[7px] h-[14px] rounded-[2px]",
              d.done ? "bg-emerald-500" : "bg-gray-100"
            )}
          />
        ))}
      </div>
    </div>
  );
}
