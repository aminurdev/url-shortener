"use client";

import React, { useState } from "react";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FormError } from "@/components/auth/form-error";
import { FormSuccess } from "@/components/auth/form-success";
import { PasswordStrengthMeter } from "@/components/auth/password-strength";
import { Eye, EyeOff, Loader2, Lock, Mail, User as UserIcon } from "lucide-react";
import Social from "@/components/auth/social";
import { useRouter, useSearchParams } from "next/navigation";
import { signUpSchema } from "@/schemas";
import { useAuth } from "@/hooks/use-auth";

const SignUpForm = ({ apiBaseUrl }: { apiBaseUrl: string }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signUp } = useAuth();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isShow, setIsShow] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = searchParams.get("redirect");
  const safeRedirect =
    redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : "/dashboard";

  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const watchedPassword = form.watch("password");

  const onSubmit = async (values: z.infer<typeof signUpSchema>) => {
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const result = await signUp({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      if (result.ok) {
        setSuccess(result.message);
        router.push(safeRedirect);
      } else {
        setError(result.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full border-border/80 shadow-lg shadow-black/[0.03]">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
          Create your account
        </CardTitle>
        <CardDescription>
          Already have an account?{" "}
          <Link
            href={
              redirectTo
                ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
                : "/login"
            }
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        {...field}
                        disabled={isSubmitting}
                        type="text"
                        autoComplete="name"
                        placeholder="Alex Morgan"
                        className="pl-9 h-11"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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

            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        {...field}
                        disabled={isSubmitting}
                        type={isShow ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Create a strong password"
                        className="pl-9 pr-10 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setIsShow((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={isShow ? "Hide password" : "Show password"}
                      >
                        {isShow ? (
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
                  <FormLabel>Confirm password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        {...field}
                        disabled={isSubmitting}
                        type={isShow ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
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
              disabled={isSubmitting}
              type="submit"
              className="w-full h-11 font-medium"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account…
                </>
              ) : (
                "Create free account"
              )}
            </Button>
          </form>
        </Form>

        <Social apiBaseUrl={apiBaseUrl} />
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground leading-relaxed">
          By creating an account, you agree to Shorten&apos;s{" "}
          <Link href="/terms" className="underline hover:text-foreground">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-foreground">
            Privacy Policy
          </Link>
          .
        </p>
      </CardFooter>
    </Card>
  );
};

export default SignUpForm;
