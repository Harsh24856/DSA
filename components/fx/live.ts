"use client";
// When a WebGL effect may run. Every effect has a still version that is drawn first and stays for visitors who ask for
// reduced motion or data saving, or whose browser has no real GPU. Phones and small devices get the lite tier (1x pixels).
// Never decided from navigator.hardwareConcurrency: iOS always reports 2.
import { useEffect, useState, type RefObject } from "react";
import { useInView } from "motion/react";

export type Tier = "still" | "lite" | "full";
let gpu: boolean | undefined;

function hasGpu() {
  if (gpu !== undefined) return gpu;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return (gpu = false);
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();   // give the slot back at once
  return (gpu = !/swiftshader|llvmpipe|software/i.test(name));
}

/** "still" on the server and until mounted, then what this device can run. */
export function useTier(): Tier {
  const [tier, setTier] = useState<Tier>("still");
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const read = () => setTier(still.matches || nav.connection?.saveData || !hasGpu() ? "still" : (nav.deviceMemory ?? 8) < 4 || matchMedia("(pointer: coarse)").matches ? "lite" : "full");
    read();
    still.addEventListener("change", read);
    return () => still.removeEventListener("change", read);
  }, []);
  return tier;
}

/** The tier while `ref` is on or near the screen, "still" otherwise, so an effect frees its WebGL context off screen. */
export function useLive(ref: RefObject<HTMLElement | null>): Tier {
  const tier = useTier();
  const near = useInView(ref, { margin: "120px 0px" });
  return near ? tier : "still";
}

/** Current value of colour tokens as written in globals.css (plain hex for these), for shaders that cannot read CSS variables. */
export function readTokens<K extends string>(...names: K[]) {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(names.map((n) => [n, css.getPropertyValue(`--${n}`).trim()])) as Record<K, string>;
}
