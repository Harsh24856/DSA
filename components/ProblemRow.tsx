"use client";
import { useState } from "react";
import { TickBurst } from "./TickBurst";
import { peeked, SolveButton, solveTarget } from "./SolvePanel";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwise, ArrowUpRight, Check } from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { HOW, level, title, url, type How } from "@/lib/logic";
import { P } from "@/lib/problems";
import { Seg } from "./ui";

type Props = { i: number; side?: string; compact?: boolean; revisit?: boolean };

export function ProblemRow({ i, side, compact, revisit }: Props) {
  const { state, toggle, setHow, setNote, revisitResult, say } = useStore();
  const [showTopic, setShowTopic] = useState(false);
  const [burst, setBurst] = useState(0);
  const reduce = useReducedMotion();
  const d = state.done[i];
  const checked = revisit ? false : !!d;
  const name = title(i);

  return (
    <motion.div layout={!reduce} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}
      className="group border-t border-line py-3 first:border-t-0">
      <div className="flex items-start gap-3">
        {!revisit && <button type="button" role="checkbox" aria-checked={checked} aria-label={(checked ? "Untick " : "Tick ") + name}
          onClick={() => { if (!checked) setBurst((b) => b + 1); toggle(i, !checked, peeked.get(i)); }}
          className="tick mt-[5px]">
          {burst > 0 && <TickBurst key={burst} />}
          <AnimatePresence>
            {checked && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.15 }}>
                <Check size={14} weight="bold" aria-hidden />
              </motion.span>
            )}
          </AnimatePresence>
        </button>}

        {/* one line on wide screens; on a phone the facts drop under the title */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 md:flex-nowrap">
          <a href={url(i)} target="_blank" rel="noopener"
            className={`flex min-h-[30px] min-w-0 basis-full items-center gap-1 font-medium underline-offset-4 transition-colors hover:text-accent md:flex-1 md:basis-0 ${checked ? "text-muted line-through decoration-line-strong" : ""}`}>
            <span className="truncate">{name}</span><ArrowUpRight size={14} className="shrink-0 text-muted opacity-0 transition group-hover:opacity-100 max-md:opacity-60" aria-hidden />
          </a>
          {showTopic ? <span className="truncate text-sm text-muted md:max-w-44">{P[i][5]}</span> : (
            <button type="button" onClick={() => setShowTopic(true)} className="cursor-pointer text-sm text-muted underline decoration-dotted decoration-line-strong underline-offset-4 transition-colors hover:text-ink">show topic</button>
          )}
          <span className={`pill lv-${level(i)} md:w-[60px]`}>{P[i][3]}</span>
          {side && <span className="num whitespace-nowrap text-sm text-muted md:w-28">{side}</span>}
          <SolveButton short className="max-md:ml-auto" t={{ ...solveTarget(i), again: revisit }} />
        </div>
      </div>

      {revisit && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {d?.n && <p className="basis-full text-sm text-muted">Your insight: {d.n}</p>}
          <button type="button" className="btn btn-sm" aria-label={`Solved it without help: ${name}`} onClick={() => { revisitResult(i, true); say("Revisit saved."); }}><Check size={14} weight="bold" aria-hidden />Solved it</button>
          <button type="button" className="btn btn-sm btn-ghost" aria-label={`Needed help: ${name}`} onClick={() => { revisitResult(i, false); say("It comes back in 3 days."); }}><ArrowCounterClockwise size={14} aria-hidden />Needed help</button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {d && !compact && !revisit && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 pt-2 md:pl-8">
              <Seg<How> label="How you solved it" value={d.h || "s"} onChange={(k) => setHow(i, k)} options={(Object.keys(HOW) as How[]).map((k) => [k, HOW[k]] as const)} />
              <input className="field field-sm flex-1 basis-52" defaultValue={d.n || ""} placeholder="Key insight in one line" aria-label={"Key insight for " + name}
                onBlur={(e) => { if (e.target.value !== (d.n || "")) setNote(i, e.target.value); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
