"use client";

import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";

const ProtectedContext = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isPending, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      const next =
        pathname && pathname !== "/dashboard"
          ? `?redirect=${encodeURIComponent(pathname)}`
          : "";
      router.replace(`/login${next}`);
    }
  }, [isPending, isAuthenticated, pathname, router]);

  if (isPending) {
    return (
      <div className="flex flex-col gap-3 justify-center items-center w-full min-h-screen bg-background">
        <div className="custom-loader" />
        <p className="text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
};

export default ProtectedContext;
