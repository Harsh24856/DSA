"use client";
// The tagline beside a 3D graph. Scrolling through the section lights the words in reading order while breadth first
// search spreads through the graph, so both tell the same story. The still version is the finished search as SVG.
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useReducedMotion } from "motion/react";
import { graphWalk, type GraphWalk } from "@/lib/graphWalk";
import type { Progress } from "./GraphScene";
import { useLive } from "./live";

const GraphScene = dynamic(() => import("./GraphScene"), { ssr: false });

/** The graph seen straight on; tree edges and nodes in the accent colour. */
function Still({ g }: { g: GraphWalk }) {
  return (
    <svg viewBox="-3.6 -3 7.2 6" className="size-full" aria-hidden>
      {g.edges.map(([a, b]) => {
        const used = g.parent[a] === b || g.parent[b] === a, [p, q] = [g.points[a], g.points[b]];
        return <line key={`${a}-${b}`} x1={p[0].toFixed(3)} y1={(-p[1]).toFixed(3)} x2={q[0].toFixed(3)} y2={(-q[1]).toFixed(3)} strokeWidth={0.03} className={used ? "stroke-accent" : "stroke-muted"} />;
      })}
      {g.points.map((p, i) => <circle key={i} cx={p[0].toFixed(3)} cy={(-p[1]).toFixed(3)} r={(0.14 + 0.03 * p[2]).toFixed(3)} className="fill-accent" />)}
    </svg>
  );
}

export function GraphStory({ lines }: { lines: string[] }) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null), text = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const progress = useRef<Progress>({ value: 0 });
  const tier = useLive(stage);
  const g = useMemo(() => graphWalk(), []);

  useEffect(() => {
    if (reduce) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const p = progress.current;
    let split: SplitText | undefined;
    const ctx = gsap.context(() => {
      split = SplitText.create(text.current!.children, { type: "words", aria: "none" });
      gsap.timeline({ scrollTrigger: { trigger: section.current, start: "top 55%", end: "bottom bottom", scrub: 0.4 } })
        .fromTo(split.words, { opacity: 0.28 }, { opacity: 1, duration: 0.2, ease: "power2.out", stagger: { amount: 0.8 } }, 0)
        .to(p, { value: 1, duration: 1, ease: "none", onUpdate: () => p.poke?.() }, 0);
    }, section);
    return () => { ctx.revert(); split?.revert(); };
  }, [reduce]);

  return (
    <section ref={section} className="relative h-[220dvh] motion-reduce:h-auto">
      <div className="sticky top-0 mx-auto grid h-[100dvh] max-w-[1152px] content-center items-center gap-8 px-4 motion-reduce:static motion-reduce:h-auto motion-reduce:py-24 sm:px-6 lg:grid-cols-2">
        <div ref={stage} className="relative h-[40dvh] min-w-0 lg:order-2 lg:h-[72dvh]" aria-hidden>
          {tier === "still" ? <Still g={g} /> : <GraphScene g={g} progress={progress} tier={tier} />}
        </div>
        <p className="sr-only">{lines.join(" ")}</p>
        <div ref={text} aria-hidden className="flex max-w-[680px] flex-col gap-6">
          {lines.map((l) => <p key={l} className="heading-5 text-balance sm:heading-4 lg:heading-3">{l}</p>)}
        </div>
      </div>
    </section>
  );
}
