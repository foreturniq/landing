import Link from "next/link";
import MetricArticle, {
  buildMetricMetadata,
  linkClass,
  numClass,
  pClass,
  type MetricArticleContent,
} from "../components/MetricArticle";

const PATH = "/fb-revenue-per-round";

export const metadata = buildMetricMetadata(
  PATH,
  "F&B Revenue per Round: The Golf Course Number to Track",
  "F&B Revenue per Round is everyday food and beverage sales divided by rounds played. What to include, public course ranges, and how to break it down by moment.",
  "Everyday F&B sales divided by rounds played: the one F&B number that compares fairly across months, seasons and courses.",
);

const moments: [string, string, string, string][] = [
  ["Before the round", "15%", "$10", "$1.50"],
  ["At the turn", "25%", "$12", "$3.00"],
  ["After the round", "15%", "$15", "$2.25"],
];

const content: MetricArticleContent = {
  path: PATH,
  label: "F&B Revenue per Round",
  headline: "F&B Revenue per Round: The Golf Course Number to Track",
  h1: <>F&amp;B Revenue<br />per Round.</>,
  intro:
    "Total F&B sales go up when rounds go up, so a good month can hide a weak operation. Dividing F&B sales by rounds played turns volume into performance, and gives ownership one number that compares fairly across months, seasons and courses of different sizes.",
  term: {
    name: "F&B Revenue per Round",
    definition: "is a golf course's everyday food and beverage sales divided by the total rounds played in the same period.",
  },
  formula: "everyday F&B sales ÷ total rounds",
  formulaNote:
    "Use sales after discounts and before tax, with tips left out. Count every round, paid, member, comp or tournament, nine holes or 18.",
  sections: [
    {
      heading: "What to Include and Leave Out",
      body: (
        <>
          <p className={pClass}>
            <strong className="text-navy">Include</strong>{" "}turn sales, the beverage cart, the grill or snack bar, and
            walk-up clubhouse sales on play days, alcohol included.
          </p>
          <p className={pClass}>
            <strong className="text-navy">Leave out</strong>{" "}contracted events with a set per-head price, such as
            weddings, banquets and tournament packages. One large outing can double a month&apos;s number without
            saying anything about everyday golfers, so track events separately.
          </p>
        </>
      ),
    },
    {
      heading: "A Worked Example",
      body: (
        <p className={pClass}>
          A course plays <span className={numClass}>30,000</span>{" "}rounds in a season and books{" "}
          <span className={numClass}>$180,000</span>{" "}in everyday F&amp;B sales. F&amp;B Revenue per Round is{" "}
          <span className={numClass}>$180,000 ÷ 30,000 = $6.00</span>.
        </p>
      ),
    },
    {
      heading: "What Public Courses Report",
      body: (
        <>
          <p className={pClass}>
            There is no national benchmark for this number yet, but some municipal courses publish their rounds and
            F&amp;B revenue in public reports. The ones we found land between about{" "}
            <span className={numClass}>$5.50</span>{" "}and <span className={numClass}>$9</span>{" "}per round:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-600 leading-relaxed mb-4">
            <li>
              Sierra Sage Golf Course (Washoe County, NV): about <span className={numClass}>$8.90</span>{" "}per round for
              January to July 2024, and about <span className={numClass}>$7.96</span>{" "}for January to June 2025,
              calculated from the county&apos;s monthly golf reports.
            </li>
            <li>
              City of Duluth, MN courses: <span className={numClass}>$6.00</span>{" "}per round, per the city&apos;s golf
              financial review.
            </li>
            <li>
              City of Azle, TX golf course: <span className={numClass}>$5.46</span>{" "}to{" "}
              <span className={numClass}>$5.75</span>{" "}per fee round, per the city budget.
            </li>
          </ul>
          <p className={pClass}>
            These are value-priced municipal courses, so premium daily-fee courses and resorts will run higher. Treat
            the range as a starting point, not a target.
          </p>
        </>
      ),
    },
    {
      heading: "Breaking It Down by Moment",
      body: (
        <>
          <p className={pClass}>
            Golfers buy at three moments: before the round, at the turn and after the round. F&amp;B Revenue per Round
            is the sum of what each moment contributes, plus anything sold outside them, like the beverage cart:
          </p>
          <div className="rounded-xl bg-[#f7f9fc] border-l-4 border-green px-6 py-5 mb-6">
            <p className="font-mono text-navy font-semibold text-[15px] leading-relaxed">
              Σ (capture rate × spend per buyer) for each moment + other F&amp;B per round
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 mb-4">
            <table className="w-full min-w-[520px] text-sm text-left">
              <thead className="bg-slate-50 text-navy">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Moment</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Capture rate</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Spend per buyer</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Per round</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {moments.map(([m, r, s, t]) => (
                  <tr key={m}>
                    <th scope="row" className="px-5 py-4 font-semibold text-navy">{m}</th>
                    <td className="px-5 py-4 font-mono text-gray-700">{r}</td>
                    <td className="px-5 py-4 font-mono text-gray-700">{s}</td>
                    <td className="px-5 py-4 font-mono text-gray-700">{t}</td>
                  </tr>
                ))}
                <tr className="bg-green/5">
                  <th scope="row" className="px-5 py-4 font-semibold text-navy">Total</th>
                  <td className="px-5 py-4" />
                  <td className="px-5 py-4" />
                  <td className="px-5 py-4 font-mono font-bold text-navy">$6.75</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className={pClass}>
            These rates and spends are an illustration, not data. The structure is what matters: it shows which moment
            is carrying the number and which one has room to grow.{" "}
            <Link href="/turn-capture-rate" className={linkClass}>
              Here is how to measure the capture rates
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      heading: "What Moves the Number",
      body: (
        <>
          <p className={pClass}>
            F&amp;B Revenue per Round rises in two ways: more golfers buy, or buyers spend more. Capture usually has
            more room. A golfer who skips the turn because of the line spends nothing, so fixing the line moves the
            number more than adding a premium item to the menu.
          </p>
          <p className={pClass}>
            <Link href="/turn-leakage" className={linkClass}>
              Turn Leakage
            </Link>{" "}
            shows how much of that room sits at the turn.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      q: "Should alcohol be included in F&B Revenue per Round?",
      a: "Yes, for the headline number, since golfers buy drinks and food together. If you want more detail, track food and beverage as two separate per-round numbers.",
    },
    {
      q: "Why leave out weddings and banquets?",
      a: "Contracted events have a set per-head price and can swing a month's total without telling you anything about everyday golfers. Track them on their own line.",
    },
    {
      q: "How often should I report it?",
      a: "Monthly, next to rounds played. Watching the trend matters more than any single month.",
    },
    {
      q: "Does the beverage cart count?",
      a: "Yes. Beverage cart sales count toward F&B Revenue per Round. They just don't belong to the before, turn or after moments.",
    },
  ],
  sources: [
    {
      label: "Washoe County golf report, 2024 (Sierra Sage Golf Course)",
      url: "https://washoecounty.gov/parks/board_committees/2024/Files/092524_WCOSRPC_GolfReport.pdf",
    },
    {
      label: "Washoe County golf report, 2025 (Sierra Sage Golf Course)",
      url: "https://washoecounty.gov/parks/board_committees/2025/Files/MazzGolfReport.pdf",
    },
    {
      label: "City of Duluth golf financial review",
      url: "https://duluthmn.gov/media/8042/6-jj-keegan-financial-review-ppt.pdf",
    },
    {
      label: "City of Azle, TX budget, golf course food and beverage",
      url: "https://citybudgets.tarrantcounty.com/flipbook/CityBudgets/2024/Azle/files/basic-html/page183.html",
    },
  ],
  demo: {
    title: "See What Each Round Is Worth",
    body: "A pilot around a few tee times shows F&B per round split by before, turn and after, from real orders at your course.",
  },
};

export default function FbRevenuePerRoundPage() {
  return <MetricArticle c={content} />;
}
