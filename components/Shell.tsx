"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BookOpen, Brain, CalendarCheck, Cards, CaretDown, ChartBar, CloudCheck, CloudSlash, Code, Cpu, GearSix, Graph, ListChecks, MagnifyingGlass, Path, PencilSimpleLine, ShareNetwork, Target, Timer, type Icon } from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { diffDays, parse } from "@/lib/logic";
import { Settings } from "./Settings";
import { SolveProvider } from "./SolvePanel";
import { LookLayer } from "./LookLayer";
import { Logo } from "./Logo";

const Landing = dynamic(() => import("./landing/Landing").then((m) => m.Landing));
const Search = dynamic(() => import("./Search").then((m) => m.Search), { ssr: false });

type Item = { href: string; label: string; icon: Icon; note: string };
type Place = { label: string; icon: Icon } & ({ href: string } | { items: Item[] });
/** The five places of the app. Learn and Practice open a short menu that says what each page is for. */
const PLACES: Place[] = [
  { label: "Today", icon: CalendarCheck, href: "/" },
  { label: "Plan", icon: Path, href: "/plan" },
  { label: "Learn", icon: BookOpen, items: [
    { href: "/patterns", label: "Patterns", icon: Graph, note: "The ideas behind every DSA question" },
    { href: "/other/design", label: "System design", icon: ShareNetwork, note: "Design rounds, from caching to chat" },
    { href: "/other", label: "CS core", icon: Cpu, note: "OS, databases, networks, OOP, aptitude" },
    { href: "/genai", label: "Gen AI", icon: Brain, note: "Build GPT, then build with LLMs" },
  ] },
  { label: "Practice", icon: PencilSimpleLine, items: [
    { href: "/problems", label: "Problems", icon: ListChecks, note: "Every question in your list" },
    { href: "/drill", label: "Pattern drill", icon: Target, note: "Name the pattern, ten at a time" },
    { href: "/mock", label: "Mock OA", icon: Timer, note: "Three problems, 90 minutes" },
    { href: "/other/revise", label: "Revision", icon: Cards, note: "One sheet per subject for the last day" },
    { href: "/syntax", label: "Syntax", icon: Code, note: "The same program in six languages" },
  ] },
  { label: "Progress", icon: ChartBar, href: "/analytics" },
];
const NAV = PLACES.flatMap((p) => "items" in p ? p.items : [{ href: p.href, label: p.label }]);
/** The page a path belongs to: the longest nav link it starts with. */
const pageOf = (path: string) => NAV.filter((n) => path === n.href || (n.href !== "/" && path.startsWith(n.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0];
// section front pages get their title from here; every other page has its own (PageHead)
const TITLES: Record<string, string> = { "/": "Today", "/plan": "Plan", "/problems": "Problems", "/analytics": "Progress", "/patterns": "Patterns", "/other": "CS core", "/genai": "Gen AI", "/drill": "Practice", "/mock": "Practice", "/syntax": "Syntax" };
// pages that stand on their own, without the app's navigation
const STANDALONE = ["/auth", "/welcome", "/privacy", "/terms"];
const isAppPath = (p: string) => p === "/" || ["/plan", "/analytics", "/patterns", "/problems", "/drill", "/mock", "/genai", "/other", "/syntax"].some((a) => p === a || p.startsWith(a + "/"));
const EASE = [0.22, 1, 0.36, 1] as const;
const SEARCH_NAV = [...NAV.filter((n) => n.href !== "/other/revise" && n.href !== "/syntax").map(({ href, label }) => ({ href, label })), { href: "/other/oa", label: "CS core OA questions" }, { href: "/syntax", label: "Syntax in six languages" }, { href: "/other/revise", label: "Last-day revision" }, { href: "/other/revise/dsa", label: "DSA cheat sheet" }];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { now, status, synced, connected, toast, ready, email, state, authChecked } = useStore();
  const [settings, setSettings] = useState(false);
  const [search, setSearch] = useState(false);
  const left = Math.max(0, diffDays(parse(state.quota.placement), now));
  const here = pageOf(path)?.href;

  useEffect(() => { setSearch(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch((s) => !s); } };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  if (STANDALONE.some((p) => path.startsWith(p)) || !isAppPath(path)) return <MotionConfig reducedMotion="user">{children}</MotionConfig>;   // includes the 404
  if (authChecked && !email) return <MotionConfig reducedMotion="user"><Landing /></MotionConfig>;   // the session ended while the app was open

  const Sync = connected && synced ? CloudCheck : CloudSlash;

  return (
    <MotionConfig reducedMotion="user">
    <SolveProvider>
    <LookLayer />
    <a href="#main" className="sr-only z-50 rounded-control bg-accent px-3 py-2 text-sm font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

    <div className="pane">
        <header className="topbar">
          <div>
            <Link href="/" aria-label="DSA Daily, today's plan" className="mr-auto flex items-center lg:mr-6"><Logo /></Link>
            <Places here={here} path={path} className="mr-auto hidden lg:flex lg:gap-1" />
            <button type="button" onClick={() => setSearch(true)} aria-label="Search questions and pages" title="Search (Ctrl or Cmd + K)" className="btn btn-ghost find">
              <MagnifyingGlass size={20} aria-hidden /><span className="flex-1 text-left max-lg:hidden">Search</span><kbd className="max-lg:hidden">⌘K</kbd>
            </button>
            <span role="status" title={email ? `${status}, ${email}` : status} className="grid size-10 place-items-center text-muted"><Sync size={20} aria-hidden /><span className="sr-only">{status}</span></span>
            <button type="button" onClick={() => setSettings(true)} aria-label="Settings" title="Settings" className="btn btn-icon btn-ghost"><GearSix size={22} aria-hidden /></button>
          </div>
        </header>

        <main id="main" className="page">
          {TITLES[path] && (
            <header className="page-head">
              <h1 className="t-title">{TITLES[path]}</h1>
              {path === "/" && <p className="text-muted" suppressHydrationWarning>{now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}{ready && `, ${left} days to placements`}</p>}
            </header>
          )}
          {/* no exit animation: the router has already swapped children, so waiting on an exit only delays the new page */}
          <motion.div key={path.split("/").slice(0, 3).join("/")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: EASE }}>
            {children}
          </motion.div>
        </main>
    </div>
    <div className="tabbar"><Places here={here} path={path} /></div>

    <Settings open={settings} onClose={() => setSettings(false)} />
    {search && <Search nav={SEARCH_NAV} onClose={() => setSearch(false)} />}
    <AnimatePresence>
      {toast && (
        <motion.div role="status" initial={{ opacity: 0, y: 16, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 8, x: "-50%" }}
          className="float fixed bottom-24 left-1/2 z-40 lg:bottom-6 max-w-[calc(100vw-32px)] rounded-tile bg-ink px-4 py-2 text-sm font-medium text-bg">
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
    </SolveProvider>
    </MotionConfig>
  );
}

/** The five places: a row in the top bar, and the tab bar on phones. */
function Places({ here, path, className = "" }: { here?: string; path: string; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLUListElement>(null), id = useId();
  useEffect(() => setOpen(null), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); box.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus(); } };
    addEventListener("pointerdown", away); addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", key); };
  }, [open]);
  return (
    <nav aria-label="Sections" className="contents">
      <ul ref={box} className={className}>
        {PLACES.map((p) => {
          const I = p.icon, inside = "items" in p && p.items.some((x) => x.href === here), on = "items" in p ? inside : p.href === here;
          const face = <><I size={22} weight={on ? "fill" : "regular"} className="lg:hidden" aria-hidden />{p.label}</>;
          if (!("items" in p)) return <li key={p.label}><Link href={p.href} aria-current={on ? "page" : undefined} className="nav-link">{face}</Link></li>;
          return (
            <li key={p.label} className="lg:relative">
              <button type="button" aria-expanded={open === p.label} aria-controls={id + p.label} data-here={inside || undefined} onClick={() => setOpen(open === p.label ? null : p.label)} className="nav-link">
                {face}<CaretDown size={14} className="max-lg:hidden" aria-hidden />
              </button>
              {open === p.label && (
                <motion.ul id={id + p.label} className="nav-panel" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: EASE }}>
                  {p.items.map(({ href, label, icon: J, note }) => (
                    <li key={href}><Link href={href} aria-current={here === href ? "page" : undefined} onClick={() => setOpen(null)} className="nav-item"><J size={22} aria-hidden /><b>{label}</b><small>{note}</small></Link></li>
                  ))}
                </motion.ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
