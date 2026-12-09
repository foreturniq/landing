"use server";

import { Resend } from "resend";

// Golfer-side demand capture for foreturniq.com/my-course.
// A golfer names their course; we (1) email Dominick, (2) add the golfer to
// the "Golfer Requests" Resend segment so they can be told at launch, and
// (3) bump the "Golfer Requests" count on that course's row in the Notion
// Sales Pipeline (creating the row if the course isn't there yet).
// Steps 2 and 3 are best-effort: a failure there never fails the form.

export type GolferRequestState =
  | { success: true; courseName: string }
  | { success: false; message: string }
  | null;

const resend = new Resend(process.env.RESEND_API_KEY);

const GOLFER_SEGMENT_ID =
  process.env.RESEND_GOLFER_SEGMENT_ID ?? "231b2099-8181-4d4a-b77c-bed2748fed40";
const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_PIPELINE_DS =
  process.env.NOTION_PIPELINE_DATA_SOURCE_ID ??
  "0beb0935-2939-4a18-a94e-fcb1777cd19c";
const NOTION_VERSION = "2025-09-03";

// Reach out to the course once it has this many golfer requests.
const OUTREACH_THRESHOLD = 3;

const MIN_FILL_MS = 2500; // bots submit instantly

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

// "Indian Tree GC" and "Indian Tree Golf Club" should land on the same row,
// so strip generic course words before matching against Notion titles.
const GENERIC_WORDS = new Set([
  "the", "golf", "club", "course", "country", "links", "gc", "cc", "g.c.",
  "c.c.", "&", "and", "at", "resort", "municipal", "muni",
]);

