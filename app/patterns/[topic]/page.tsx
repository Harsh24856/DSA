import { notFound } from "next/navigation";
import { TOPICS } from "@/lib/patterns";
import { loadLesson, type Lesson } from "@/lib/lesson";
import { TopicView } from "@/components/TopicView";

export const dynamicParams = false;
export function generateStaticParams() { return TOPICS.map((t) => ({ topic: t.id })); }

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }) { const { topic } = await params; return { title: TOPICS.find((t) => t.id === topic)?.name }; }

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const t = TOPICS.find((x) => x.id === topic);
  if (!t) notFound();
  const lessons: Record<number, Lesson> = {};
  for (const n of [0, ...t.patterns.map((p) => p.n)]) { const l = loadLesson("patterns", `${topic}-${n}`); if (l) lessons[n] = l; } // 0 is the Overview
  return <TopicView id={topic} lessons={lessons} />;
}
