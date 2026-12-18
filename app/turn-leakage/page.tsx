import Link from "next/link";
import MetricArticle, {
  buildMetricMetadata,
  linkClass,
  numClass,
  pClass,
  type MetricArticleContent,
} from "../components/MetricArticle";
import TurnLeakageCalculator from "../components/TurnLeakageCalculator";

const PATH = "/turn-leakage";

export const metadata = buildMetricMetadata(
  PATH,
  "Turn Leakage: What the Turn Line Costs a Golf Course",
  "Turn Leakage is the F&B revenue a golf course loses when golfers skip the turn because of the line. Here is the formula, a worked example and a calculator.",
  "The F&B revenue that walks away when golfers skip the turn because of the line. Formula, worked example and a calculator for your own numbers.",
);

const content: MetricArticleContent = {
  path: PATH,
  label: "Turn Leakage",
  headline: "Turn Leakage: What the Turn Line Costs a Golf Course",
  h1: <>Turn Leakage:<br />What the Line Costs You.</>,
  intro:
    "Every course has a number it has never measured: the food and beverage revenue that walks away when golfers skip the turn because the line is too long. Those golfers were already hungry. The line sent them back to the 10th tee. Here is how to put a dollar figure on it with numbers you already have.",
  term: {
    name: "Turn Leakage",
    definition:
      "is the turn F&B revenue a golf course loses in a season because golfers who would buy at the turn don't, usually because of the line or the time it takes.",
  },
  formula: "18-hole rounds × (target capture rate − actual capture rate) × spend per buying golfer",
  formulaNote:
    "Only 18-hole rounds count, because nine-hole golfers never reach the turn. The capture rates come from your POS and tee sheet; the target rate comes from your own quiet days, not from another course.",
  afterFormula: <TurnLeakageCalculator />,
  sections: [
    {
      heading: "A Worked Example",
      body: (
        <>
          <p className={pClass}>
            A course plays <span className={numClass}>20,000</span> 18-hole rounds a season. Across the season,{" "}
            <span className={numClass}>22%</span>{" "}of those golfers buy at the turn. On quiet weekday afternoons, when
            nobody waits, the same course captures <span className={numClass}>32%</span>. Golfers who buy at the turn
            spend <span className={numClass}>$14</span>{" "}on average.
          </p>
          <p className={pClass}>
            Turn Leakage is <span className={numClass}>20,000 × (32% − 22%) × $14 = $28,000</span>{" "}a season. That is{" "}
            <span className={numClass}>2,000</span>{" "}golfers who would have bought and didn&apos;t.
          </p>
          <p className={pClass}>
            These numbers are an example to show the math, not a benchmark. Your course will be higher or lower, which
            is the point of measuring it.
          </p>
        </>
      ),
    },
    {
      heading: "Setting the Target Rate",
      body: (
        <>
          <p className={pClass}>
            The target rate is the capture rate your course already reaches when the line isn&apos;t the problem. Pull
            the same numbers for a few quiet periods, such as weekday afternoons with steady but light play, and use
            that rate.
          </p>
          <p className={pClass}>
            This keeps the estimate honest. It isn&apos;t a promise that every golfer will buy. It is demand your own
            golfers have already shown, on days when buying was easy.
          </p>
          <p className={pClass}>
            Need your capture rates first?{" "}
            <Link href="/turn-capture-rate" className={linkClass}>
              Here is how to measure Turn Capture Rate in 15 minutes
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      heading: "Why the Turn Leaks",
      body: (
        <>
          <p className={pClass}>
            The turn has a clock on it. A group that waits five minutes at the counter risks losing its spot to the
            group behind, so on a busy morning the golfers who would buy are the ones who skip. The leak is largest
            exactly when the most golfers are passing through.
          </p>
          <p className={pClass}>
            That is why an average across the season hides it. The quiet Tuesday looks fine. The Saturday morning, when
            three groups make the turn together, is where the money goes.
          </p>
        </>
      ),
    },
    {
      heading: "Read It as Revenue, Not Profit",
      body: (
        <p className={pClass}>
          Turn Leakage is lost sales, not lost profit. Multiply it by your F&amp;B margin to see the profit at stake,
          which is the number an owner will ask for next. Both numbers are worth tracking once a season, so you can see
          whether changes at the turn are closing the gap.
        </p>
      ),
    },
    {
      heading: "The Turn Isn't the Only Leak",
      body: (
        <>
          <p className={pClass}>
            Golfers buy at three moments: before the round, at the turn, and after the round. Each one leaks for a
            different reason. Before the round, it&apos;s the rush to the first tee. After the round, there&apos;s
            often nothing pulling golfers inside, or the kitchen is closed or slow.
          </p>
          <p className={pClass}>
            Total F&amp;B Leakage is the sum of all three. The turn is the easiest to see and the easiest to start
            with, which is why it gets its own name.{" "}
            <Link href="/golf-course-fb-metrics" className={linkClass}>
              See all the golf course F&amp;B metrics
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      heading: "Ways to Close the Gap",
      body: (
        <>
          <p className={pClass}>
            Anything that makes buying at the turn faster raises your busy-day capture rate toward your quiet-day rate.
            Courses do this with a grab-and-go cooler, a second register at peak times, a short turn menu, or by taking
            orders before golfers reach the window.
          </p>
          <p className={pClass}>
            Foreturn IQ takes the last approach: golfers order from their phone on the front nine, the kitchen sees the
            ticket timed to their arrival, and pickup takes seconds. Whatever you try, measure Turn Leakage before and
            after so you know whether it worked.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      q: "What is a good Turn Capture Rate for a golf course?",
      a: "There is no published industry benchmark yet. The most useful comparison is your own course on a quiet day versus a busy day, because the gap between them is what the line costs you.",
    },
    {
      q: "Why only count 18-hole rounds?",
      a: "Nine-hole golfers never reach the turn, so including them would make your capture rate look lower than it is and overstate the leak.",
    },
    {
      q: "Where do I get spend per buying golfer?",
      a: "Divide your turn sales for a period by the number of golfers who bought at the turn in that period. If your POS only counts tickets, sample how many golfers each ticket covers on a couple of busy days.",
    },
    {
      q: "Is Turn Leakage the same as lost profit?",
      a: "No. It is lost revenue. Multiply it by your F&B margin to estimate the profit at stake.",
    },
  ],
  demo: {
    title: "Measure Your Own Turn",
    body: "We set up a pilot around a few tee times so you can see your real turn capture rate, before and after, without committing to anything.",
  },
};

export default function TurnLeakagePage() {
  return <MetricArticle c={content} />;
}
