"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { PageLoader } from "@/components/page-loader";
import { useAuth } from "@/hooks/use-auth";
import { safeNext } from "@/lib/safe-next";

/** For log in and sign up: moves people on once they have a session. */
export default function WithoutAuthContext({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);

  return user ? <PageLoader /> : <>{children}</>;
}
