import Link from "next/link";
import MetricArticle, {
  buildMetricMetadata,
  linkClass,
  numClass,
  pClass,
  type MetricArticleContent,
} from "../components/MetricArticle";

const PATH = "/turn-capture-rate";

export const metadata = buildMetricMetadata(
  PATH,
  "Turn Capture Rate: How to Measure It at Your Golf Course",
  "Turn Capture Rate is the share of 18-hole golfers who buy at the turn. Measure it in 15 minutes with your POS and tee sheet, plus the before- and after-round rates.",
  "The share of 18-hole golfers who buy at the turn, and how to measure it in 15 minutes with reports you already have.",
);

const steps = [
  {
    title: "Pull turn tickets from your POS",
    body: "Count the tickets rung up at the turn location for one week.",
  },
  {
    title: "Pull 18-hole rounds from your tee sheet",
    body: "Same week. Leave out nine-hole rounds, since those golfers never reach the turn.",
  },
  {
    title: "Tally golfers per ticket on two busy days",
    body: "Ask turn staff to mark how many golfers each ticket covered. One golfer often buys for the group, so tickets undercount buyers.",
  },
  {
    title: "Do the math",
    body: "Turn tickets × average golfers per ticket ÷ 18-hole rounds. Then run it for a busy Saturday morning and a quiet Tuesday afternoon.",
  },
];

const content: MetricArticleContent = {
  path: PATH,
  label: "Turn Capture Rate",
  headline: "Turn Capture Rate: How to Measure It at Your Golf Course",
  h1: <>Turn Capture Rate,<br />Measured in 15 Minutes.</>,
  intro:
    "Most courses know their total F&B sales. Very few know what share of golfers actually buy at the turn. That share is Turn Capture Rate, and you can calculate it this week with two reports you already have and one tally sheet.",
  term: {
    name: "Turn Capture Rate",
    definition: "is the share of 18-hole golfers who buy food or drinks at the turn.",
  },
  formula: "golfers who bought at the turn ÷ 18-hole rounds",
  formulaNote:
    "Count golfers, not tickets. One golfer buying for a foursome is one ticket but four golfers served, so a ticket count alone makes the rate look lower than it is.",
  sections: [
    {
      heading: "How to Measure It This Week",
      body: (
        <ol className="space-y-5">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green text-white text-xs font-bold font-mono flex items-center justify-center">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-semibold text-navy mb-1">{s.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      ),
    },
    {
      heading: "A Worked Example",
      body: (
        <>
          <p className={pClass}>
            A Saturday has <span className={numClass}>200</span> 18-hole rounds. The turn rings up{" "}
            <span className={numClass}>40</span>{" "}tickets, and the tally shows <span className={numClass}>1.5</span>{" "}
            golfers per ticket, so <span className={numClass}>60</span>{" "}golfers bought. Turn Capture Rate is{" "}
            <span className={numClass}>60 ÷ 200 = 30%</span>.
          </p>
          <p className={pClass}>
            These are example numbers to show the math. Run the same calculation on a quiet weekday. If the quiet-day
            rate is higher, the difference is what the busy-day line costs you, and{" "}
            <Link href="/turn-leakage" className={linkClass}>
              Turn Leakage puts a dollar figure on it
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      heading: "Before and After the Round",
      body: (
        <>
          <p className={pClass}>
            The turn is one of three moments when golfers buy. The same idea gives you two more rates:
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 mb-6">
            <table className="w-full min-w-[560px] text-sm text-left">
              <thead className="bg-slate-50 text-navy">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Rate</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Golfers counted</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Divided by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="align-top">
                  <th scope="row" className="px-5 py-4 font-semibold text-navy">Before-Round Capture Rate</th>
                  <td className="px-5 py-4 text-gray-600">Bought before teeing off</td>
                  <td className="px-5 py-4 text-gray-600">All rounds</td>
                </tr>
                <tr className="align-top">
                  <th scope="row" className="px-5 py-4 font-semibold text-navy">Turn Capture Rate</th>
                  <td className="px-5 py-4 text-gray-600">Bought at the turn</td>
                  <td className="px-5 py-4 text-gray-600">18-hole rounds</td>
                </tr>
                <tr className="align-top">
                  <th scope="row" className="px-5 py-4 font-semibold text-navy">After-Round Capture Rate</th>
                  <td className="px-5 py-4 text-gray-600">Bought after finishing</td>
                  <td className="px-5 py-4 text-gray-600">All rounds</td>
                </tr>
                <tr className="align-top bg-green/5">
                  <th scope="row" className="px-5 py-4 font-semibold text-navy">Round Capture Rate</th>
                  <td className="px-5 py-4 text-gray-600">Bought at least once, at any moment</td>
                  <td className="px-5 py-4 text-gray-600">All rounds</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className={pClass}>
            Round Capture Rate isn&apos;t the sum of the other three, because one golfer can buy at more than one
            moment. The gap between the sum and Round Capture Rate shows how often golfers come back for a second
            order.
          </p>
        </>
      ),
    },
    {
      heading: "Why Your POS Can't Measure This Alone",
      body: (
        <>
          <p className={pClass}>
            A POS counts tickets, not golfers. It can&apos;t tell whether an 11:30 burger went to a golfer heading out,
            one coming off 18, or someone who never played. That makes the turn measurable with a tally sheet, but
            before- and after-round rates are only rough guesses from time of day.
          </p>
          <p className={pClass}>
            Measuring them exactly takes ordering that knows who the golfer is and when they tee off. With Foreturn IQ,
            every order is tied to a golfer and a tee time, so each one is labeled before, turn or after
            automatically.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      q: "What counts as a turn purchase?",
      a: "Anything bought at the snack bar, halfway house or grill window golfers pass between holes 9 and 10. Beverage cart sales are tracked separately.",
    },
    {
      q: "How often should I measure Turn Capture Rate?",
      a: "Monthly, with a weekday and weekend split. Redo the golfers-per-ticket tally once a season, since group buying habits change between leagues, weekends and tournaments.",
    },
    {
      q: "Is there a benchmark Turn Capture Rate?",
      a: "Not a published one yet. Compare your own busy days to your own quiet days first. That comparison tells you what the line costs.",
    },
    {
      q: "Does a pre-order count as a turn purchase if it was placed before the round?",
      a: "Yes. An order counts toward the moment it's picked up, not when it was placed. A sandwich ordered at booking and picked up at the turn is a turn purchase.",
    },
  ],
  demo: {
    title: "See Your Real Capture Rate",
    body: "A pilot around a few tee times shows exactly how many golfers buy before, at and after the round, with no tally sheet.",
  },
};

export default function TurnCaptureRatePage() {
  return <MetricArticle c={content} />;
}
