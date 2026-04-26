"use client";

import { useState } from "react";
import type { Habit } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

interface Props {
  habits: Habit[];
  setHabits: (h: Habit[]) => void;
}

interface NewHabitDraft {
  name: string;
  intentionMode: "when-where" | "habit-stack";
  intention: string;
  targetDaysPerWeek: number;
}

const EMPTY_DRAFT: NewHabitDraft = {
  name: "",
  intentionMode: "when-where",
  intention: "",
  targetDaysPerWeek: 7,
};

export function HabitEditor({ habits, setHabits }: Props) {
  const [draft, setDraft] = useState<NewHabitDraft>(EMPTY_DRAFT);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setError(null);
    if (!draft.name.trim()) {
      setError("Give the habit a name.");
      return;
    }
    if (!draft.intention.trim()) {
      setError("An implementation intention makes habits 2-3x stickier. Worth the 10 seconds.");
      return;
    }

    setAdding(true);
    const res = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: draft.name.trim(),
        implementationIntention: draft.intention.trim(),
        targetDaysPerWeek: draft.targetDaysPerWeek,
      }),
    });
    setAdding(false);

    if (res.ok) {
      const { habit } = await res.json();
      setHabits([...habits, habit]);
      setDraft(EMPTY_DRAFT);
    } else {
      const data = await res.json();
      setError(data.error || "Failed to add habit");
    }
  }

  async function archive(id: string) {
    if (!confirm("Archive this habit?")) return;
    await fetch(`/api/habits?id=${id}`, { method: "DELETE" });
    setHabits(habits.filter((h) => h.id !== id));
  }

  const placeholderForMode =
    draft.intentionMode === "when-where"
      ? "After morning coffee, in my reading chair"
      : "After I check Slack, I will close it for 2 hours";

  const promptForMode =
    draft.intentionMode === "when-where" ? "When and where" : "After which habit";

  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        Step 5 — Habits
      </p>
      <h2 className="text-[24px] font-semibold tracking-tight text-gray-900 mb-2">
        The compound layer.
      </h2>
      <p className="text-[14px] text-gray-600 mb-8 leading-relaxed">
        Habits are how identity becomes real. 1% per week × 13 weeks = 14%
        compound improvement. Add or edit your habits for the week.
      </p>

      {/* Existing habits */}
      {habits.length > 0 && (
        <div className="mb-6 space-y-2">
          {habits.map((h) => (
            <div
              key={h.id}
              className="group bg-white border border-gray-200 rounded-lg p-4 flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-gray-900 mb-0.5">
                  {h.name}
                </p>
                <p className="text-[12px] text-gray-500 italic">
                  {h.implementationIntention}
                </p>
                <p className="text-[10px] text-gray-300 font-mono mt-1.5">
                  target: {h.targetDaysPerWeek}× / week
                </p>
              </div>
              <button
                onClick={() => archive(h.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs transition-all"
              >
                archive
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new */}
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-3">
          Add a habit
        </p>

        <input
          type="text"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          placeholder="Habit (e.g., Read 30 minutes)"
          className="w-full text-[14px] px-3 py-2 bg-white border border-gray-200 rounded-md outline-none focus:border-gray-400 transition-colors mb-4"
        />

        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setDraft({ ...draft, intentionMode: "when-where", intention: "" })}
            className={cn(
              "text-[11px] font-mono px-2.5 py-1 rounded-full border transition-colors",
              draft.intentionMode === "when-where"
                ? "bg-gray-900 text-white border-gray-900"
                : "text-gray-500 border-gray-200 hover:border-gray-400"
            )}
          >
            when + where
          </button>
          <button
            onClick={() => setDraft({ ...draft, intentionMode: "habit-stack", intention: "" })}
            className={cn(
              "text-[11px] font-mono px-2.5 py-1 rounded-full border transition-colors",
              draft.intentionMode === "habit-stack"
                ? "bg-gray-900 text-white border-gray-900"
                : "text-gray-500 border-gray-200 hover:border-gray-400"
            )}
          >
            habit stack
          </button>
        </div>

        <label className="block text-[10px] uppercase tracking-widest text-gray-400 font-mono mb-1.5">
          {promptForMode}
        </label>
        <input
          type="text"
          value={draft.intention}
          onChange={(e) => setDraft({ ...draft, intention: e.target.value })}
          placeholder={placeholderForMode}
          className="w-full text-[13px] px-3 py-2 bg-white border border-gray-200 rounded-md outline-none focus:border-gray-400 transition-colors mb-4"
        />

        <div className="flex items-center gap-3 mb-4">
          <label className="text-[11px] uppercase tracking-widest text-gray-400 font-mono">
            Target days/week
          </label>
          <input
            type="number"
            min={1}
            max={7}
            value={draft.targetDaysPerWeek}
            onChange={(e) =>
              setDraft({
                ...draft,
                targetDaysPerWeek: Math.max(1, Math.min(7, parseInt(e.target.value) || 1)),
              })
            }
            className="w-14 text-[13px] px-2 py-1 bg-white border border-gray-200 rounded-md outline-none focus:border-gray-400 text-center font-mono"
          />
        </div>

        {error && (
          <p className="text-[12px] text-red-600 mb-3 italic">{error}</p>
        )}

        <button
          onClick={add}
          disabled={adding}
          className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white font-medium px-4 py-2 rounded-md transition-colors text-[13px]"
        >
          {adding ? "Adding..." : "+ add habit"}
        </button>
      </div>
    </div>
  );
}
