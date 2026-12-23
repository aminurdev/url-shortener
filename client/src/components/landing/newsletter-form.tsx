"use client";

import { Loader2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSending(true);
    try {
      const { data } = await apiInstance.post("/newsletter/subscribe", { email });
      setResult({ ok: true, message: `${data.message}. We’ll email you when there’s something new.` });
      setEmail("");
    } catch (error) {
      setResult({ ok: false, message: getErrorMessage(error) });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-sm">
      <label htmlFor="newsletter-email" className="text-sm font-medium">
        Product news by email
      </label>
      <div className="mt-2 flex gap-2">
        <Input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setResult(null);
          }}
        />
        <Button type="submit" variant="outline" disabled={isSending}>
          {isSending && <Loader2 className="animate-spin" />} Subscribe
        </Button>
      </div>
      <p
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm ${result?.ok === false ? "text-destructive" : "text-muted-foreground"}`}
      >
        {result?.message}
      </p>
    </form>
  );
}
