"use client";

import type { RetroItem } from "@/lib/db/schema";
import { EditableText } from "@/components/quarter/EditableText";
import { cn } from "@/lib/utils";

interface SectionDef {
  key: "wins" | "friction" | "learnings";
  label: string;
  prompt: string;
  accent: string;
  placeholder: string;
}

const SECTIONS: SectionDef[] = [
  {
    key: "wins",
    label: "Wins",
    prompt: "What went well?",
    accent: "border-l-emerald-400",
    placeholder: "Something that moved you forward...",
  },
  {
    key: "friction",
    label: "Friction",
    prompt: "What didn't work?",
    accent: "border-l-red-400",
    placeholder: "Something that slowed you down...",
  },
  {
    key: "learnings",
    label: "Learnings",
    prompt: "What did you learn?",
    accent: "border-l-blue-400",
    placeholder: "Something you'd do differently...",
  },
];

interface Props {
  wins: RetroItem[];
  friction: RetroItem[];
  learnings: RetroItem[];
  setWins: (i: RetroItem[]) => void;
  setFriction: (i: RetroItem[]) => void;
  setLearnings: (i: RetroItem[]) => void;
}

export function RetroStep({
  wins,
  friction,
  learnings,
  setWins,
  setFriction,
  setLearnings,
}: Props) {
  const data = { wins, friction, learnings };
  const setters = { wins: setWins, friction: setFriction, learnings: setLearnings };

  function add(section: SectionDef["key"]) {
    setters[section]([
      ...data[section],
      { id: crypto.randomUUID(), text: "" },
    ]);
  }

  function update(section: SectionDef["key"], id: string, text: string) {
    setters[section](
      data[section].map((i) => (i.id === id ? { ...i, text } : i))
    );
  }

  function remove(section: SectionDef["key"], id: string) {
    setters[section](data[section].filter((i) => i.id !== id));
  }

  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        Step 2 — Reflect
      </p>
      <h2 className="text-[24px] font-semibold tracking-tight text-gray-900 mb-2">
        How did the week go?
      </h2>
      <p className="text-[14px] text-gray-600 mb-8 leading-relaxed">
        Look at last week&apos;s calendar. Be honest. Three things each, max.
      </p>

      <div className="space-y-7">
        {SECTIONS.map((s) => (
          <div key={s.key}>
            <div className="flex items-baseline gap-3 mb-2">
              <h3 className="text-[12px] font-semibold uppercase tracking-widest text-gray-700 font-mono">
                {s.label}
              </h3>
              <p className="text-[13px] text-gray-400">{s.prompt}</p>
            </div>

            {data[s.key].map((item) => (
              <div
                key={item.id}
                className={cn(
                  "group flex items-start gap-2 bg-white border border-gray-100 rounded-md px-3 py-2.5 mb-1.5 border-l-[3px]",
                  s.accent
                )}
              >
                <EditableText
                  value={item.text}
                  onSave={(t) => update(s.key, item.id, t)}
                  placeholder={s.placeholder}
                  className="flex-1 text-[14px] text-gray-700 leading-snug"
                  inputClassName="text-[14px] text-gray-700"
                />
                <button
                  onClick={() => remove(s.key, item.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs mt-0.5 shrink-0 transition-all"
                  aria-label="Remove"
                >
                  ✕
                </button>
              </div>
            ))}

            <button
              onClick={() => add(s.key)}
              className="text-[12px] text-gray-400 hover:text-gray-600 border border-dashed border-gray-200 hover:border-gray-300 rounded px-3 py-1.5 w-full text-left transition-colors font-mono"
            >
              + add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