function matchKey(name: string): string {
  const words = name
    .toLowerCase()
    .replace(/[^a-z0-9&.\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !GENERIC_WORDS.has(w));
  const key = words.join(" ").trim();
  return key.length >= 3 ? key : name.trim();
}

type NotionPage = {
  id: string;
  url: string;
  properties: Record<string, unknown>;
};

async function notion(path: string, method: string, body: unknown) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${NOTION_TOKEN}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Notion ${method} ${path}: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

function titleOf(page: NotionPage): string {
  const prop = page.properties["Course / Prospect"] as
    | { title?: { plain_text?: string }[] }
    | undefined;
  return (prop?.title ?? []).map((t) => t.plain_text ?? "").join("");
}

function countOf(page: NotionPage): number {
  const prop = page.properties["Golfer Requests"] as { number?: number | null } | undefined;
  return prop?.number ?? 0;
}

// Returns the course's new request count and its Notion URL, or null if
// Notion isn't configured or the call failed.
async function recordInPipeline(
  courseName: string,
  leagueOrganizer: boolean,
  consent: boolean
): Promise<{ count: number; url: string; created: boolean } | null> {
  if (!NOTION_TOKEN) return null;
  try {
    const key = matchKey(courseName);
    const query = await notion(`data_sources/${NOTION_PIPELINE_DS}/query`, "POST", {
      filter: { property: "Course / Prospect", title: { contains: key } },
      page_size: 10,
    });
    const results = (query.results ?? []) as NotionPage[];
    const exact = results.find((p) => matchKey(titleOf(p)) === key);
    const match = exact ?? results[0];

    const today = new Date().toISOString().slice(0, 10);
    const note = `${today}: golfer request via /my-course${leagueOrganizer ? " (league organizer)" : ""}${consent ? ", OK to mention" : ", anonymous"}`;

    if (match) {
      const count = countOf(match) + 1;
      await notion(`pages/${match.id}`, "PATCH", {
        properties: { "Golfer Requests": { number: count } },
      });
      return { count, url: match.url, created: false };
    }

    const created = await notion("pages", "POST", {
      parent: { type: "data_source_id", data_source_id: NOTION_PIPELINE_DS },
      properties: {
        "Course / Prospect": { title: [{ text: { content: courseName } }] },
        "Golfer Requests": { number: 1 },
        Stage: { select: { name: "New Lead" } },
        Source: { select: { name: "Golfer Request" } },
        Notes: { rich_text: [{ text: { content: note } }] },
      },
    });
    return { count: 1, url: created.url, created: true };
  } catch (err) {
    console.error("Notion pipeline update failed:", err);
    return null;
  }
}

async function addToGolferList(email: string, courseName: string, leagueOrganizer: boolean) {
  const properties = {
    home_course: courseName,
    league_organizer: leagueOrganizer ? "yes" : "no",
  };
  const { error } = await resend.contacts.create({
    email,
    unsubscribed: false,
    properties,
    segments: [{ id: GOLFER_SEGMENT_ID }],
  });
  if (!error) return;

  // Most likely the contact already exists (e.g. asked for a second course).
  // Update their course and make sure they're in the segment.
  const { error: updateError } = await resend.contacts.update({ email, properties });
  if (updateError) console.error("Resend contact update failed:", updateError);
  const { error: segError } = await resend.contacts.segments.add({
    email,
    segmentId: GOLFER_SEGMENT_ID,
  });
  if (segError) console.error("Resend segment add failed:", segError);
}

function sourceSummary(raw: string | undefined): string {
  if (!raw || raw.length > 5000) return "unknown";
  try {
    const { last_touch } = JSON.parse(raw) as {
      last_touch?: { params?: Record<string, string>; referrer?: string } | null;
    };
    const p = last_touch?.params ?? {};
    if (p.utm_source) {
      return [p.utm_source, p.utm_medium, p.utm_campaign, p.utm_content]
        .filter(Boolean)
        .join(" / ")
        .slice(0, 300);
    }
    if (p.fbclid) return "meta / paid or social";
    if (last_touch?.referrer) return `referral: ${last_touch.referrer.slice(0, 200)}`;
    return "direct";
  } catch {
    return "unknown";
  }
}

export async function submitGolferRequest(
  _prev: GolferRequestState,
  formData: FormData
): Promise<GolferRequestState> {
  // Honeypot and timing check. Pretend success so bots learn nothing.
  const honeypot = formData.get("website")?.toString();
  const startedAt = Number(formData.get("started_at"));
  const courseName = formData.get("courseName")?.toString().trim().slice(0, 120) ?? "";
  if (honeypot || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return { success: true, courseName };
  }

  const email = formData.get("email")?.toString().trim().slice(0, 200) ?? "";
  const firstName = formData.get("firstName")?.toString().trim().slice(0, 60) ?? "";
  const leagueOrganizer = formData.get("leagueOrganizer") === "on";
  const leagueSize = formData.get("leagueSize")?.toString().trim().slice(0, 10) ?? "";
  const consent = formData.get("consent") === "on";
  const source = sourceSummary(formData.get("attribution")?.toString());

  if (courseName.length < 3) {
    return { success: false, message: "Tell us which course you play." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "That email doesn't look right." };
  }

  const pipeline = await recordInPipeline(courseName, leagueOrganizer, consent);

  if (email) {
    try {
      await addToGolferList(email, courseName, leagueOrganizer);
    } catch (err) {
      console.error("Resend contact failed:", err);
    }
  }

  const count = pipeline?.count;
  const ready =
    leagueOrganizer || (count !== undefined && count >= OUTREACH_THRESHOLD);
  const subjectBits = [
    `Golfer request: ${courseName}`,
    count !== undefined ? `(${count} total)` : "",
    leagueOrganizer ? "[LEAGUE]" : "",
  ].filter(Boolean);

  const row = (label: string, value: string) =>
    `<tr><td style="padding:2px 12px 2px 0"><strong>${label}</strong></td><td>${escapeHtml(value)}</td></tr>`;

  const { error } = await resend.emails.send({
    from: "Foreturn IQ <dominick@foreturniq.com>",
    to: "dominick@foreturniq.com",
    subject: subjectBits.join(" "),
    html: `
      <h2>New golfer request</h2>
      ${ready ? `<p style="background:#e8f6e7;padding:10px 12px;border-radius:6px"><strong>Ready for outreach.</strong> ${leagueOrganizer ? "A league organizer asked." : `${count} golfers have asked for this course.`}</p>` : ""}
      <table>
        ${row("Course", courseName)}
        ${row("Requests for this course", count !== undefined ? String(count) : "Notion not connected")}
        ${row("League organizer", leagueOrganizer ? `Yes${leagueSize ? `, about ${leagueSize} golfers` : ""}` : "No")}
        ${row("OK to tell the course", consent ? "Yes" : "No, keep anonymous")}
        ${row("Name", firstName || "Not given")}
        ${row("Email", email || "Not given")}
        ${row("Source", source)}
      </table>
      ${pipeline ? `<p><a href="${pipeline.url}">${pipeline.created ? "New row created" : "Open course"} in Sales Pipeline</a></p>` : ""}
      <p style="color:#888;font-size:12px">Only quote real counts to the course, and only name golfers who said OK.</p>
    `,
  });

  if (error) {
    console.error("Resend error (golfer request):", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }

  return { success: true, courseName };
}
