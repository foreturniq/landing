"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { submitTurnLeakageEstimate, EstimateState } from "../turn-leakage/actions";
import { getAttribution, sourceLabel, track } from "../lib/analytics";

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

const FORM_NAME = "turn_leakage_estimate";

const inputClass =
  "w-full px-4 py-3 rounded-lg bg-white/[0.06] border border-white/15 text-white text-base placeholder-white/35 focus:outline-none focus:ring-2 focus:ring-green/40 focus:border-green transition-input";

function EstimateForm({
  rounds,
  actual,
  target,
  spend,
}: {
  rounds: number;
  actual: number;
  target: number;
  spend: number;
}) {
  const formStarted = useRef(false);
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  const [state, formAction, pending] = useActionState<EstimateState, FormData>(
    async (prev, formData) => {
      formData.set("started_at", String(mountedAt.current));
      formData.set("rounds", String(rounds));
      formData.set("actual", String(actual));
      formData.set("target", String(target));
      formData.set("spend", String(spend));
      return submitTurnLeakageEstimate(prev, formData);
    },
    null
  );

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      track("turn_leakage_estimate", {
        form_name: FORM_NAME,
        turn_report_opt_in: state.subscribed,
        lead_traffic_source: sourceLabel(getAttribution().last_touch),
      });
    } else {
      track("form_error", { form_name: FORM_NAME, error_message: state.message });
    }
  }, [state]);

  const handleFocus = () => {
    if (formStarted.current) return;
    formStarted.current = true;
    track("form_start", { form_name: FORM_NAME, lead_source_page: "/turn-leakage" });
  };

  if (state?.success) {
    return (
      <div className="mt-8 rounded-xl bg-white/[0.06] px-5 py-5" aria-live="polite">
        <p className="text-base font-semibold text-white">Sent. Check {state.email} for your estimate.</p>
        <p className="mt-1 text-sm text-white/60">
          {state.subscribed
            ? "You're also on The Turn Report. Every issue has an unsubscribe link."
            : "That's the only email we'll send unless you sign up for The Turn Report."}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} onFocus={handleFocus} className="mt-8 rounded-xl bg-white/[0.06] px-5 py-6">
      <p className="text-base font-semibold text-white mb-1">Email me this estimate</p>
      <p className="text-sm text-white/55 mb-5">Get these numbers in your inbox to share with your team.</p>

      {state && !state.success && (
        <p role="alert" className="mb-4 rounded-lg bg-red-500/15 border border-red-400/30 px-4 py-3 text-sm text-red-100">
          {state.message}
        </p>
      )}

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="tl-website">Website</label>
        <input id="tl-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="tl-firstName" className="sr-only">First name</label>
          <input id="tl-firstName" name="firstName" type="text" maxLength={60} autoComplete="given-name" placeholder="First name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="tl-courseName" className="sr-only">Course</label>
          <input id="tl-courseName" name="courseName" type="text" maxLength={120} autoComplete="organization" placeholder="Course (optional)" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="tl-email" className="sr-only">Email</label>
          <input id="tl-email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="Work email" className={inputClass} />
        </div>
      </div>

      <label className="mt-4 flex items-start gap-3 text-sm text-white/70 cursor-pointer">
        <input type="checkbox" name="subscribe" className="mt-0.5 h-4 w-4 accent-[var(--green)]" />
        <span>Also send me The Turn Report: short emails on golf F&amp;B metrics. Unsubscribe anytime.</span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full sm:w-auto px-6 py-3 rounded-lg bg-green text-white font-bold text-base hover:opacity-90 active:scale-[0.98] transition-btn disabled:opacity-60"
      >
        {pending ? "Sending..." : "Email my estimate"}
      </button>
    </form>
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
        An estimate of revenue, not profit. Multiply by your F&amp;B margin to see the profit at stake. Your numbers
        stay in your browser unless you ask us to email them to you.
      </p>
      <EstimateForm rounds={rounds} actual={actual} target={target} spend={spend} />
    </div>
  );
}
