"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { Week, Habit, RetroItem, Priority, CalendarEvent } from "@/lib/db/schema";
import { CalendarReview } from "./CalendarReview";
import { RetroStep } from "./RetroStep";
import { IdentityCheckIn } from "./IdentityCheckIn";
import { PrioritySetter } from "./PrioritySetter";
import { HabitEditor } from "./HabitEditor";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "calendar", label: "Last week" },
  { key: "retro", label: "Reflect" },
  { key: "identity", label: "Identity" },
  { key: "priorities", label: "Plan" },
  { key: "habits", label: "Habits" },
] as const;

type StepKey = (typeof STEPS)[number]["key"];

interface Props {
  identity: string;
  initialWeek: Week;
  initialHabits: Habit[];
}

export function RitualFlow({ identity, initialWeek, initialHabits }: Props) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  // Local state for everything in the ritual; saved on Next/Finish.
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(
    initialWeek.calendarEventsSnapshot
  );
  const [wins, setWins] = useState<RetroItem[]>(initialWeek.retroWins);
  const [friction, setFriction] = useState<RetroItem[]>(initialWeek.retroFriction);
  const [learnings, setLearnings] = useState<RetroItem[]>(initialWeek.retroLearnings);
  const [identityReflection, setIdentityReflection] = useState(
    initialWeek.identityReflection ?? ""
  );
  const [priorities, setPriorities] = useState<Priority[]>(initialWeek.priorities);
  const [habits, setHabits] = useState<Habit[]>(initialHabits);

  const currentStep: StepKey = STEPS[stepIndex].key;
  const isLast = stepIndex === STEPS.length - 1;

  async function persist(opts: { ritualCompleted?: boolean } = {}) {
    setSaving(true);
    await fetch("/api/week", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        retroWins: wins,
        retroFriction: friction,
        retroLearnings: learnings,
        identityReflection,
        priorities,
        calendarEventsSnapshot: calendarEvents,
        ritualCompleted: opts.ritualCompleted,
      }),
    });
    setSaving(false);
  }

  async function next() {
    await persist();
    if (isLast) {
      await persist({ ritualCompleted: true });
      router.push("/dashboard");
    } else {
      setStepIndex((s) => s + 1);
    }
  }

  function back() {
    setStepIndex((s) => Math.max(0, s - 1));
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      {/* Step indicator */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-3">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              onClick={() => setStepIndex(i)}
              className={cn(
                "flex-1 text-center text-[11px] uppercase tracking-widest font-mono pb-2 border-b-2 transition-colors",
                i === stepIndex
                  ? "text-gray-900 border-gray-900"
                  : i < stepIndex
                    ? "text-gray-400 border-gray-200 hover:text-gray-700"
                    : "text-gray-300 border-gray-100"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="min-h-[400px]"
        >
          {currentStep === "calendar" && (
            <CalendarReview events={calendarEvents} setEvents={setCalendarEvents} />
          )}
          {currentStep === "retro" && (
            <RetroStep
              wins={wins}
              friction={friction}
              learnings={learnings}
              setWins={setWins}
              setFriction={setFriction}
              setLearnings={setLearnings}
            />
          )}
          {currentStep === "identity" && (
            <IdentityCheckIn
              identity={identity}
              reflection={identityReflection}
              setReflection={setIdentityReflection}
            />
          )}
          {currentStep === "priorities" && (
            <PrioritySetter priorities={priorities} setPriorities={setPriorities} />
          )}
          {currentStep === "habits" && (
            <HabitEditor habits={habits} setHabits={setHabits} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav */}
      <div className="flex items-center justify-between mt-12 pt-6 border-t border-gray-100">
        <button
          onClick={back}
          disabled={stepIndex === 0}
          className="text-[13px] text-gray-400 hover:text-gray-700 disabled:invisible transition-colors font-mono"
        >
          ← back
        </button>
        <p className="text-[11px] text-gray-300 font-mono">
          {stepIndex + 1} / {STEPS.length}
        </p>
        <button
          onClick={next}
          disabled={saving}
          className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white font-medium px-5 py-2.5 rounded-lg transition-colors text-[13px]"
        >
          {saving ? "Saving..." : isLast ? "Finish ritual →" : "Next →"}
        </button>
      </div>
    </div>
  );
}
