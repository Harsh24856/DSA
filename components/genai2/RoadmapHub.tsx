"use client";
// Home of the Gen AI course: progress and Continue, a stage strip to jump anywhere, then the course in two parts,
// one section at a time. Part 1 follows NeetCode's ML groups: each module is followed by the NeetCode problems it prepares
// you for. Part 2 builds with LLMs; the big topics end in a graded project. The section you are on is open.
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CaretDown, Check, Code, ListChecks } from "@phosphor-icons/react";
import { STAGES, entry, moduleKey, nextUp } from "@/lib/genai2/core";
import { usePatterns } from "@/lib/patternStore";
import { Bar, Count, Group, RowLink } from "@/components/ui";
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
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className="lede">{ALL.length} modules and {NEETCODE.length} NeetCode problems. Build GPT from scratch first, problem by problem, then build real things with LLMs.</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="num text-sm text-muted"><Count value={doneN} className="text-xl font-semibold text-ink" /> of {ALL.length} modules</span>
          <ProgressCard />
          <Link href={`/genai/${(nextE ?? ALL[0]).id}`} className="btn btn-primary max-w-full"><span className="truncate">{nextE ? `Continue: ${nextE.title}` : "Start again"}</span><ArrowRight size={16} className="shrink-0" aria-hidden /></Link>
        </div>
      </div>

      {/* every stage at a glance; a click opens it below */}
      <nav aria-label="Stages" className="-mx-[16px] overflow-x-auto px-[16px] sm:mx-0 sm:px-0">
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

      {PARTS.map(([part, title, blurb]) => (
        <section key={part} aria-labelledby={`gp-${part}`} className="grid gap-x-10 gap-y-4 lg:grid-cols-[216px_minmax(0,1fr)]">
          <div className="lg:pt-3">
            <h2 id={`gp-${part}`} className="t-h3">{title}</h2>
            <p className="mt-1 max-w-[62ch] text-sm text-muted">{blurb}</p>
          </div>
          <ol className="rows min-w-0">
            {STAGES.filter((s) => s.part === part).map((s) => {
              const n = s.modules.filter((m) => isDone(m.id)).length, isOpen = open.has(s.n), full = n === s.modules.length;
              const nc = NEETCODE.filter((p) => s.modules.some((m) => m.id === p.module)), projects = labs.filter((l) => s.modules.some((m) => m.id === l.module));
              return (
                <li key={s.n} id={`stage-${s.n}`}>
                  <button type="button" onClick={() => show(s.n)} aria-expanded={isOpen} aria-controls={`stage-mods-${s.n}`} className="row w-full cursor-pointer flex-wrap items-start gap-y-3 text-left">
                    <span className={`marker ${full ? "bg-accent text-accent-ink" : s.n === here ? "bg-accent-soft" : ""}`}>{full ? <Check size={14} weight="bold" aria-label="complete" /> : s.n + 1}</span>
                    <span className="min-w-0 flex-1 basis-52">
                      <span className="block font-medium">{s.title}</span>
                      <span className="mt-0.5 block max-w-[62ch] text-sm text-muted">{s.blurb}</span>
                      {(nc.length > 0 || projects.length > 0) && <span className="num mt-2 block text-sm text-muted">{nc.length > 0 && `${nc.filter((p) => done[ncKey(p.id)]).length} / ${nc.length} NeetCode problems`}{nc.length > 0 && projects.length > 0 && ", "}{projects.length > 0 && "ends in a project"}</span>}
                    </span>
                    <span className="w-full max-sm:pl-10 sm:w-32"><span className="num mb-2 flex items-center justify-between text-sm text-muted">{n} / {s.modules.length} modules<CaretDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden /></span><Bar value={n} max={s.modules.length} /></span>
                  </button>
                  {isOpen && (
                    <div id={`stage-mods-${s.n}`} className="grid gap-4 pb-6 sm:pl-10">
                      <ol className="m-0 grid list-none gap-1 p-0">
                        {s.modules.map((m, i) => {
                          const ok = isDone(m.id), probs = NEETCODE.filter((p) => p.module === m.id);
                          return (
                            <li key={m.id}>
                              <Link href={`/genai/${m.id}`} className="flex items-center gap-3 rounded-control px-2 py-2 transition-colors hover:bg-surface-2">
                                <span className="tick pointer-events-none" data-on={ok || undefined} aria-hidden>{ok ? <Check size={12} weight="bold" /> : <span className="num text-xs text-muted">{i + 1}</span>}</span>
                                <span className="min-w-0 flex-1 leading-snug">{m.title}<span className="sr-only">{ok ? " (done)" : ""}</span></span>
                                {m.id === next && <span className="pill pill-accent shrink-0">Next up</span>}
                              </Link>
                              {probs.length > 0 && <ul className="m-0 mb-2 ml-10 grid list-none p-0" aria-label={`NeetCode problems after ${m.title}`}>{probs.map((p) => <NcRow key={p.id} p={p} plain />)}</ul>}
                            </li>
                          );
                        })}
                      </ol>
                      {projects.map((l) => (
                        <Link key={l.id} href={`/genai/lab/${l.id}`} className="inset flex items-start gap-3 p-4 transition-colors hover:bg-surface-2">
                          <Code size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                          <span className="min-w-0 flex-1"><span className="block font-medium">Project: {l.title}</span><span className="mt-1 block text-sm text-muted">{l.blurb}</span></span>
                          <span className="num shrink-0 text-sm text-muted">{l.steps} steps</span>
                        </Link>
                      ))}
                      {s.n === 0 && <p className="m-0 px-2 text-sm text-muted">Plain Python (dataclasses, generators, JSON, pydantic, asyncio) is in the <Link href="/syntax#gx-dataclass" className="font-medium text-ink underline underline-offset-2 hover:text-accent">Python for Gen AI</Link> syntax track.</p>}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <Group title="Build it yourself" note="Code labs checked by hidden tests, and NeetCode's machine learning set.">
        {labs.map((l) => <RowLink key={l.id} href={`/genai/lab/${l.id}`} mark={<Code size={20} />} title={l.title} note={l.blurb} tags={<span className="num">{l.steps} steps</span>} />)}
        <RowLink href="/genai/practice" mark={<ListChecks size={20} />} title="Practice on NeetCode" note="Machine learning problems, grouped by topic and linked to modules."
          progress={[NEETCODE.filter((p) => done[ncKey(p.id)]).length, NEETCODE.length, "solved"]} />
      </Group>

      {children}
    </div>
  );
}
