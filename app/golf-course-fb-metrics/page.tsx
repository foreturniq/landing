import Link from "next/link";
import MetricArticle, {
  buildMetricMetadata,
  pClass,
  type MetricArticleContent,
} from "../components/MetricArticle";

const PATH = "/golf-course-fb-metrics";

export const metadata = buildMetricMetadata(
  PATH,
  "Golf Course F&B Metrics: Capture Rate, F&B per Round, Leakage",
  "The food and beverage metrics that show how golfers buy at a golf course: capture rates for before, at and after the turn, F&B Revenue per Round, and F&B Leakage.",
  "Capture rates, F&B Revenue per Round and F&B Leakage: what each one measures and how to calculate it from a tee sheet and a POS report.",
);

const metrics: { name: string; href?: string; measures: string; formula: string }[] = [
  {
    name: "Turn Capture Rate",
    href: "/turn-capture-rate",
    measures: "How many golfers buy at the turn",
    formula: "golfers who bought at the turn ÷ 18-hole rounds",
  },
  {
    name: "Before- and After-Round Capture Rates",
    href: "/turn-capture-rate",
    measures: "How many golfers buy before teeing off, and after finishing",
    formula: "golfers who bought at that moment ÷ all rounds",
  },
  {
    name: "Round Capture Rate",
    href: "/turn-capture-rate",
    measures: "How many golfers buy at least once",
    formula: "golfers who bought at any moment ÷ all rounds",
  },
  {
    name: "F&B Revenue per Round",
    href: "/fb-revenue-per-round",
    measures: "What each round is worth in F&B",
    formula: "everyday F&B sales ÷ total rounds",
  },
  {
    name: "Turn Leakage",
    href: "/turn-leakage",
    measures: "What the turn line costs in a season",
    formula: "18-hole rounds × (target rate − actual rate) × spend per buyer",
  },
];

const terms: [string, string][] = [
  ["Round", "One golfer playing one tee time, whether paid, member, comp or tournament. Nine and 18 holes both count."],
  ["18-hole round", "A round where the golfer plays through the turn. Only these count toward turn metrics."],
  ["Before the round", "Opens when the tee time is booked and closes when the golfer tees off."],
  ["The turn", "The stop between holes 9 and 10: the snack bar, halfway house or grill window."],
  ["After the round", "Opens when the golfer finishes and closes when they leave the course, or at the end of the day."],
  ["Moment rule", "An order belongs to the moment it's picked up, not when it was placed."],
  ["F&B sales", "Food and beverage sales after discounts, before tax, with tips left out."],
];

const content: MetricArticleContent = {
  path: PATH,
  label: "Golf Course F&B Metrics",
  headline: "Golf Course F&B Metrics: Capture Rate, F&B per Round and Leakage",
  h1: <>Golf Course<br />F&amp;B Metrics.</>,
  intro:
    "Most courses track total food and beverage sales and little else. These metrics show how golfers actually buy: how many buy at each moment of the round, what each round is worth, and what the gaps cost. Each one can be estimated today from a tee sheet and a POS report.",
  sections: [
    {
      heading: "The Metrics at a Glance",
      body: (
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[640px] text-sm text-left">
            <thead className="bg-slate-50 text-navy">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold w-[28%]">Metric</th>
                <th scope="col" className="px-5 py-4 font-semibold">What it measures</th>
                <th scope="col" className="px-5 py-4 font-semibold">Formula</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.map((m) => (
                <tr key={m.name} className="align-top">
                  <th scope="row" className="px-5 py-4 font-semibold text-navy">
                    {m.href ? (
                      <Link href={m.href} className="underline underline-offset-4 hover:text-green">
                        {m.name}
                      </Link>
                    ) : (
                      m.name
                    )}
                  </th>
                  <td className="px-5 py-4 text-gray-600 leading-relaxed">{m.measures}</td>
                  <td className="px-5 py-4 font-mono text-[13px] text-navy leading-relaxed">{m.formula}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      heading: "Three Moments in Every Round",
      body: (
        <>
          <p className={pClass}>
            Golfers buy at three moments: before the round, at the turn and after the round. Each moment has its own
            capture rate, and each one loses sales for a different reason. Before the round, it&apos;s the rush to the
            first tee. At the turn, it&apos;s the line. After the round, there&apos;s often nothing pulling golfers
            inside.
          </p>
          <p className={pClass}>
            F&amp;B Leakage adds up what all three moments lose. Turn Leakage is the part most courses can see and fix
            first.
          </p>
        </>
      ),
    },
    {
      heading: "Shared Definitions",
      body: (
        <dl className="divide-y divide-slate-100 border-y border-slate-100">
          {terms.map(([t, d]) => (
            <div key={t} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
              <dt className="font-semibold text-navy text-sm">{t}</dt>
              <dd className="text-gray-600 text-sm leading-relaxed">{d}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      heading: "Where the Numbers Come From",
      body: (
        <>
          <p className={pClass}>
            Rounds come from your tee sheet. Sales come from your POS. The only manual step is a short tally of how
            many golfers each turn ticket covers, because one golfer often buys for the group.
          </p>
          <p className={pClass}>
            Before- and after-round rates are harder. A POS can&apos;t tell a golfer heading out from one coming off
            18, so those rates are rough estimates by time of day unless every order is tied to a golfer and a tee
            time, which is how Foreturn IQ records them.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      q: "Which metric should a course start with?",
      a: "Turn Capture Rate. It takes about 15 minutes with your POS and tee sheet, and it feeds Turn Leakage, which puts a dollar figure on the line.",
    },
    {
      q: "Are there industry benchmarks for these metrics?",
      a: "Not published ones for capture rates yet. For F&B Revenue per Round, public municipal course reports we found range from about $5.50 to $9 per round.",
    },
    {
      q: "How often should these be reported?",
      a: "Capture rates and F&B Revenue per Round monthly, with a weekday and weekend split. Leakage once a season, refreshed quarterly.",
    },
  ],
  demo: {
    title: "Get These Numbers Without a Tally Sheet",
    body: "A pilot around a few tee times records every order by golfer and moment, so your capture rates and F&B per round come straight from real orders.",
  },
};

export default function GolfCourseFbMetricsPage() {
  return <MetricArticle c={content} />;
}
