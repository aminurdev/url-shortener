"use client";

import React, { useEffect, useState } from "react";
import * as z from "zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { forgotPasswordSchema } from "@/schemas";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import apiInstance from "@/utils/apiInstance";
import { ArrowLeft, ExternalLink, KeyRound, Loader2, Mail, MailCheck } from "lucide-react";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [submittedEmail, setSubmittedEmail] = useState<string>("");
  const [devResetUrl, setDevResetUrl] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const sendResetRequest = async (email: string) => {
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await apiInstance.post("/auth/forgot-password", { email });
      setSubmittedEmail(email);
      setSuccess(
        response.data?.message ||
          "If an account exists for that email, we've sent a password reset link."
      );
      if (response.data?.devResetUrl) {
        setDevResetUrl(response.data.devResetUrl);
      }
      setCooldown(30);
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(
          err.response?.data?.message ||
            "Could not process your request. Please try again."
        );
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof forgotPasswordSchema>) => {
    await sendResetRequest(values.email);
  };

  return (
    <Card className="w-full border-border/80 shadow-lg shadow-black/[0.03]">
      <CardHeader className="space-y-2">
        <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          {submittedEmail ? (
            <MailCheck className="h-5 w-5" />
          ) : (
            <KeyRound className="h-5 w-5" />
          )}
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">
          {submittedEmail ? "Check your inbox" : "Forgot your password?"}
        </CardTitle>
        <CardDescription>
          {submittedEmail
            ? `We sent reset instructions to ${submittedEmail} if an account is registered.`
            : "Enter the email linked to your account and we'll send you a secure reset link."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!submittedEmail ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                name="email"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          {...field}
                          disabled={isSubmitting}
                          type="email"
                          autoComplete="email"
                          placeholder="you@company.com"
                          className="pl-9 h-11"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormError message={error} />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 font-medium"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending reset link…
                  </>
                ) : (
                  "Send reset link"
                )}
              </Button>
            </form>
          </Form>
        ) : (
          <div className="space-y-4">
            <FormSuccess message={success} />
            <FormError message={error} />

            {devResetUrl && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs space-y-2">
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  Development preview link (email provider not configured)
                </p>
                <a
                  href={devResetUrl}
                  className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline break-all"
                >
                  Open password reset link
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                disabled={isSubmitting || cooldown > 0}
                onClick={() => sendResetRequest(submittedEmail)}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend reset email"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setSubmittedEmail("");
                  setSuccess("");
                  setDevResetUrl("");
                }}
              >
                Try another email
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
