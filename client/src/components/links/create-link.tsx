"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { ShortLink } from "@/types";
import { LinkForm } from "./link-form";
import { ShareDialog } from "./share-dialog";

export function CreateLink() {
  const router = useRouter();
  const params = useSearchParams();
  const [created, setCreated] = useState<ShortLink | null>(null);

  return (
    <div className="space-y-5">
      <PageHeader title="Create a link" />
      <LinkForm
        initialUrl={params.get("url") ?? ""}
        onSaved={setCreated}
        onCancel={() => router.push("/dashboard/links")}
      />
      <ShareDialog link={created} onClose={() => router.push("/dashboard/links")} isNew />
    </div>
  );
}
