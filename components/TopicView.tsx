"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Copy, Lightbulb, Lightning, PlayCircle, Warning } from "@phosphor-icons/react";
import { usePatterns } from "@/lib/patternStore";
import { lcUrl, NEEDS, patternByKey, patternKey, problemsOf, topicById, topicProblems, TOPICS, type Pattern, type PProblem, type Topic } from "@/lib/patterns";
import { stageOf, WHY } from "@/lib/patterns/order";
import { firstSentence, keyPoint } from "@/lib/keypoints";

import { PLAIN } from "@/lib/patterns/plain";
import { EXTRAS } from "@/lib/patterns/extras";
import type { Viz } from "@/lib/patterns/types";
import { Visualizer } from "./Visualizer";
import { ComplexityChart } from "./ComplexityChart";
import { Bar, Seg } from "./ui";
import { EasyStart } from "./EasyStart";
import { Lesson as LessonView } from "./Lesson";
import type { Lesson } from "@/lib/lesson";
import { inline } from "./other/Rich";
import { CODE_LANGS, useCodeLang } from "./useCodeLang";
import { HideSidebar, ShowSidebar } from "./SidebarToggle";
import { SolveButton } from "./SolvePanel";
import { TickBurst } from "./TickBurst";

const ease = [0.22, 1, 0.36, 1] as const;
const EXTRA = -1; // the must-do questions no pattern lists, after the last pattern

