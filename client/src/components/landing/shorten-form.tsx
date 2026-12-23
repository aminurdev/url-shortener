"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { isDestinationUrl } from "@/schemas";

/** Carries the pasted URL to the create page, through sign-up if needed. */
export function ShortenForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [url, setUrl] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isDestinationUrl(url)) {
      setIsInvalid(true);
      return;
    }
    const target = `/dashboard/links/create?url=${encodeURIComponent(url.trim())}`;
    router.push(user ? target : `/signup?next=${encodeURIComponent(target)}`);
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="url"
          inputMode="url"
          value={url}
          aria-label="Long URL"
          aria-invalid={isInvalid}
          aria-describedby="shorten-hint"
          placeholder="https://example.com/your-long-url"
          className="h-11 bg-card md:text-sm"
          onChange={(event) => {
            setUrl(event.target.value);
            setIsInvalid(false);
          }}
        />
        <Button type="submit" className="h-11 px-6">
          Shorten
        </Button>
      </div>
      {isInvalid && (
        <p id="shorten-hint" aria-live="polite" className="mt-2 text-left text-xs text-destructive">
          Enter a valid URL, like example.com/page
        </p>
      )}
    </form>
  );
}
