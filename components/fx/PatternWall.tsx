"use client";
// Every pattern name as one wall of text, with a glass lens (liquid-glass-js) that follows the pointer and drifts down the
// wall with the scroll until the pointer arrives. Without the lens the wall is still a readable list; phones swipe it sideways.
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PATTERN_NAMES } from "@/lib/landingPatterns";
import { readTokens, useLive } from "./live";

const W = 260, H = 160;

export function PatternWall() {
  const wall = useRef<HTMLDivElement>(null);
  const tier = useLive(wall);

  useEffect(() => {
    if (tier !== "full") return;
    const el = wall.current!;
    let stop = false, undo = () => {};
    import("liquid-glass-js").then(({ LiquidGlass }) => {
      if (stop) return;
      gsap.registerPlugin(ScrollTrigger);
      const { accent } = readTokens("accent");
      // under the floating header (z-40); the wall keeps its own background, so the clone hides the text beneath it
      const glass = new LiquidGlass({ background: el, draggable: false, zIndex: 10, width: W, height: H, radius: 48, depth: 40, scale: 60, chroma: 0.04, blur: 0, edge: 0.6, glow: 0.2, tint: 0.06, tintColor: accent });
      const at = { x: 0.1, y: 0.1 };   // share of the free space inside the wall
      let mouse = false;
      const place = () => { const r = el.getBoundingClientRect(); glass.moveTo(r.left + at.x * (r.width - W), r.top + at.y * (r.height - H)); };
      const to = (x: number, y: number) => gsap.to(at, { x, y, duration: 0.6, ease: "power3.out", overwrite: true, onUpdate: place });
      const clamp = gsap.utils.clamp(0, 1);
      const move = (e: PointerEvent) => { mouse = true; const r = el.getBoundingClientRect(); to(clamp((e.clientX - r.left - W / 2) / (r.width - W)), clamp((e.clientY - r.top - H / 2) / (r.height - H))); };
      const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: (s) => { if (!mouse) to(0.1 + 0.8 * s.progress, clamp(s.progress * 1.2 - 0.1)); place(); } });
      el.addEventListener("pointermove", move);
      addEventListener("resize", place);
      place();
      undo = () => { el.removeEventListener("pointermove", move); removeEventListener("resize", place); gsap.killTweensOf(at); st.kill(); glass.destroy(); };
    });
    return () => { stop = true; undo(); };
  }, [tier]);

  return (
    <div ref={wall} className="bg-bg text-ink">
      <ul className="m-0 grid list-none grid-flow-col grid-rows-[repeat(9,auto)] justify-start gap-x-6 gap-y-2 overflow-x-auto p-0 text-base font-medium whitespace-nowrap text-muted sm:flex sm:flex-wrap sm:text-xl">
        {PATTERN_NAMES.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </div>
  );
}
