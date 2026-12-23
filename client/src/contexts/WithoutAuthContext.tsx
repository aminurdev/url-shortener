"use client";

import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";

const ALLOW_WHEN_AUTHENTICATED = ["/verify-email", "/reset-password"];

const WithoutAuthContext = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isPending, isAuthenticated } = useAuth();

  const bypassRedirect = ALLOW_WHEN_AUTHENTICATED.some((route) =>
    pathname?.startsWith(route)
  );

  useEffect(() => {
    if (!bypassRedirect && !isPending && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [bypassRedirect, isPending, isAuthenticated, router]);

  if (!bypassRedirect && isPending) {
    return (
      <div className="flex justify-center items-center w-full min-h-screen bg-background">
        <div className="custom-loader" />
      </div>
    );
  }

  if (!bypassRedirect && isAuthenticated) return null;

  return <>{children}</>;
};

export default WithoutAuthContext;
