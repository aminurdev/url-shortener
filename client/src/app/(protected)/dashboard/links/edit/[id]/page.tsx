import React from "react";
import LinkEdit from "@/components/dashboard/links/link-edit";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface EditPageProps {
  params: {
    id: string;
  };
}

const EditPage = ({ params }: EditPageProps) => {
  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Link</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Update destination URL, custom chat preview icon &amp; title, tags, or QR settings.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="w-fit">
          <Link href="/dashboard/links">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Links
          </Link>
        </Button>
      </div>
      <LinkEdit id={params.id} />
    </div>
  );
};

export default EditPage;
