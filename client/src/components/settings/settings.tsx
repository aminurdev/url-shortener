"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { ReactNode, useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/hooks/use-auth";
import { PasswordForm } from "./password-form";
import { ProfileForm } from "./profile-form";

export function Settings() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="space-y-5">
      <PageHeader title="Settings" />
      <div className="divide-y rounded-lg border bg-card">
        <Section title="Profile" description="Your name and photo are only visible to you.">
          <ProfileForm user={user} />
        </Section>
        <Section
          title="Password"
          description={
            user.hasPassword
              ? "Use at least 6 characters."
              : "You sign in with Google. Set a password to also sign in with your email."
          }
        >
          <PasswordForm user={user} />
        </Section>
        <Section title="Appearance" description="Applies to this browser.">
          <ThemePicker />
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 gap-5 p-6 md:grid-cols-[14rem_minmax(0,26rem)] md:gap-10">
      <header>
        <h2 className="font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </header>
      {children}
    </section>
  );
}

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

function ThemePicker() {
  const { theme, setTheme } = useTheme();
  // The stored theme is only known in the browser
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Theme">
      {THEMES.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={isMounted && theme === value}
          onClick={() => setTheme(value)}
          className="flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/5 aria-pressed:text-foreground"
        >
          <Icon className="h-4 w-4" /> {label}
        </button>
      ))}
    </div>
  );
}
