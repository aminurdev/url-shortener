import React, { Suspense } from "react";
import LinkCreate from "@/components/dashboard/links/link-create";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

export const metadata = {
  title: "Create Link | Shorten",
  description: "Shorten a URL with custom title, icon, WhatsApp preview, and QR code.",
};

const CreateLinkPage = () => {
  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create a Short Link</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Customize your alias, chat preview title and icon, tags, expiration, and QR code.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="w-fit">
          <Link href="/dashboard/links">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Links
          </Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        }
      >
        <LinkCreate />
      </Suspense>
    </div>
  );
};

export default CreateLinkPage;
