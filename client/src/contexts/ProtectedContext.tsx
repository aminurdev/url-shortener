"use client";

<<<<<<< HEAD
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
=======
>>>>>>> 9fff1dd0bef20d5a120e3c532d4f429ec0c5b138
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

<<<<<<< HEAD
  return user ? <>{children}</> : <DashboardShellSkeleton />;
}

function DashboardShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-canvas" aria-busy="true" aria-label="Loading dashboard">
      <aside className="hidden w-64 shrink-0 border-r bg-background p-4 md:flex md:flex-col md:gap-4">
        <div className="flex items-center gap-2.5 px-1 py-1">
          <Skeleton className="h-7 w-7 rounded-md" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-9 w-full rounded-md" />
        <div className="mt-2 space-y-2">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-9 w-full rounded-md" />
          ))}
        </div>
        <div className="mt-auto flex items-center gap-3 pt-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-background px-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-7 w-7 rounded-md" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-9 w-56 rounded-md" />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2 bg-card px-5 py-4">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-28" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="rounded-lg border bg-card p-5">
              <Skeleton className="mb-4 h-4 w-28" />
              <div className="flex h-64 items-end gap-2 pt-6">
                {[30, 50, 40, 72, 55, 85, 60, 75, 48, 88, 62, 42].map((h, i) => (
                  <Skeleton key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div className="rounded-lg border bg-card p-5">
              <Skeleton className="mb-4 h-4 w-28" />
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-8" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
=======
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
>>>>>>> 9fff1dd0bef20d5a120e3c532d4f429ec0c5b138
