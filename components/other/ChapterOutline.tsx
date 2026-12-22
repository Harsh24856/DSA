"use client";
// The whole subject as a list beside a chapter (CS core and System Design): every part and chapter with its done tick,
// always open, the current chapter marked. A sticky sidebar from lg; an Outline drawer on phones.
import Link from "next/link";
import { Check } from "@phosphor-icons/react";
import { chapterKey, partsOf, type SubjectMeta } from "@/lib/other";
import { usePatterns } from "@/lib/patternStore";

export function ChapterOutline({ subject, current }: { subject: SubjectMeta; current: string }) {
  const { done } = usePatterns();
  const parts = partsOf(subject.chapters, subject.parts);
  return (
    <nav aria-label={`${subject.name} chapters`} className="grid gap-5">
      {parts.map((p) => {
        const n = p.chapters.filter((c) => done[chapterKey(subject.id, c.id)]).length;
        return (
          <div key={p.title || "all"} className="grid gap-1">
            {p.title && <p className="m-0 flex items-baseline justify-between gap-2 px-2 text-sm font-semibold text-ink"><span className="min-w-0">{p.title}</span>{n > 0 && <span className="num shrink-0 font-normal text-muted">{n} of {p.chapters.length}</span>}</p>}
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {p.chapters.map((c) => {
                const ok = !!done[chapterKey(subject.id, c.id)], cur = c.id === current;
                return (
                  <li key={c.id} className="max-w-none">
                    <Link href={`/other/${subject.id}/${c.id}`} aria-current={cur ? "page" : undefined}
                      className={`flex items-start gap-2 rounded-control px-2 py-1.5 text-sm leading-snug no-underline transition-colors hover:bg-surface-2 ${cur ? "bg-accent-soft font-medium text-ink" : "text-muted hover:text-ink"}`}>
                      <span className="tick pointer-events-none mt-0.5 size-4 shrink-0" data-on={ok || undefined} aria-hidden>{ok && <Check size={10} weight="bold" />}</span>
                      <span className="min-w-0">{c.title}<span className="sr-only">{ok ? " (done)" : ""}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
