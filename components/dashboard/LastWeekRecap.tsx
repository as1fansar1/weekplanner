import type { Week } from "@/lib/db/schema";
import { shortDate } from "@/lib/week-utils";

export function LastWeekRecap({ week }: { week: Week }) {
  const wins = week.retroWins.slice(0, 3);

  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-[15px] font-semibold tracking-tight text-gray-900">
          Last week&apos;s wins
        </h2>
        <span className="text-[11px] uppercase tracking-widest text-gray-400 font-mono">
          week of {shortDate(week.weekStart)}
        </span>
      </div>

      {wins.length === 0 ? (
        <p className="text-[13px] text-gray-400 italic">
          No wins recorded for last week.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {wins.map((w) => (
            <li
              key={w.id}
              className="bg-white border border-gray-100 border-l-[3px] border-l-emerald-400 rounded-md px-3 py-2 text-[13px] text-gray-700"
            >
              {w.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