export function TopicView({ id, lessons }: { id: string; lessons: Record<number, Lesson> }) {
  const t = topicById(id)!;
  const { done, toggle } = usePatterns();
  const [sel, setSel] = useState(0); // 0 = overview, EXTRA = extra questions, otherwise pattern number
  const top = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // the hash (#p-3) is the shareable, back-button friendly selection
  useEffect(() => {
    const read = () => {
      if (location.hash === "#extra" && problemsOf(t.id, 0).length) return setSel(EXTRA);
      const m = location.hash.match(/^#p-(\d+)$/); const n = m ? +m[1] : 0; setSel(t.patterns.some((p) => p.n === n) ? n : 0);
    };
    read(); window.addEventListener("hashchange", read); return () => window.removeEventListener("hashchange", read);
  }, [t]);
  const pick = (n: number) => {
    history.pushState(null, "", n === EXTRA ? "#extra" : n ? `#p-${n}` : location.pathname); setSel(n);
    top.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const rail = useRef<HTMLOListElement>(null);
  // keep the selected chip visible in the horizontal strip (phones and tablets)
  useEffect(() => {
    const ol = rail.current;
    if (!ol || ol.scrollWidth <= ol.clientWidth) return;
    const id = requestAnimationFrame(() => ol.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" }));
    return () => cancelAnimationFrame(id);
  }, [sel, reduce]);

  const probs = topicProblems(t), dn = probs.filter((p) => done[p[0]]).length;
  const learned = t.patterns.filter((q) => done[patternKey(t.id, q.n)]).length;
  const idx = t.patterns.findIndex((p) => p.n === sel), p = t.patterns[idx];
  const extra = problemsOf(t.id, 0), extraDone = extra.filter((x) => done[x[0]]).length;

  return (
    <div ref={top} className="study scroll-mt-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <Link href="/patterns" className="back"><ArrowLeft size={14} aria-hidden />Patterns</Link>
        <div className="flex items-center gap-4">
          <p className="num text-sm text-muted">{learned || dn ? `${learned} of ${t.patterns.length} patterns, ${dn} of ${probs.length} problems solved` : `${t.patterns.length} patterns, ${probs.length} problems`}</p>
          <span className="hidden xl:contents"><ShowSidebar /></span>
        </div>
      </div>

      <div className="reader reader-xl grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-6 xl:grid-cols-[232px_minmax(0,1fr)]">
        {/* pattern list: rail on wide screens, chip strip otherwise */}
        <nav aria-label={`${t.name} patterns`} className="topic-rail">
          <div className="mb-3 hidden items-center justify-between gap-2 pl-2 xl:flex"><p className="font-semibold">{t.name}</p><HideSidebar /></div>
          <Bar value={learned} max={t.patterns.length} className="mx-2 mb-4 hidden xl:block" />
          <ol ref={rail} className="flex gap-2 overflow-x-auto xl:max-h-[calc(100dvh-136px)] xl:flex-col xl:gap-0.5 xl:overflow-y-auto">
            <li><RailItem on={sel === 0} onClick={() => pick(0)} label="Overview" /></li>
            {t.patterns.map((q, k) => {
              const pp = problemsOf(t.id, q.n), d = pp.filter((x) => done[x[0]]).length;
              const key = patternKey(t.id, q.n), on = !!done[key];
              return (
                <li key={q.n} className="flex items-center gap-1">
                  <div className="min-w-0 flex-1"><RailItem on={sel === q.n} onClick={() => pick(q.n)} n={k + 1} label={q.name} done={on} meta={d ? `${d} of ${pp.length}` : undefined} /></div>
                  <button type="button" role="checkbox" aria-checked={on} aria-label={`${q.name} done`} onClick={() => toggle(key, !on)} className="grid size-8 shrink-0 cursor-pointer place-items-center">
                    <span className="tick pointer-events-none size-5" data-on={on || undefined} aria-hidden>{on && <Check size={12} weight="bold" />}</span>
                  </button>
                </li>
              );
            })}
            {extra.length > 0 && <li><RailItem on={sel === EXTRA} onClick={() => pick(EXTRA)} n={t.patterns.length + 1} label="Extra questions" done={extraDone === extra.length} meta={extraDone ? `${extraDone} of ${extra.length}` : undefined} /></li>}
          </ol>
        </nav>

        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15, ease }} className="min-w-0">
            {p ? <PatternView t={t} p={p} lesson={lessons[p.n]} step={idx + 1} prev={t.patterns[idx - 1]} next={t.patterns[idx + 1]} pick={pick} />
              : sel === EXTRA ? <ExtraView t={t} pick={pick} /> : <Overview t={t} lesson={lessons[0]} pick={pick} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function RailItem({ on, onClick, label, n, meta, done }: { on: boolean; onClick(): void; label: string; n?: number; meta?: string; done?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-current={on ? "page" : undefined}
      className={`flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-control border px-2 py-1.5 text-left text-sm font-medium transition-colors xl:whitespace-normal xl:border-transparent ${on ? "border-transparent bg-accent-soft text-ink" : "border-transparent text-muted hover:text-ink hover:bg-surface-2"}`}>
      {n != null && <span className={`num w-5 shrink-0 text-center ${done ? "text-accent" : ""}`}>{done ? <Check size={14} weight="bold" className="mx-auto" aria-label="done" /> : n}</span>}
      <span className={`min-w-0 flex-1 leading-snug ${n == null ? "xl:pl-1" : ""}`}>{label}</span>
      {meta && <span className="num hidden text-xs font-normal text-muted xl:inline">{meta}</span>}
    </button>
  );
}

/* ---------- points, then paragraph ---------- */
/** A block of theory as points: each paragraph is one numbered point, its key idea in bold, the rest of it underneath. */
function Explained({ paras }: { paras: string[] }) {
  return (
    <ol className="grid measure gap-6">
      {paras.map((p, i) => {
        const key = keyPoint(p), lead = firstSentence(p), rest = p.slice(p.indexOf(lead) + lead.length).trim();
        const cut = key.endsWith(" ..."), whole = cut && lead.length > 180;   // a short opener before a long sentence stands alone
        const more = whole ? p.trim() : cut ? rest : key.length > lead.length ? p.slice(p.indexOf(lead) + key.length).trim() : rest;
        return (
          <li key={i} className="flex gap-3">
            <span className="marker mt-0.5">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-base font-semibold leading-relaxed">{inline(whole ? lead.split(/[:;,]/)[0] : cut ? lead : key)}</p>
              {more && <p className="mt-1 text-base leading-relaxed">{inline(more)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- study order ---------- */
/** Where this topic sits in the study order, and what comes before it. */
function StudyStep({ t }: { t: Topic }) {
  const k = TOPICS.indexOf(t), st = stageOf(t.id), prev = TOPICS[k - 1];
  return (
    <p className="t-eyebrow">
      Step {k + 1} of {TOPICS.length}{st && <>, {st.title}</>}
      {prev && <>, after <Link href={`/patterns/${prev.id}`} className="underline underline-offset-2 hover:text-accent">{prev.name}</Link></>}
    </p>
  );
}
/** Tick a pattern as learned (stored as pattern:<topic>:<n> in the patterns store). */
function PatternDone({ k }: { k: string }) {
  const { done, toggle } = usePatterns(), on = !!done[k];
  return (
    <button type="button" onClick={() => toggle(k, !on)} aria-pressed={on} className="btn btn-sm shrink-0">
      <span className="tick pointer-events-none size-5" data-on={on || undefined} aria-hidden>{on && <Check size={12} weight="bold" />}</span>{on ? "Done" : "Mark done"}
    </button>
  );
}
/** After the last pattern: must-do questions of the topic that no pattern lists. */
function ExtraView({ t, pick }: { t: Topic; pick(n: number): void }) {
  const last = t.patterns[t.patterns.length - 1];
  return (
    <article className="flex flex-col gap-8">
      <header>
        <p className="t-eyebrow">{t.name}</p>
        <h1 className="t-title mt-1">Extra questions</h1>
        <p className="mt-2 text-base text-muted">Must-do questions on this topic that no pattern above lists. Solve them once you have worked through the patterns.</p>
      </header>
      <PracticeList id="must" title="Must-do questions outside the patterns" probs={problemsOf(t.id, 0)} />
      <nav aria-label="Previous pattern and next topic" className="grid gap-3 pt-6 sm:grid-cols-2">
        {last && <button type="button" onClick={() => pick(last.n)} className="btn btn-nav justify-start"><ArrowLeft size={16} aria-hidden /><span><span className="block text-sm font-normal text-muted">Previous</span>{last.name}</span></button>}
        <NextTopic t={t} />
      </nav>
    </article>
  );
}
/** After a topic's last pattern: the next topic in the study order. */
function NextTopic({ t }: { t: Topic }) {
  const next = TOPICS[TOPICS.indexOf(t) + 1];
  if (!next) return <Link href="/patterns" className="btn btn-nav justify-end text-right sm:col-start-2"><span><span className="block text-sm font-normal text-muted">Last topic done</span>All topics</span><ArrowRight size={16} aria-hidden /></Link>;
  return <Link href={`/patterns/${next.id}`} className="btn btn-nav justify-end text-right sm:col-start-2"><span><span className="block text-sm font-normal text-muted">Next topic</span>{next.name}</span><ArrowRight size={16} aria-hidden /></Link>;
}

/** The patterns this one builds on: same-topic ones switch in place, others open their topic. */
function LearnFirst({ t, p, pick }: { t: Topic; p: Pattern; pick(n: number): void }) {
  const { done } = usePatterns();
  const needs = (NEEDS[`${t.id}:${p.n}`] ?? []).flatMap((k) => { const x = patternByKey(k); return x ? [{ k, ...x }] : []; });
  return (
    <section aria-labelledby="learn-first">
      <h3 id="learn-first" className="text-base font-semibold">Learn these first</h3>
      {needs.length === 0
        ? <p className="mt-1 text-base text-muted">Nothing beyond the {t.name} Overview: a good place to start this topic.</p>
        : <ul className="mt-2 flex flex-wrap gap-2">
            {needs.map(({ k, t: nt, p: np }) => {
              const pp = problemsOf(nt.id, np.n), ok = pp.length > 0 && pp.every((x) => done[x[0]]);
              const label = <>{ok && <Check size={12} weight="bold" aria-label="practice done" />}{nt.id === t.id ? np.name : `${nt.name}: ${np.name}`}</>;
              return <li key={k} className="max-w-full">{nt.id === t.id
                ? <button type="button" className="chip h-auto min-h-8 max-w-full whitespace-normal py-1 text-left" onClick={() => pick(np.n)}>{label}</button>
                : <Link href={`/patterns/${nt.id}#p-${np.n}`} className="chip h-auto min-h-8 max-w-full whitespace-normal py-1 text-left no-underline">{label}</Link>}</li>;
            })}
          </ul>}
    </section>
  );
}

/* ---------- overview: the data structure itself, then which pattern to pick ---------- */
/** A cost table: cards on phones, a table from the sm breakpoint up. */
function CostTable({ head, rows, title }: { head: string[]; rows: string[][]; title?: string }) {
  return (
    <div>
      {title && <h3 className="mb-2 text-base font-semibold">{title}</h3>}
      <dl className="grid gap-2 sm:hidden">
        {rows.map((r, i) => (
          <div key={i} className="tile p-3 text-base">
            <dt className="font-semibold">{inline(r[0])}</dt>
            {r.slice(1).map((c, k) => c && <dd key={k} className="m-0"><span className="text-muted">{head[k + 1]}: </span>{inline(c)}</dd>)}
          </div>
        ))}
      </dl>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-left text-base">
          <thead><tr>{head.map((h) => <th key={h} className="border-b border-line-strong px-3 py-2 font-semibold text-muted">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className={`border-b border-line px-3 py-2 align-top ${k === 0 ? "font-medium" : ""}`}>{inline(c)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function Overview({ t, lesson, pick }: { t: Topic; lesson?: Lesson; pick(n: number): void }) {
  const o = t.overview;
  const [lang, setLang] = useCodeLang();
  const [copied, setCopied] = useState(false);
  const inCpp = lang === "cpp" && !!t.cpp, code = o ? (inCpp ? t.cpp! : o.code) : "";
  const viz = o?.viz.length ? <VizTabs variants={o.viz} id={`${t.id}-0`} /> : null, inLesson = lesson?.some((n) => n.t === "viz");
  const hints = (xs: string[], warn = false) => <ul className={`flex flex-col ${warn ? "gap-2" : "list-disc gap-3 pl-5 marker:text-accent"}`}>{xs.map((x) => <li key={x} className={warn ? "callout callout-warn py-3 text-base leading-relaxed" : "text-base leading-relaxed"}>{inline(x)}</li>)}</ul>;
  return (
    <div className="flex flex-col gap-12">
      <header>
        <StudyStep t={t} />
        <h1 className="t-title mt-1">{t.name}</h1>
        <p className="mt-1 measure text-base leading-relaxed text-muted">{t.blurb}</p>
        {WHY[t.id] && <p className="mt-2 measure text-base leading-relaxed">{WHY[t.id]}</p>}
      </header>
      <EasyStart {...PLAIN[`${t.id}:0`]} />
      {lesson && <LessonView id={`${t.id}-0`} nodes={lesson} visual={(k) => k === "viz" ? viz : null} />}
      {lesson && <div className="rule grid gap-2"><h2 className="t-h2">Go deeper</h2><p className="lede">The same topic as you would say it in an interview. Come back once the lesson above feels easy.</p></div>}
      <section aria-labelledby="basics" className="grid gap-6 md:grid-cols-3">
        <h3 id="basics" className="sr-only">Basics</h3>
        {t.basics.map((b) => <p key={b} className="text-base leading-relaxed">{b}</p>)}
      </section>

      {o && (
        <>
          <section aria-labelledby="ov-what">
            <h2 id="ov-what" className="t-h2 mb-3">What it is</h2>
            <Explained paras={o.what} />
          </section>

          {!inLesson && viz}

          <section aria-labelledby="ov-build" className="grid min-w-0 gap-4">
            <h2 id="ov-build" className="t-h2">How it is built</h2>
            <Explained paras={o.build} />
            <div className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="t-h3">From scratch in {inCpp ? "C++" : "Python"}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  {t.cpp && <Seg label="Code language" value={lang} onChange={setLang} options={CODE_LANGS} />}
                  <button type="button" className="btn btn-sm" onClick={() => { void navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                    {copied ? <><Check size={14} aria-hidden />Copied</> : <><Copy size={14} aria-hidden />Copy</>}
                  </button>
                </div>
              </div>
              <pre className="code"><code>{code}</code></pre>
            </div>
          </section>

          <section aria-labelledby="ov-ops" className="grid gap-6">
            <div>
              <h2 id="ov-ops" className="t-h2">Every operation and its cost</h2>
              <p className="mt-0.5 text-base text-muted">Average case, worst case, and the reason behind the number.</p>
            </div>
            {o.ops.map((g) => <CostTable key={g.title} title={o.ops.length > 1 ? g.title : undefined} head={["Operation", "Average", "Worst", "Why"]} rows={g.rows} />)}
            {o.builtins.length > 0 && <CostTable title="Already in the standard library" head={["Need", "C++", "Python"]} rows={o.builtins} />}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="ov-when">
              <h2 id="ov-when" className="t-h2 mb-3">Reach for it when</h2>
              {hints(o.when)}
            </section>
            <section aria-labelledby="ov-avoid">
              <h2 id="ov-avoid" className="t-h2 mb-3">Use something else when</h2>
              {hints(o.avoid, true)}
            </section>
          </div>

          <section aria-labelledby="ov-tips">
            <h2 id="ov-tips" className="t-h2 mb-3">Interview tips and classic mistakes</h2>
            {hints(o.tips)}
          </section>
        </>
      )}

      <section aria-labelledby="which">
        <h2 id="which" className="t-h2">Which pattern?</h2>
        <p className="mt-0.5 text-base text-muted">Match the wording of the problem to a pattern. The first match is usually right.</p>
        <ol className="mt-6 flex flex-col gap-3">
          {t.patterns.map((q, k) => (
            <li key={q.n} className="grid items-center gap-2 md:grid-cols-[minmax(0,1fr)_40px_minmax(0,240px)]">
              <div className="flex flex-wrap gap-2">
                {q.signals.slice(0, 3).map((s) => <span key={s} className="rounded-control bg-surface-2 px-2 py-1 text-sm">“{s}”</span>)}
              </div>
              <svg viewBox="0 0 40 12" className="hidden h-3 w-10 md:block" aria-hidden><path d="M0 6 H34 M30 2 L36 6 L30 10" fill="none" stroke="var(--line-strong)" strokeWidth={1.5} /></svg>
              <button type="button" onClick={() => pick(q.n)} className="flex cursor-pointer items-center justify-between gap-2 rounded-control bg-accent-soft px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent hover:text-accent-ink">
                <span><span className="num mr-2">{k + 1}</span>{q.name}</span><ArrowRight size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ol>
      </section>

    </div>
  );
}

/* ---------- shared by the overview and each pattern ---------- */
/** One or more visualisers as tabs, each with an optional "try your own input" box. */
function VizTabs({ variants, id }: { variants: (Viz & { name: string })[]; id: string }) {
  const [v, setV] = useState(0);
  const cur = variants[Math.min(v, variants.length - 1)];
  const [input, setInput] = useState(cur.input ?? "");
  const [applied, setApplied] = useState(cur.input);
  useEffect(() => { setInput(cur.input ?? ""); setApplied(cur.input); }, [cur]);
  // inputs too small to show anything (or that throw) fall back to the built-in example
  const diagram = useMemo(() => {
    try { const d = cur.make(applied); if (d.frames.length && !d.frames.some((f) => /NaN|undefined/.test(f.note))) return d; } catch {}
    return cur.make();
  }, [cur, applied]);
  return (
    <section aria-label="Visualiser">
      {variants.length > 1 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Diagram">
          {variants.map((x, i) => (
            <button key={x.name} type="button" role="tab" aria-selected={i === v} onClick={() => setV(i)}
              className="chip">{x.name}</button>
          ))}
        </div>
      )}
      <Visualizer diagram={diagram} input={cur.input != null && (
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); setApplied(input); }}>
          <label className="sr-only" htmlFor={`in-${id}`}>{cur.label}</label>
          <input id={`in-${id}`} className="field field-sm w-48" value={input} onChange={(e) => setInput(e.target.value)} title={cur.label} placeholder={cur.label} />
          <button className="btn btn-sm" type="submit">Run</button>
        </form>
      )} />
      {cur.label && <p className="mt-2 text-sm text-muted">Try your own input: {cur.label}.</p>}
    </section>
  );
}

/** A ticked list of questions, each with its Solution button. */
function PracticeList({ id, title, note = "Tracked here only, not in your daily plan", probs }: { id: string; title: string; note?: string; probs: PProblem[] }) {
  const { done, toggle } = usePatterns();
  const [burst, setBurst] = useState<[number, number] | null>(null); // [lc, nonce] of the last tick
  const dn = probs.filter((x) => done[x[0]]).length;
  if (!probs.length) return null;
  return (
        <section aria-labelledby={id}>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 id={id} className="t-h2">{title} <span className="num ml-1 text-base font-normal text-muted">{dn} of {probs.length} solved</span></h3>
            <span className="text-sm text-muted">{note}</span>
          </div>
          <ul className="rows">
            {probs.map(([lc, title, slug, level, premium]) => {
              const on = !!done[lc];
              return (
                <li key={lc} className="flex items-center gap-3 px-1 py-3">
                  <button type="button" role="checkbox" aria-checked={on} aria-label={(on ? "Untick " : "Tick ") + title} onClick={() => { if (!on) setBurst([lc, Date.now()]); toggle(lc, !on); }}
                    className="tick">
                    {burst?.[0] === lc && <TickBurst key={burst[1]} />}
                    {on && <Check size={14} weight="bold" aria-hidden />}
                  </button>
                  <span className="num hidden w-10 shrink-0 text-sm text-muted sm:block">{lc}</span>
                  <a href={lcUrl(slug)} target="_blank" rel="noopener" className={`group flex min-w-0 flex-1 items-center gap-1 text-base font-medium hover:text-accent ${on ? "text-muted line-through" : ""}`}>
                    <span className="truncate">{title}</span><ArrowUpRight size={14} className="shrink-0 opacity-50 transition group-hover:opacity-100" aria-hidden />
                  </a>
                  {premium && <span className="pill pill-muted" title="Needs LeetCode Premium">Premium</span>}
                  <span className={`pill lv-${level} shrink-0`}>{level}</span>
                  <SolveButton short t={{ slug, title, level, url: lcUrl(slug) }} />
                </li>
              );
            })}
          </ul>
        </section>
  );
}

function PatternView({ t, p, lesson, step, prev, next, pick }: { t: Topic; p: Pattern; lesson?: Lesson; step: number; prev?: Pattern; next?: Pattern; pick(n: number): void }) {
  const plain = PLAIN[`${t.id}:${p.n}`];
  const variants = useMemo<(Viz & { name: string })[]>(() => { const x = EXTRAS[`${t.id}:${p.n}`]; return [{ ...p.viz, name: x?.main ?? p.name }, ...(x?.more ?? [])]; }, [t.id, p]);
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useCodeLang();
  const inCpp = lang === "cpp" && !!p.cpp, code = inCpp ? p.cpp! : p.code;
  const probs = problemsOf(t.id, p.n);
  const viz = <VizTabs variants={variants} id={`${t.id}-${p.n}`} />, inLesson = lesson?.some((n) => n.t === "viz");

  return (
    <article aria-labelledby="pat" className="flex flex-col gap-10">
      <header>
        <div className="flex items-start justify-between gap-3">
          <p className="t-eyebrow">{t.name}, pattern {step} of {t.patterns.length}</p>
          <PatternDone k={patternKey(t.id, p.n)} />
        </div>
        <h1 id="pat" className="t-title mt-2">{p.name}</h1>
        <p className="mt-2 measure text-base leading-relaxed text-muted">{p.summary}</p>
      </header>

      <LearnFirst t={t} p={p} pick={pick} />

      {plain && <EasyStart {...plain} />}

      {lesson && <LessonView id={`${t.id}-${p.n}`} nodes={lesson} visual={(k) => k === "viz" ? viz : null} />}
      {!inLesson && viz}

      <div className="grid gap-10">
        {!lesson && <section aria-labelledby="idea">
          <h2 id="idea" className="t-h2 mb-3">How it works</h2>
          <div className="flex measure flex-col gap-3 text-base leading-relaxed">{p.idea.map((x) => <p key={x}>{x}</p>)}</div>
          <ol className="mt-4 flex flex-col gap-3">
            {p.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3">
                <span className="marker">{i + 1}</span>
                <code className="min-w-0 font-mono text-base">{s}</code>
              </li>
            ))}
          </ol>
        </section>}
        <section aria-labelledby="when">
          <h2 id="when" className="t-h2 mb-3">When to use it</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-accent">{p.signals.map((s) => <li key={s} className="text-base leading-relaxed">“{s}”</li>)}</ul>
        </section>
      </div>

      <section aria-labelledby="cx">
        <h2 id="cx" className="t-h2 mb-4">Time and space</h2>
        <ComplexityChart c={p.complexity}>
          <div>
            <dl className="grid grid-cols-2 gap-2">
              {([["Best case", p.complexity.best, "text-easy"], ["Average case", p.complexity.average, "text-accent"], ["Worst case", p.complexity.worst, "text-hard"], ["Extra space", p.complexity.space, "text-ink"]] as const).map(([k, val, cls]) => (
                <div key={k} className="tile"><dt className="text-sm text-muted">{k}</dt><dd className={`num mt-0.5 text-base font-semibold ${cls}`}>{val}</dd></div>
              ))}
            </dl>
            <p className="mt-3 measure text-base leading-relaxed text-muted">{p.complexity.note}</p>
          </div>
        </ComplexityChart>
      </section>

      <div className="grid gap-10">
        <section aria-labelledby="tpl" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="tpl" className="t-h2">Template in {inCpp ? "C++" : "Python"}</h2>
            <div className="flex flex-wrap items-center gap-2">
              {p.cpp && <Seg label="Code language" value={lang} onChange={setLang} options={CODE_LANGS} />}
              <button type="button" className="btn btn-sm" onClick={() => { void navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                {copied ? <><Check size={14} aria-hidden />Copied</> : <><Copy size={14} aria-hidden />Copy</>}
              </button>
            </div>
          </div>
          <pre className="code"><code>{code}</code></pre>
        </section>
        <section aria-labelledby="traps">
          <h2 id="traps" className="t-h2 mb-3">Common traps</h2>
          <ul className="flex flex-col gap-2">{p.traps.map((x) => <li key={x} className="callout callout-warn py-3 text-base leading-relaxed">{x}</li>)}</ul>
        </section>
      </div>

      {p.theory && p.theory.length > 0 && (
        <section aria-labelledby="theory">
          <h2 id="theory" className="t-h2 mb-3">Deeper theory</h2>
          <Explained paras={p.theory} />
        </section>
      )}

      <PracticeList id="practice" title="Practice" probs={probs} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-tile bg-surface-2 p-4">
        <p className="text-base">Understood this pattern? Tick it to track it with the rest of the topic.</p>
        <PatternDone k={patternKey(t.id, p.n)} />
      </div>

      <nav aria-label="Next and previous pattern" className="grid gap-3 pt-6 sm:grid-cols-2">
        {prev ? <button type="button" onClick={() => pick(prev.n)} className="btn btn-nav justify-start"><ArrowLeft size={16} aria-hidden /><span><span className="block text-sm font-normal text-muted">Previous</span>{prev.name}</span></button> : <button type="button" onClick={() => pick(0)} className="btn btn-nav justify-start"><ArrowLeft size={16} aria-hidden /><span><span className="block text-sm font-normal text-muted">Back to</span>Overview</span></button>}
        {next ? <button type="button" onClick={() => pick(next.n)} className="btn btn-nav justify-end text-right sm:col-start-2"><span><span className="block text-sm font-normal text-muted">Next</span>{next.name}</span><ArrowRight size={16} aria-hidden /></button>
          : problemsOf(t.id, 0).length ? <button type="button" onClick={() => pick(EXTRA)} className="btn btn-nav justify-end text-right sm:col-start-2"><span><span className="block text-sm font-normal text-muted">Next</span>Extra questions</span><ArrowRight size={16} aria-hidden /></button>
          : <NextTopic t={t} />}
      </nav>
    </article>
  );
}
