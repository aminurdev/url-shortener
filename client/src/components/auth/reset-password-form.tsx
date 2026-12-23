"use client";

import React, { useEffect, useState } from "react";
import * as z from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { resetPasswordSchema } from "@/schemas";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import { PasswordStrengthMeter } from "./password-strength";
import apiInstance from "@/utils/apiInstance";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldAlert,
} from "lucide-react";

type TokenState = "checking" | "valid" | "invalid" | "completed";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [tokenState, setTokenState] = useState<TokenState>("checking");
  const [accountEmail, setAccountEmail] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const watchedPassword = form.watch("password");

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setTokenState("invalid");
        setError("Missing password reset token.");
        return;
      }

      try {
        const res = await apiInstance.get(
          `/auth/verify-reset-token?token=${encodeURIComponent(token)}`
        );
        if (res.data?.valid) {
          setAccountEmail(res.data.email || "");
          setTokenState("valid");
        } else {
          setTokenState("invalid");
          setError("This reset link is invalid or has expired.");
        }
      } catch (err) {
        setTokenState("invalid");
        if (err instanceof AxiosError) {
          setError(
            err.response?.data?.message ||
              "This reset link is invalid or has expired."
          );
        } else {
          setError("Could not validate this reset link.");
        }
      }
    };

    verifyToken();
  }, [token]);

  const onSubmit = async (values: z.infer<typeof resetPasswordSchema>) => {
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await apiInstance.post("/auth/reset-password", {
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setSuccess(
        response.data?.message || "Password reset successfully!"
      );
      setTokenState("completed");
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch (err) {
      if (err instanceof AxiosError) {
        setError(
          err.response?.data?.message ||
            "Failed to reset password. Please request a new reset link."
        );
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (tokenState === "checking") {
    return (
      <Card className="w-full border-border/80 shadow-lg">
        <CardContent className="py-12 flex flex-col items-center text-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Verifying your password reset link…
          </p>
        </CardContent>
      </Card>
    );
  }

  if (tokenState === "invalid") {
    return (
      <Card className="w-full border-border/80 shadow-lg">
        <CardHeader className="space-y-2">
          <div className="h-11 w-11 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl font-bold">Reset link expired</CardTitle>
          <CardDescription>
            {error || "This password reset link is no longer valid."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/forgot-password">Request a new reset link</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Return to sign in</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (tokenState === "completed") {
    return (
      <Card className="w-full border-border/80 shadow-lg">
        <CardHeader className="space-y-2">
          <div className="h-11 w-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl font-bold">Password updated</CardTitle>
          <CardDescription>
            {success || "Your password has been changed. Redirecting you to sign in…"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <Link href="/login">Continue to sign in</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-border/80 shadow-lg shadow-black/[0.03]">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Choose a new password
        </CardTitle>
        <CardDescription>
          {accountEmail
            ? `Setting a new password for ${accountEmail}`
            : "Create a strong password to secure your account."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        {...field}
                        disabled={isSubmitting}
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Enter a strong password"
                        className="pl-9 pr-10 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <PasswordStrengthMeter password={watchedPassword || ""} />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="confirmPassword"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm new password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        {...field}
                        disabled={isSubmitting}
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Confirm your new password"
                        className="pl-9 h-11"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormError message={error} />
            <FormSuccess message={success} />

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 font-medium"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating password…
                </>
              ) : (
                "Reset password"
              )}
            </Button>
          </form>
        </Form>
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
