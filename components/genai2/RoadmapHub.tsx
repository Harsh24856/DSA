"use client";
// Home of the Gen AI course: progress and Continue, a stage strip to jump anywhere, then the learning path in two parts,
// one section at a time. Part 1 follows NeetCode's ML groups: each module is followed by the NeetCode problems it prepares
// you for. Part 2 builds with LLMs; the big topics end in a graded project. The section you are on is open.
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CaretDown, Check, Code } from "@phosphor-icons/react";
import { STAGES, entry, moduleKey, nextUp } from "@/lib/genai2/core";
import { usePatterns } from "@/lib/patternStore";
import { Bar, Count } from "@/components/ui";
import { NEETCODE, ncKey } from "@/lib/genai2/practice";
import { NcRow } from "./PracticeList";
import { ProgressCard } from "@/components/ProgressCard";

const ALL = STAGES.flatMap((s) => s.modules);
const stageOf = (id: string) => STAGES.find((s) => s.modules.some((m) => m.id === id))!.n;

export type LabCard = { id: string; title: string; blurb: string; steps: number; module: string };

const PARTS: [1 | 2, string, string][] = [
  [1, "Part 1: Build GPT", "Follows NeetCode's machine learning path. Learn each idea, then solve its problems on NeetCode."],
  [2, "Part 2: Build with LLMs", "The tools teams use every day. The big topics end in a project you build and the tests grade."],
];

