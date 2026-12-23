"use client";

import React, { useState } from "react";
import MaxWidthWrapper from "./MaxWidthWrapper";
import Link from "next/link";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { BrandLogo } from "../brand-logo";
import { useToast } from "@/hooks/use-toast";
import apiInstance from "@/utils/apiInstance";
import { AxiosError } from "axios";
import {
  CheckCircle2,
  FacebookIcon,
  GithubIcon,
  LinkedinIcon,
  Loader2,
} from "lucide-react";

const Footer = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribedMessage, setSubscribedMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast({
        variant: "destructive",
        title: "Invalid email",
        description: "Please enter a valid email address.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiInstance.post("/newsletter/subscribe", {
        email: trimmed,
        source: "footer",
      });
      const msg =
        res.data?.message || "Thanks for subscribing to Shorten updates!";
      setSubscribedMessage(msg);
      setEmail("");
      toast({ title: "Subscribed", description: msg });
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message || "Could not subscribe right now."
          : "Could not subscribe right now.";
      toast({ variant: "destructive", title: "Error", description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-muted/40 border-t py-12">
      <MaxWidthWrapper className="space-y-10">
        {/* Newsletter Section */}
        <div className="pb-10 border-b flex justify-between md:items-center gap-8 flex-col md:flex-row">
          <div className="max-w-md">
            <h2 className="text-2xl font-bold tracking-tight">
              Product updates &amp; changelog
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5">
              Get notified about new link preview features, analytics tools, and
              API improvements. No spam.
            </p>
          </div>
          <div className="md:w-1/2 max-w-md w-full">
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                placeholder="you@company.com"
                className="h-11 bg-background"
                aria-label="Newsletter email address"
              />
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 px-5 shrink-0"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Subscribe"
                )}
              </Button>
            </form>
            {subscribedMessage && (
              <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {subscribedMessage}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Links Row */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <Link href="/" aria-label="Shorten Home">
            <BrandLogo size="sm" />
          </Link>

          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/docs" className="hover:text-foreground transition-colors">
              Documentation
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="/login" className="hover:text-foreground transition-colors">
              Sign in
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="https://linkedin.com/dev-aminur"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/aminurjs"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com/aminur.net"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Shorten. All rights reserved.
        </p>
      </MaxWidthWrapper>
    </footer>
  );
};

export default Footer;
