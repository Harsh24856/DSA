"use client";
// The one player behind every moving picture on the site: a title, a stage, a caption, and Back / Play / Next with a
// scrubber. A stage is a function of the step and the width it has, so it is drawn at its real size and never shrunk.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as RKey, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowCounterClockwise, CaretLeft, CaretRight, Check, Pause, Play, X } from "@phosphor-icons/react";
import { nextStepOptions } from "@/lib/practice";

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** Long enough to read the caption: about 24 characters a second, between 1.6 and 7 seconds. */
const readingTime = (s: string) => Math.max(1600, Math.min(7000, 900 + s.length * 42));

export type Legend = [swatch: string, meaning: string][];
type Props = {
  title: string;
  notes: string[];
  /** The bold opening of each caption, such as "App to cache". */
  heads?: (string | undefined)[];
  /** Colour of each caption's edge, for steps that go wrong or right. */
  edges?: (string | undefined)[];
  legend?: Legend;
  children: (step: number, width: number) => ReactNode;
  /** Controls that belong to the picture, such as "try your own input". */
  input?: ReactNode;
  /** Arrow keys and space work anywhere on the page, for a player inside a sheet. */
  keys?: boolean;
  autoplay?: boolean;
  /** Offer "Predict next step". */
  predict?: boolean;
  /** When the picture is recomputed, stay on the same step instead of starting again. */
  keep?: boolean;
  className?: string;
};

