"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft } from "@phosphor-icons/react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

// Initial states never branch on useReducedMotion: it is null on the server, so the branch causes a hydration
// mismatch. MotionConfig reducedMotion="user" in Shell skips the transforms and keeps the short fades.

/** A panel with a heading row. Fades in on mount (feedback that new content arrived). Not whileInView: a panel taller than
 *  the viewport never reaches the visibility threshold, so it stayed invisible until scrolled.
 *  `plain` drops the frame: a titled part of the page, for lists and for asides. */
export function Card({ title, sub, aside, children, className = "", delay = 0, plain }: { title: string; sub?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string; delay?: number; plain?: boolean }) {
  const id = "h-" + title.toLowerCase().replace(/\W+/g, "-");
  return (
    <motion.section aria-labelledby={id} className={`${plain ? "min-w-0" : "card p-4 sm:p-6"} ${className}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay, ease: [0.22, 1, 0.36, 1] }}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className={plain ? "t-h3" : "t-h2"}>{title}</h2>
          {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
        </div>
        {aside}
      </div>
      {children}
    </motion.section>
  );
}

/** Number that counts up to its value, so changes read as change. */
export function Count({ value, className = "" }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    // prev tracks what is on screen, so an interrupted count resumes from where it stopped
    if (reduce || prev.current === value) { el.textContent = String(value); prev.current = value; return; }
    const c = animate(prev.current, value, { duration: 0.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { prev.current = v; el.textContent = String(Math.round(v)); }, onComplete: () => { prev.current = value; } });
    return () => c.stop();
  }, [value, inView, reduce]);
  return <span ref={ref} className={`num ${className}`}>0</span>;
}

export function Bar({ value, max, className = "" }: { value: number; max: number; className?: string }) {
  return (
    <div className={`h-1 overflow-hidden rounded-full bg-line ${className}`}>
      <motion.div className="h-full origin-left rounded-full bg-accent" initial={{ scaleX: 0 }}
        animate={{ scaleX: max ? value / max : 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

/** Segmented control (.seg). Used for chart ranges, how a problem was solved, and light/dark. */
export function Seg<T extends string>({ value, options, onChange, label, className = "" }: { value: T; options: readonly (readonly [T, string])[]; onChange(v: T): void; label: string; className?: string }) {
  return (
    <div className={`seg ${className}`} role="group" aria-label={label}>
      {options.map(([k, l]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

/** Key numbers side by side in one frame. */
export function Stats({ label, children, className = "grid-cols-2 xl:grid-cols-4" }: { label: string; children: ReactNode; className?: string }) {
  return <section aria-label={label} className={`stats ${className}`}>{children}</section>;
}
/** One key number inside Stats: label, number, one-line note. */
export function Stat({ label, children, note }: { label: string; children: ReactNode; note?: ReactNode }) {
  return (
    <div className="stat">
      <p className="text-sm text-muted">{label}</p>
      <p className="num mt-1 flex min-w-0 flex-wrap items-baseline gap-x-1 text-2xl font-semibold tracking-tight">{children}</p>
      {note && <div className="mt-1 text-xs text-muted">{note}</div>}
    </div>
  );
}

/** Page title for pages the shell does not title itself: a way back, the title, and what you can do here. */
export function PageHead({ back, title, aside, children }: { back?: [string, string]; title: ReactNode; aside?: ReactNode; children?: ReactNode }) {
  return (
    <header className="grid gap-2">
      {back && <Link href={back[0]} className="back mb-2"><ArrowLeft size={14} aria-hidden />{back[1]}</Link>}
      {/* phones read title, text, then the action; from sm the action sits beside the title */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <h1 className="t-title">{title}</h1>
        {aside && <div className="min-w-0 max-sm:order-last max-sm:mt-2">{aside}</div>}
        {children && <div className="grid min-w-0 gap-2 sm:col-span-2">{children}</div>}
      </div>
    </header>
  );
}

/** One stage or part of a list: its name on the left, its rows on the right (stacked on narrow screens). */
export function Group({ title, note, aside, id, as: H = "h2", children }: { title: ReactNode; note?: ReactNode; aside?: ReactNode; id?: string; as?: "h2" | "h3"; children: ReactNode }) {
  return (
    <section id={id} className="grid gap-x-10 gap-y-4 lg:grid-cols-[216px_minmax(0,1fr)]">
      <div className="min-w-0 lg:pt-3">
        <H className="t-h3">{title}</H>
        {note && <p className="mt-1 max-w-[62ch] text-sm text-muted">{note}</p>}
        {aside && <div className="mt-3 max-w-60">{aside}</div>}
      </div>
      <ul className="rows min-w-0">{children}</ul>
    </section>
  );
}

/** A row that opens something: a mark (icon or number), its name, a line about it, small facts, and how far along you are.
 *  `before` sits outside the link (a tick button). */
export function RowLink({ href, mark, title, note, tags, progress, before, label }: { href: string; mark?: ReactNode; title: ReactNode; note?: ReactNode; tags?: ReactNode; progress?: [done: number, of: number, unit?: string]; before?: ReactNode; label?: string }) {
  return (
    <li className="flex items-stretch">
      {before && <div className="flex shrink-0 items-start pt-1.5">{before}</div>}
      <Link href={href} aria-label={label} className="row min-w-0 flex-1 flex-wrap items-start gap-y-3">
        {mark != null && <span className="num mt-0.5 grid w-6 shrink-0 place-items-center text-sm text-muted" aria-hidden>{mark}</span>}
        <span className="min-w-0 flex-1 basis-52">
          <span className="block font-medium">{title}</span>
          {note && <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{note}</span>}
          {tags && <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">{tags}</span>}
        </span>
        {progress && (
          <span className={`w-full shrink-0 sm:w-32 ${mark != null ? "max-sm:pl-10" : ""}`}>
            <span className="num mb-2 block text-sm text-muted">{progress[0]} / {progress[1]}{progress[2] && ` ${progress[2]}`}</span>
            <Bar value={progress[0]} max={progress[1]} />
          </span>
        )}
      </Link>
    </li>
  );
}
