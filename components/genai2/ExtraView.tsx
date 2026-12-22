"use client";
// A Gen AI reference page (interview prep, system design, capstone, glossary, resources): sections of blocks, "I can answer"
// questions and reading lists, after a written lesson that places the page's diagrams. The same blocks and question cards as the modules, without the module rules.
import { ArrowSquareOut } from "@phosphor-icons/react";
import type { ExtraPage } from "@/lib/genai2/extras/types";
import type { Lesson as LessonData } from "@/lib/lesson";
import { EasyStart } from "../EasyStart";
import { Lesson } from "../Lesson";
import { PageHead } from "../ui";
import { BlockView } from "./Blocks";
import { ginline, Questions } from "./Questions";

// a section that is only questions shows its title on the question card, not twice
const onlyQs = (s: ExtraPage["sections"][number]) => !s.blocks.length && !s.links?.length;

export function ExtraView({ page, easy, lesson }: { page: ExtraPage; easy: Parameters<typeof EasyStart>[0]; lesson?: LessonData }) {
  const charts = page.sections.flatMap((s) => s.blocks).filter((b) => b.kind === "mermaid"), chart = (n: string) => charts[Number(n || 1) - 1];
  const used = new Set((lesson ?? []).flatMap((n) => (n.t === "viz" ? [chart(n.id)] : [])));
  const sections = page.sections.map((s) => ({ ...s, blocks: s.blocks.filter((b) => !(b.kind === "mermaid" && used.has(b))) }));
  return (
    <div className="flex max-w-[880px] flex-col gap-12">
      <PageHead back={["/genai", "Gen AI"]} title={page.title}>{page.lede && <p className="lede">{ginline(page.lede)}</p>}</PageHead>
      {lesson && <nav aria-label="On this page" className="-mt-6"><a href="#look-up" className="chip w-fit">To look up and practise</a></nav>}
      <EasyStart {...easy} />
      {lesson && <Lesson nodes={lesson} id={page.id} visual={(_, n) => <BlockView b={chart(n)} seed={page.id} />} />}
      {lesson && <div id="look-up" className="rule grid scroll-mt-24 gap-2"><h2 className="t-h2">To look up and practise</h2><p className="lede">Come back to this part as often as you like.</p></div>}
      {sections.map((s, i) => (
        <section key={i} className="flex flex-col gap-4" aria-label={s.title || s.tag}>
          {(s.title || s.tag) && (
            <div className="flex flex-col gap-1">
              {s.tag && <span className="t-eyebrow">{s.tag}</span>}
              {s.title && !onlyQs(s) && <h2 className="t-h2">{s.title}</h2>}
            </div>
          )}
          {s.blocks.map((b, k) => <BlockView key={k} b={b} seed={`${page.id}:${i}:${k}`} />)}
          {s.links && s.links.length > 0 && (
            <ul className="rows text-base leading-relaxed">
              {s.links.map((l) => (
                <li key={l.title + l.url} className="grid gap-1 py-4">
                  {l.url
                    ? <a href={l.url} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 font-semibold hover:text-accent">{l.title}<ArrowSquareOut size={12} aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
                    : <span className="font-semibold">{ginline(l.title)}</span>}
                  {l.note && <span className="text-muted">{ginline(l.note)}</span>}
                </li>
              ))}
            </ul>
          )}
          {s.questions && s.questions.length > 0 && <Questions moduleId={page.id} questions={s.questions} title={onlyQs(s) && s.title ? s.title : "Check yourself"} />}
        </section>
      ))}
    </div>
  );
}
