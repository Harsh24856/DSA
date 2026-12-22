"use client";
// Hub of the "Other" section: one row per CS core subject with chapter progress, in roadmap order.
import { Atom, Calculator, Code, Cpu, Cube, Database, Exam, Globe, Lightning, HardDrives, ShareNetwork, Table, type Icon } from "@phosphor-icons/react";
import { chapterKey } from "@/lib/other";
import { SUBJECTS_ROAD } from "@/lib/other/roadmap";
import { usePatterns } from "@/lib/patternStore";
import { Count, Group, RowLink } from "../ui";
import { ProgressCard } from "../ProgressCard";

export type SubjectSummary = { id: string; name: string; short: string; blurb: string; chapters: string[]; cards: string[]; labs: number };   // cards: tick keys of its interview questions
const ICON: Record<string, Icon> = { os: Cpu, dbms: Database, cn: Globe, sql: Table, oops: Cube, aptitude: Calculator, syntax: Code, react: Atom, node: HardDrives, design: ShareNetwork };

export function OtherHub({ subjects, oaCount, syntaxCount }: { subjects: SubjectSummary[]; oaCount: number; syntaxCount: number }) {
  const { done } = usePatterns();
  const doneIn = (s: SubjectSummary) => s.chapters.filter((c) => done[chapterKey(s.id, c)]).length;
  const total = subjects.reduce((n, s) => n + s.chapters.length, 0), finished = subjects.reduce((n, s) => n + doneIn(s), 0);
  const cards = subjects.reduce((n, s) => n + s.cards.length, 0), labs = subjects.reduce((n, s) => n + s.labs, 0);
  // the roadmap: subjects in stages, each naming the subjects it builds on; "next up" is the first one not finished
  const byId = new Map(subjects.map((s) => [s.id, s])), complete = (id: string) => { const s = byId.get(id); return !!s && doneIn(s) === s.chapters.length; };
  const nextUp = SUBJECTS_ROAD.flatMap((st) => st.subjects).find((x) => !complete(x.id))?.id;
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className="lede">Operating systems, databases, networks, OOP, aptitude and the languages you will code in. Every chapter has short notes, diagrams and interview questions with answers you open after trying.</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="num text-sm text-muted"><Count value={finished} className="text-xl font-semibold text-ink" /> of {total} chapters, {cards} questions, {labs} labs</span>
          <ProgressCard otherTotal={total} />
        </div>
      </div>

      {SUBJECTS_ROAD.map((st, n) => (
        <Group key={st.stage} title={<>Stage {n + 1}: {st.stage}</>}>
          {st.subjects.map(({ id, needs }) => {
            const s = byId.get(id);
            if (!s) return null;
            const I = ICON[s.id] ?? Cube;
            return (
              <RowLink key={id} href={`/other/${id}`} mark={<I size={20} />} note={s.blurb} progress={[doneIn(s), s.chapters.length, "chapters"]}
                title={<>{s.name}{id === nextUp && <span className="pill pill-accent ml-2">Next up</span>}</>}
                tags={<>
                  <span className="num">{s.cards.filter((key) => done[key]).length} / {s.cards.length} questions</span>
                  {needs.length > 0 && <span>Builds on {needs.map((nid, i) => <span key={nid} className={complete(nid) ? "text-ink" : ""}>{i > 0 && ", "}{byId.get(nid)?.short ?? nid}<span className="sr-only">{complete(nid) ? " (finished)" : " (not finished)"}</span></span>)}</span>}
                </>} />
            );
          })}
        </Group>
      ))}

      <Group title="Test and revise" note="When the notes are done, or the interview is close.">
        <RowLink href="/other/oa" mark={<Exam size={20} />} title="OA questions" note={`${oaCount} multiple-choice questions. Practise one subject or sit a timed test.`} />
        <RowLink href="/other/revise" mark={<Lightning size={20} />} title="Last-day revision" note="One sheet per subject: the question, the answer to give first, and the trap." />
        <RowLink href="/syntax" mark={<Code size={20} />} title="Syntax in six languages" note={`${syntaxCount} runnable topics in C++, Java, Python, JavaScript, TypeScript and Rust.`} />
      </Group>
    </div>
  );
}
