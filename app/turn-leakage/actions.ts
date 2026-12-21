"use server";

import { Resend } from "resend";

// Email capture for the Turn Leakage calculator on /turn-leakage.
// A visitor asks for their estimate by email. We (1) send them the estimate,
// (2) add them to the "Turn Report" Resend segment only if they ticked the
// newsletter box, and (3) email Dominick. Steps 2 and 3 never fail the form.

export type EstimateState =
  | { success: true; email: string; subscribed: boolean }
  | { success: false; message: string }
  | null;

const resend = new Resend(process.env.RESEND_API_KEY);

const TURN_REPORT_SEGMENT_ID =
  process.env.RESEND_TURN_REPORT_SEGMENT_ID ?? "406f5b38-a5ea-4b0d-aff9-25ad205a44be";

const MIN_FILL_MS = 2500; // bots submit instantly

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Same ranges as the sliders. Recomputed here so the email never trusts a
// client-sent total.
function num(raw: FormDataEntryValue | null, min: number, max: number): number | null {
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

const FONT = "Geist, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "'Geist Mono', Menlo, Consolas, 'Courier New', monospace";

function estimateEmail(p: {
  firstName: string;
  courseName: string;
  rounds: number;
  actual: number;
  target: number;
  spend: number;
  golfers: number;
  leakage: number;
  subscribed: boolean;
}) {
  const hi = p.firstName ? `Hi ${escapeHtml(p.firstName)},` : "Hi there,";
  const forCourse = p.courseName ? ` for ${escapeHtml(p.courseName)}` : "";
  const row = (label: string, value: string) =>
    `<tr><td style="padding-top:6px;padding-bottom:6px;font-family:${FONT};font-size:14px;line-height:20px;color:#4b5563;">${label}</td><td align="right" style="padding-top:6px;padding-bottom:6px;font-family:${MONO};font-size:14px;line-height:20px;color:#1B3068;font-weight:600;">${value}</td></tr>`;
  const link =
    "https://foreturniq.com/turn-leakage?utm_source=calculator_email&utm_medium=email&utm_campaign=turn_leakage_estimate#calculator";
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="X-UA-Compatible" content="IE=edge"><title>Your Turn Leakage estimate</title></head>
<body style="margin:0;padding:0;background-color:#f7f9fc;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f7f9fc" style="background-color:#f7f9fc;"><tr><td align="center" style="padding-top:32px;padding-bottom:32px;padding-left:16px;padding-right:16px;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td bgcolor="#ffffff" style="background-color:#ffffff;padding-top:28px;padding-bottom:28px;padding-left:32px;padding-right:32px;">
<img src="https://foreturniq.com/logo.png" width="120" height="36" alt="Foreturn IQ" border="0" style="display:block;width:120px;height:auto;border:0;">
<p style="margin-top:24px;margin-bottom:8px;font-family:${FONT};font-size:11px;line-height:16px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#3AAA35;">Turn Leakage estimate</p>
<p style="margin-top:0;margin-bottom:16px;font-family:${FONT};font-size:16px;line-height:26px;color:#0f0f12;">${hi}</p>
<p style="margin-top:0;margin-bottom:16px;font-family:${FONT};font-size:16px;line-height:26px;color:#0f0f12;">Here is the estimate you ran${forCourse}.</p>
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:16px;"><tr><td bgcolor="#1B3068" style="background-color:#1B3068;padding-top:20px;padding-bottom:20px;padding-left:20px;padding-right:20px;">
<p style="margin-top:0;margin-bottom:4px;font-family:${FONT};font-size:13px;line-height:18px;color:#c7cfe0;">Turn Leakage per season</p>
<p style="margin-top:0;margin-bottom:12px;font-family:${MONO};font-size:32px;line-height:38px;font-weight:700;color:#3AAA35;">${usd(p.leakage)}</p>
<p style="margin-top:0;margin-bottom:0;font-family:${FONT};font-size:13px;line-height:18px;color:#c7cfe0;">About ${p.golfers.toLocaleString("en-US")} golfers who would have bought at the turn</p>
</td></tr></table>
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:16px;border-top:1px solid #edf0f2;">
${row("18-hole rounds per season", p.rounds.toLocaleString("en-US"))}
${row("Usual turn capture rate", `${p.actual}%`)}
${row("Rate on quiet days", `${p.target}%`)}
${row("Average spend per buying golfer", usd(p.spend))}
</table>
<p style="margin-top:0;margin-bottom:16px;font-family:${FONT};font-size:14px;line-height:22px;color:#4b5563;">Formula: 18-hole rounds &#215; (quiet-day rate &#8722; usual rate) &#215; average spend. This is revenue, not profit. Multiply by your F&amp;B margin to see the profit at stake.</p>
<table cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;margin-bottom:20px;"><tr><td bgcolor="#3AAA35" style="background-color:#3AAA35;border-radius:8px;"><a href="${link.replace(/&/g, "&amp;")}" style="display:inline-block;padding-top:12px;padding-bottom:12px;padding-left:22px;padding-right:22px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">Try different numbers</a></td></tr></table>
<p style="margin-top:0;margin-bottom:16px;font-family:${FONT};font-size:16px;line-height:26px;color:#0f0f12;">If you want to talk through what's behind your number, just reply to this email.</p>
<p style="margin-top:0;margin-bottom:0;font-family:${FONT};font-size:16px;line-height:26px;color:#0f0f12;">Dominick<br>Founder, Foreturn IQ</p>
</td></tr>
<tr><td style="padding-top:16px;padding-left:32px;padding-right:32px;font-family:${FONT};font-size:12px;line-height:18px;color:#9ca3af;">${p.subscribed ? "You also asked for The Turn Report. Every issue has an unsubscribe link." : "You asked for this estimate on foreturniq.com. We won't email you again unless you sign up."}<br>Foreturn IQ LLC &#183; PO Box 367, Louviers, CO 80131</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    p.firstName ? `Hi ${p.firstName},` : "Hi there,",
    "",
    `Here is the estimate you ran${p.courseName ? ` for ${p.courseName}` : ""}.`,
    "",
    `Turn Leakage per season: ${usd(p.leakage)}`,
    `About ${p.golfers.toLocaleString("en-US")} golfers who would have bought at the turn`,
    "",
    `18-hole rounds per season: ${p.rounds.toLocaleString("en-US")}`,
    `Usual turn capture rate: ${p.actual}%`,
    `Rate on quiet days: ${p.target}%`,
    `Average spend per buying golfer: ${usd(p.spend)}`,
    "",
    "Formula: 18-hole rounds x (quiet-day rate - usual rate) x average spend. This is revenue, not profit.",
    "",
    `Try different numbers: ${link}`,
    "",
    "If you want to talk through what's behind your number, just reply to this email.",
    "",
    "Dominick",
    "Founder, Foreturn IQ",
  ].join("\n");

  return { html, text };
}

