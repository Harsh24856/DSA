"use client";
// Vanta's net of loose nodes behind the 404: a graph with no path to this page. It leans with the pointer.
import { useEffect, useRef } from "react";
import { readTokens, useLive } from "./live";

export function NetField() {
  const box = useRef<HTMLDivElement>(null);
  const tier = useLive(box);
  useEffect(() => {
    if (tier === "still") return;
    let stop = false, net: { destroy: () => void } | undefined;
    Promise.all([import("three"), import("vanta/dist/vanta.net.min")]).then(([THREE, { default: NET }]) => {
      if (stop) return;
      const t = readTokens("accent", "bg");
      // VertexColors left three in r125; Vanta still passes it as the vertexColors flag
      net = NET({ el: box.current!, THREE: { ...THREE, VertexColors: true }, color: t.accent, backgroundColor: t.bg, points: tier === "lite" ? 8 : 11, maxDistance: 22, spacing: 17, gyroControls: false });
    });
    return () => { stop = true; net?.destroy(); };
  }, [tier]);
  return <div ref={box} className="fixed inset-0" aria-hidden />;
}
