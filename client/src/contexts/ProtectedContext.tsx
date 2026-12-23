"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { PageLoader } from "@/components/page-loader";
import { useAuth } from "@/hooks/use-auth";

/** Renders its children for signed-in users; sends everyone else to log in. */
export default function ProtectedContext({ children }: { children: ReactNode }) {
  const { user, isPending } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isPending || user) return;
    const here = window.location.pathname + window.location.search;
    router.replace(`/login?next=${encodeURIComponent(here)}`);
  }, [isPending, user, router]);

  return user ? <>{children}</> : <PageLoader />;
}
