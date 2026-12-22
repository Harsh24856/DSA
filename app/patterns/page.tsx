"use client";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { usePatterns } from "@/lib/patternStore";
import { ALL_LC, patternByKey, patternKey, STUDY_PATH, TOPICS, topicById, topicProblems } from "@/lib/patterns";
import { STAGES } from "@/lib/patterns/order";
import { Card, Group, RowLink } from "@/components/ui";

export default function Patterns() {
  const { done } = usePatterns();
  const solved = ALL_LC.filter((lc) => done[lc]).length;
  const patternCount = TOPICS.reduce((a, t) => a + t.patterns.length, 0);
  const next = STUDY_PATH.filter((key) => !done[`pattern:${key}`]).map((key) => patternByKey(key))[0];
  const learned = STUDY_PATH.filter((key) => done[`pattern:${key}`]).length;

  return (
    <div className="study flex flex-col gap-12">
      <div className="grid justify-items-start gap-6">
        <p className="lede">{patternCount} ideas solve almost every DSA question. Learn them in this order: nothing is taught before what it needs. {learned > 0 && `You know ${learned} so far, and have solved ${solved} of their ${ALL_LC.length} problems.`}</p>
        {next && <Link href={`/patterns/${next.t.id}#p-${next.p.n}`} className="btn btn-primary btn-lg max-w-full"><span className="truncate">{learned ? "Continue" : "Start"}: {next.p.name}</span><ArrowRight size={18} className="shrink-0" aria-hidden /></Link>}
      </div>

      {STAGES.map((st) => (
        <Group key={st.title} title={st.title} note={st.blurb}>
          {st.topics.map((id) => {
            const t = topicById(id)!, probs = topicProblems(t), ticked = probs.filter((p) => done[p[0]]).length;
            return (
              <RowLink key={id} href={`/patterns/${t.id}`} title={t.name}
                note={t.patterns.map((p) => p.name).join(", ")}
                progress={[t.patterns.filter((p) => done[patternKey(t.id, p.n)]).length, t.patterns.length, "patterns"]}
                tags={ticked > 0 && <span className="num">{ticked} of {probs.length} problems solved</span>} />
            );
          })}
        </Group>
      ))}

      <details className="card group p-4 sm:p-8">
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
          <li>Step through the picture slowly, and guess each step before you press Next.</li>
          <li>Write the template from memory, then compare.</li>
          <li>Solve the first two problems without hints; tick them here when done.</li>
        </ol>
      </Card>
    </div>
  );
}
