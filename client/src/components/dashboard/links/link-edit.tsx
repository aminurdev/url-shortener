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
import { MultipleTagSelector } from "@/components/ui/multi-select";
import { createLinkSchema } from "@/schemas";
import { CustomIconPicker } from "./custom-icon-picker";
import { ChatPreviewCard } from "./chat-preview-card";
import apiInstance from "@/utils/apiInstance";
import { getShortDomainDisplay } from "@/utils/iconHelpers";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { CalendarClock, Loader2, Sparkles } from "lucide-react";

interface LinkEditProps {
  id: string;
}

export default function LinkEdit({ id }: LinkEditProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fallbackLogo, setFallbackLogo] = useState<string | null>(null);
  const [expirationDateInput, setExpirationDateInput] = useState<string>("");

  const form = useForm<z.infer<typeof createLinkSchema>>({
    resolver: zodResolver(createLinkSchema),
    defaultValues: {
      link: "",
      title: "",
      description: "",
      customAlias: "",
      customIcon: null,
      tags: [],
      isQrCode: false,
      expirationDate: null,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await apiInstance.get(`/url/${id}`);
        const d = response.data;

        const mappedTags = Array.isArray(d.tags)
          ? d.tags.map((text: string, idx: number) => ({ id: idx, text }))
          : [];

        form.reset({
          link: d.redirectURL || "",
          title: d.title || "",
          description: d.description || "",
          customAlias: d.shortId || "",
          customIcon: d.customIcon || null,
          tags: mappedTags,
          isQrCode: Boolean(d.qrCode),
          expirationDate: d.expirationDate || null,
        });
        setFallbackLogo(d.logo || null);
        setExpirationDateInput(
          d.expirationDate
            ? new Date(d.expirationDate).toISOString().split("T")[0]
            : ""
        );
        setError(null);
      } catch (err) {
        console.error("Error fetching URL data:", err);
        setError("Failed to load URL data. Please try again.");
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load URL data.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id, form, toast]);

  const watchedLink = form.watch("link");
  const watchedTitle = form.watch("title");
  const watchedDescription = form.watch("description");
  const watchedAlias = form.watch("customAlias");
  const watchedIcon = form.watch("customIcon");

  const onSubmit = async (values: z.infer<typeof createLinkSchema>) => {
    setIsSubmitting(true);
    try {
      const payload = {
        link: values.link,
        title: values.title?.trim() || "",
        description: values.description?.trim() || "",
        customIcon: values.customIcon ?? null,
        tags: (values.tags || []).map((t) => t.text),
        isQrCode: values.isQrCode,
        customAlias: values.customAlias?.trim() || null,
        expirationDate: expirationDateInput
          ? new Date(`${expirationDateInput}T23:59:59`).toISOString()
          : null,
      };

      const response = await apiInstance.put(`/url/${id}`, payload);

      if (response.status === 200) {
        toast({
          title: "Link updated",
          description: "Your changes and chat preview settings have been saved.",
        });
        router.push("/dashboard/links");
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data) {
        const message =
          err.response.data.message || "Failed to update link.";
        if (message.toLowerCase().includes("alias")) {
          form.setError("customAlias", {
            type: "server",
            message,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: message,
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update link.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-sm">Loading link configuration…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center bg-card border rounded-xl p-8">
        <p className="text-destructive font-medium">{error}</p>
        <Button
          className="mt-4"
          onClick={() => router.push("/dashboard/links")}
        >
          Go Back
        </Button>
      </div>
    );
  }

  const shortDomain = getShortDomainDisplay();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 bg-card border rounded-xl p-6 sm:p-8 shadow-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/my-long-link"
                      type="text"
                      disabled={isSubmitting}
                      className="h-11"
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
                  <FormLabel>Custom Alias</FormLabel>
                  <FormControl>
                    <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                      <span className="px-3 py-2.5 text-sm font-mono text-muted-foreground bg-muted/60 border-r rounded-l-md select-none">
                        {shortDomain}
                      </span>
                      <Input
                        placeholder="custom-alias"
                        type="text"
                        disabled={isSubmitting}
                        className="border-0 shadow-none focus-visible:ring-0 h-10 font-mono"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4 pt-2 border-t">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold">
                  Chat & Social Link Preview
                </h3>
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter link title"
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
                    <FormLabel>Preview Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Shown under the title in WhatsApp, Slack, and Discord previews..."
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
                        fallbackLogo={fallbackLogo}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 pt-2 border-t">
              <FormField
                control={form.control}
                name="tags"
                render={() => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <MultipleTagSelector
                        name="tags"
                        placeholder="Type a tag and press Enter..."
                        maxTags={8}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FormLabel className="flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                    Expiration Date (Optional)
                  </FormLabel>
                  {expirationDateInput && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs"
                      onClick={() => setExpirationDateInput("")}
                    >
                      Clear expiration
                    </Button>
                  )}
                </div>
                <Input
                  type="date"
                  value={expirationDateInput}
                  onChange={(e) => setExpirationDateInput(e.target.value)}
                  disabled={isSubmitting}
                  className="h-10 max-w-xs"
                />
              </div>

              <FormField
                control={form.control}
                name="isQrCode"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-xl border p-4">
                    <div className="space-y-0.5 pr-4">
                      <FormLabel className="text-sm font-medium">
                        Dynamic QR Code
                      </FormLabel>
                      <FormDescription className="text-xs">
                        Keep a scannable QR code synced with this short link.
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
                    Saving changes…
                  </>
                ) : (
                  "Save changes"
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

      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <ChatPreviewCard
          title={watchedTitle}
          description={watchedDescription}
          destinationUrl={watchedLink}
          customAlias={watchedAlias}
          customIcon={watchedIcon}
          fallbackLogo={fallbackLogo}
        />
      </div>
    </div>
  );
}
