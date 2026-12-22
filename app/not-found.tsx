import Link from "next/link";
import { NetField } from "@/components/fx/NetField";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-[100dvh] items-center bg-bg px-4 text-ink sm:px-16">
      <NetField />
      <div className="card relative flex w-full max-w-[480px] flex-col items-start gap-4 p-6 sm:p-8">
        <Logo />
        <h1 className="heading-4 mt-4">This page does not exist</h1>
        <p className="text-base text-muted">The link may be old, or the address may have a typo. Your plan is still where you left it.</p>
        <Link href="/" className="btn btn-primary">Go to today&apos;s plan</Link>
      </div>
    </main>
  );
}
