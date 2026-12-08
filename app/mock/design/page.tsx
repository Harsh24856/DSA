import { DesignMock } from "@/components/DesignMock";
import { DESIGN } from "@/lib/other/design";
import { DESIGN_FRAME } from "@/lib/other/design-calc";

// Prompts are the core chapters told in the standard 7 steps; the steps stay hidden until the round ends.
export default function DesignMockPage() {
  const prompts = DESIGN.chapters
    .filter((c) => c.core && c.steps?.length === DESIGN_FRAME.length && c.steps.every((s, i) => s.title === DESIGN_FRAME[i]))
    .map((c) => ({ id: c.id, title: c.title, ask: c.summary.split("\n\n")[0], steps: c.steps! }));
  return <DesignMock prompts={prompts} />;
}
