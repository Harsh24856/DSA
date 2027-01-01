"use client";
// Hides or shows the outline beside a reading page (chapters, Gen AI modules, patterns). The choice is `data-outline="off"`
// on <html>, set before first paint by the script in app/layout.tsx; the "reader" rules in globals.css do the rest.
import { SidebarSimple } from "@phosphor-icons/react";

export const OUTLINE_KEY = "dsa-outline";

/** Keeps the line being read where it was, since the text above it reflows. */
function set(on: boolean) {
  const at = document.elementFromPoint(innerWidth * 0.6, 200)?.closest("p,li,h1,h2,h3,h4,pre,table,figure"), y = at?.getBoundingClientRect().top;
  if (on) delete document.documentElement.dataset.outline; else document.documentElement.dataset.outline = "off";
  try { if (on) localStorage.removeItem(OUTLINE_KEY); else localStorage.setItem(OUTLINE_KEY, "off"); } catch {}
  if (at && y !== undefined && scrollY > 0) scrollBy({ top: at.getBoundingClientRect().top - y, behavior: "instant" });
  // the pressed button is gone now: focus goes to the one that undoes it
  document.querySelector<HTMLElement>(on ? ".side-hide" : ".side-show")?.focus({ preventScroll: true });
}

export const HideSidebar = () => (
  <button type="button" className="btn btn-sm btn-ghost btn-icon side-hide shrink-0" aria-label="Hide sidebar" title="Hide sidebar" onClick={() => set(false)}><SidebarSimple size={18} aria-hidden /></button>
);
export const ShowSidebar = () => (
  <button type="button" className="btn btn-sm side-show" onClick={() => set(true)}><SidebarSimple size={16} aria-hidden />Show sidebar</button>
);
