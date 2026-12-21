"use client";
// A slow ShaderGradient in the theme's own colours, behind the closing call to action. Flat accent tint until it runs.
import dynamic from "next/dynamic";
import { useRef, useMemo } from "react";
import { readTokens, useLive } from "./live";

// ShaderGradient 2.4 includes a shader chunk that newer three releases dropped. It only samples environment maps, which
// lightType "3d" does not use, so an empty one lets the material compile.
const Field = dynamic(() => Promise.all([import("@shadergradient/react"), import("three")]).then(([{ ShaderGradient, ShaderGradientCanvas }, { Color, ShaderChunk }]) => {
  (ShaderChunk as Record<string, string>).cube_uv_reflection_fragment ??= "";
  return function Field({ lite }: { lite: boolean }) {
  const c = useMemo(() => {
    const t = readTokens("accent", "bg"), mix = (k: number) => "#" + new Color(t.bg).lerp(new Color(t.accent), k).getHexString();
    return { low: t.bg, mid: mix(0.25), high: mix(0.7), light: new Color(t.bg).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5 };
  }, []);
  return (
    <ShaderGradientCanvas pixelDensity={1} fov={45} pointerEvents="none" lazyLoad={false} style={{ position: "absolute", inset: 0 }}>
      <ShaderGradient control="props" type="plane" animate="on" color1={c.high} color2={c.mid} color3={c.low} uSpeed={0.2} uStrength={2} uDensity={1.3} uFrequency={5.5}
        cAzimuthAngle={180} cPolarAngle={90} cDistance={3.6} positionX={-1.4} rotationY={10} rotationZ={50} lightType="3d" brightness={c.light ? 1.15 : 0.75} grain={lite ? "off" : "on"} />
    </ShaderGradientCanvas>
  );
};
}), { ssr: false });

export function GradientField() {
  const box = useRef<HTMLDivElement>(null);
  const tier = useLive(box);
  return <div ref={box} className="absolute inset-0 overflow-hidden bg-accent-soft" aria-hidden>{tier !== "still" && <Field lite={tier === "lite"} />}</div>;
}
