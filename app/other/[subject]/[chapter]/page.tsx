import { notFound } from "next/navigation";
import { SUBJECT_IDS, loadSubject, subjectMeta, type SubjectId } from "@/lib/other";
import { loadLesson } from "@/lib/lesson";
import { ChapterPage } from "@/components/other/OtherView";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await Promise.all(SUBJECT_IDS.map(async (subject) => (await loadSubject(subject)).chapters.map((c) => ({ subject, chapter: c.id }))))).flat();
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string; chapter: string }> }) { const { subject, chapter } = await params, s = await loadSubject(subject as SubjectId); return { title: `${s.chapters.find((c) => c.id === chapter)?.title}, ${s.short}` }; }

// One chapter per page; only this subject's data is read, and only this chapter's text is sent to the client.
export default async function Page({ params }: { params: Promise<{ subject: string; chapter: string }> }) {
  const { subject, chapter } = await params;
  if (!(SUBJECT_IDS as readonly string[]).includes(subject)) notFound();
  const s = await loadSubject(subject as SubjectId), ch = s.chapters.find((c) => c.id === chapter);
  if (!ch) notFound();
  const lesson = loadLesson(subject, chapter, (id) => { const c = s.chapters.find((x) => x.id === id); return c && { href: `/other/${subject}/${id}`, title: c.title }; });
  return <ChapterPage subject={subjectMeta(s)} chapter={ch} lesson={lesson} />;
}
