"use client";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { usePatterns } from "@/lib/patternStore";
import { ALL_LC, patternByKey, patternKey, STUDY_PATH, TOPICS, topicById, topicProblems } from "@/lib/patterns";
import { STAGES } from "@/lib/patterns/order";
import { Card, Count, Group, RowLink } from "@/components/ui";

export default function Patterns() {
  const { done } = usePatterns();
  const solved = ALL_LC.filter((lc) => done[lc]).length;
  const patternCount = TOPICS.reduce((a, t) => a + t.patterns.length, 0);
  const next = STUDY_PATH.filter((key) => !done[`pattern:${key}`]).map((key) => patternByKey(key))[0];
  const learned = STUDY_PATH.filter((key) => done[`pattern:${key}`]).length;

  return (
    <div className="study flex flex-col gap-12">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className="lede">{patternCount} patterns in {TOPICS.length} topics, in the order to learn them: nothing is taught before what it needs. Problems ticked here never change your daily plan.</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="num text-sm text-muted"><Count value={learned} className="text-xl font-semibold text-ink" /> of {patternCount} patterns, <Count value={solved} className="text-xl font-semibold text-ink" /> of {ALL_LC.length} problems</span>
          {next && <Link href={`/patterns/${next.t.id}#p-${next.p.n}`} className="btn btn-primary">{learned ? "Continue" : "Start"}: {next.p.name}<ArrowRight size={16} aria-hidden /></Link>}
        </div>
      </div>

      {STAGES.map((st, si) => (
        <Group key={st.title} title={<>Stage {si + 1}: {st.title}</>} note={st.blurb}>
          {st.topics.map((id) => {
            const t = topicById(id)!, probs = topicProblems(t);
            return (
              <RowLink key={id} href={`/patterns/${t.id}`} mark={TOPICS.indexOf(t) + 1} title={t.name}
                note={t.patterns.map((p) => p.name).join(", ")}
                progress={[t.patterns.filter((p) => done[patternKey(t.id, p.n)]).length, t.patterns.length, "patterns"]}
                tags={<span className="num">{probs.filter((p) => done[p[0]]).length} / {probs.length} problems solved</span>} />
            );
          })}
        </Group>
      ))}

      <details className="card group p-4 sm:p-6">
        <summary className="cursor-pointer list-none">
          <h2 className="t-h2 inline">The full study path, pattern by pattern</h2>
          <p className="mt-0.5 text-base text-muted">All {STUDY_PATH.length} patterns in one order: each comes only after the patterns it needs, even from another topic.</p>
        </summary>
        <ol className="mt-4 grid gap-x-6 gap-y-1 text-base sm:grid-cols-2 xl:grid-cols-3">
          {STUDY_PATH.map((key, i) => {
            const x = patternByKey(key)!;
            return (
              <li key={key} className="flex gap-2">
                <span className={`num w-8 shrink-0 text-right ${done[`pattern:${key}`] ? "text-accent" : "text-muted"}`} aria-label={done[`pattern:${key}`] ? `${i + 1}, done` : undefined}>{done[`pattern:${key}`] ? <Check size={14} weight="bold" className="ml-auto mt-1" aria-hidden /> : i + 1}</span>
                <Link href={`/patterns/${x.t.id}#p-${x.p.n}`} className="min-w-0 hover:text-accent"><span className="text-muted">{x.t.name}:</span> {x.p.name}</Link>
              </li>
            );
          })}
        </ol>
      </details>

      <Card plain title="How to use this section" sub="About 30 minutes per pattern">
        <ol className="flex list-decimal flex-col gap-2 pl-6 text-base text-muted marker:text-accent">
          <li>Take the topics in order, and start each one with its Overview: what the structure is, how it is built and what each operation costs.</li>
          <li>Read when to use it and the core idea. Say the idea out loud in one sentence.</li>
          <li>Step through the visualiser slowly, then change the input and predict each step before pressing next.</li>
          <li>Write the template from memory, then compare.</li>
          <li>Solve the first two problems without hints; tick them here when done.</li>
        </ol>
      </Card>
    </div>
  );
}
