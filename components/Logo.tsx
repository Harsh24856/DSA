// DSA Daily logo: a D whose stroke loops back to the node it started from (the daily loop, and a data structure node).
// The chrome is a still of Paper's LiquidMetal shader (tools/logo_render.mjs, shape in lib/logo.json); .logo-mark in
// globals.css tints it for light themes and colours the node with the accent. LogoMetal.tsx is the live version.
export function LogoMark({ className = "" }: { className?: string }) {
  return <span className={`logo-mark ${className}`} aria-hidden />;
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="img" aria-label="DSA Daily">
      <LogoMark className="size-7" />
      <span className="whitespace-nowrap text-base font-semibold leading-none tracking-tight text-ink" aria-hidden>DSA Daily</span>
    </span>
  );
}
