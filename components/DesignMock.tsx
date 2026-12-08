"use client";
// Timed design round: one prompt, 45 minutes in six phases, notes that are not saved, then the chapter's 7 steps and a 5-item self-check.
// The running round lives in localStorage, so a reload keeps it.
import { useEffect, useState } from "react";
import { Check, Timer } from "@phosphor-icons/react";
import { PracticeTabs } from "@/components/PracticeTabs";
import { StepList } from "@/components/other/OtherView";
import { Rich } from "@/components/other/Rich";
import { Card, Skeleton } from "@/components/ui";
import { fmtDay, parse } from "@/lib/logic";
import { usePatterns } from "@/lib/patternStore";
import { clock, DESIGN_MINUTES, DESIGN_PHASES, mockLeft, mockPhase } from "@/lib/practice";
import type { Step } from "@/lib/other/types";

const LS = "dsa-dmock-v1", MINUTES = DESIGN_MINUTES;
const CHECK = ["Clarified scale", "Gave numbers", "Traced one request", "Two options in the deep dive", "Named failure modes"];
type Prompt = { id: string; title: string; ask: string; steps: Step[] };
type Round = { id: string; start: number };
const save = (r: Round | null) => { try { if (r) localStorage.setItem(LS, JSON.stringify(r)); else localStorage.removeItem(LS); } catch {} };

export function DesignMock({ prompts }: { prompts: Prompt[] }) {
  const { ready, done, toggle: record } = usePatterns();
  const [round, setRound] = useState<Round | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [time, setTime] = useState(0);
  const [over, setOver] = useState(false);
  const [sure, setSure] = useState(false);
  const [notes, setNotes] = useState("");
  const [ticks, setTicks] = useState<string[]>([]);

  useEffect(() => {
    try { const r = JSON.parse(localStorage.getItem(LS) || "null") as Round | null; if (r?.id && prompts.some((p) => p.id === r.id)) { setRound(r); setOver(!mockLeft(r.start, Date.now(), MINUTES)); } } catch {}
    setTime(Date.now()); setLoaded(true);
  }, [prompts]);
  useEffect(() => {
    if (!round || over) return;
    const tick = () => { const t = Date.now(); setTime(t); if (!mockLeft(round.start, t, MINUTES)) setOver(true); };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [round, over]);

  if (!ready || !loaded) return <><PracticeTabs /><Skeleton className="h-72" /></>;

  const start = () => { const r = { id: prompts[Math.floor(Math.random() * prompts.length)].id, start: Date.now() }; save(r); setTime(r.start); setRound(r); setOver(false); setNotes(""); setTicks([]); setSure(false); };
  const again = () => { save(null); setRound(null); };
  const prompt = prompts.find((p) => p.id === round?.id);

  if (!round || !prompt) {
    const past = Object.entries(done).filter(([k]) => k.startsWith("dmock:")).sort((a, b) => +b[0].slice(6) - +a[0].slice(6)).slice(0, 5);
    return (
      <><PracticeTabs />
        <div className="flex flex-col gap-6">
          <Card title="Sit a design round" sub={`One prompt, ${MINUTES} minutes, six phases, no answer until the end.`}>
            <p className="text-sm leading-relaxed">You get a system to design, picked from the campus core chapters. Think out loud as you would in the room and jot notes below. When time is up, the chapter's 7 steps open so you can compare, then score yourself on five habits.</p>
            {prompts.length ? <button type="button" className="btn btn-primary mt-4" onClick={start}><Timer size={16} aria-hidden />Start the clock</button>
              : <p className="empty">No design prompts are available yet.</p>}
          </Card>
          {past.length > 0 && (
            <Card title="Past rounds">
              <ul className="flex flex-col gap-2">
                {past.map(([k, v]) => <li key={k} className="flex justify-between gap-4 text-sm"><span>{fmtDay(parse(v.d), true)}</span><span className="num text-muted"><span className="font-semibold text-ink">{v.s ?? 0}</span> of {v.n ?? CHECK.length} habits</span></li>)}
              </ul>
            </Card>
          )}
        </div>
      </>
    );
  }

  const saved = !!done[`dmock:${round.start}`];
  if (over) {
    const finish = () => { record(`dmock:${round.start}`, true, { s: ticks.length, n: CHECK.length }); again(); };
    return (
      <><PracticeTabs />
        <div className="flex flex-col gap-6">
          <Card title={`Round over: ${prompt.title}`} sub="Compare with the chapter's steps, then score yourself.">
            <Rich text={prompt.ask} />
            <fieldset className="mt-4 flex flex-col gap-2">
              <legend className="t-h3 mb-2">Self-check</legend>
              {CHECK.map((c) => { const on = ticks.includes(c); return (
                <button key={c} type="button" className={`btn justify-start ${on ? "btn-primary" : ""}`} aria-pressed={on} onClick={() => setTicks(on ? ticks.filter((x) => x !== c) : [...ticks, c])}><Check size={14} weight="bold" aria-hidden />{c}</button>
              ); })}
            </fieldset>
            <p className="num mt-3 text-sm text-muted">{ticks.length} of {CHECK.length}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={finish} disabled={saved}>Save and finish</button>
              <button type="button" className="btn btn-ghost" onClick={again}>Discard</button>
            </div>
          </Card>
          <Card title="Your notes"><p className="whitespace-pre-wrap text-sm">{notes || "You wrote no notes."}</p></Card>
          <StepList steps={prompt.steps} />
        </div>
      </>
    );
  }

  const left = mockLeft(round.start, time, MINUTES), phase = mockPhase(time - round.start);
  return (
    <><PracticeTabs />
      <div className="flex flex-col gap-6">
        <Card title={prompt.title} sub="Answers stay hidden until the round ends."
          aside={<p className="num text-3xl font-semibold" role="timer" aria-label={`${Math.ceil(left / 60000)} minutes left`}>{clock(left)}</p>}>
          <Rich text={prompt.ask} />
          <ol className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0" aria-label="Phases">
            {DESIGN_PHASES.map(([name, m], i) => <li key={name} className={`chip max-w-none ${i === phase ? "chip-accent" : ""}`} aria-current={i === phase ? "step" : undefined}>{name} <span className="num opacity-80">{m}m</span></li>)}
          </ol>
          <label htmlFor="dmock-notes" className="t-h3 mt-4 block">Notes (not saved)</label>
          <textarea id="dmock-notes" className="field mt-2 min-h-48 w-full" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            {sure ? <>
              <p className="text-sm">End the round now?</p>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setOver(true)}>End round</button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setSure(false)}>Keep going</button>
            </> : <button type="button" className="btn btn-sm" onClick={() => setSure(true)}>End round</button>}
          </div>
        </Card>
      </div>
    </>
  );
}
