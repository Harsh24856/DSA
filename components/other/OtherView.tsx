"use client";
// The "Other" section's subject page (chapter list with progress) and chapter page (one chapter: notes, a diagram,
// code, walk-through, lab, stories and interview questions whose answers open on demand, then prev/next).
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowSquareOut, BookOpen, Briefcase, Buildings, CaretDown, Check, Code as CodeIcon, Flask, ListBullets, WarningCircle } from "@phosphor-icons/react";
import type { Card, Chapter, Code, Practice, Step, Table } from "@/lib/other/types";
import { cardKey, chapterKey, partsOf, type ChapterMeta, type SubjectMeta } from "@/lib/other";
import { usePatterns } from "@/lib/patternStore";
import { useStore } from "@/lib/store";
import { P } from "@/lib/problems";
import { Along, Group, PageHead, RowLink, Seg } from "../ui";
import { ProblemRow } from "../ProblemRow";
import { useMermaid } from "../useMermaid";
import { EasyStart } from "../EasyStart";
import { Rich, inline } from "./Rich";
import { OtherLab } from "./OtherLab";
import type { Lesson as LessonNodes } from "@/lib/lesson";
import { Lesson } from "../Lesson";
import { HideSidebar, ShowSidebar } from "../SidebarToggle";
import { ChapterOutline } from "./ChapterOutline";
import { joinFiles, type PlayMode } from "@/lib/other/playground/compile";
import { STARTERS, type Starter } from "@/lib/other/playground/starters";

const Playground = dynamic(() => import("./playground/Playground"), { ssr: false, loading: () => <div className="pg h-[300px]" aria-hidden /> });
const FlowById = dynamic(() => import("../viz/FlowView"), { ssr: false, loading: () => <div className="viz h-[480px]" aria-hidden /> });
const FlowLab = dynamic(() => import("../viz/FlowLab"), { ssr: false, loading: () => <div className="viz h-[480px]" aria-hidden /> });

type Lang = "cpp" | "java" | "python" | "js" | "ts";
const SubjectCtx = createContext("");
const LANG_KEY = "dsa-other-lang";
const LANGS: (readonly [Lang, string])[] = [["cpp", "C++"], ["java", "Java"], ["python", "Python"], ["js", "JavaScript"], ["ts", "TypeScript"]];
const langsIn = (c?: Code) => (c ? LANGS.filter(([k]) => c[k]) : []);

