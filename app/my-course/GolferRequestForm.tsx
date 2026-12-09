"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitGolferRequest, GolferRequestState } from "./actions";
import { getAttribution, sourceLabel, track } from "../lib/analytics";

const FORM_NAME = "golfer_request";
const SHARE_URL = "https://foreturniq.com/my-course";

const inputClass =
  "w-full px-4 py-3.5 rounded-lg bg-white border border-slate-300 text-navy text-base placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green/40 focus:border-green transition-input";
const labelClass = "block text-sm font-semibold text-navy mb-1.5";

function courseMessage(course: string) {
  return `Hi! I play ${course} a lot. Any chance you could add Foreturn IQ? I'd order food from the cart and pick it up hot at the turn instead of waiting in line. It's free for the course: foreturniq.com`;
}

export default function GolferRequestForm() {
  const formStarted = useRef(false);
  const [league, setLeague] = useState(false);
  const [copied, setCopied] = useState(false);
  // Recorded after mount (not during render) so the page HTML stays static.
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  const [state, formAction, pending] = useActionState<GolferRequestState, FormData>(
    async (prev, formData) => {
      formData.set("attribution", JSON.stringify(getAttribution()));
      formData.set("started_at", String(mountedAt.current));
      return submitGolferRequest(prev, formData);
    },
    null
  );

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      track("golfer_request", {
        form_name: FORM_NAME,
        league_organizer: league,
        lead_traffic_source: sourceLabel(getAttribution().last_touch),
      });
    } else {
      track("form_error", { form_name: FORM_NAME, error_message: state.message });
    }
  }, [state, league]);

  const handleFocus = () => {
    if (formStarted.current) return;
    formStarted.current = true;
    track("form_start", { form_name: FORM_NAME, lead_source_page: "/my-course" });
  };

  if (state?.success) {
    const course = state.courseName || "your course";
    const body = courseMessage(course);
    const smsHref = `sms:?&body=${encodeURIComponent(body)}`;
    const mailHref = `mailto:?subject=${encodeURIComponent(
      `Food ordering from the cart at ${course}?`
    )}&body=${encodeURIComponent(body)}`;
    const shareUrl = `${SHARE_URL}?utm_source=golfer_share&utm_medium=referral&utm_campaign=my_course`;

    const shareWithGroup = async () => {
      track("golfer_share_click", { channel: "group" });
      const text = `Want to order food from the cart at ${course}? Add your name here:`;
      try {
        if (navigator.share) {
          await navigator.share({ title: "Foreturn IQ", text, url: shareUrl });
          return;
        }
        await navigator.clipboard.writeText(`${text} ${shareUrl}`);
        setCopied(true);
      } catch {
        // User closed the share sheet or clipboard is blocked. Nothing to do.
      }
    };

    return (
      <div aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green mb-2">
          You&apos;re on the list
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-navy mb-3">
          Now make it count at {course}.
        </h2>
        <p className="text-slate-600 leading-relaxed mb-6">
          Courses listen to their regulars. Send the pro shop or GM a quick
          note. We wrote it for you, so it takes ten seconds.
        </p>

        <div className="space-y-3">
          <a
            href={smsHref}
            onClick={() => track("golfer_share_click", { channel: "sms" })}
            className="flex items-center justify-center w-full py-4 rounded-lg bg-green text-white font-bold text-base hover:opacity-90 active:scale-[0.98] transition-btn"
          >
            Text the course
          </a>
          <a
            href={mailHref}
            onClick={() => track("golfer_share_click", { channel: "email" })}
            className="flex items-center justify-center w-full py-4 rounded-lg border-2 border-navy text-navy font-bold text-base hover:bg-slate-50 active:scale-[0.98] transition-btn"
          >
            Email the course
          </a>
          <button
            type="button"
            onClick={shareWithGroup}
            className="flex items-center justify-center w-full py-3 rounded-lg text-navy font-semibold text-sm underline underline-offset-4"
          >
            {copied ? "Link copied. Paste it in your group chat." : "Share with your group or league"}
          </button>
        </div>

        <details className="mt-6 text-sm text-slate-500">
          <summary className="cursor-pointer font-medium">See the message</summary>
          <p className="mt-2 p-3 rounded-lg bg-slate-50 leading-relaxed">{body}</p>
        </details>
      </div>
    );
  }

  return (
    <form action={formAction} onFocus={handleFocus} className="space-y-5">
      {state && !state.success && (
        <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <p className="text-red-700 text-sm">{state.message}</p>
        </div>
      )}

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor="courseName" className={labelClass}>
          Which course do you play?
        </label>
        <input
          id="courseName"
          name="courseName"
          type="text"
          required
          minLength={3}
          maxLength={120}
          autoComplete="off"
          placeholder="e.g. Fox Hollow, Lakewood"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email <span className="font-normal text-slate-400">(optional, we&apos;ll tell you when it&apos;s live there)</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={200}
          placeholder="you@email.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="firstName" className={labelClass}>
          First name <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="firstName"
          name="firstName"
          type="text"
          autoComplete="given-name"
          maxLength={60}
          className={inputClass}
        />
      </div>

      <fieldset className="space-y-3 pt-1">
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input
            type="checkbox"
            name="leagueOrganizer"
            checked={league}
            onChange={(e) => setLeague(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded accent-green"
          />
          <span>I run a league or regular group at this course</span>
        </label>
        {league && (
          <div className="pl-8">
            <label htmlFor="leagueSize" className="block text-sm text-slate-600 mb-1.5">
              About how many golfers?
            </label>
            <input
              id="leagueSize"
              name="leagueSize"
              type="number"
              inputMode="numeric"
              min={2}
              max={500}
              className="w-28 px-3 py-2.5 rounded-lg border border-slate-300 text-navy"
            />
          </div>
        )}
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 rounded accent-green" />
          <span>It&apos;s OK to tell the course I asked</span>
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="w-full py-4 rounded-lg bg-green text-white font-bold text-base transition-btn hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
      >
        {pending ? "Sending..." : "I want this at my course"}
      </button>
      <p className="text-center text-xs text-slate-400">
        No spam. We only email you about your course.
      </p>
    </form>
  );
}
