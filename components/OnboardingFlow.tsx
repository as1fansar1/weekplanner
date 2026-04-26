"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const IDENTITY_PROMPTS = [
  "I am a builder.",
  "I am a writer.",
  "I am a present parent.",
  "I am a thoughtful leader.",
  "I am someone who finishes what they start.",
  "I am a lifelong learner.",
];

export function OnboardingFlow() {
  const router = useRouter();
  const [identity, setIdentity] = useState("");
  const [habit1Name, setHabit1Name] = useState("");
  const [habit1Intention, setHabit1Intention] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [saving, setSaving] = useState(false);

  async function saveIdentity() {
    if (!identity.trim()) return;
    setSaving(true);
    await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identityStatement: identity.trim() }),
    });
    setSaving(false);
    setStep(2);
  }

  async function finishOnboarding() {
    setSaving(true);
    if (habit1Name.trim() && habit1Intention.trim()) {
      await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: habit1Name.trim(),
          implementationIntention: habit1Intention.trim(),
        }),
      });
    }
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#fafaf8] flex items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full">
        <p className="text-[11px] uppercase tracking-[0.2em] text-gray-400 font-mono mb-6 text-center">
          step {step} of 2
        </p>

        {step === 1 && (
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-gray-900 mb-3 leading-tight">
              Who are you becoming?
            </h1>
            <p className="text-[15px] text-gray-600 mb-2 leading-relaxed">
              An identity statement is the foundation. Every action this week
              will either vote for it, or against it.
            </p>
            <p className="text-[13px] text-gray-400 mb-8 leading-relaxed">
              Examples: I am a builder. I am a present parent. I am someone who
              finishes what I start.
            </p>

            <input
              type="text"
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveIdentity()}
              placeholder="I am..."
              autoFocus
              className="w-full text-[18px] px-4 py-3 bg-white border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors mb-4"
            />

            <div className="flex flex-wrap gap-2 mb-8">
              {IDENTITY_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => setIdentity(p)}
                  className="text-[12px] text-gray-500 hover:text-gray-800 border border-gray-200 hover:border-gray-300 rounded-full px-3 py-1 transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              onClick={saveIdentity}
              disabled={!identity.trim() || saving}
              className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white font-medium px-6 py-3 rounded-lg transition-colors text-[14px]"
            >
              {saving ? "Saving..." : "Continue →"}
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-gray-900 mb-3 leading-tight">
              Pick one habit to start.
            </h1>
            <p className="text-[15px] text-gray-600 mb-2 leading-relaxed">
              One small thing that votes for{" "}
              <span className="italic text-gray-900">
                &ldquo;{identity}&rdquo;
              </span>
              .
            </p>
            <p className="text-[13px] text-gray-400 mb-8 leading-relaxed">
              Research shows habits with a specific &ldquo;when and where&rdquo;
              are 2-3x more likely to stick. You can skip this.
            </p>

            <label className="block text-[12px] uppercase tracking-widest text-gray-400 font-mono mb-2">
              Habit
            </label>
            <input
              type="text"
              value={habit1Name}
              onChange={(e) => setHabit1Name(e.target.value)}
              placeholder="Read for 30 minutes"
              className="w-full text-[15px] px-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors mb-5"
            />

            <label className="block text-[12px] uppercase tracking-widest text-gray-400 font-mono mb-2">
              When and where (implementation intention)
            </label>
            <input
              type="text"
              value={habit1Intention}
              onChange={(e) => setHabit1Intention(e.target.value)}
              placeholder="After I make morning coffee, in my reading chair"
              className="w-full text-[15px] px-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors mb-8"
            />

            <button
              onClick={finishOnboarding}
              disabled={saving}
              className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white font-medium px-6 py-3 rounded-lg transition-colors text-[14px] mb-3"
            >
              {saving ? "Setting up..." : "Start using quarterplan"}
            </button>

            <button
              onClick={finishOnboarding}
              className="w-full text-[13px] text-gray-400 hover:text-gray-600 transition-colors"
            >
              Skip for now
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
