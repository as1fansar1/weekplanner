"use client";

interface Props {
  weeksCompleted: number;
}

/**
 * Visualizes the Atomic Habits "1% per week × N weeks" compound.
 * 1.01^13 ≈ 1.138 → 13.8% improvement over a quarter.
 */
export function CompoundVisualization({ weeksCompleted }: Props) {
  const compound = Math.pow(1.01, weeksCompleted);
  const compoundPct = Math.round((compound - 1) * 1000) / 10; // 1 decimal place
  const fullCompound = Math.pow(1.01, 13);
  const fullCompoundPct = Math.round((fullCompound - 1) * 1000) / 10;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-3">
        1% per week × {weeksCompleted} week{weeksCompleted === 1 ? "" : "s"}
      </p>

      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-[48px] font-mono font-semibold text-gray-900 leading-none">
          +{compoundPct}%
        </span>
        <span className="text-[14px] text-gray-400">
          / target: +{fullCompoundPct}% over 13 weeks
        </span>
      </div>

      <div className="bg-gray-100 rounded-full h-1.5 mt-4 overflow-hidden">
        <div
          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(100, (weeksCompleted / 13) * 100)}%` }}
        />
      </div>

      <p className="text-[12px] text-gray-500 mt-4 leading-relaxed">
        Showing up matters more than the size of any single week. The compound
        comes from {Math.max(1, 13 - weeksCompleted)} more reflection
        {13 - weeksCompleted === 1 ? "" : "s"} between you and the full
        quarter.
      </p>
    </div>
  );
}
