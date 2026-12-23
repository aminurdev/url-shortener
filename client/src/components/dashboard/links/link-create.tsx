"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultipleTagSelector } from "@/components/ui/multi-select";
import { createLinkSchema } from "@/schemas";
import { LinkAlertDialog } from "./success-modal";
import { CustomIconPicker } from "./custom-icon-picker";
import { ChatPreviewCard } from "./chat-preview-card";
import { useDialog } from "@/hooks/use-dialog";
import apiInstance from "@/utils/apiInstance";
import { getShortDomainDisplay } from "@/utils/iconHelpers";
import axios from "axios";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarClock, Loader2, Sparkles, Wand2 } from "lucide-react";

type ExpirationPreset = "never" | "7d" | "30d" | "90d" | "custom";

function computeExpirationIso(
  preset: ExpirationPreset,
  customDate: string
): string | null {
  if (preset === "never") return null;
  if (preset === "custom") {
    return customDate ? new Date(`${customDate}T23:59:59`).toISOString() : null;
  }
  const days = preset === "7d" ? 7 : preset === "30d" ? 30 : 90;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export default function LinkCreate() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isOpen, openDialog, closeDialog } = useDialog();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [fetchedLogo, setFetchedLogo] = useState<string | null>(null);
  const [expirationPreset, setExpirationPreset] =
    useState<ExpirationPreset>("never");
  const [customExpDate, setCustomExpDate] = useState("");

  const [createdData, setCreatedData] = useState<{
    shortURL: string;
    shortId: string;
    title: string;
    qrCode: string | null;
  }>({
    shortURL: "",
    shortId: "",
    title: "",
    qrCode: null,
  });

  const form = useForm<z.infer<typeof createLinkSchema>>({
    resolver: zodResolver(createLinkSchema),
    defaultValues: {
      link: searchParams.get("url") || "",
      title: "",
      description: "",
      customAlias: "",
      customIcon: null,
      tags: [],
      isQrCode: searchParams.get("qrcode") === "true",
      expirationDate: null,
    },
  });

  useEffect(() => {
    const prefillUrl = searchParams.get("url");
    if (prefillUrl) {
      form.setValue("link", prefillUrl);
    }
    if (searchParams.get("qrcode") === "true") {
      form.setValue("isQrCode", true);
    }
  }, [searchParams, form]);

  const watchedLink = form.watch("link");
  const watchedTitle = form.watch("title");
  const watchedDescription = form.watch("description");
  const watchedAlias = form.watch("customAlias");
  const watchedIcon = form.watch("customIcon");

  const handleFetchMetadata = async () => {
    const targetUrl = form.getValues("link")?.trim();
    if (!targetUrl) {
      toast({
        variant: "destructive",
        title: "Enter a destination URL first",
      });
      return;
    }

    setIsFetchingMeta(true);
    try {
      const response = await apiInstance.post("/url/get-metadata", {
        url: targetUrl,
      });
      const { title, description, favicon, ogImage } = response.data || {};
      if (title && !form.getValues("title")) {
        form.setValue("title", title);
      }
      if (description && !form.getValues("description")) {
        form.setValue("description", description);
      }
      if (ogImage || favicon) {
        setFetchedLogo(ogImage || favicon);
      }
      toast({
        title: "Metadata fetched",
        description: title
          ? `Loaded preview info for "${title}".`
          : "Checked page metadata.",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Could not fetch metadata",
        description: "You can still enter a custom title, description, and icon.",
      });
    } finally {
      setIsFetchingMeta(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof createLinkSchema>) => {
    setIsSubmitting(true);
    try {
      const expirationDate = computeExpirationIso(
        expirationPreset,
        customExpDate
      );

      const payload = {
        link: values.link,
        title: values.title?.trim() || null,
        description: values.description?.trim() || "",
        customIcon: values.customIcon || null,
        tags: (values.tags || []).map((t) => t.text),
        isQrCode: values.isQrCode,
        customAlias: values.customAlias?.trim() || null,
        expirationDate,
      };

      const response = await apiInstance.post("/url/create", payload);

      if (response.status === 201 && response.data?.data) {
        const created = response.data.data;
        setCreatedData({
          shortURL: created.shortURL,
          shortId: created.shortId,
          title: created.title,
          qrCode: created.qrCode || null,
        });
        openDialog();
        form.reset({
          link: "",
          title: "",
          description: "",
          customAlias: "",
          customIcon: null,
          tags: [],
          isQrCode: false,
          expirationDate: null,
        });
        setFetchedLogo(null);
        setExpirationPreset("never");
        setCustomExpDate("");
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data) {
        const message =
          error.response.data.message || "Failed to create short link.";
        if (message.toLowerCase().includes("alias")) {
          form.setError("customAlias", {
            type: "server",
            message,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Could not create link",
            description: message,
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Uh oh! Something went wrong.",
          description: "Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const shortDomain = getShortDomainDisplay();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <LinkAlertDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        shortUrl={createdData.shortURL}
        shortId={createdData.shortId}
        title={createdData.title}
        qrCode={createdData.qrCode}
      />

      {/* Form Column */}
      <div className="lg:col-span-7 bg-card border rounded-xl p-6 sm:p-8 shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Destination URL */}
            <FormField
              control={form.control}
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination URL</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input
                        placeholder="https://example.com/my-long-article"
                        type="text"
                        disabled={isSubmitting}
                        className="h-11"
                        {...field}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 shrink-0 gap-1.5"
                      disabled={isFetchingMeta || isSubmitting}
                      onClick={handleFetchMetadata}
                      title="Auto-fill title, description, and icon from destination page"
                    >
                      {isFetchingMeta ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Wand2 className="h-4 w-4" />
                      )}
                      <span className="hidden sm:inline">Fetch info</span>
                    </Button>
                  </div>
                  <FormDescription>
                    Paste any public web URL. Use &ldquo;Fetch info&rdquo; to auto-fill page metadata.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Custom Alias */}
            <FormField
              control={form.control}
              name="customAlias"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom Back-Half Alias (Optional)</FormLabel>
                  <FormControl>
                    <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                      <span className="px-3 py-2.5 text-sm font-mono text-muted-foreground bg-muted/60 border-r rounded-l-md select-none">
                        {shortDomain}
                      </span>
                      <Input
                        placeholder="summer-launch"
                        type="text"
                        disabled={isSubmitting}
                        className="border-0 shadow-none focus-visible:ring-0 h-10 font-mono"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormDescription>
                    3–32 characters (letters, numbers, hyphens, underscores). Leave blank to auto-generate.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Chat Link Preview Section */}
            <div className="space-y-4 pt-2 border-t">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold">
                  Chat & Social Link Preview (WhatsApp, Slack, Discord)
                </h3>
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Title (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Q4 Product Launch — Early Access"
                        type="text"
                        disabled={isSubmitting}
                        className="h-10"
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
                    <FormLabel>Preview Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Short summary shown beneath the title in WhatsApp and chat previews..."
                        rows={2}
                        disabled={isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="customIcon"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <CustomIconPicker
                        value={field.value}
                        fallbackLogo={fetchedLogo}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Organization & Lifecycle */}
            <div className="space-y-4 pt-2 border-t">
              <FormField
                control={form.control}
                name="tags"
                render={() => (
                  <FormItem>
                    <FormLabel>Tags (Optional)</FormLabel>
                    <FormControl>
                      <MultipleTagSelector
                        name="tags"
                        placeholder="Type a tag and press Enter (e.g., campaign, whatsapp)..."
                        maxTags={8}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <FormLabel className="flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                    Link Expiration
                  </FormLabel>
                  <Select
                    value={expirationPreset}
                    onValueChange={(v) =>
                      setExpirationPreset(v as ExpirationPreset)
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Choose expiration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never">Never expires</SelectItem>
                      <SelectItem value="7d">Expires in 7 days</SelectItem>
                      <SelectItem value="30d">Expires in 30 days</SelectItem>
                      <SelectItem value="90d">Expires in 90 days</SelectItem>
                      <SelectItem value="custom">Custom date…</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {expirationPreset === "custom" && (
                  <div className="space-y-2">
                    <FormLabel>Expiration Date</FormLabel>
                    <Input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={customExpDate}
                      onChange={(e) => setCustomExpDate(e.target.value)}
                      disabled={isSubmitting}
                      className="h-10"
                    />
                  </div>
                )}
              </div>

              <FormField
                control={form.control}
                name="isQrCode"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-xl border p-4">
                    <div className="space-y-0.5 pr-4">
                      <FormLabel className="text-sm font-medium">
                        Generate Dynamic QR Code
                      </FormLabel>
                      <FormDescription className="text-xs">
                        Create a scannable QR code linked to this short URL (downloadable as PNG/SVG).
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                className="flex-1 h-11 font-medium"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating link…
                  </>
                ) : (
                  "Create short link"
                )}
              </Button>
              <Button
                className="sm:w-32 h-11"
                variant="outline"
                type="button"
                disabled={isSubmitting}
                onClick={() => router.push("/dashboard/links")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </div>

      {/* Live Preview Column */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <ChatPreviewCard
          title={watchedTitle}
          description={watchedDescription}
          destinationUrl={watchedLink}
          customAlias={watchedAlias}
          customIcon={watchedIcon}
          fallbackLogo={fetchedLogo}
        />
      </div>
    </div>
  );
}