export function RoadmapHub({ labs = [], children }: { labs?: LabCard[]; children?: React.ReactNode }) {
  const { done } = usePatterns();
  const isDone = (id: string) => !!done[moduleKey(id)];
  const doneN = ALL.filter((m) => isDone(m.id)).length;
  const next = nextUp(done), nextE = next ? entry(next) : undefined;
  const here = nextE ? stageOf(nextE.id) : 0;
  const [open, setOpen] = useState<Set<number>>(() => new Set([here]));
  const show = (n: number, only = false) => setOpen((o) => { const x = new Set(only ? [] : o); if (!only && x.has(n)) x.delete(n); else x.add(n); return x; });

  return (
    <div className="flex flex-col gap-6">
      <section className="card grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_260px] md:items-end" aria-labelledby="gh-title">
        <div>
          <h2 id="gh-title" className="t-title">From arrays to agents</h2>
          <p className="mt-2 max-w-[58ch] text-base leading-relaxed text-muted">{ALL.length} modules and {NEETCODE.length} NeetCode problems. First build GPT from scratch, problem by problem; then build real things with LLMs.</p>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-3">
          <div className="flex items-baseline justify-between"><span className="num text-2xl font-semibold"><Count value={doneN} /><span className="text-sm font-normal text-muted"> / {ALL.length}</span></span><span className="text-xs text-muted">modules done</span></div>
          <Bar value={doneN} max={ALL.length} />
          {nextE
            ? <Link href={`/genai/${nextE.id}`} className="btn btn-primary w-full justify-between"><span className="truncate">Continue: {nextE.title}</span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>
            : <Link href={`/genai/${ALL[0].id}`} className="btn btn-primary w-full justify-between">Start again<ArrowRight size={16} aria-hidden /></Link>}
          <ProgressCard />
        </div>
      </section>

      {/* every stage at a glance; a click opens it below */}
      <nav aria-label="Stages" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ol className="m-0 flex w-max list-none gap-2 p-0 sm:w-auto sm:flex-wrap">
          {STAGES.map((s) => {
            const n = s.modules.filter((m) => isDone(m.id)).length, full = n === s.modules.length;
            return (
              <li key={s.n}>
                <a href={`#stage-${s.n}`} onClick={() => show(s.n, true)} aria-current={s.n === here ? "step" : undefined}
                  className="chip gap-2 whitespace-nowrap">
                  <span className="num font-semibold">{s.n + 1}</span>{s.title}
                  {full ? <Check size={12} weight="bold" className="text-accent" aria-label="complete" /> : <span className="num text-xs font-normal">{n}/{s.modules.length}</span>}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {PARTS.map(([part, title, blurb]) => {
        const stages = STAGES.filter((s) => s.part === part);
        return (
          <section key={part} aria-labelledby={`gp-${part}`} className="flex flex-col gap-3">
            <div>
              <h2 id={`gp-${part}`} className="t-h3">{title}</h2>
              <p className="mt-1 max-w-[62ch] text-sm text-muted">{blurb}</p>
            </div>
            <ol className="m-0 grid list-none gap-0 p-0">
              {stages.map((s, k) => {
                const n = s.modules.filter((m) => isDone(m.id)).length, isOpen = open.has(s.n), full = n === s.modules.length;
                const nc = NEETCODE.filter((p) => s.modules.some((m) => m.id === p.module)), projects = labs.filter((l) => s.modules.some((m) => m.id === l.module));
                return (
                  <li key={s.n} id={`stage-${s.n}`} className="grid scroll-mt-28 grid-cols-[28px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[36px_minmax(0,1fr)] sm:gap-x-3">
                    {/* the rail: one node per section, a line down to the next */}
                    <div className="flex flex-col items-center">
                      <span className="num grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold sm:size-9 sm:text-sm"
                        style={{ borderColor: full || s.n === here ? "var(--accent)" : "var(--line-strong)", background: full ? "var(--accent)" : "var(--surface)", color: full ? "var(--accent-ink)" : "var(--ink)" }}>
                        {full ? <Check size={16} weight="bold" aria-label="complete" /> : s.n + 1}
                      </span>
                      {k < stages.length - 1 && <span className="my-1 w-0.5 flex-1 rounded-full bg-line" aria-hidden />}
                    </div>
                    <div className={`card mb-4 min-w-0 ${isOpen ? "" : "hover:border-line-strong"}`}>
                      <button type="button" onClick={() => show(s.n)} aria-expanded={isOpen} aria-controls={`stage-mods-${s.n}`}
                        className="grid w-full gap-2 p-4 text-left sm:p-6">
                        <span className="flex items-start justify-between gap-3">
                          <span className="min-w-0">
                            <span className="t-h3 block">{s.title}</span>
                            <span className="mt-1 block max-w-[62ch] text-sm text-muted">{s.blurb}</span>
                          </span>
                          <CaretDown size={16} className={`mt-1 shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                        </span>
                        <span className="flex items-center gap-3"><Bar value={n} max={s.modules.length} className="flex-1" /><span className="num shrink-0 text-xs text-muted">{n} / {s.modules.length}</span></span>
                        {(nc.length > 0 || projects.length > 0) && <span className="flex flex-wrap gap-2">
                          {nc.length > 0 && <span className="pill pill-muted num text-xs">{nc.filter((p) => done[ncKey(p.id)]).length}/{nc.length} NeetCode</span>}
                          {projects.length > 0 && <span className="pill pill-accent text-xs">Project</span>}
                        </span>}
                      </button>
                      {isOpen && (
                        <div id={`stage-mods-${s.n}`} className="grid gap-3 border-t border-line p-4 sm:px-6">
                          <ol className="m-0 grid list-none gap-3 p-0">
                            {s.modules.map((m, i) => {
                              const ok = isDone(m.id), probs = NEETCODE.filter((p) => p.module === m.id);
                              return (
                                <li key={m.id} className="grid gap-2">
                                  <Link href={`/genai/${m.id}`} className="tile flex items-center gap-3 p-3 transition hover:border-line-strong hover:bg-surface-2 active:scale-[0.99]">
                                    <span className="tick pointer-events-none size-6 shrink-0" data-on={ok || undefined} aria-hidden>{ok ? <Check size={12} weight="bold" /> : <span className="num text-xs text-muted">{i + 1}</span>}</span>
                                    <span className="min-w-0 flex-1 text-sm font-semibold leading-snug">{m.title}<span className="sr-only">{ok ? " (done)" : ""}</span></span>
                                    {m.id === next && <span className="pill pill-accent shrink-0">Next up</span>}
                                  </Link>
                                  {probs.length > 0 && <ul className="m-0 grid list-none gap-2 p-0 pl-4 sm:pl-8" aria-label={`NeetCode problems after ${m.title}`}>{probs.map((p) => <NcRow key={p.id} p={p} plain />)}</ul>}
                                </li>
                              );
                            })}
                          </ol>
                          {projects.map((l) => (
                            <Link key={l.id} href={`/genai/lab/${l.id}`} className="card flex items-start gap-3 p-4 transition hover:border-line-strong hover:bg-surface-2 active:scale-[0.99]">
                              <span className="badge-icon"><Code size={16} aria-hidden /></span>
                              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Project: {l.title}</span><span className="mt-1 block text-xs text-muted">{l.blurb}</span></span>
                              <span className="pill pill-muted num shrink-0 text-xs">{l.steps} steps</span>
                            </Link>
                          ))}
                          {s.n === 0 && <p className="m-0 text-xs text-muted">Plain Python (dataclasses, generators, JSON, pydantic, asyncio) is in the <Link href="/syntax#gx-dataclass" className="font-medium text-ink underline underline-offset-2 hover:text-accent">Python for Gen AI</Link> syntax track.</p>}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {labs.length > 0 && (
        <section aria-labelledby="gl-labs" className="flex flex-col gap-3">
          <h2 id="gl-labs" className="t-h3">Build it yourself</h2>
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {labs.map((l) => (
              <li key={l.id}>
                <Link href={`/genai/lab/${l.id}`} className="tile flex h-full items-center gap-3 p-3 transition hover:border-line-strong hover:bg-surface-2 active:scale-[0.99]">
                  <span className="badge-icon"><Code size={16} aria-hidden /></span>
                  <span className="min-w-0 flex-1 text-sm font-semibold leading-snug">{l.title}</span>
                  <span className="pill pill-muted num shrink-0 text-xs">{l.steps} steps</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/genai/practice" className="card flex items-start gap-3 p-4 transition hover:border-line-strong hover:bg-surface-2 active:scale-[0.99]">
        <span className="badge-icon"><Code size={16} aria-hidden /></span>
        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Practice on NeetCode</span><span className="mt-1 block text-xs text-muted">{NEETCODE.length} machine learning problems, grouped by topic and linked to modules.</span></span>
        <span className="pill pill-muted num shrink-0 text-xs">{NEETCODE.filter((p) => done[ncKey(p.id)]).length}/{NEETCODE.length}</span>
      </Link>

      {children}
    </div>
  );
}
