"use client";
// Smooth wheel scrolling for the landing page: one Lenis stepped by GSAP's ticker, so ScrollTrigger reads the same position.
// The study pages keep the browser's own scrolling, which find in page, long tables and code editors rely on.
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotion } from "motion/react";

export function SmoothScroll() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -96 }, prevent: (n) => !!n.closest(".pg, .code, dialog") });
    const step = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(step);
    gsap.ticker.lagSmoothing(0);
    // sections load late and change height, which moves every trigger below them
    const size = new ResizeObserver(() => ScrollTrigger.refresh(true));
    size.observe(document.body);
    return () => { size.disconnect(); gsap.ticker.remove(step); gsap.ticker.lagSmoothing(500, 33); lenis.destroy(); };
  }, [reduce]);
  return null;
}
