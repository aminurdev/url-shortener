"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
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
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { toSquareImage } from "@/lib/image";
import { AVATAR_MAX_BYTES, profileSchema } from "@/schemas";
import { User } from "@/types";
import apiInstance, { getErrorField, getErrorMessage } from "@/utils/apiInstance";

type Values = z.infer<typeof profileSchema>;

export function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isAvatarSaving, setIsAvatarSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(profileSchema),
    values: { name: user.name, email: user.email },
  });
  const { isDirty, isSubmitting } = form.formState;

  const save = async (values: Values) => {
    try {
      const { data } = await apiInstance.patch("/auth/profile", values);
      setUser(data.user);
      toast({
        description:
          data.emailSent === undefined
            ? "Profile saved"
            : data.emailSent
              ? `Profile saved. Check ${values.email} for a verification link.`
              : "Profile saved, but the verification email couldn’t be sent.",
      });
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);
      if (field === "name" || field === "email") form.setError(field, { message });
      else toast({ variant: "destructive", description: message });
    }
  };

  // The photo saves straight away, separately from the text fields
  const saveAvatar = async (file: File | null) => {
    setIsAvatarSaving(true);
    try {
      const avatar = file && (await toSquareImage(file, { size: 256, maxBytes: AVATAR_MAX_BYTES }));
      const { data } = await apiInstance.patch("/auth/profile", { avatar });
      setUser(data.user);
    } catch (error) {
      toast({
        variant: "destructive",
        description:
          error instanceof Error && !("isAxiosError" in error)
            ? error.message
            : getErrorMessage(error),
      });
    } finally {
      setIsAvatarSaving(false);
    }
  };

  const resend = async () => {
    setIsSending(true);
    try {
      const { data } = await apiInstance.post("/auth/resend-verification");
      toast({ description: data.message });
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(save)} noValidate className="space-y-5">
        <div className="flex items-center gap-4">
          <UserAvatar user={user} className="h-16 w-16 rounded-lg text-lg" />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isAvatarSaving}
              onClick={() => fileInput.current?.click()}
            >
              {isAvatarSaving && <Loader2 className="animate-spin" />}
              {user.avatar ? "Change photo" : "Upload photo"}
            </Button>
            {user.avatar && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isAvatarSaving}
                onClick={() => saveAvatar(null)}
              >
                Remove
              </Button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) saveAvatar(file);
              event.target.value = "";
            }}
          />
        </div>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input autoComplete="name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center gap-2">
                <FormLabel>Email</FormLabel>
                <Badge variant={user.isEmailVerified ? "success" : "warning"}>
                  {user.isEmailVerified ? "Verified" : "Not verified"}
                </Badge>
              </div>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  readOnly={user.isEmailVerified}
                  className="read-only:bg-muted read-only:text-muted-foreground"
                  {...field}
                />
              </FormControl>
              {!user.isEmailVerified && (
                <FormDescription>
                  Open the link we emailed you, or{" "}
                  <button
                    type="button"
                    onClick={resend}
                    disabled={isSending}
                    className="font-medium text-primary hover:underline disabled:opacity-50"
                  >
                    {isSending ? "sending…" : "send a new one"}
                  </button>
                  .
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={!isDirty || isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} Save profile
        </Button>
      </form>
    </Form>
  );
}
