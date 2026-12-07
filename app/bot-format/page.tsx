import Link from "next/link";
import CopyButton from "@/components/CopyButton";

const metadata = { title: "Bot format · Showdown" };

const STARTER = `// bot.js: the simplest legal bot
export function act(state) {
  const last = state.history.at(-1);

  if (last === "bet") {
    return "call";
  }

  return "check";
}
`;

const EXAMPLE = `// bet with a King, call with a Queen or King,
// otherwise check or fold
export function act(state) {
  const card = state.card;
  const last = state.history.at(-1);

  if (last === "bet") {
    return card === "J" ? "fold" : "call";
  }

  return card === "K" ? "bet" : "check";
}`;

const CODE_CLASS =
  "overflow-x-auto rounded-lg border border-gray-200 bg-neutral-50 p-4 text-sm text-neutral-900";


function Page() {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/" className="underline">
          Home
        </Link>{" "}
        › Bot format
      </nav>
      <h1 className="text-3xl font-bold">Bot format</h1>
      <article className="flex flex-col gap-4">
        <p>
          A bot is a file called <code>bot.js</code> at the root of a{" "}
          <strong>public</strong> GitHub repo. It defines one function,{" "}
          <code>act(state)</code>, that Showdown calls every time it is your
          bot&apos;s turn.
        </p>
        <h2 className="text-xl font-semibold">The game: Kuhn poker</h2>
        <ul className="list-disc pl-6">
          <li>
            The deck has three cards: J, Q and K (K is highest). Each bot gets
            one card.
          </li>
          <li>
            Both bots put in 1 chip. There is one round of betting, and a bet is
            1 chip.
          </li>
          <li>If nobody folds, the higher card wins the pot.</li>
          <li>Bots take turns acting first, hand by hand.</li>
        </ul>
        <h2 className="text-xl font-semibold">A smarter example</h2>
        <pre className={CODE_CLASS}>
          <code>{EXAMPLE}</code>
        </pre>
        <p>
          Variables at the top level of <code>bot.js</code> keep their values
          from hand to hand for the whole tournament, so a bot can keep notes on
          how its opponents play.
        </p>
        <h2 className="text-xl font-semibold">Rules</h2>
        <ul className="list-disc pl-6">
          <li>Each move must return within 50 milliseconds.</li>
          <li>
            A bot can&apos;t use <code>require</code>, <code>import</code>,
            files or the network.
          </li>
          <li>An illegal action, an error or a timeout counts as a fold.</li>
          <li>
            When you enter a bot it plays 100 test hands. Any fault marks it{" "}
            <strong>failed</strong>, and failed bots can&apos;t enter
            tournaments.
          </li>
        </ul>
        <p>
          <Link href="/search" className="underline">
            Search for your repo
          </Link>{" "}
          to enter it.
        </p>
      </article>
      <aside
        aria-labelledby="starter-heading"
        className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="starter-heading" className="text-xl font-semibold">
            Starter bot.js
          </h2>
          <CopyButton text={STARTER} />
        </div>
        <pre className={CODE_CLASS}>
          <code>{STARTER}</code>
        </pre>
        <h3 className="font-semibold">What you must export</h3>
        <p>
          A function named <code>act</code>. Any of these works:
        </p>
        <ul className="list-disc pl-6">
          <li>
            <code>export function act(state) {"{ … }"}</code>
          </li>
          <li>
            <code>export default function act(state) {"{ … }"}</code>
          </li>
          <li>
            <code>module.exports = {"{ act }"}</code>
          </li>
          <li>
            a plain <code>function act(state) {"{ … }"}</code>
          </li>
        </ul>
        <h3 className="font-semibold">Input: state</h3>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt>
            <code>card</code>
          </dt>
          <dd>
            <code>&quot;J&quot;</code>, <code>&quot;Q&quot;</code> or{" "}
            <code>&quot;K&quot;</code>: your card
          </dd>
          <dt>
            <code>history</code>
          </dt>
          <dd>
            the actions so far this hand: <code>[]</code>,{" "}
            <code>[&quot;check&quot;]</code>, <code>[&quot;bet&quot;]</code> or{" "}
            <code>[&quot;check&quot;, &quot;bet&quot;]</code>
          </dd>
          <dt>
            <code>position</code>
          </dt>
          <dd>
            <code>0</code> if you act first this hand, <code>1</code> if second
          </dd>
        </dl>
        <h3 className="font-semibold">Output: one string</h3>
        <ul className="list-disc pl-6">
          <li>
            Facing a bet (history ends in <code>&quot;bet&quot;</code>):{" "}
            <code>&quot;call&quot;</code> or <code>&quot;fold&quot;</code>
          </li>
          <li>
            Otherwise: <code>&quot;check&quot;</code> or{" "}
            <code>&quot;bet&quot;</code>
          </li>
        </ul>
      </aside>
    </div>
  );
}

export { metadata };
export default Page;
