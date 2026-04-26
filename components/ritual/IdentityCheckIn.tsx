"use client";

interface Props {
  identity: string;
  reflection: string;
  setReflection: (s: string) => void;
}

export function IdentityCheckIn({ identity, reflection, setReflection }: Props) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        Step 3 — Identity
      </p>
      <h2 className="text-[24px] font-semibold tracking-tight text-gray-900 mb-2">
        Did this week vote for who you&apos;re becoming?
      </h2>
      <p className="text-[14px] text-gray-600 mb-8 leading-relaxed">
        Every action is a vote. Some weeks you cast a lot of them. Some weeks
        you don&apos;t. Both are useful information.
      </p>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-6">
        <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mb-2">
          Your identity
        </p>
        <p className="text-[20px] italic text-gray-900 font-serif">
          &ldquo;{identity}&rdquo;
        </p>
      </div>

      <label className="block text-[12px] uppercase tracking-widest text-gray-400 font-mono mb-2">
        One thing this week that voted for that identity
      </label>
      <textarea
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        placeholder="Even something small. The vote counts whether or not anyone saw it."
        rows={4}
        className="w-full text-[14px] px-4 py-3 bg-white border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors leading-relaxed resize-none"
      />

      <p className="text-[12px] text-gray-400 mt-3 leading-relaxed">
        If nothing comes to mind, that&apos;s the signal. Next week is your
        chance to cast a vote.
      </p>
    </div>
  );
}
