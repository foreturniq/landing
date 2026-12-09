import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import { OG_IMAGES, PRICING, SITE_URL, TWITTER_IMAGES, breadcrumbJsonLd } from "../lib/site";
import GolferRequestForm from "./GolferRequestForm";

// Golfer-facing page. Social posts link here; operator pages don't, so it
// never competes with the demo ask. Kept static: the form posts via a
// server action.
export const dynamic = "force-static";

const TITLE = "Want Cart Food Ordering at Your Golf Course?";
const DESCRIPTION =
  "Order food from the cart and pick it up hot at the turn. Tell us where you play and we'll work on bringing Foreturn IQ to your course.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Foreturn IQ` },
  description: DESCRIPTION,
  alternates: { canonical: "/my-course" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/my-course`,
    siteName: "Foreturn IQ",
    title: TITLE,
    description: DESCRIPTION,
    images: OG_IMAGES,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: TWITTER_IMAGES,
  },
};

const faqs = [
  {
    q: "Do I need to download an app?",
    a: "No. You scan a QR code on the cart or tap a link, order on your phone's browser, and pay. No account needed.",
  },
  {
    q: "What does it cost me?",
    a: `Your food costs what it costs on the course menu. There's a small service fee per order (${PRICING.feeLine}), shown before you pay.`,
  },
  {
    q: "Is it at my course yet?",
    a: "Probably not yet. We're new and adding courses one at a time, which is why requests from regulars matter. Leave your email and we'll tell you the day it goes live.",
  },
  {
    q: "What happens after I ask?",
    a: "We count requests by course. When a course has a few, we reach out to the GM. We only mention your name if you said it's OK.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/my-course`,
      url: `${SITE_URL}/my-course`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      breadcrumb: { "@id": `${SITE_URL}/my-course#breadcrumb` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/my-course#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    breadcrumbJsonLd("/my-course", "For Golfers"),
  ],
};

const steps = [
  { n: "1", title: "Order from the cart", body: "Scan the QR code on your cart, before the round or on the front nine. Pick your food and pay on your phone." },
  { n: "2", title: "Kitchen times it to you", body: "The kitchen starts your order based on when you reach the turn, not the second you tap pay." },
  { n: "3", title: "Grab it and go", body: "Show your pickup code at the turn. Hot food, no line, back on the tee." },
];

export default function MyCoursePage() {
  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="bg-navy px-5 pt-6 pb-10 sm:pt-8 sm:pb-16">
        <div className="max-w-xl mx-auto">
          <Link href="/" aria-label="Foreturn IQ home" className="inline-block mb-8">
            <Image src="/logo.png" alt="Foreturn IQ" width={96} height={32} priority className="w-[84px] h-auto" />
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green mb-3">
            For golfers
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tighter text-white leading-[1.02] mb-4">
            Skip the line at the turn.
          </h1>
          <p className="text-lg text-white/70 leading-relaxed">
            Order food from the cart and pick it up hot. Tell us where you play
            and we&apos;ll work on bringing it to your course.
          </p>
        </div>
      </header>

      <main>
        <section className="px-5 -mt-6 sm:-mt-10">
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-[0_12px_40px_rgba(27,48,104,0.12)] p-5 sm:p-8">
            <GolferRequestForm />
          </div>
        </section>

        <section className="px-5 py-14">
          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl font-bold tracking-tight text-navy mb-6">How it works</h2>
            <ol className="space-y-5">
              {steps.map((s) => (
                <li key={s.n} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green/15 text-green font-bold flex items-center justify-center">
                    {s.n}
                  </span>
                  <div>
                    <p className="font-semibold text-navy">{s.title}</p>
                    <p className="text-slate-600 leading-relaxed">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-5 pb-16">
          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl font-bold tracking-tight text-navy mb-4">Questions</h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((f) => (
                <details key={f.q} className="py-4 group">
                  <summary className="cursor-pointer font-semibold text-navy list-none flex justify-between gap-4">
                    {f.q}
                    <span aria-hidden="true" className="text-slate-400 group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-2 text-slate-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-sm text-slate-500">
              Run a golf course?{" "}
              <Link href="/" className="text-navy font-semibold underline underline-offset-4">
                See how it works for operators
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
