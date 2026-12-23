"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { passwordSchema } from "@/schemas";
import { User } from "@/types";
import apiInstance, { getErrorField, getErrorMessage } from "@/utils/apiInstance";

type Values = z.infer<typeof passwordSchema>;

export function PasswordForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const form = useForm<Values>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { isSubmitting } = form.formState;

  const save = async ({ currentPassword, newPassword }: Values) => {
    try {
      const { data } = await apiInstance.put("/auth/password", { currentPassword, newPassword });
      setUser(data.user);
      form.reset();
      toast({ description: "Password saved" });
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);
      if (field === "currentPassword" || field === "newPassword") {
        form.setError(field, { message }, { shouldFocus: true });
      } else toast({ variant: "destructive", description: message });
    }
  };

  const fields = [
    ...(user.hasPassword
      ? [["currentPassword", "Current password", "current-password"] as const]
      : []),
    ["newPassword", "New password", "new-password"] as const,
    ["confirmPassword", "Repeat new password", "new-password"] as const,
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(save)} noValidate className="space-y-5">
        {fields.map(([name, label, autoComplete]) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete={autoComplete} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {user.hasPassword ? "Change password" : "Set password"}
        </Button>
      </form>
    </Form>
  );
}
