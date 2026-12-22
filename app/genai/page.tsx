import { BookOpen, ChatsCircle, ListBullets, RocketLaunch, TreeStructure } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { RoadmapHub } from "@/components/genai2/RoadmapHub";
import { Group, RowLink } from "@/components/ui";
import { LABS } from "@/lib/genai2/labs";

const REFS: [string, Icon, string, string][] = [["interview", ChatsCircle, "Interview prep", "Top questions with short answers"], ["design", TreeStructure, "System design", "Eight-step framework for design rounds"], ["capstone", RocketLaunch, "Capstone", "One portfolio project that uses it all"], ["glossary", ListBullets, "Glossary", "Terms you will hear every day"], ["resources", BookOpen, "Resources", "Where to go deeper, by stage"]];

export const metadata = { title: "Gen AI" };

export default function GenAI() {
  return (
    <RoadmapHub labs={Object.values(LABS).map((l) => ({ id: l.id, title: l.title, blurb: l.blurb, steps: l.steps.length, module: l.module }))}>
      <Group title="Prepare and look things up">
        {REFS.map(([id, I, nav, blurb]) => <RowLink key={id} href={`/genai/${id}`} mark={<I size={20} />} title={nav} note={blurb} />)}
      </Group>
    </RoadmapHub>
  );
}
