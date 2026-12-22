import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { Logo } from "../Logo";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-bg text-ink">
      <header className="border-b border-line"><div className="mx-auto flex h-16 max-w-[1152px] items-center px-4 sm:px-6"><Link href="/" aria-label="DSA Daily, home"><Logo /></Link></div></header>
      <main className="mx-auto flex max-w-[1152px] flex-col gap-8 px-4 py-12 sm:px-6">
        <div><Link href="/" className="back"><ArrowLeft size={14} aria-hidden />Back to DSA Daily</Link><h1 className="heading-3 mt-4">{title}</h1><p className="mt-2 text-sm text-muted">Last updated {updated}</p></div>
        <div className="legal flex max-w-[680px] flex-col gap-4 body-3 text-muted">{children}</div>
      </main>
    </div>
  );
}
