import Link from "next/link";
import { ReactNode, Suspense } from "react";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <Link href="/" className="mb-8" aria-label="Shorten home">
        <Logo />
      </Link>
      <main className="w-full max-w-[380px]">
        <Suspense>{children}</Suspense>
      </main>
    </div>
  );
}
