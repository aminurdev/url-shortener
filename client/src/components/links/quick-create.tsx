"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isDestinationUrl } from "@/schemas";
import { ShortLink } from "@/types";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";
import { ShareDialog } from "./share-dialog";

/** Shortens a URL in one step, with a way into the full form. */
export function QuickCreate({ onCreated }: { onCreated: () => void }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [created, setCreated] = useState<ShortLink | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isDestinationUrl(url)) {
      setError("Enter a valid URL, like example.com/page");
      return;
    }
    setIsSaving(true);
    try {
      const { data } = await apiInstance.post("/url/create", { link: url.trim() });
      setCreated(data.data);
      setUrl("");
      onCreated();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setIsSaving(false);
    }
  };

  const createHref = isDestinationUrl(url)
    ? `/dashboard/links/create?url=${encodeURIComponent(url.trim())}`
    : "/dashboard/links/create";

  return (
    <form onSubmit={submit} noValidate className="rounded-lg border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="url"
          inputMode="url"
          value={url}
          aria-label="Long URL"
          aria-invalid={Boolean(error)}
          aria-describedby="quick-create-hint"
          placeholder="Paste a long URL"
          className="flex-1"
          onChange={(event) => {
            setUrl(event.target.value);
            setError(null);
          }}
        />
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="animate-spin" />} Shorten
        </Button>
      </div>
      <p id="quick-create-hint" className="mt-2.5 text-sm text-muted-foreground" aria-live="polite">
        {error ? (
          <span className="text-destructive">{error}</span>
        ) : (
          <>
            Want your own title, icon or address?{" "}
            <Link href={createHref} className="font-medium text-primary hover:underline">
              Customise the link
            </Link>
          </>
        )}
      </p>
      <ShareDialog link={created} onClose={() => setCreated(null)} isNew />
    </form>
  );
}
