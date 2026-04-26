"use client";

import type { Priority } from "@/lib/db/schema";
import { EditableText } from "@/components/quarter/EditableText";

interface Props {
  priorities: Priority[];
  setPriorities: (p: Priority[]) => void;
}

const MAX = 3;

export function PrioritySetter({ priorities, setPriorities }: Props) {
  function add() {
    if (priorities.length >= MAX) return;
    setPriorities([
      ...priorities,
      { id: crypto.randomUUID(), title: "", firstAction: "" },
    ]);
  }

  function update(id: string, patch: Partial<Priority>) {
    setPriorities(priorities.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function remove(id: string) {
    setPriorities(priorities.filter((p) => p.id !== id));
  }

  const remaining = MAX - priorities.length;

  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        Step 4 — Plan
      </p>
      <h2 className="text-[24px] font-semibold tracking-tight text-gray-900 mb-2">
        What are the three things this week?
      </h2>
      <p className="text-[14px] text-gray-600 mb-8 leading-relaxed">
        Three. Not five, not seven. Three priorities that, if you did nothing
        else, would make this week a win. Each one needs a 2-minute first
        action — the smallest possible step.
      </p>

      <div className="space-y-3 mb-4">
        {priorities.map((p, i) => (
          <div
            key={p.id}
            className="group bg-white border border-gray-200 rounded-lg p-4 relative"
          >
            <span className="absolute left-4 top-4 text-[11px] font-mono text-gray-300">
              0{i + 1}
            </span>
            <button
              onClick={() => remove(p.id)}
              className="opacity-0 group-hover:opacity-100 absolute right-3 top-3 text-gray-300 hover:text-red-400 text-xs transition-all"
              aria-label="Remove priority"
            >
              ✕
            </button>

            <div className="pl-8 pr-6">
              <EditableText
                value={p.title}
                onSave={(title) => update(p.id, { title })}
                placeholder="Priority for this week..."
                className="text-[15px] font-semibold text-gray-900 block mb-2"
                inputClassName="text-[15px] font-semibold"
              />
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] uppercase tracking-widest text-gray-400 font-mono shrink-0">
                  2-min start:
                </span>
                <EditableText
                  value={p.firstAction}
                  onSave={(firstAction) => update(p.id, { firstAction })}
                  placeholder="The smallest possible first step"
                  className="text-[12px] text-gray-600 flex-1"
                  inputClassName="text-[12px]"
                  allowEmpty
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {remaining > 0 ? (
        <button
          onClick={add}
          className="text-[12px] text-gray-400 hover:text-gray-600 border border-dashed border-gray-200 hover:border-gray-300 rounded px-3 py-2.5 w-full text-center transition-colors font-mono"
        >
          + add priority ({remaining} left)
        </button>
      ) : (
        <p className="text-[12px] text-gray-400 text-center py-2 font-mono italic">
          three priorities. that&apos;s the cap.
        </p>
      )}
    </div>
  );
}
