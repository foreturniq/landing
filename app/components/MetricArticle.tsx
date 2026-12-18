import type { Metadata } from "next";
import type { ReactNode } from "react";
import Breadcrumbs from "./Breadcrumbs";
import Byline from "./Byline";
import DemoSection from "./DemoSection";
import PageDates from "./PageDates";
import RelatedLinks from "./RelatedLinks";
import SiteFooter from "./SiteFooter";
import SiteNav from "./SiteNav";
import {
  FOUNDER,
  GUIDES,
  OG_IMAGES,
  PAGE_DATES,
  SITE_URL,
  TWITTER_IMAGES,
  authorJsonLd,
  breadcrumbJsonLd,
} from "../lib/site";

// Shared layout for the F&B metrics guides (see GUIDES in lib/site.ts).
// Each guide leads with a one-sentence definition and its formula, so search
// and answer engines can quote the definition directly.

export type MetricFaq = { q: string; a: string };
export type MetricSection = { heading: string; body: ReactNode };

export type MetricArticleContent = {
  path: string;
  label: string;
  headline: string;
  h1: ReactNode;
  intro: string;
  term?: { name: string; definition: string };
  formula?: string;
  formulaNote?: string;
  afterFormula?: ReactNode;
  sections: MetricSection[];
  faqs: MetricFaq[];
  sources?: { label: string; url: string }[];
  demo: { title: string; body: string };
};

export function buildMetricMetadata(
  path: string,
  title: string,
  description: string,
  socialDescription: string,
): Metadata {
  const dates = PAGE_DATES[path];
  return {
    title,
    description,
    alternates: { canonical: path },
    authors: [{ name: FOUNDER.name, url: `${SITE_URL}/about` }],
    openGraph: {
      type: "article",
      authors: [`${SITE_URL}/about`],
      publishedTime: dates?.published,
      modifiedTime: dates?.modified,
      url: `${SITE_URL}${path}`,
      siteName: "Foreturn IQ",
      title,
      description: socialDescription,
      images: OG_IMAGES,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: socialDescription,
      images: TWITTER_IMAGES,
    },
  };
}

export const h2Class = "text-3xl font-bold tracking-tighter text-navy mb-6";
export const pClass = "text-gray-600 leading-relaxed mb-4";
export const linkClass = "text-navy font-semibold underline underline-offset-4";
export const numClass = "font-mono font-semibold text-navy";

export default function MetricArticle({ c }: { c: MetricArticleContent }) {
  const dates = PAGE_DATES[c.path];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}${c.path}`,
        url: `${SITE_URL}${c.path}`,
        name: c.label,
        datePublished: dates?.published,
        dateModified: dates?.modified,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${SITE_URL}${c.path}#breadcrumb` },
      },
      {
        "@type": "Article",
        "@id": `${SITE_URL}${c.path}#article`,
        headline: c.headline,
        author: authorJsonLd(),
        publisher: { "@id": `${SITE_URL}/#organization` },
        datePublished: dates?.published,
        dateModified: dates?.modified,
        mainEntityOfPage: { "@id": `${SITE_URL}${c.path}` },
        ...(c.term
          ? {
              about: {
                "@type": "DefinedTerm",
                name: c.term.name,
                description: c.term.definition,
                inDefinedTermSet: `${SITE_URL}/golf-course-fb-metrics`,
              },
            }
          : {}),
      },
      breadcrumbJsonLd(c.path, c.label),
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}${c.path}#faq`,
        mainEntity: c.faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteNav />

      <section className="bg-navy px-8 pt-40 pb-20">
        <div className="max-w-4xl mx-auto">
          <Breadcrumbs label={c.label} />
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tighter text-white leading-[0.95] mb-6">
            {c.h1}
          </h1>
          <Byline className="text-white/60 mb-6" />
          <p className="text-lg text-white/60 leading-relaxed max-w-[60ch]">{c.intro}</p>
          <PageDates path={c.path} className="text-white/60 mt-6" />
        </div>
      </section>

      <section className="px-8 py-20">
        <div className="max-w-4xl mx-auto">
          {c.term && (
            <div className="mb-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-green mb-3">
                Definition
              </p>
              <p className="text-xl text-navy leading-relaxed font-medium">
                <dfn className="not-italic font-bold">{c.term.name}</dfn>{" "}
                {c.term.definition}
              </p>
            </div>
          )}

          {c.formula && (
            <div className="rounded-xl bg-[#f7f9fc] border-l-4 border-green px-6 py-5 mb-4">
              <p className="font-mono text-navy font-semibold text-[15px] leading-relaxed">
                {c.formula}
              </p>
            </div>
          )}
          {c.formulaNote && <p className="text-sm text-gray-500 leading-relaxed mb-4">{c.formulaNote}</p>}

          {c.afterFormula}

          {c.sections.map((s) => (
            <div key={s.heading} className="mt-20">
              <h2 className={h2Class}>{s.heading}</h2>
              {s.body}
            </div>
          ))}

          <div className="mt-20">
            <h2 className="text-3xl font-bold tracking-tighter text-navy mb-8">Common Questions</h2>
            <div className="space-y-8">
              {c.faqs.map(({ q, a }) => (
                <div key={q} className="border-t border-slate-100 pt-6">
                  <h3 className="font-semibold text-[15px] text-navy mb-2">{q}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>

          {c.sources && c.sources.length > 0 && (
            <div className="mt-16 border-t border-slate-100 pt-6">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-green mb-3">Sources</h2>
              <ul className="space-y-2">
                {c.sources.map((s) => (
                  <li key={s.url} className="text-sm text-gray-500">
                    <a href={s.url} rel="noopener" className="underline underline-offset-4 hover:text-navy">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <RelatedLinks current={c.path} cluster={GUIDES} />
      <DemoSection title={c.demo.title} body={c.demo.body} />
      <SiteFooter />
    </div>
  );
}
