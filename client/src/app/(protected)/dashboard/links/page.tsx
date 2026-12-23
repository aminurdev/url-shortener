import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Links from "@/components/dashboard/links/links";
import { Plus } from "lucide-react";

export const metadata: Metadata = {
  title: "Links | Shorten",
  description: "Manage, customize, and track your shortened links.",
};

export default function LinksPage() {
  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Links</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, filter, export, and manage your branded short links.
          </p>
        </div>
        <Button asChild className="w-fit">
          <Link href="/dashboard/links/create">
            <Plus className="h-4 w-4 mr-1.5" />
            Create Link
          </Link>
        </Button>
      </div>
      <Links />
    </div>
  );
}
