"use client";

import React from "react";
import Link from "next/link";
import { Button } from "../ui/button";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { ArrowRight, BookOpen } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const Action = () => {
  const { isAuthenticated } = useAuth();

  return (
    <section className="py-12">
      <MaxWidthWrapper>
        <div className="rounded-2xl border bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 dark:from-indigo-950 dark:via-slate-900 dark:to-blue-950 text-white px-6 py-12 sm:p-14 text-center shadow-lg">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Start building stronger connections today
          </h2>
          <p className="text-blue-100 mt-3 max-w-xl mx-auto text-sm sm:text-base">
            Create branded short links with custom chat previews, dynamic QR
            codes, and instant visitor insights in seconds.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              variant="secondary"
              className="font-semibold"
              asChild
            >
              <Link href={isAuthenticated ? "/dashboard" : "/signup"}>
                {isAuthenticated ? "Open Dashboard" : "Get started for free"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-white/10 border-white/25 text-white hover:bg-white/20 hover:text-white"
              asChild
            >
              <Link href="/docs">
                <BookOpen className="mr-2 h-4 w-4" />
                Read Documentation
              </Link>
            </Button>
          </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
};

export default Action;
