"use client";
// The public page signed-out visitors see. One action: Continue with Google. Every number comes from lib/landingFacts.ts
// and the screenshots in public/landing are the real app (tools/landing_shots.mjs).
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CaretDown, Play } from "@phosphor-icons/react";
import { FACTS as F } from "@/lib/landingFacts";
import { CTA } from "./CTA";
import { Logo, LogoMark } from "../Logo";
import { Count, Skeleton } from "../ui";
import { GradientField } from "../fx/GradientField";
import { GraphStory } from "../fx/GraphStory";
import { LogoMetal } from "../fx/LogoMetal";
import { PatternWall } from "../fx/PatternWall";
import { SmoothScroll } from "../fx/SmoothScroll";
import { PlanDemo } from "./PlanDemo";

const HeroDemo = dynamic(() => import("./HeroDemo").then((m) => m.HeroDemo), { ssr: false, loading: () => <Skeleton className="h-[560px]" /> });
const Playground = dynamic(() => import("../other/playground/Playground"), { ssr: false, loading: () => <Skeleton className="h-[300px]" /> });

const WRAP = "mx-auto max-w-[1152px] px-4 sm:px-6";

// pixel sizes of the screenshots, so the page does not shift as they load
const SIZE = { today: [2560, 1600], playground: [1834, 980], story: [1374, 1024] };

/** A real screenshot of the app in the visitor's theme (tools/landing_shots.mjs takes both). */
function Shot({ name, alt, eager = false }: { name: keyof typeof SIZE; alt: string; eager?: boolean }) {
  const [w, h] = SIZE[name];
  return (
    <div className="overflow-hidden rounded-card border border-line-strong bg-surface">
      {["dark", "light"].map((t) => <Image key={t} src={`/landing/${name}-${t}.jpg`} alt={alt} width={w} height={h} loading={eager ? "eager" : "lazy"} sizes={name === "story" ? "(min-width: 1024px) 660px, 100vw" : "(min-width: 1152px) 1104px, 100vw"} className={`shot-${t} h-auto w-full`} />)}
    </div>
  );
}

