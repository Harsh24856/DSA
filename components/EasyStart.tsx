// How every lesson opens: an everyday picture, a tiny worked example, one line to remember. The text lives in
// lib/patterns/plain.ts, lib/other/easy.ts, lib/other/easy-design.ts and lib/genai2/easy.ts.
import type { Easy } from "@/lib/other/easy";
import { inline } from "./other/Rich";

export function EasyStart({ plain, example, remember }: Omit<Easy, "example"> & { example?: string[] }) {
  return (
    <section aria-label="Start here" className="easy">
      <div>
        <h2 className="t-h3">In plain words</h2>
        <p>{plain}</p>
      </div>
      {example && (
        <div>
          <h2 className="t-h3">A tiny example</h2>
          <ol className="easy-steps">{example.map((x, i) => <li key={x}><span className="marker" aria-hidden>{i + 1}</span><span>{inline(x)}</span></li>)}</ol>
        </div>
      )}
      <div className="easy-remember">
        <h2 className="t-h3">Remember</h2>
        <p>{inline(remember)}</p>
      </div>
    </section>
  );
}
