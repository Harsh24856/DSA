"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, CheckCircle, Plus } from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { addDays, isWeekend, level, parse, perDay, queue, revisitsDue, streak, title, todayPlan, TRACK, TRACKS, trackTotals, upcoming, url, weekStart, windowInfo, ymd } from "@/lib/logic";
import type { Track } from "@/lib/problems";
import { P } from "@/lib/problems";

import { ProblemRow } from "@/components/ProblemRow";
import { peeked, SolveButton, solveTarget } from "@/components/SolvePanel";
import { SeasonRuler, WeekBars } from "@/components/charts";
import { Bar, Card, Count, Skeleton, Stat } from "@/components/ui";

const REV_SHOWN = 8;

export default function Today() {
  const { ready, state, now } = useStore();
  const [extra, setExtra] = useState<Record<Track, number>>({ L: 0, S: 0, C: 0 });
  const [allRev, setAllRev] = useState(false);
  if (!ready) return <TodaySkeleton />;

  const t = ymd(now);
  const plan = todayPlan(state, now);
  const left = plan.main.filter((i) => !state.done[i]).length;
  const next = plan.main.find((i) => !state.done[i]);
  const rev = revisitsDue(state, now);
  const days = perDay(state);
  const solvedToday = days.get(t) || 0;
  const total = Object.keys(state.done).length;
  const st = streak(state, now);
  // "Add a problem" pulls the next unsolved ones of that track forward, the same way solving extra does
  // (extras already solved today count toward what was added, so ticking one does not pull in another)
  const nextUp = TRACKS.flatMap((tr) => {
    const solved = plan.extraDone.filter((i) => P[i][0] === tr).length;
    return queue(state, tr).filter((i) => !plan.main.includes(i)).slice(0, Math.max(0, extra[tr] - solved));
  });
  const extraIds = [...plan.extraDone, ...nextUp.filter((i) => !plan.extraDone.includes(i))];
  const q = plan.quota;
  const summary = TRACKS.filter((tr) => q[tr] > 0).map((tr) => `${q[tr]} ${TRACK[tr]}`).join(" + ");
  const ws = weekStart(now);
  const week = Array.from({ length: 7 }, (_, k) => {
    const d = addDays(ws, k);
    return { day: d.toLocaleDateString(undefined, { weekday: "short" }), solved: days.get(ymd(d)) || 0, today: ymd(d) === t };
  });
  const weekTotal = week.reduce((a, b) => a + b.solved, 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="stats">
        <section className="grid grid-cols-2 gap-px xl:grid-cols-4" aria-label="Key numbers">
          <Stat label="Today" note={left ? `${left} left in today's plan` : "Today's plan is done"}><Count value={plan.main.length - left} /><Unit>of {plan.main.length}</Unit></Stat>
          <Stat label="Streak" note={st ? "Keep it going today" : "Solve one to start"}><Count value={st} /><Unit>{st === 1 ? "day" : "days"}</Unit></Stat>
          <Stat label="Solved" note={`${solvedToday} today, ${weekTotal} this week`}><Count value={total} /><Unit>of {P.length}</Unit></Stat>
          <Stat label="Revisits due" note={rev.length ? "Re-solve without looking" : "Nothing due"}><Count value={rev.length} /></Stat>
        </section>
        <section className="stat" aria-label="Your season"><SeasonRuler days={days} now={now} start={parse(state.quota.start)} end={parse(state.quota.placement)} /></section>
      </div>

      <div className="grid gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col gap-10">
          {next !== undefined && <NextUp i={next} />}
          <Card plain title="Do these today" sub={(isWeekend(now) ? "Weekend plan: " : "Weekday plan: ") + summary}>
            <div className="flex flex-col gap-8">
              {TRACKS.map((tr) => {
                const ids = plan.byTrack[tr], extras = extraIds.filter((i) => P[i][0] === tr);
                const dn = ids.filter((i) => state.done[i]).length;
                const w = windowInfo(state, now, tr, ids);
                return (
                  <section key={tr} aria-labelledby={"tr-" + tr}>
                    <div className="flex flex-wrap items-baseline gap-x-3 rounded-control bg-surface-2 px-3 py-2">
                      <h3 id={"tr-" + tr} className="text-sm font-semibold">{TRACK[tr]}</h3>
                      {ids.length > 0 && <span className="num text-sm text-muted">{w.from === w.to ? `#${w.from}` : `#${w.from} to ${w.to}`} of {w.total}</span>}
                      {w.carried > 0 && <span className="num text-sm text-medium">{w.carried} carried over</span>}
                      {ids.length > 0 && <span className="num ml-auto text-sm text-muted">{dn} of {ids.length} done</span>}
                    </div>
                    {ids.length === 0 && extras.length === 0 ? (
                      <p className="px-3 py-3 text-sm text-muted">{q[tr] === 0 ? (tr === "C" ? "Codeforces is on Saturday and Sunday, 2 a day." : "Nothing planned today.") : "Every problem in this list is solved."}</p>
                    ) : (
                      <div className="px-3">
                        {ids.map((i) => <ProblemRow key={i} i={i} />)}
                        {extras.map((i) => <ProblemRow key={i} i={i} side={state.done[i] ? "extra" : "from tomorrow"} />)}
                      </div>
                    )}
                    {queue(state, tr).some((i) => !plan.main.includes(i)) && (
                      <button className="btn btn-sm btn-ghost ml-0.5" type="button" onClick={() => setExtra((e) => ({ ...e, [tr]: e[tr] + 1 }))}>
                        <Plus size={14} aria-hidden />{extra[tr] ? `Add another ${TRACK[tr]}` : `Add a ${TRACK[tr]} problem`}
                      </button>
                    )}
                  </section>
                );
              })}
            </div>
            {plan.main.length > 0 && left === 0 && (
              <p className="callout mt-6 flex items-center gap-2 text-sm font-medium text-accent">
                <CheckCircle size={18} weight="fill" aria-hidden />Today&apos;s plan is done. Anything extra moves tomorrow&apos;s problems up.
              </p>
            )}
          </Card>

          {rev.length > 0 && (
            <Card plain title="Revisit" sub="Re-solve these without looking, then say how it went. Needing help brings it back sooner.">
              <div className="border-t border-line px-3">
                {rev.slice(0, allRev ? undefined : REV_SHOWN).map(({ i, r, solo }) => <ProblemRow key={i} i={i} revisit side={solo ? "check-in" : `revisit ${r + 1} of 3`} />)}
              </div>
              {rev.length > REV_SHOWN && <button type="button" className="btn btn-sm mt-2" aria-expanded={allRev} onClick={() => setAllRev((v) => !v)}>{allRev ? "Show fewer" : `Show all ${rev.length}`}</button>}
            </Card>
          )}
        </div>

        <aside className="grid min-w-0 content-start gap-10 sm:grid-cols-2 xl:grid-cols-1" aria-label="More for today">
          <Card plain title="This week" sub={`${weekTotal} solved`}>
            <WeekBars data={week} />
          </Card>
          <Card plain title="Tracks" sub="Solved out of each list">
            <ul className="flex flex-col gap-4">
              {trackTotals(state).map((tr) => (
                <li key={tr.tr}>
                  <div className="mb-2 flex items-baseline justify-between text-sm">
                    <span>{tr.name}</span>
                    <span className="num text-muted">{tr.done} of {tr.total}</span>
                  </div>
                  <Bar value={tr.done} max={tr.total} />
                </li>
              ))}
            </ul>
          </Card>
          <Card plain title="Test yourself">
            <ul className="rows">
              <li><Link href="/drill" className="row py-3"><span className="flex-1"><span className="block font-medium">Pattern drill</span><span className="block text-sm text-muted">10 mixed questions</span></span><ArrowRight size={16} className="text-muted" aria-hidden /></Link></li>
              <li><Link href="/mock" className="row py-3"><span className="flex-1"><span className="block font-medium">Mock OA</span><span className="block text-sm text-muted">3 problems, 90 minutes</span></span><ArrowRight size={16} className="text-muted" aria-hidden /></Link></li>
            </ul>
          </Card>
          <Card plain title="Coming up" sub="Solving extra pulls these earlier.">
            <div className="flex max-h-[360px] flex-col gap-4 overflow-y-auto pr-1" tabIndex={0} role="region" aria-label="Next 7 days">
              {upcoming(state, now, plan.main).map(({ date, items }) => (
                <div key={ymd(date)}>
                  <p className="mb-1 text-sm font-medium">{date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })}</p>
                  <ul>
                    {items.map((i) => (
                      <li key={i} className="flex min-w-0 items-center justify-between gap-3 py-0.5 text-sm">
                        <a href={url(i)} target="_blank" rel="noopener" className="truncate text-muted hover:text-accent">{title(i)}</a>
                        <span className={`pill lv-${level(i)} shrink-0`}>{level(i)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

/** The one thing to do now: the first unsolved problem of today's plan. */
function NextUp({ i }: { i: number }) {
  const { toggle } = useStore();
  const name = title(i), lc = P[i][0] !== "C";
  return (
    <section aria-labelledby="next-up" className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 rounded-card bg-accent-soft p-5 sm:p-6">
      <div className="min-w-0">
        <p className="text-sm">Next up, <span className={`font-medium lv-${level(i)}`}>{P[i][3]}</span> {TRACK[P[i][0]]}</p>
        <h2 id="next-up" className="heading-5 mt-1">{name}</h2>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a href={url(i)} target="_blank" rel="noopener" className="btn btn-primary">{lc ? "Open on LeetCode" : "Open on Codeforces"}<ArrowUpRight size={16} aria-hidden /></a>
        <button type="button" className="btn" onClick={() => toggle(i, true, peeked.get(i))}><Check size={16} weight="bold" aria-hidden />Mark solved</button>
        <SolveButton t={solveTarget(i)} />
      </div>
    </section>
  );
}

const Unit = ({ children }: { children: React.ReactNode }) => <span className="text-sm font-normal text-muted">{children}</span>;

function TodaySkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-[260px] rounded-card" />
      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_280px]"><Skeleton className="h-[360px] rounded-card" /><Skeleton className="h-[360px] rounded-card" /></div>
    </div>
  );
}