/** A section: its heading, then whatever shows it. */
function Section({ id, title, text, children, className = "" }: { id?: string; title: string; text?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`${WRAP} scroll-mt-16 py-16 sm:py-24 ${className}`}>
      <h2 className="heading-4 max-w-[720px] text-balance sm:heading-3">{title}</h2>
      {text && <p className="mt-4 max-w-[60ch] text-base text-muted sm:text-lg">{text}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** Heading on the left, its rows on the right: the same shape the app uses for every list. */
function Rows({ id, title, text, children }: { id?: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section id={id} className={`${WRAP} grid scroll-mt-16 gap-x-16 gap-y-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="heading-4 text-balance sm:heading-3">{title}</h2>
        {text && <p className="mt-4 max-w-[48ch] text-base text-muted sm:text-lg">{text}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const TAGLINE = ["Stop spending your evening deciding what to study.", "Open one page, solve what is on it, and understand why it worked."];

const SAMPLE = `import { useState } from "react";

export default function App() {
  const [solved, setSolved] = useState(0);
  return (
    <button onClick={() => setSolved(solved + 1)}>
      Solved today: {solved}
    </button>
  );
}`;

/** The screenshot until asked, so a visitor who never tries it downloads nothing extra. */
function TryPlayground() {
  const [on, setOn] = useState(false);
  if (on) return <Playground mode="react" code={SAMPLE} title="Change the code and watch the button update" onClose={() => setOn(false)} />;
  return (
    <div className="grid gap-4">
      <Shot name="playground" alt="A code editor beside a live preview of a React counter component, with a console below." />
      <button type="button" className="btn w-fit" onClick={() => setOn(true)}><Play size={16} weight="fill" aria-hidden />Try it here</button>
    </div>
  );
}

const PROBLEMS = [
  ["Too many lists", "Saved sheets and tabs, and no idea which one to open tonight. Here today's problems are already chosen, in a sensible order."],
  ["Solutions you cannot follow", "Reading code rarely shows why it works. Here you step through it on a small example and see what changes at each line."],
  ["Theory that never sticks", "Definitions fade by the interview. A real outage does not, and every story links to its source."],
];

const STEPS = [
  ["Sign in with Google", "Your ticks and notes are saved to your account, so your phone and laptop show the same progress. Set your placement date once."],
  ["Solve today's list", "Open the problem on LeetCode, then tick it and say honestly whether you solved it alone, with a hint, or from the editorial."],
  ["Come back tomorrow", "Unsolved problems roll forward. Ones you struggled with come back on a schedule. Analytics shows whether you are on pace."],
];

const FAQ: [string, string][] = [
  ["Is it free?", "Yes. There is nothing to pay and no card to enter. You only need a Google account to save your progress."],
  ["Does it replace LeetCode?", "No. Problems open on LeetCode and Codeforces, where you submit your answer. DSA Daily decides what to do today, tracks it, and teaches the idea when you are stuck."],
  ["What happens if I miss a day?", "Nothing breaks. Today's list always shows your lowest numbered unsolved problems, so anything you missed simply stays at the top."],
  ["My placements are on a different date. Does it still work?", "Yes. Set your own plan start and placement dates in Settings, and adjust how many problems you want each day. The pace chart follows your dates."],
  ["I am a beginner. Is this too hard?", "The plan starts easier and the patterns section explains each idea from the start. You can also read a solution whenever you need it, and that problem will simply come back later for another try."],
  ["Which languages can I run in the browser?", "JavaScript, TypeScript, React, Node with Express, Python and SQL. C++ and Java samples are there to read and copy, but they need a compiler, so they do not run on the page."],
  ["Are the solutions correct?", `Every Python solution runs against LeetCode's own examples before release, and every SQL answer runs in SQLite. The CS core programs are compiled and run too. If you find a mistake, please report it on GitHub.`],
  ["Who can see my progress?", "Only you. Progress is stored against your email and locked to your account. See the privacy page for exactly what is stored."],
  ["Does it work on my phone?", "Yes. Every page is built for phones as well as laptops, and your progress syncs between them."],
];

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium transition-colors hover:text-accent sm:text-lg [&::-webkit-details-marker]:hidden">
        {q}<CaretDown size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <p className="max-w-[62ch] pb-6 text-base text-muted">{a}</p>
    </details>
  );
}

export function Landing() {
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <div className="min-h-[100dvh] bg-bg text-ink">
      <SmoothScroll />
      <a href="#main" className="sr-only z-50 rounded-control bg-accent px-3 py-2 text-sm font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />

      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className={`${WRAP} flex h-16 items-center gap-8`}>
          <Link href="/welcome" aria-label="DSA Daily"><Logo /></Link>
          <nav className="hidden items-center gap-6 md:flex" aria-label="Page sections">
            {[["#benefits", "Features"], ["#how", "How it works"], ["#faq", "Questions"]].map(([h, l]) => (
              <a key={h} href={h} className="text-sm font-medium text-muted transition-colors hover:text-ink">{l}</a>
            ))}
          </nav>
          <div className="ml-auto"><CTA size="sm" /></div>
        </div>
      </header>

      <main id="main">
        <section className={`${WRAP} pt-12 sm:pt-16`}>
          <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_240px]">
            <div>
              <h1 className="heading-3 max-w-[760px] text-balance sm:heading-2 lg:heading-1">Know what to solve today, and see why it works</h1>
              <p className="mt-6 max-w-[48ch] text-base text-muted sm:text-lg">A daily placement plan for LeetCode, SQL and Codeforces, with every algorithm drawn step by step.</p>
              <div className="mt-8"><CTA /></div>
            </div>
            <div className="w-28 max-lg:order-first lg:w-full"><LogoMetal /></div>
          </div>
          <div className="mt-12 sm:mt-16"><Shot name="today" eager alt="The Today page: a timeline to placement day, the next problem to solve and today's LeetCode and SQL lists." /></div>
        </section>

        <Rows title="Step through a real solution" text={`All ${F.visualised} LeetCode questions have a visualiser like this one, beside a solution in C++ and Python. Pause it, drag the slider or switch question.`}>
          <HeroDemo />
        </Rows>

        <GraphStory lines={TAGLINE} />

        <Rows title="Placement prep usually fails before you solve anything">
          <ul className="rows">
            {PROBLEMS.map(([t, d]) => <li key={t} className="py-6"><h3 className="heading-6">{t}</h3><p className="mt-2 max-w-[60ch] text-base text-muted">{d}</p></li>)}
          </ul>
        </Rows>

        <Section id="benefits" title="Your plan is already written" text="Three LeetCode and one SQL on weekdays, more on weekends. Miss a day and it rolls forward, so the list never piles up. Problems you needed a hint for return after 3, 7 and 21 days.">
          <PlanDemo />
        </Section>

        <Section title={`${F.patterns} patterns, so a new question looks familiar`} text={`${F.topics} topics teach the idea first, then the C++ and Python template, the traps, and the questions that use it.`}>
          <PatternWall />
        </Section>

        <Section title="Write code here and watch it run" text="React updates as you type. Express answers real requests in the browser. Python and SQL are the real thing compiled to WebAssembly, with nothing to install.">
          <TryPlayground />
        </Section>

        <Rows title="Learn from what actually broke" text={`${F.subjects} CS subjects and ${F.chapters} chapters, with ${F.stories} real incidents and designs. A 43 second network blip took GitHub 24 hours to recover from. You will remember why.`}>
          <Shot name="story" alt="A chapter on consistency showing real incidents from GitHub and Amazon, each with a takeaway and a link to the source." />
        </Rows>

        <Rows id="how" title="How it works">
          <ol className="rows">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[40px_minmax(0,1fr)] py-6">
                <span className="num heading-6 text-accent" aria-hidden>{i + 1}</span>
                <div><h3 className="heading-6">{t}</h3><p className="mt-2 max-w-[60ch] text-base text-muted">{d}</p></div>
              </li>
            ))}
          </ol>
        </Rows>

        <Section title="Everything is checked, not just written" text="Python solutions run against LeetCode's own examples. SQL answers run in SQLite and are compared with their result tables. Java and C++ programs are compiled and run.">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8 border-t border-line pt-8 lg:grid-cols-4">
            {([[F.problems, "problems in the daily plan"], [F.visualised, "LeetCode questions with a visualiser"], [F.questions, "interview questions with answers"], [F.genaiModules, "Gen AI modules"]] as const).map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-sm text-muted">{l}</dt><dd className="heading-3"><Count value={n} /></dd></div>
            ))}
          </dl>
        </Section>

        <Rows id="faq" title="Questions">
          <div className="divide-y divide-line border-y border-line">{FAQ.map(([q, a]) => <FaqItem key={q} q={q} a={a} />)}</div>
        </Rows>

        <section className={`${WRAP} pb-16 sm:pb-24`}>
          <div className="relative overflow-hidden rounded-card border border-line p-4 sm:p-12">
            <GradientField />
            <div className="card relative flex max-w-[440px] flex-col items-start p-6 sm:p-8">
              <LogoMark className="size-14" />
              <h2 className="heading-4 mt-6">Start with today&apos;s list</h2>
              <p className="mt-2 text-base text-muted">Free, with no card to enter. Sign in and your plan is ready.</p>
              <div className="mt-6"><CTA /></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 py-8`}>
          <Logo />
          <nav className="flex flex-wrap gap-6 text-sm text-muted" aria-label="Legal">
            <Link href="/privacy" className="transition-colors hover:text-ink">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-ink">Terms</Link>
            <a href="https://github.com/Harsh24856/DSA" target="_blank" rel="noreferrer" className="transition-colors hover:text-ink">GitHub</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
