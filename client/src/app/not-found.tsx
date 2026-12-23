import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center px-6">
      <LogoMark />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">This page doesn’t exist</h1>
      <p className="mt-2 text-muted-foreground">
        The address may be mistyped, or the page has moved.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Go to the home page</Link>
      </Button>
    </main>
  );
}