async function addToTurnReport(email: string, firstName: string) {
  const { error } = await resend.contacts.create({
    email,
    firstName: firstName || undefined,
    unsubscribed: false,
    segments: [{ id: TURN_REPORT_SEGMENT_ID }],
  });
  if (!error) return;
  // Most likely the contact already exists (e.g. a Golfer Requests contact).
  const { error: segError } = await resend.contacts.segments.add({
    email,
    segmentId: TURN_REPORT_SEGMENT_ID,
  });
  if (segError) console.error("Resend Turn Report add failed:", segError);
}

export async function submitTurnLeakageEstimate(
  _prev: EstimateState,
  formData: FormData
): Promise<EstimateState> {
  const email = formData.get("email")?.toString().trim().slice(0, 200) ?? "";
  const subscribed = formData.get("subscribe") === "on";

  // Honeypot and timing check. Pretend success so bots learn nothing.
  const honeypot = formData.get("website")?.toString();
  const startedAt = Number(formData.get("started_at"));
  if (honeypot || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return { success: true, email, subscribed };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "That email doesn't look right." };
  }

  const firstName = formData.get("firstName")?.toString().trim().slice(0, 60) ?? "";
  const courseName = formData.get("courseName")?.toString().trim().slice(0, 120) ?? "";
  const rounds = num(formData.get("rounds"), 2000, 60000);
  const actual = num(formData.get("actual"), 0, 80);
  const target = num(formData.get("target"), 0, 90);
  const spend = num(formData.get("spend"), 4, 40);
  if (rounds === null || actual === null || target === null || spend === null) {
    return { success: false, message: "Something went wrong. Please try again." };
  }

  const golfers = Math.round(rounds * (Math.max(0, target - actual) / 100));
  const leakage = golfers * spend;

  const { html, text } = estimateEmail({
    firstName, courseName, rounds, actual, target, spend, golfers, leakage, subscribed,
  });

  const { error } = await resend.emails.send({
    from: "Dominick at Foreturn IQ <dominick@foreturniq.com>",
    to: email,
    replyTo: "dominick@foreturniq.com",
    subject: `Your Turn Leakage estimate: ${usd(leakage)} a season`,
    html,
    text,
  });
  if (error) {
    console.error("Resend error (estimate email):", error);
    return { success: false, message: "We couldn't send that. Please try again." };
  }

  if (subscribed) {
    try {
      await addToTurnReport(email, firstName);
    } catch (err) {
      console.error("Resend contact failed:", err);
    }
  }

  const row = (label: string, value: string) =>
    `<tr><td style="padding:2px 12px 2px 0"><strong>${label}</strong></td><td>${escapeHtml(value)}</td></tr>`;
  const { error: notifyError } = await resend.emails.send({
    from: "Foreturn IQ <dominick@foreturniq.com>",
    to: "dominick@foreturniq.com",
    subject: `Turn Leakage estimate: ${courseName || email} (${usd(leakage)})${subscribed ? " [Turn Report]" : ""}`,
    html: `
      <h2>New Turn Leakage estimate</h2>
      <table>
        ${row("Name", firstName || "Not given")}
        ${row("Email", email)}
        ${row("Course", courseName || "Not given")}
        ${row("Joined The Turn Report", subscribed ? "Yes" : "No, estimate only")}
        ${row("Rounds", rounds.toLocaleString("en-US"))}
        ${row("Usual / quiet-day rate", `${actual}% / ${target}%`)}
        ${row("Spend per buyer", usd(spend))}
        ${row("Turn Leakage", usd(leakage))}
      </table>
      <p style="color:#888;font-size:12px">Only add them to outreach if they asked for The Turn Report or reply.</p>
    `,
  });
  if (notifyError) console.error("Resend error (estimate notify):", notifyError);

  return { success: true, email, subscribed };
}
