"use client";

import { useId, useState } from "react";

// Turn Leakage = 18-hole rounds x (target rate - actual rate) x spend per buyer.
// Inputs are the course's own numbers; defaults match the worked example on
// /turn-leakage and are illustrative, not benchmarks.

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function Field({
  label,
  hint,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <label htmlFor={id} className="text-sm font-medium text-white/70">
          {label}
        </label>
        <span className="text-lg font-bold font-mono text-white">{display}</span>
      </div>
      <p className="text-xs text-white/45 mb-2">{hint}</p>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--green)] cursor-pointer"
      />
    </div>
  );
}

export default function TurnLeakageCalculator() {
  const [rounds, setRounds] = useState(20000);
  const [actual, setActual] = useState(22);
  const [target, setTarget] = useState(32);
  const [spend, setSpend] = useState(14);

  const gap = Math.max(0, target - actual);
  const golfers = Math.round(rounds * (gap / 100));
  const leakage = golfers * spend;

  return (
    <div id="calculator" className="scroll-mt-28 rounded-2xl bg-navy px-6 py-8 sm:px-10 sm:py-10 my-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-green mb-2">Calculator</p>
      <h2 className="text-2xl font-bold tracking-tighter text-white mb-8">Estimate your Turn Leakage</h2>
      <div className="grid gap-7 sm:grid-cols-2">
        <Field
          label="18-hole rounds per season"
          hint="From your tee sheet. Nine-hole rounds don't reach the turn."
          value={rounds}
          min={2000}
          max={60000}
          step={1000}
          display={rounds.toLocaleString("en-US")}
          onChange={setRounds}
        />
        <Field
          label="Average spend per buying golfer"
          hint="Turn sales divided by golfers who bought."
          value={spend}
          min={4}
          max={40}
          step={1}
          display={usd(spend)}
          onChange={setSpend}
        />
        <Field
          label="Your usual turn capture rate"
          hint="Share of 18-hole golfers who buy at the turn, across the season."
          value={actual}
          min={0}
          max={80}
          step={1}
          display={`${actual}%`}
          onChange={setActual}
        />
        <Field
          label="Your rate on quiet days"
          hint="The rate you already reach when there's no line, like a weekday afternoon."
          value={target}
          min={0}
          max={90}
          step={1}
          display={`${target}%`}
          onChange={setTarget}
        />
      </div>

      <div className="mt-10 border-t border-white/10 pt-8 grid gap-6 sm:grid-cols-2" aria-live="polite">
        <div>
          <p className="text-sm text-white/60 mb-1">Turn Leakage per season</p>
          <p className="text-4xl font-bold font-mono text-green">{usd(leakage)}</p>
        </div>
        <div>
          <p className="text-sm text-white/60 mb-1">Golfers who would have bought</p>
          <p className="text-4xl font-bold font-mono text-white">{golfers.toLocaleString("en-US")}</p>
        </div>
      </div>
      {gap === 0 && (
        <p className="mt-4 text-sm text-white/60">
          Your quiet-day rate isn&apos;t higher than your usual rate, so the line isn&apos;t costing you sales by this measure.
        </p>
      )}
      <p className="mt-6 text-xs text-white/45 leading-relaxed">
        An estimate of revenue, not profit. Multiply by your F&amp;B margin to see the profit at stake. Nothing you
        enter here is saved or sent anywhere.
      </p>
    </div>
  );
}
