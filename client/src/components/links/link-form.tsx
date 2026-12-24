"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import { useDebounced } from "@/hooks/use-debounced";
import { toast } from "@/hooks/use-toast";
import { displayUrl, formatDate } from "@/lib/format";
import { resolvePreview } from "@/lib/link-preview";
import {
  DESCRIPTION_MAX,
  LinkFormValues,
  TITLE_MAX,
  isAlias,
  isDestinationUrl,
  linkFormSchema,
} from "@/schemas";
import { PageMetadata, ShortLink } from "@/types";
import apiInstance, { getErrorField, getErrorMessage } from "@/utils/apiInstance";
import { ChatPreview } from "./chat-preview";
import { IconPicker } from "./icon-picker";
import { TagInput } from "./tag-input";

const EXPIRY_OPTIONS: [LinkFormValues["expiry"], string][] = [
  ["7d", "In 7 days"],
  ["1m", "In 1 month"],
  ["3m", "In 3 months"],
  ["1y", "In 1 year"],
  ["never", "Never"],
  ["custom", "On a date…"],
];

/** Turns the expiry choice into what the API expects (null = never). */
function toExpiresAt({ expiry, expiryDate }: LinkFormValues): string | null | undefined {
  const date = new Date();
  switch (expiry) {
    case "keep":
      return undefined;
    case "never":
      return null;
    case "custom":
      return new Date(expiryDate).toISOString();
    case "7d":
      date.setDate(date.getDate() + 7);
      break;
    case "1m":
      date.setMonth(date.getMonth() + 1);
      break;
    case "3m":
      date.setMonth(date.getMonth() + 3);
      break;
    case "1y":
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  return date.toISOString();
}

/**
 * The title field only holds a title the owner chose. A title taken from the
 * destination shows as the placeholder instead. Links from before that
 * distinction existed have no stored destination title, so theirs counts as
 * chosen.
 */
const ownTitle = (link: ShortLink) =>
  link.titleIsCustom || link.title !== link.destinationMeta.title ? link.title || "" : "";

const defaultValues = (link?: ShortLink, initialUrl = ""): LinkFormValues => ({
  link: link?.redirectURL ?? initialUrl,
  title: link ? ownTitle(link) : "",
  description: link?.description ?? "",
  icon: undefined,
  customAlias: link?.shortId ?? "",
  tags: link?.tags ?? [],
  expiry: link ? (link.expirationDate ? "keep" : "never") : "1m",
  expiryDate: "",
  isQrCode: Boolean(link?.qrCode),
});

interface LinkFormProps {
  /** The link to edit; leave out to create one. */
  link?: ShortLink;
  /** Prefills the destination of a new link. */
  initialUrl?: string;
  onSaved: (link: ShortLink) => void;
  onCancel: () => void;
}

export function LinkForm({ link, initialUrl, onSaved, onCancel }: LinkFormProps) {
  const form = useForm<LinkFormValues>({
    resolver: zodResolver(linkFormSchema),
    defaultValues: defaultValues(link, initialUrl),
  });
  const values = form.watch();
  const { isSubmitting, dirtyFields } = form.formState;

  const { data: config } = useApi<{ shortBaseUrl: string }>("/url/config");
  const baseUrl = config?.shortBaseUrl ?? "";
  const { meta, isLoading: isMetaLoading } = useDestinationMeta(values.link, link);
  const alias = useAliasCheck(values.customAlias, link?.shortId);

  const icon = values.icon === undefined ? link?.iconUrl ?? null : values.icon;
  const hasDestination = isDestinationUrl(values.link);
  const preview = resolvePreview({
    redirectURL: hasDestination ? values.link : "https://example.com",
    title: values.title.trim(),
    description: values.description.trim(),
    icon,
    meta,
  });
  const shortURL = `${baseUrl || "https://short.link"}/${values.customAlias.trim() || "aB3xK9pQ"}`;

  const save = async (submitted: LinkFormValues) => {
    if (alias.status === "taken") {
      form.setError("customAlias", { message: alias.message }, { shouldFocus: true });
      return;
    }
    const all = {
      link: submitted.link.trim(),
      title: submitted.title.trim(),
      description: submitted.description.trim(),
      customAlias: submitted.customAlias,
      tags: submitted.tags,
      isQrCode: submitted.isQrCode,
      icon: submitted.icon,
      expiresAt: toExpiresAt(submitted),
    };
    try {
      if (!link) {
        const { data } = await apiInstance.post("/url/create", all);
        onSaved(data.data);
        return;
      }
      // Send only what changed so nothing else is touched
      const changes = Object.fromEntries(
        Object.entries(all).filter(([key]) =>
          key === "expiresAt"
            ? dirtyFields.expiry || dirtyFields.expiryDate
            : key === "icon"
              ? submitted.icon !== undefined
              : dirtyFields[key as keyof LinkFormValues]
        )
      );
      const { data } = await apiInstance.put(`/url/${link.shortId}`, changes);
      onSaved(data.data);
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);
      if (field === "expiresAt") form.setError("expiryDate", { message });
      else if (field && field in submitted && field !== "icon" && field !== "tags") {
        form.setError(field as keyof LinkFormValues, { message }, { shouldFocus: true });
      } else toast({ variant: "destructive", description: message });
    }
  };

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(save)}
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="space-y-5">
          <Section title="Destination">
            <FormField
              control={form.control}
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Long URL</FormLabel>
                  <FormControl>
                    <Input
                      type="url"
                      inputMode="url"
                      autoFocus={!link && !initialUrl}
                      placeholder="https://example.com/a-very-long-address"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="customAlias"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Short link {!link && <Optional />}</FormLabel>
                  <div className="flex">
                    <span className="flex max-w-[50%] items-center truncate rounded-l-md border border-r-0 border-input bg-muted px-3 font-mono text-sm text-muted-foreground">
                      <span className="truncate">{baseUrl ? displayUrl(baseUrl) : "…"}</span>/
                    </span>
                    <div className="relative flex-1">
                      <FormControl>
                        <Input
                          placeholder="spring-sale"
                          autoCapitalize="none"
                          autoComplete="off"
                          spellCheck={false}
                          className="rounded-l-none pr-9 font-mono"
                          {...field}
                        />
                      </FormControl>
                      <span className="absolute inset-y-0 right-3 flex items-center">
                        {alias.status === "checking" && (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                        {alias.status === "free" && <Check className="h-4 w-4 text-success" />}
                        {alias.status === "taken" && <X className="h-4 w-4 text-destructive" />}
                      </span>
                    </div>
                  </div>
                  <FormDescription aria-live="polite">
                    {alias.status === "taken" ? (
                      <span className="text-destructive">{alias.message}</span>
                    ) : link && values.customAlias !== link.shortId ? (
                      "The old address will stop working once you save."
                    ) : (
                      !link && "Leave it empty for a random one."
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Section>

          <Section
            title="Chat preview"
            description="What people see when you send the link on WhatsApp, Messenger, Telegram and other apps. Anything you leave empty comes from the destination page."
          >
            <div className="space-y-2">
              <p className="text-sm font-medium leading-none">
                Icon <Optional />
              </p>
              <IconPicker
                value={icon}
                onChange={(next) =>
                  // Removing an icon that was never saved means "no change"
                  form.setValue("icon", next ?? (link?.iconUrl ? null : undefined))
                }
              />
            </div>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Title <Optional />
                  </FormLabel>
                  <FormControl>
                    <Input
                      maxLength={TITLE_MAX}
                      placeholder={meta?.title || "Spring sale: 40% off sneakers"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Description <Optional />
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      rows={2}
                      maxLength={DESCRIPTION_MAX}
                      placeholder={meta?.description || "Ends Sunday at midnight"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Section>

          <Section title="Options">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="expiry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expires</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {link?.expirationDate && (
                          <SelectItem value="keep">
                            {link.isExpired ? "Expired" : "On"} {formatDate(link.expirationDate)}
                          </SelectItem>
                        )}
                        {EXPIRY_OPTIONS.map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              {values.expiry === "custom" && (
                <FormField
                  control={form.control}
                  name="expiryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date and time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Tags <Optional />
                  </FormLabel>
                  <FormControl>
                    <TagInput value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormDescription>Only you see these. Use them to filter your links.</FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="isQrCode"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 space-y-0">
                  <div>
                    <FormLabel>QR code</FormLabel>
                    <FormDescription className="mt-1">
                      Add one you can print or download.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </Section>

          <div className="hidden items-center justify-end gap-2 lg:flex">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              {link ? "Save changes" : "Create link"}
            </Button>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20">
          <div className="overflow-hidden rounded-lg border bg-chat-wall">
            <div className="flex items-center justify-between border-b border-chat-text/10 px-4 py-2.5 text-xs text-chat-muted">
              In a chat
              {isMetaLoading && (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" /> Reading the page
                </span>
              )}
            </div>
            <div className="p-4">
              <ChatPreview preview={preview} shortURL={shortURL} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              {link ? "Save changes" : "Create link"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </aside>
      </form>
    </Form>
  );
}

const Optional = () => <span className="font-normal text-muted-foreground">(optional)</span>;

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border bg-card">
      <header className="border-b px-5 py-4">
        <h2 className="font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </header>
      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}

/** What the destination page says about itself, fetched as the URL settles. */
function useDestinationMeta(url: string, link?: ShortLink) {
  const [meta, setMeta] = useState<Omit<PageMetadata, "favicon"> | null>(
    link?.destinationMeta ?? null
  );
  const [isLoading, setIsLoading] = useState(false);
  const settled = useDebounced(url.trim(), 600);

  useEffect(() => {
    if (link && settled === link.redirectURL) {
      setMeta(link.destinationMeta);
      return;
    }
    if (!isDestinationUrl(settled)) {
      setMeta(null);
      return;
    }
    const request = new AbortController();
    setIsLoading(true);
    apiInstance
      .post<PageMetadata>("/url/get-metadata", { url: settled }, { signal: request.signal })
      .then(({ data }) => setMeta(data))
      .catch(() => {
        // The preview then falls back to the host name
        if (!request.signal.aborted) setMeta(null);
      })
      .finally(() => {
        if (!request.signal.aborted) setIsLoading(false);
      });
    return () => {
      request.abort();
      setIsLoading(false);
    };
  }, [settled, link]);

  return { meta, isLoading };
}

type AliasStatus = { status: "idle" | "checking" | "free" | "taken"; message?: string };

function useAliasCheck(value: string, current?: string): AliasStatus {
  const alias = value.trim();
  const settled = useDebounced(alias, 350);
  const [result, setResult] = useState<AliasStatus & { alias?: string }>({ status: "idle" });
  // Shorter or malformed values are covered by the form's own validation
  const isCheckable = alias !== current && isAlias(alias);

  useEffect(() => {
    if (!isCheckable || settled !== alias) return;
    const request = new AbortController();
    apiInstance
      .get<{ available: boolean; message: string }>(
        `/url/check-alias/${encodeURIComponent(settled)}`,
        { signal: request.signal }
      )
      .then(({ data }) =>
        setResult({
          alias: settled,
          status: data.available ? "free" : "taken",
          message: data.message,
        })
      )
      .catch(() => {
        // Saving checks the alias again, so a failed check isn't a problem
        if (!request.signal.aborted) setResult({ alias: settled, status: "idle" });
      });
    return () => request.abort();
  }, [settled, alias, isCheckable]);

  if (!isCheckable) return { status: "idle" };
  return result.alias === alias ? result : { status: "checking" };
}
