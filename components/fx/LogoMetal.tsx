"use client";
// The logo with its chrome flowing: Paper's LiquidMetal shader over the still from Logo.tsx, starting on the same frame.
// It leans towards a mouse pointer.
import { lazy, Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import LOGO from "@/lib/logo.json";
import { LogoMark } from "../Logo";
import { useLive } from "./live";

const LiquidMetal = lazy(() => import("@paper-design/shaders-react").then((m) => ({ default: m.LiquidMetal })));

export function LogoMetal({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null), tilt = useRef<HTMLDivElement>(null);
  const tier = useLive(box);

  useEffect(() => {
    if (tier !== "full" || !tilt.current) return;
    const ctx = gsap.context(() => gsap.set(tilt.current, { transformPerspective: 900 }));
    const x = gsap.quickTo(tilt.current, "rotationY", { duration: 0.8, ease: "power3" }), y = gsap.quickTo(tilt.current, "rotationX", { duration: 0.8, ease: "power3" });
    const move = (e: PointerEvent) => { x((e.clientX / innerWidth - 0.5) * 24); y((0.5 - e.clientY / innerHeight) * 18); };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); x.tween.kill(); y.tween.kill(); ctx.revert(); };
  }, [tier]);

  return (
    <div ref={box} className={`relative aspect-square ${className}`} aria-hidden>
      <div ref={tilt} className="absolute inset-0">
        <LogoMark className="absolute inset-0 size-full" />
        {tier !== "still" && (
          <Suspense fallback={null}>
            <div className="logo-live absolute inset-0">
              <LiquidMetal image="/logo/mark.svg" suspendWhenProcessingImage {...LOGO.metal} speed={0.7} scale={1}
                minPixelRatio={tier === "lite" ? 1 : 2} maxPixelCount={tier === "lite" ? 400 * 400 : 1000 * 1000} style={{ width: "100%", height: "100%" }} />
            </div>
          </Suspense>
        )}
      </div>
    </div>
  );
}