export function Player({ title, notes, heads, edges, legend, children, input, keys, autoplay, predict: canPredict, keep, className = "" }: Props) {
  const n = notes.length, id = notes.join("\n");
  const [at, setStep] = useState(0), step = Math.min(at, n - 1);
  const [playing, setPlaying] = useState(false);
  // Predict mode: say what the next step is before you can move to it. Answers are kept per step, so going back does not re-score
  const [predict, setPredict] = useState(false);
  const [picks, setPicks] = useState<Record<number, string>>({});
  const asked = useRef<Record<number, ReturnType<typeof nextStepOptions>>>({});
  const offer = !!canPredict && !autoplay && notes.some((_, k) => nextStepOptions(notes, k));

  useEffect(() => { if (!keep) setStep(0); setPlaying(!!autoplay && !matchMedia("(prefers-reduced-motion: reduce)").matches); setPredict(false); setPicks({}); asked.current = {}; }, [id, autoplay, keep]);
  useEffect(() => {
    if (!playing) return;
    if (step >= n - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setStep(step + 1), readingTime(notes[step]));
    return () => clearTimeout(t);
  }, [playing, step, n, notes]);

  const q = predict && step < n - 1 ? (asked.current[step] ??= nextStepOptions(notes, step)) : null;
  const picked = picks[step], stuck = !!q && picked === undefined;   // the next step stays hidden until this one is answered
  const right = Object.entries(picks).filter(([k, v]) => v === notes[+k + 1]).length, tried = Object.keys(picks).length;
  const go = (s: number) => { setPlaying(false); setStep(Math.max(0, Math.min(n - 1, s))); };
  const next = () => { if (!stuck) go(step + 1); };
  const play = () => { if (step >= n - 1) setStep(0); setPlaying((p) => !p); };
  const onKey = useRef((_: KeyboardEvent | RKey) => {});
  onKey.current = (e) => {
    const el = e.target as HTMLElement;
    if (el.closest("input, select, textarea") || (e.key === " " && el.closest("button, a"))) return;
    if (e.key === "ArrowRight") next(); else if (e.key === "ArrowLeft") go(step - 1); else if (e.key === " ") { if (!predict) play(); } else return;
    e.preventDefault();
  };
  useEffect(() => {
    if (!keys) return;
    const h = (e: KeyboardEvent) => onKey.current(e);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [keys]);

  // the stage is measured before it is painted, and only ever grows, so the buttons under it stay where they are
  const [w, setW] = useState(640), [tall, setTall] = useState(0);
  const stage = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const measure = useCallback(() => {
    const s = stage.current; if (!s) return;
    const c = getComputedStyle(s);
    setW(Math.floor(s.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)));
    setTall((t) => Math.max(t, inner.current?.offsetHeight ?? 0));
  }, []);
  useLayout(() => { setTall(0); measure(); }, [title, measure]);
  useLayout(measure, [step, measure]);
  // a picture wider than the screen follows the part being looked at
  useEffect(() => {
    const now = inner.current?.querySelector("[data-now]"), box = now?.closest(".overflow-x-auto, .viz-stage");
    if (!now || !box || box.scrollWidth <= box.clientWidth + 1) return;
    const a = now.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.scrollTo({ left: box.scrollLeft + a.left + a.width / 2 - b.left - b.width / 2, behavior: "smooth" });
  }, [step, id]);
  useEffect(() => {
    let was = 0;
    const ro = new ResizeObserver(([e]) => { const x = Math.round(e.contentRect.width); if (x !== was) { was = x; setTall(0); measure(); } });
    ro.observe(stage.current!); return () => ro.disconnect();
  }, [measure]);

  const longest = notes.reduce((a, s, i) => { const t = (heads?.[i] ? heads[i] + ". " : "") + s; return t.length > a.length ? t : a; }, "");
  return (
    <figure className={`viz ${className}`} tabIndex={0} role="group" aria-label={`${title}. ${n} steps. Use the arrow keys to move through them.`} onKeyDown={keys ? undefined : (e) => onKey.current(e)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <figcaption className="t-h3 min-w-0">{title}</figcaption>
        {input}
      </div>
      <div ref={stage} className="viz-stage" style={{ minHeight: tall ? tall + 48 : undefined }}>
        <div ref={inner} className="viz-inner">{children(step, w)}</div>
      </div>
      {legend && legend.length > 1 && (
        <ul className="viz-legend" aria-label="What the colours mean">{legend.map(([c, t]) => <li key={t}><i style={{ background: c }} aria-hidden />{t}</li>)}</ul>
      )}
      {/* the longest caption, unseen, holds the space */}
      <div className="viz-note" style={{ borderColor: edges?.[step] }}>
        <p className="invisible" aria-hidden>{longest}</p>
        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={`${step}${notes[step]}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
              {heads?.[step] && <b>{heads[step]}. </b>}{notes[step]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      {q && (
        <div className="grid gap-2 rounded-tile bg-surface-2 p-4">
          <p className="font-semibold">What happens next?</p>
          {q.options.map((o) => {
            const isRight = picked !== undefined && o === q.answer, isWrong = picked === o && !isRight;
            return (
              <button key={o} type="button" aria-pressed={picked === o} onClick={() => { if (picked === undefined) setPicks((p) => ({ ...p, [step]: o })); }}
                className={`btn h-auto justify-start gap-2 bg-card py-2 text-left font-normal whitespace-normal ${isRight ? "border-2 border-easy" : isWrong ? "border-2 border-hard" : ""}`}>
                {isRight && <Check size={14} weight="bold" className="shrink-0" aria-hidden />}{isWrong && <X size={14} weight="bold" className="shrink-0" aria-hidden />}<span>{o}</span>
              </button>
            );
          })}
          {picked !== undefined && (
            <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
              <p className="text-sm">{picked === q.answer ? "Right." : "Not this one. The right step is marked."} <span className="num text-muted">{right} of {tried} so far</span></p>
              <button type="button" className="btn btn-sm btn-primary" onClick={next}>Next step<CaretRight size={14} aria-hidden /></button>
            </div>
          )}
        </div>
      )}
      <div className="viz-bar">
        <div className="flex gap-2">
          <button type="button" className="btn btn-icon" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step"><CaretLeft size={18} aria-hidden /></button>
          <button type="button" className="btn btn-icon" disabled={predict} onClick={play} aria-label={playing ? "Pause" : step >= n - 1 ? "Replay" : "Play all"}>
            {playing ? <Pause size={16} weight="fill" aria-hidden /> : step >= n - 1 ? <ArrowCounterClockwise size={18} aria-hidden /> : <Play size={16} weight="fill" aria-hidden />}
          </button>
          <button type="button" className="btn btn-primary" onClick={next} disabled={step >= n - 1 || stuck} aria-label="Next step">Next<CaretRight size={16} weight="bold" aria-hidden /></button>
        </div>
        <input type="range" className="viz-scrub" min={0} max={n - 1} value={step} disabled={predict} onChange={(e) => go(+e.target.value)} aria-label="Step" aria-valuetext={`Step ${step + 1} of ${n}`} style={{ "--at": `${n > 1 ? (step / (n - 1)) * 100 : 100}%` } as React.CSSProperties} />
        <span className="viz-count num">{step + 1} of {n}</span>
        {offer && <button type="button" className="chip" aria-pressed={predict} onClick={() => { setPlaying(false); setPredict((p) => !p); }}>Predict next step</button>}
      </div>
    </figure>
  );
}