function Mermaid({ src, caption }: { src: string; caption?: string }) {
  const ref = useRef<HTMLElement>(null);
  useMermaid(ref, src);
  return (
    <figure ref={ref} className="gx-diagram">
      <div className="mermaid" data-src={src} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function TableView({ t }: { t: Table }) {
  return (
    <div className="gx-table-wrap">
      <table style={{ minWidth: 0 }}>
        <thead><tr>{t.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Which playground can run this language, if any. Java and C++ run on Compiler Explorer. */
function playMode(key: string, body: string, subject: string): PlayMode | null {
  if (key === "cpp" || key === "java") return key;
  if (key === "tsx") return "react";
  if (key === "sql") return "sql";
  if (key === "python") return "python";
  if (key === "ts") return "ts";
  if (key === "js") return subject === "node" || /from "(node:|express)|require\(/.test(body) ? "node" : "js";
  return null;
}

function CodeBlock({ code, lang, setLang }: { code: Code; lang: Lang; setLang(l: Lang): void }) {
  const subject = useContext(SubjectCtx);
  const [trying, setTrying] = useState(false);
  const [copied, setCopied] = useState(false);
  const project = code.files?.length && code.js ? [{ name: code.file ?? "server.js", js: code.js }, ...code.files] : null;
  const [fileAt, setFileAt] = useState("0");
  const present = project ? [] : langsIn(code);
  const pick = project ? (["js", "JavaScript"] as const) : present.find(([k]) => k === lang) ?? present[0];
  const shown = project?.[Number(fileAt)];
  const [label, body] = shown ? [shown.name, shown.js] : pick ? [pick[1], code[pick[0]]!]
    : code.tsx ? ["React (TSX)", code.tsx] : code.sql ? ["SQL", code.sql] : ["", code.text ?? ""];
  const copy = () => void navigator.clipboard?.writeText(body).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); });
  const key = pick ? pick[0] : code.tsx ? "tsx" : code.sql ? "sql" : "";
  const playBody = project ? joinFiles(project) : body;
  const mode = playMode(key, playBody, subject);
  return (
    <div className="grid gap-2">
      {present.length > 1 && <Seg<Lang> label="Language" value={pick![0]} onChange={setLang} className="flex w-fit flex-wrap" options={present} />}
      {project && <Seg<string> label="Files in this project" value={fileAt} onChange={setFileAt} className="flex w-fit flex-wrap" options={project.map((f, i) => [String(i), f.name] as const)} />}
      <div className="gx-code">
        <div className="gx-code-head"><span>{shown ? shown.name : code.file ?? label}</span>{mode && <button type="button" className="gx-copy gx-try" aria-expanded={trying} onClick={() => setTrying((t) => !t)}><CodeIcon size={13} aria-hidden />{trying ? "Close" : project ? "Try the project" : "Try it"}</button>}<button type="button" className="gx-copy" onClick={copy}>{copied ? "Copied" : "Copy"}</button></div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.pre key={label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}><code>{body}</code></motion.pre>
        </AnimatePresence>
      </div>
      {code.result && <div className="grid gap-1"><span className="t-eyebrow text-xs">Result</span><TableView t={code.result} /></div>}
      {trying && mode && <Playground key={`${mode}-${project ? "project" : label}`} mode={mode} code={key === "tsx" && code.demo ? `${body}\n\n${code.demo}` : playBody} setup={code.sqlSetup} title={`Edit and run: ${project ? "every file, each after its // @file line" : code.file ?? label}`} onClose={() => setTrying(false)} />}
    </div>
  );
}

/** A round tick button. `label` names what it marks, for screen readers. */
function Tick({ on, label, onClick }: { on: boolean; label: string; onClick(): void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-control transition-colors hover:bg-surface-2">
      <span className="tick pointer-events-none size-5" data-on={on || undefined} aria-hidden>{on && <Check size={12} weight="bold" />}</span>
    </button>
  );
}

function QA({ card, n, lang, setLang, tick }: { card: Card; n: number; lang: Lang; setLang(l: Lang): void; tick: string }) {
  const [open, setOpen] = useState(false);
  const { done, toggle } = usePatterns();
  return (
    <li className="max-w-none overflow-hidden rounded-tile bg-card">
      <div className="flex items-start">
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 py-3 pl-4 text-left text-base font-medium transition-colors hover:bg-surface-2">
          <span className="num w-5 shrink-0 text-muted">{n}</span>
          <span className="min-w-0 flex-1">{card.q}</span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="mt-0.5 text-muted"><CaretDown size={16} aria-hidden /></motion.span>
        </button>
        <Tick on={!!done[tick]} label={`I can answer: ${card.q}`} onClick={() => toggle(tick, !done[tick])} />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            <div className="grid gap-3 px-4 pb-4 pt-1 sm:pl-12">
              <Rich text={card.a} />
              {card.diagram && <Mermaid src={card.diagram} />}
              {card.table && <TableView t={card.table} />}
              {card.code && <CodeBlock code={card.code} lang={lang} setLang={setLang} />}
              {card.trap && <div className="gx-callout gx-warn"><span className="gx-label inline-flex items-center gap-1"><WarningCircle size={13} weight="bold" aria-hidden />Trap</span><Rich text={card.trap} /></div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function RealWorld({ ch }: { ch: Chapter }) {
  return (
    <>
      {ch.real && ch.real.length > 0 && (
        <div className="grid gap-2">
          <h4 className="flex items-center gap-2"><Buildings size={16} className="text-accent" aria-hidden />In the real world</h4>
          {ch.real.map((s) => (
            <article key={s.who + s.when} className="inset grid gap-2 p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2"><b>{s.who}</b><span className="pill pill-muted num text-xs">{s.when}</span></div>
              <p className="m-0">{inline(s.what)}</p>
              <p className="m-0"><b>Takeaway:</b> {inline(s.lesson)}</p>
              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 text-xs text-muted hover:text-accent">Read the source<ArrowSquareOut size={12} aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
            </article>
          ))}
        </div>
      )}
      {ch.read && ch.read.length > 0 && (
        <div className="grid gap-1">
          <h4 className="flex items-center gap-2"><BookOpen size={16} className="text-accent" aria-hidden />Further reading</h4>
          <ul>{ch.read.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">{r.title}<ArrowSquareOut size={12} aria-label="opens in a new tab" /></a> <span className="text-muted">by {r.by}</span></li>)}</ul>
        </div>
      )}
      {ch.work && ch.work.length > 0 && (
        <div className="grid gap-1">
          <h4 className="flex items-center gap-2"><Briefcase size={16} className="text-accent" aria-hidden />On the job</h4>
          <ul>{ch.work.map((w) => <li key={w}>{inline(w)}</li>)}</ul>
        </div>
      )}
    </>
  );
}

function SqlPractice() {
  const { ready } = useStore();
  const seen = new Set<string>();
  const ids = P.flatMap((p, i) => (p[0] === "S" && !seen.has(p[2]) && seen.add(p[2]) ? [i] : []));
  const [shown, setShown] = useState(20);
  return (
    <section className="gx gx-slide rule" id="practice" aria-labelledby="sql-practice">
            <h3 id="sql-practice">{ids.length} LeetCode SQL problems</h3>
      <p>The same SQL problems as your daily plan, in plan order. Ticking one here ticks it everywhere.</p>
      {ready && <div>{ids.slice(0, shown).map((i) => <ProblemRow key={i} i={i} side={`#${ids.indexOf(i) + 1}`} />)}</div>}
      {ids.length > shown && <div className="flex justify-center"><button type="button" className="btn" onClick={() => setShown((n) => n + 20)}>Show more</button></div>}
    </section>
  );
}

/** The chapter's questions from the daily plan, each with how this chapter solves it. */
function ChapterPractice({ list, lang, setLang }: { list: Practice[]; lang: Lang; setLang(l: Lang): void }) {
  const { ready } = useStore();
  return (
    <section className="gx-slide rule" id="practice" aria-labelledby="ch-practice">
      <h3 id="ch-practice">Practise on LeetCode</h3>
      <p className="m-0 text-sm text-muted">These are in your daily plan too. Ticking one here ticks it everywhere.</p>
      {ready && <ul className="m-0 grid list-none gap-4 p-0">{list.map((x) => (
        <li key={x.slug} className="max-w-none">
          <ProblemRow i={P.findIndex((r) => r[2] === x.slug)} />
          <div className="grid gap-2 px-3 sm:pl-12 sm:pr-4">
            <p className="m-0 text-sm text-muted">{inline(x.how)}</p>
            {x.code && <details><summary className="no-count">Window function version</summary><div className="px-4 pb-4"><CodeBlock code={x.code} lang={lang} setLang={setLang} /></div></details>}
          </div>
        </li>
      ))}</ul>}
    </section>
  );
}

function SubjectPlayground({ starters }: { starters: Starter[] }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState("0");
  const st = starters[+i];
  return (
    <section className="card flex flex-col gap-3 p-6" aria-labelledby="pg-title">
      <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
          <h3 id="pg-title" className="t-h3">Playground</h3>
          <p className="text-sm text-muted">Write {starters.map((s) => s.label).join(", ")} here and see the result as you type. Every example below also has a Try it button.</p>
        </div>
        <button type="button" className={`btn btn-sm ${""}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? "Close" : "Start coding"}</button>
      </div>
      {open && starters.length > 1 && <Seg<string> label="Language" value={i} onChange={setI} className="flex w-fit flex-wrap" options={starters.map((s, k) => [String(k), s.label] as const)} />}
      {open && <Playground key={st.mode} mode={st.mode} code={st.code} setup={st.setup} />}
    </section>
  );
}


/** The code language picked last, shared by every code block and remembered across pages. */
function useLang() {
  const [lang, setLangRaw] = useState<Lang>("java");
  useEffect(() => { try { const l = localStorage.getItem(LANG_KEY); if (LANGS.some(([k]) => k === l)) setLangRaw(l as Lang); } catch {} }, []);
  const setLang = (l: Lang) => { setLangRaw(l); try { localStorage.setItem(LANG_KEY, l); } catch {} };
  return [lang, setLang] as const;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const href = (subject: string, chapter: string) => `/other/${subject}/${chapter}`;

/** One subject: progress, the playground and the list of chapters, each opening on its own page. */
export function SubjectHub({ subject }: { subject: SubjectMeta }) {
  const { done, toggle } = usePatterns();
  const router = useRouter();
  const chs = subject.chapters, isDone = (c: ChapterMeta) => !!done[chapterKey(subject.id, c.id)];
  const n = chs.filter(isDone).length, cards = chs.reduce((s, c) => s + c.cards, 0);
  // roadmap subjects (System Design): a chapter is ready once every chapter it needs is done, and "next" is the first ready one
  const road = chs.some((c) => c.needs.length), byId = new Map(chs.map((c) => [c.id, c]));
  const missing = (c: ChapterMeta) => c.needs.filter((id) => !done[chapterKey(subject.id, id)]);
  const next = (road && chs.find((c) => !isDone(c) && !missing(c).length)) || chs.find((c) => !isDone(c));
  const answered = chs.reduce((s, c) => s + c.cardIds.filter((x) => done[cardKey(subject.id, c.id, x)]).length, 0);
  // old links pointed at /other/<subject>#<chapter>: send them to the chapter's own page
  useEffect(() => { const id = location.hash.slice(1); if (chs.some((c) => c.id === id)) router.replace(href(subject.id, id)); }, [chs, router, subject.id]);

  return (
    <div className="flex flex-col gap-10">
      <PageHead back={subject.id === "design" ? undefined : ["/other", "CS core"]} title={subject.name}
        aside={next && <Link href={href(subject.id, next.id)} className="btn btn-primary max-w-full"><span className="truncate">{n ? "Continue" : "Start"}: {next.title}</span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>}>
        <p className="lede">{subject.blurb}</p>
        <p className="num text-muted">{n ? `${n} of ${chs.length} chapters done` : `${chs.length} chapters`}{cards > 0 && (answered ? `, ${answered} of ${cards} interview questions you can answer` : `, ${cards} interview questions`)}.</p>
      </PageHead>
      {STARTERS[subject.id] && <SubjectPlayground starters={STARTERS[subject.id]} />}
      <nav aria-label="Chapters" className="grid gap-12">
        {partsOf(chs, subject.parts).map((part) => {
          const rows = part.chapters.map((c) => {
            const on = isDone(c), todo = missing(c).length;
            return (
              <RowLink key={c.id} href={href(subject.id, c.id)} mark={chs.indexOf(c) + 1} note={inline(c.blurb)}
                before={<Tick on={on} label={`Done: ${c.title}`} onClick={() => toggle(chapterKey(subject.id, c.id), !on)} />}
                title={<>{c.title}{road && c === next && <span className="pill pill-accent ml-2">Next up</span>}</>}
                tags={<>
                  {c.cards > 0 && <span className="num">{c.cards} questions</span>}
                  {c.lab && <span className="inline-flex items-center gap-1"><Flask size={14} aria-hidden />Lab</span>}
                  {road && !on && todo > 0 && <span>After {missing(c).map((id) => byId.get(id)?.title).join(", ")}</span>}
                </>} />
            );
          });
          return part.title
            ? <Group key={part.title} as="h3" title={<>{part.title}</>} aside={part.chapters.some(isDone) && <Along done={part.chapters.filter(isDone).length} of={part.chapters.length} unit="chapters" />}>{rows}</Group>
            : <ul key="all" className="rows">{rows}</ul>;
        })}
      </nav>
      {subject.id === "sql" && <SqlPractice />}
    </div>
  );
}

/** The chapter told in numbered steps, each a short section under its number. */
function StepList({ steps }: { steps: Step[] }) {
  return (
    <section aria-labelledby="ch-steps" className="grid gap-4">
      <h3 id="ch-steps">Step by step</h3>
      <ol className="m-0 grid list-none gap-6 p-0">
        {steps.map((s, i) => (
          <li key={s.title} className="grid max-w-none grid-cols-[24px_1fr] gap-3">
            <span className="marker mt-1" aria-hidden>{i + 1}</span>
            <div className="grid min-w-0 gap-2">
              <h4 className="m-0 pt-1 title-3"><span className="sr-only">Step {i + 1}: </span>{s.title}</h4>
              <Rich text={s.text} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Chapters of the roadmap as links, each with its Done tick. */
function RoadList({ list, subject, done }: { list: ChapterMeta[]; subject: string; done: Record<string, unknown> }) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
      {list.map((c) => { const ok = !!done[chapterKey(subject, c.id)]; return (
            <li key={c.id} className="flex max-w-none items-center gap-2 text-sm">
              <span className="tick pointer-events-none size-5 shrink-0" data-on={ok || undefined} aria-hidden>{ok && <Check size={12} weight="bold" />}</span>
              <Link href={href(subject, c.id)} className="min-w-0 text-ink underline-offset-4 hover:text-accent">{c.title}</Link>
              <span className="sr-only">{ok ? "(done)" : "(not done)"}</span>
            </li>
          ); })}
    </ul>
  );
}

/** One chapter on its own page: head with the Done tick, notes, diagram, code, walk-through, lab, stories,
 *  interview questions, then links to the previous and next chapter. */
export function ChapterPage({ subject, chapter: ch, lesson }: { subject: SubjectMeta; chapter: Chapter; lesson?: LessonNodes }) {
  const { done, toggle } = usePatterns();
  const [lang, setLang] = useLang();
  const chs = subject.chapters, i = chs.findIndex((c) => c.id === ch.id), prev = chs[i - 1], next = chs[i + 1];
  const key = chapterKey(subject.id, ch.id), on = !!done[key];
  const n = chs.filter((c) => done[chapterKey(subject.id, c.id)]).length;
  const needs = (ch.needs ?? []).map((id) => chs.find((c) => c.id === id)!).filter(Boolean), unlocks = chs.filter((c) => c.needs.includes(ch.id));
  // languages that appear together on this page: one switch at the top for all of them
  const pageLangs = LANGS.filter(([k]) => (langsIn(ch.code).length > 1 && ch.code?.[k]) || ch.cards.some((x) => langsIn(x.code).length > 1 && x.code?.[k]));

  // the lesson places the chapter's own pictures; what it leaves out follows under "Go deeper"
  const visual = (kind: string) => (
    kind === "diagram" && ch.diagram ? <Mermaid src={ch.diagram} caption={ch.caption} />
    : kind === "flow" && ch.anim ? <FlowById id={ch.anim} />
    : kind === "play" && ch.play ? <FlowLab id={ch.play} />
    : kind === "lab" && ch.lab ? <OtherLab kind={ch.lab} /> : null);
  const left = (kind: string) => !lesson?.some((x) => x.t === "viz" && x.kind === kind);

  return (
    <div className="reader grid gap-x-12 gap-y-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
      <aside className="reader-side hidden lg:sticky lg:top-24 lg:grid lg:max-h-[calc(100dvh-7rem)] lg:gap-4 lg:overflow-y-auto">
        <span className="flex items-center justify-between gap-2 pl-2"><Link href={`/other/${subject.id}`} className="back"><ArrowLeft size={14} aria-hidden />{subject.name}</Link><HideSidebar /></span>
        <ChapterOutline subject={subject} current={ch.id} />
      </aside>
    <div className="gx flex min-w-0 flex-col gap-10">
      <div className="reader-bar flex items-center justify-between gap-3 lg:hidden">
        <Link href={`/other/${subject.id}`} className="back"><ArrowLeft size={14} aria-hidden />{subject.name}</Link>
        <span className="ml-auto"><ShowSidebar /></span>
        <details className="relative">
          <summary className="btn btn-sm list-none"><ListBullets size={16} aria-hidden />Outline</summary>
          <div className="card absolute right-0 z-20 mt-2 max-h-[70dvh] w-[min(320px,calc(100vw-32px))] overflow-y-auto p-3">
            <ChapterOutline subject={subject} current={ch.id} />
          </div>
        </details>
      </div>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="num t-eyebrow">Chapter {i + 1} of {chs.length}</span>
          <button type="button" onClick={() => toggle(key, !on)} aria-pressed={on} className="btn btn-sm">
            <span className="tick pointer-events-none size-5" data-on={on || undefined} aria-hidden>{on && <Check size={12} weight="bold" />}</span>Chapter done
          </button>
        </div>
        <h1 id="ch-title" className="t-title">{ch.title}</h1>
        {needs.length > 0 && <div className="grid gap-2"><span className="t-eyebrow">Before this, finish</span><RoadList list={needs} subject={subject.id} done={done} /></div>}
        {pageLangs.length > 1 && <div className="flex flex-wrap items-center gap-2 text-sm"><span className="text-muted">Code in</span><Seg<Lang> label="Language" value={pageLangs.some(([k]) => k === lang) ? lang : pageLangs[0][0]} onChange={setLang} className="flex flex-wrap" options={pageLangs} /></div>}
      </header>

      <SubjectCtx.Provider value={subject.id}>
        <motion.article key={ch.id} className="gx-slide" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: EASE }}>
          {ch.easy && <EasyStart {...ch.easy} />}
          {lesson && <Lesson nodes={lesson} id={ch.id} visual={visual} />}
          {!lesson && <><h3>The idea</h3><Rich text={ch.summary} /></>}
          {lesson && <div className="rule grid gap-2"><h2 className="t-h2">Go deeper</h2><p className="lede">The same topic as you would say it in an interview. Come back once the lesson above feels easy.</p></div>}
          {left("diagram") && visual("diagram")}
          {ch.anim && left("flow") && <><h3>See it happen</h3>{visual("flow")}</>}
          {ch.steps && <StepList steps={ch.steps} />}
          {(ch.points || ch.table || ch.code) && <h3>The details</h3>}
          {ch.points && <ul>{ch.points.map((p) => <li key={p}>{inline(p)}</li>)}</ul>}
          {ch.table && <TableView t={ch.table} />}
          {ch.code && <CodeBlock code={ch.code} lang={lang} setLang={setLang} />}
          {((ch.play && left("play")) || (ch.lab && left("lab"))) && <h3>Try it yourself</h3>}
          {left("play") && visual("play")}
          {left("lab") && visual("lab")}
          <RealWorld ch={ch} />
        </motion.article>
        {ch.practice && <ChapterPractice list={ch.practice} lang={lang} setLang={setLang} />}
        {ch.cards.length > 0 && (
          <section className="gx-slide rule" aria-labelledby="ch-qs">
            <h3 id="ch-qs">Interview questions</h3>
            <p className="m-0 text-sm text-muted">Answer out loud first, then open the card. Tick the ones you can answer: <span className="num">{ch.cards.filter((c) => done[cardKey(subject.id, ch.id, c.id)]).length} of {ch.cards.length}</span> so far.</p>
            <ol className="grid gap-2">{ch.cards.map((c, k) => <QA key={c.id} card={c} n={k + 1} lang={lang} setLang={setLang} tick={cardKey(subject.id, ch.id, c.id)} />)}</ol>
          </section>
        )}
      </SubjectCtx.Provider>

      {unlocks.length > 0 && (
        <section className="rule grid gap-3" aria-labelledby="ch-unlocks">
          <h3 id="ch-unlocks" className="t-h3 m-0">This unlocks</h3>
          <RoadList list={unlocks} subject={subject.id} done={done} />
        </section>
      )}
      <nav className="grid gap-3 sm:grid-cols-2" aria-label="Chapters">
        {prev ? <Link href={href(subject.id, prev.id)} className="btn btn-nav whitespace-normal text-ink no-underline justify-start gap-3"><ArrowLeft size={16} aria-hidden /><span><span className="block text-xs font-normal text-muted">Previous</span>{prev.title}</span></Link> : <span />}
        {next
          ? <Link href={href(subject.id, next.id)} onClick={() => { if (!on) toggle(key, true); }} className="btn btn-nav whitespace-normal text-ink no-underline justify-end gap-3 text-right"><span><span className="block text-xs font-normal text-muted">{on ? "Next" : "Done, next"}</span>{next.title}</span><ArrowRight size={16} aria-hidden /></Link>
          : <Link href={`/other/${subject.id}`} onClick={() => { if (!on) toggle(key, true); }} className="btn btn-nav whitespace-normal text-ink no-underline justify-end gap-3 text-right"><span><span className="block text-xs font-normal text-muted">{on ? "Back to" : "Done, back to"}</span>{subject.name}</span><ArrowRight size={16} aria-hidden /></Link>}
      </nav>
    </div>
    </div>
  );
}
