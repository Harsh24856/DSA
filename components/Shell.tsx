"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Brain, CalendarCheck, Cards, ChartBar, CloudCheck, CloudSlash, Code, Cpu, GearSix, Graph, List, ListChecks, MagnifyingGlass, Path, ShareNetwork, SidebarSimple, Target, X, type Icon } from "@phosphor-icons/react";
import { useStore } from "@/lib/store";
import { diffDays, parse, todayPlan } from "@/lib/logic";
import { Settings } from "./Settings";
import { SolveProvider } from "./SolvePanel";
import { LookLayer } from "./LookLayer";
import { Logo, LogoMark } from "./Logo";

const Landing = dynamic(() => import("./landing/Landing").then((m) => m.Landing));
const Search = dynamic(() => import("./Search").then((m) => m.Search), { ssr: false });

type Item = { href: string; label: string; icon: Icon };
const GROUPS: [string, Item[]][] = [
  ["Every day", [{ href: "/", label: "Today", icon: CalendarCheck }, { href: "/plan", label: "Plan", icon: Path }, { href: "/problems", label: "Problems", icon: ListChecks }, { href: "/analytics", label: "Analytics", icon: ChartBar }]],
  ["Learn", [{ href: "/patterns", label: "Patterns", icon: Graph }, { href: "/other/design", label: "System design", icon: ShareNetwork }, { href: "/other", label: "CS core", icon: Cpu }, { href: "/genai", label: "Gen AI", icon: Brain }]],
  ["Rehearse", [{ href: "/drill", label: "Practice", icon: Target }, { href: "/other/revise", label: "Revision", icon: Cards }, { href: "/syntax", label: "Syntax", icon: Code }]],
];
const NAV = GROUPS.flatMap(([, items]) => items);
/** The section a path belongs to: the longest nav link it starts with. Mock OA is part of Practice. */
const sectionOf = (path: string) => path.startsWith("/mock") ? NAV.find((n) => n.href === "/drill")! : NAV.filter((n) => path === n.href || (n.href !== "/" && path.startsWith(n.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0];
// section front pages get their title from here; every other page has its own (PageHead)
const TITLED = ["/", "/plan", "/problems", "/analytics", "/patterns", "/other", "/genai", "/drill", "/mock", "/syntax"];
// pages that stand on their own, without the app's navigation
const STANDALONE = ["/auth", "/welcome", "/privacy", "/terms"];
const isAppPath = (p: string) => p === "/" || ["/plan", "/analytics", "/patterns", "/problems", "/drill", "/mock", "/genai", "/other", "/syntax"].some((a) => p === a || p.startsWith(a + "/"));
const EASE = [0.22, 1, 0.36, 1] as const;
const SEARCH_NAV = [...NAV.filter((n) => n.href !== "/drill" && n.href !== "/other/revise" && n.href !== "/syntax").map(({ href, label }) => ({ href, label })), { href: "/drill", label: "Pattern drill" }, { href: "/mock", label: "Mock OA" }, { href: "/other/oa", label: "CS core OA questions" }, { href: "/syntax", label: "Syntax in six languages" }, { href: "/other/revise", label: "Last-day revision" }, { href: "/other/revise/dsa", label: "DSA cheat sheet" }];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { now, status, synced, connected, toast, ready, email, state, authChecked } = useStore();
  const [settings, setSettings] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const left = Math.max(0, diffDays(parse(state.quota.placement), now));
  const page = sectionOf(path);
  const main = ready ? todayPlan(state, now).main : [], todo = main.filter((i) => !state.done[i]).length;

  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch((s) => !s); } };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => { removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [menu]);

  if (STANDALONE.some((p) => path.startsWith(p)) || !isAppPath(path)) return <MotionConfig reducedMotion="user">{children}</MotionConfig>;   // includes the 404
  if (authChecked && !email) return <MotionConfig reducedMotion="user"><Landing /></MotionConfig>;   // the session ended while the app was open

  // icons only, or icons and labels; kept in localStorage and read before first paint (theme script in app/layout.tsx)
  const flipNav = () => {
    const r = document.documentElement, mini = r.dataset.nav !== "mini";
    if (mini) r.dataset.nav = "mini"; else delete r.dataset.nav;
    try { localStorage.setItem("dsa-daily-nav", mini ? "mini" : "full"); } catch {}
  };
  const Sync = connected && synced ? CloudCheck : CloudSlash;
  const links = (
    <nav aria-label="Sections" className="grid gap-4">
      {GROUPS.map(([group, items]) => (
        <div key={group}>
          <p className="side-group full">{group}</p>
          <ul className="grid gap-0.5">
            {items.map(({ href, label, icon: I }) => (
              <li key={href}>
                <Link href={href} title={label} aria-current={page?.href === href ? "page" : undefined} onClick={() => setMenu(false)} className="side-link">
                  <I size={20} weight={page?.href === href ? "fill" : "regular"} aria-hidden /><span className="full flex-1">{label}</span><span className="mini sr-only">{label}</span>
                  {href === "/" && todo > 0 && <span className="full num text-xs font-medium text-muted">{todo} left</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <MotionConfig reducedMotion="user">
    <SolveProvider>
    <LookLayer />
    <a href="#main" className="sr-only z-50 rounded-control bg-accent px-3 py-2 text-sm font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

    <div className="app">
      <aside className="side" aria-label="DSA Daily">
        <Link href="/" aria-label="DSA Daily, today's plan" className="flex h-9 items-center px-1.5"><span className="full"><Logo /></span><LogoMark className="mini size-7" /></Link>
        <button type="button" onClick={() => setSearch(true)} aria-label="Search questions and pages" title="Search (Ctrl or Cmd + K)" className="side-link w-full cursor-pointer border border-line-strong">
          <MagnifyingGlass size={18} aria-hidden /><span className="full flex-1 text-left">Search</span><kbd className="full">⌘K</kbd>
        </button>
        {links}
        <div className="mt-auto grid gap-0.5 pt-4">
          <p className="side-link pointer-events-none" role="status" title={email ? `${status}, ${email}` : status}><Sync size={20} aria-hidden /><span className="full truncate">{status}</span><span className="mini sr-only">{status}</span></p>
          <button type="button" onClick={() => setSettings(true)} aria-label="Settings" title="Settings" className="side-link w-full cursor-pointer"><GearSix size={20} aria-hidden /><span className="full">Settings</span></button>
          <button type="button" onClick={flipNav} aria-label="Collapse or expand the sidebar" title="Collapse or expand the sidebar" className="side-link hidden w-full cursor-pointer xl:flex"><SidebarSimple size={20} aria-hidden /><span className="full">Collapse</span></button>
        </div>
      </aside>

      <div className="pane">
        <header className="topbar">
          <Link href="/" aria-label="DSA Daily, today's plan" className="mr-auto flex items-center"><Logo /></Link>
          <button type="button" onClick={() => setSearch(true)} aria-label="Search questions and pages" className="btn btn-icon btn-ghost"><MagnifyingGlass size={20} aria-hidden /></button>
          <button type="button" onClick={() => setSettings(true)} aria-label="Settings" className="btn btn-icon btn-ghost"><GearSix size={20} aria-hidden /></button>
          <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="nav-panel" aria-label={menu ? "Close menu" : "Open menu"} className="btn btn-icon btn-ghost text-ink">
            {menu ? <X size={20} aria-hidden /> : <List size={20} aria-hidden />}
          </button>
        </header>

        <main id="main" className="page">
          {TITLED.includes(path) && (
            <header className="page-head">
              <h1 className="t-title">{page?.label ?? "Today"}</h1>
              {path === "/" && <p className="text-sm text-muted" suppressHydrationWarning>{now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}{ready && `, ${left} days to placements`}</p>}
            </header>
          )}
          {/* no exit animation: the router has already swapped children, so waiting on an exit only delays the new page */}
          <motion.div key={path.split("/").slice(0, 3).join("/")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: EASE }}>
            {children}
          </motion.div>
        </main>
      </div>
    </div>

    <AnimatePresence>
      {menu && (
        <motion.div id="nav-panel" className="nav-panel fixed inset-x-0 bottom-0 top-14 z-30 overflow-y-auto p-4 lg:hidden"
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
          {links}
          <p className="mt-4 flex items-center gap-3 border-t border-line px-2.5 pt-4 text-sm text-muted"><Sync size={20} aria-hidden />{status}</p>
        </motion.div>
      )}
    </AnimatePresence>

    <Settings open={settings} onClose={() => setSettings(false)} />
    {search && <Search nav={SEARCH_NAV} onClose={() => setSearch(false)} />}
    <AnimatePresence>
      {toast && (
        <motion.div role="status" initial={{ opacity: 0, y: 16, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 8, x: "-50%" }}
          className="float fixed bottom-6 left-1/2 z-40 max-w-[calc(100vw-32px)] rounded-tile bg-ink px-4 py-2 text-sm font-medium text-bg">
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
    </SolveProvider>
    </MotionConfig>
  );
}
