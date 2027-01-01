"use client";
// One Gen AI module: the course outline beside it (a sticky sidebar on wide screens, a drawer above it on phones),
// then the module head, its visual blocks, key points, lab, real-world stories, questions and prev/next.
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowSquareOut, Check, Code, ListBullets } from "@phosphor-icons/react";
import { moduleKey, STAGES } from "@/lib/genai2/core";
import type { GModule } from "@/lib/genai2/core";
import { usePatterns } from "@/lib/patternStore";
import type { Easy } from "@/lib/other/easy";
import { EasyStart } from "../EasyStart";
import { BlockView } from "./Blocks";
import { HideSidebar, ShowSidebar } from "../SidebarToggle";
import { CourseOutline } from "./CourseOutline";
import { ModulePractice } from "./PracticeList";
import { NEETCODE, ncKey } from "@/lib/genai2/practice";
import { ginline, Questions } from "./Questions";
import type { Lesson as LessonNodes } from "@/lib/lesson";
import { Lesson } from "../Lesson";

type Nav = { id: string; title: string } | null;
export type LabLink = { id: string; title: string; steps: number } | null;

export function ModuleView({ module: m, easy, lesson, prev, next, lab = null }: { module: GModule; easy: Easy; lesson?: LessonNodes; prev: Nav; next: Nav; lab?: LabLink }) {
  const { done, toggle } = usePatterns();
  const id = m.id, on = !!done[moduleKey(id)];
  const stage = STAGES.find((s) => s.modules.some((e) => e.id === id))!;
  const pos = stage.modules.findIndex((e) => e.id === id) + 1;
  const nc = NEETCODE.filter((p) => p.module === id), hasNc = nc.length > 0 || NEETCODE.some((p) => p.also?.includes(id));
  // the lesson places the module's own pictures; what it does not use comes after it, for a second reading
  const find = (kind: string, vid: string) => m.blocks.find((b) => "id" in b && b.id === vid && b.kind === (kind === "fig" ? "figure" : kind));
  const visual = (kind: string, vid: string) => { const b = kind === "mermaid" ? m.blocks.filter((x) => x.kind === "mermaid")[Number(vid || 1) - 1] : find(kind, vid); return b ? <BlockView b={b} seed={id} /> : null; };
  const used = new Set((lesson ?? []).flatMap((n) => (n.t === "viz" ? [n.kind === "mermaid" ? m.blocks.filter((x) => x.kind === "mermaid")[Number(n.id || 1) - 1] : find(n.kind, n.id)] : [])));
  const rest = lesson ? m.blocks.filter((b) => b.kind !== "text" && !used.has(b)) : m.blocks;
  const jumps: [string, string][] = [["gm-learn", "Learn"], ...(lesson ? [["gm-deeper", "Go deeper"] as [string, string]] : []), ...(hasNc ? [["gn-title", "Practice"] as [string, string]] : []), ...(lab ? [["gl-title", "Lab"] as [string, string]] : []), ["gq-list", "Questions"]];

  return (
    <div className="reader grid gap-x-12 gap-y-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
      <aside className="reader-side hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        <span className="mb-4 flex items-center justify-between gap-2 pl-2"><Link href="/genai" className="back"><ArrowLeft size={14} aria-hidden />Course home</Link><HideSidebar /></span>
        <CourseOutline current={id} />
      </aside>

      <div className="flex min-w-0 flex-col gap-10">
        <div className="reader-bar flex items-center justify-between gap-3 lg:hidden">
          <Link href="/genai" className="back"><ArrowLeft size={14} aria-hidden />Course home</Link>
          <span className="ml-auto"><ShowSidebar /></span>
          <details className="group relative">
            <summary className="btn btn-sm list-none"><ListBullets size={16} aria-hidden />Outline</summary>
            <div className="card absolute right-0 z-20 mt-2 max-h-[70dvh] w-[min(320px,calc(100vw-32px))] overflow-y-auto p-3">
              <CourseOutline current={id} />
            </div>
          </details>
        </div>

        <header className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <Link href={`/genai#stage-${stage.n}`} className="t-eyebrow hover:text-accent">{stage.title}, module {pos} of {stage.modules.length}</Link>
            <button type="button" onClick={() => toggle(moduleKey(id), !on)} aria-pressed={on} className="btn btn-sm">
              <span className="tick pointer-events-none size-5" data-on={on || undefined} aria-hidden>{on && <Check size={12} weight="bold" />}</span>{on ? "Done" : "Mark done"}
            </button>
          </div>
          <h1 id="gx-title" className="t-title">{m.title}</h1>
          <p className="lede">{ginline(m.hook)}</p>
          {nc.length > 0 && (
            <div className="tile grid gap-2 p-4">
              <p className="m-0 text-sm font-semibold">Solve on NeetCode after this module</p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {nc.map((p) => (
                  <li key={p.id}>
                    <a href={p.url} target="_blank" rel="noreferrer" className="chip gap-2">
                      {done[ncKey(p.id)] && <Check size={12} weight="bold" className="text-accent" aria-label="solved" />}{p.title}<ArrowSquareOut size={12} aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <nav aria-label="On this page" className="flex flex-wrap gap-2">
            {jumps.map(([to, label]) => <a key={to} href={`#${to}`} className="chip">{label}</a>)}
          </nav>
        </header>

        <EasyStart {...easy} />

        {lesson && <div id="gm-learn"><Lesson nodes={lesson} id={id} visual={visual} /></div>}

        {m.keyPoints.length > 0 && (
          <section className="rule flex flex-col gap-4" aria-labelledby="gk-title">
            <h2 id="gk-title" className="t-h2">{lesson ? "Simply remember" : "The short version"}</h2>
            <ol className="m-0 grid list-none gap-3 p-0 text-base leading-relaxed">{m.keyPoints.map((p, i) => (
              <li key={p} className="grid measure grid-cols-[24px_minmax(0,1fr)] gap-3">
                <span className="marker" aria-hidden>{i + 1}</span>
                <span>{ginline(p)}</span>
              </li>))}
            </ol>
          </section>
        )}

        {rest.length > 0 && (
          <div id={lesson ? "gm-deeper" : "gm-learn"} className="flex flex-col gap-10">
            {lesson && <div className="rule grid gap-2"><h2 className="t-h2">Go deeper</h2><p className="lede">Interview depth. Come back to this once the lesson above feels easy.</p></div>}
            {rest.map((b, k) => <BlockView key={k} b={b} seed={`${id}:predict:${k}`} />)}
          </div>
        )}

        <ModulePractice id={id} />

        {lab && (
          <section className="rounded-card bg-accent-soft flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between" aria-labelledby="gl-title">
            <div className="flex items-start gap-3">
              <span className="badge-icon"><Code size={16} aria-hidden /></span>
              <div>
                <h2 id="gl-title" className="t-h2">Build it yourself</h2>
                <p className="mt-1 text-sm text-muted">{lab.title}: {lab.steps} steps, each checked by hidden tests.</p>
              </div>
            </div>
            <Link href={`/genai/lab/${lab.id}`} className="btn btn-primary w-fit">Open the lab<ArrowRight size={16} aria-hidden /></Link>
          </section>
        )}

        {m.real && m.real.length > 0 && (
          <section className="rule flex flex-col gap-4" aria-labelledby="gr-title">
            <h2 id="gr-title" className="t-h2">In the real world</h2>
            <div className="grid gap-3 md:grid-cols-2">
            {m.real.map((s) => (
              <article key={s.who + s.when} className="inset grid content-start gap-2 p-4 text-sm leading-relaxed">
                <div className="flex flex-wrap items-center gap-2"><b>{s.who}</b><span className="pill pill-muted num text-xs">{s.when}</span></div>
                <p>{s.what}</p>
                <p><b>Takeaway:</b> {s.takeaway}</p>
                <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 text-xs text-muted hover:text-accent">Read the source<ArrowSquareOut size={12} aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
              </article>
            ))}
            </div>
          </section>
        )}

        <div id="gq-list" ><Questions moduleId={id} questions={m.questions} /></div>

        <nav className="grid gap-3 sm:grid-cols-2" aria-label="Modules">
          {prev ? <Link href={`/genai/${prev.id}`} className="btn btn-nav justify-start gap-3 whitespace-normal"><ArrowLeft size={16} aria-hidden /><span><span className="block text-xs font-normal text-muted">Previous</span>{prev.title}</span></Link> : <span />}
          {next && <Link href={`/genai/${next.id}`} className="btn btn-nav justify-end gap-3 text-right whitespace-normal"><span><span className="block text-xs font-normal text-muted">Next</span>{next.title}</span><ArrowRight size={16} aria-hidden /></Link>}
        </nav>
      </div>
    </div>
  );
}
