"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { ErrorState } from "@/components/dashboard/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { toast } from "@/hooks/use-toast";
import { displayUrl } from "@/lib/format";
import { ShortLink } from "@/types";
import { LinkForm } from "./link-form";

export function EditLink({ shortId }: { shortId: string }) {
  const router = useRouter();
  const { data: link, error, reload } = useApi<ShortLink>(`/url/${encodeURIComponent(shortId)}`);

  if (error && !link) return <ErrorState message={error} onRetry={reload} />;
  return (
    <div className="space-y-5">
      <PageHeader
        title="Edit link"
        description={link ? <span className="font-mono">{displayUrl(link.shortURL)}</span> : " "}
      />
      {link ? (
        <LinkForm
          link={link}
          onSaved={(saved) => {
            toast({ description: "Changes saved" });
            router.push(`/dashboard/links/${saved.shortId}`);
          }}
          onCancel={() => router.back()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <Skeleton className="h-96" />
          <Skeleton className="h-60" />
        </div>
      )}
    </div>
  );
}
