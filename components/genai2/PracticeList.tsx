"use client";
// NeetCode ML practice: one row per problem (tick, title, level, link), used on module pages and on /genai/practice.
import Link from "next/link";
import { ArrowSquareOut, Check } from "@phosphor-icons/react";
import { entry } from "@/lib/genai2/core";
import { NC_GROUPS, NEETCODE, ncKey } from "@/lib/genai2/practice";
import type { NcProblem } from "@/lib/genai2/practice";
import { usePatterns } from "@/lib/patternStore";
import { Bar, Group, PageHead } from "@/components/ui";

export const ncDoneCount = (done: Record<string, unknown>) => NEETCODE.filter((p) => done[ncKey(p.id)]).length;

export function NcRow({ p, showModule = false, plain = false }: { p: NcProblem; showModule?: boolean; plain?: boolean }) {
  const { done, toggle } = usePatterns();
  const on = !!done[ncKey(p.id)];
  const mod = showModule ? entry(p.module) : undefined;
  return (
    <li className="flex max-w-none flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2">
      <button type="button" onClick={() => toggle(ncKey(p.id), !on)} aria-pressed={on} aria-label={`Mark ${p.title} done`} className="tick" data-on={on || undefined}>
        {on && <Check size={12} weight="bold" aria-hidden />}
      </button>
      <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 flex-1 basis-40 items-center gap-1 font-medium hover:text-accent">
        <span className="min-w-0">{showModule || plain ? p.title : "Open in NeetCode: " + p.title}</span><ArrowSquareOut size={12} className="shrink-0" aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
      </a>
      <span className={`pill lv-${p.level} capitalize`}>{p.level}</span>
      {mod && <Link href={`/genai/${mod.id}`} className="text-sm text-muted hover:text-accent sm:w-56">{mod.title}</Link>}
    </li>
  );
}

export function ModulePractice({ id }: { id: string }) {
  const main = NEETCODE.filter((p) => p.module === id), also = NEETCODE.filter((p) => p.also?.includes(id));
  if (!main.length && !also.length) return null;
  return (
    <section className="rule flex flex-col gap-3" aria-labelledby="gn-title">
      <h2 id="gn-title" className="t-h2">Now solve it on NeetCode</h2>
      {main.length > 0 && <p className="m-0 text-sm text-muted">Tick a problem once you solve it; your ticks show on the course home.</p>}
      {main.length > 0 && <ul className="rows">{main.map((p) => <NcRow key={p.id} p={p} />)}</ul>}
      {also.length > 0 && <>
        <h3 className="t-h3">Also useful</h3>
        <ul className="rows">{also.map((p) => <NcRow key={p.id} p={p} showModule />)}</ul>
      </>}
    </section>
  );
}

export function PracticePage() {
  const { done } = usePatterns();
  return (
    <div className="flex flex-col gap-12">
      <PageHead back={["/genai", "Gen AI"]} title="Practice on NeetCode">
        <p className="lede">{NEETCODE.length} machine learning problems, grouped as on NeetCode, each linked to the module that teaches it. {ncDoneCount(done)} done.</p>
      </PageHead>
      {NC_GROUPS.map((g) => {
        const ps = NEETCODE.filter((p) => p.group === g), n = ps.filter((p) => done[ncKey(p.id)]).length;
        return <Group key={g} title={g} aside={<><p className="num mb-2 text-sm text-muted">{n} / {ps.length} solved</p><Bar value={n} max={ps.length} /></>}>{ps.map((p) => <NcRow key={p.id} p={p} showModule />)}</Group>;
      })}
    </div>
  );
}
