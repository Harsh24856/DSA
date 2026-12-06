import type { FIGURE_IDS_10 } from "@/lib/genai2/stages/s10.built";
import { VoteCurves } from "./s10/Charts";
import { MoeLayer, PatchGrid } from "./s10/Diagrams";

// Exactly the ids in FIGURE_IDS_10: satisfies rejects a missing or an extra key.
export const FIGURES_10 = {
  "s10-vote-curves": VoteCurves,
  "s10-moe-layer": MoeLayer,
  "s10-patch-grid": PatchGrid,
  } satisfies Record<(typeof FIGURE_IDS_10)[number], () => React.JSX.Element>;
