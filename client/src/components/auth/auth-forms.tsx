"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ComponentProps, useState } from "react";
import { Control, FieldPath, FieldValues, useForm } from "react-hook-form";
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
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { safeNext } from "@/lib/safe-next";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signUpSchema } from "@/schemas";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";
import { AuthPanel, textLink } from "./auth-panel";
import { FormError } from "./form-error";
import { GoogleButton } from "./google-button";
import { PasswordInput } from "./password-input";

/** Which optional sign-in features the API is set up for. */
const useAuthConfig = () =>
  useApi<{ google: boolean; passwordReset: boolean }>("/auth/config").data;

export function LoginForm() {
  const { login } = useAuth();
  const params = useSearchParams();
  const config = useAuthConfig();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    setError(null);
    // On success the layout moves the user on to `next`
    await login(values).catch((cause) => setError(getErrorMessage(cause)));
  });

  return (
    <AuthPanel
      title="Log in"
      footer={
        <>
          New here?{" "}
          <Link href={`/signup?${params}`} className={textLink}>
            Create an account
          </Link>
        </>
      }
    >
      {config?.google && <GoogleButton next={safeNext(params.get("next"))} />}
      <Form {...form}>
        <form onSubmit={submit} noValidate className="space-y-4">
          <TextField control={form.control} name="email" label="Email" type="email" autoComplete="email" />
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
          />
          {config?.passwordReset && (
            <div className="flex justify-end">
              <Link href="/forgot-password" className={`text-xs ${textLink}`}>
                Forgot password?
              </Link>
            </div>
          )}
          <FormError message={error} />
          <SubmitButton isBusy={form.formState.isSubmitting}>Log in</SubmitButton>
        </form>
      </Form>
    </AuthPanel>
  );
}

export function SignUpForm() {
  const { signUp } = useAuth();
  const params = useSearchParams();
  const config = useAuthConfig();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      const emailSent = await signUp(values);
      if (emailSent) toast({ description: `We sent a verification link to ${values.email}.` });
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  });

  return (
    <AuthPanel
      title="Create your account"
      description={
        params.get("next")?.includes("url=")
          ? "Your link is one step away. We kept the URL you pasted."
          : undefined
      }
      footer={
        <>
          Already have an account?{" "}
          <Link href={`/login?${params}`} className={textLink}>
            Log in
          </Link>
        </>
      }
    >
      {config?.google && <GoogleButton next={safeNext(params.get("next"))} />}
      <Form {...form}>
        <form onSubmit={submit} noValidate className="space-y-4">
          <TextField control={form.control} name="name" label="Name" autoComplete="name" />
          <TextField control={form.control} name="email" label="Email" type="email" autoComplete="email" />
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
          />
          <FormError message={error} />
          <SubmitButton isBusy={form.formState.isSubmitting}>Create account</SubmitButton>
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            By signing up you agree to our{" "}
            <Link href="/terms" className="underline hover:text-foreground">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </Form>
    </AuthPanel>
  );
}

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      const { data } = await apiInstance.post("/auth/forgot-password", values);
      setSentMessage(data.message);
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  });

  const backLink = (
    <Link href="/login" className={textLink}>
      Back to log in
    </Link>
  );
  if (sentMessage) {
    return <AuthPanel title="Check your email" description={sentMessage} footer={backLink} />;
  }
  return (
    <AuthPanel
      title="Reset your password"
      description="Enter your email and we’ll send you a link to choose a new one."
      footer={backLink}
    >
      <Form {...form}>
        <form onSubmit={submit} noValidate className="space-y-5">
          <TextField control={form.control} name="email" label="Email" type="email" autoComplete="email" />
          <FormError message={error} />
          <SubmitButton isBusy={form.formState.isSubmitting}>Send reset link</SubmitButton>
        </form>
      </Form>
    </AuthPanel>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  });

  const submit = form.handleSubmit(async ({ password }) => {
    setError(null);
    try {
      const { data } = await apiInstance.post("/auth/reset-password", { token, password });
      toast({ description: data.message });
      router.push("/login");
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  });

  const requestLink = (
    <Link href="/forgot-password" className={textLink}>
      Request a new link
    </Link>
  );
  if (!token) {
    return (
      <AuthPanel
        title="This link is incomplete"
        description="Open the reset link from your email again, or request another one."
        footer={requestLink}
      />
    );
  }
  return (
    <AuthPanel title="Choose a new password" footer={requestLink}>
      <Form {...form}>
        <form onSubmit={submit} noValidate className="space-y-5">
          <TextField
            control={form.control}
            name="password"
            label="New password"
            type="password"
            autoComplete="new-password"
          />
          <FormError message={error} />
          <SubmitButton isBusy={form.formState.isSubmitting}>Save password</SubmitButton>
        </form>
      </Form>
    </AuthPanel>
  );
}

function TextField<T extends FieldValues>({
  control,
  name,
  label,
  ...inputProps
}: {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
} & Omit<ComponentProps<typeof Input>, "name" | "ref">) {
  const Field = inputProps.type === "password" ? PasswordInput : Input;
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Field {...inputProps} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

const SubmitButton = ({ isBusy, children }: { isBusy: boolean; children: string }) => (
  <Button type="submit" className="w-full" disabled={isBusy}>
    {isBusy && <Loader2 className="animate-spin" />} {children}
  </Button>
);
