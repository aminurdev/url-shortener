"use client";

import Link from "next/link";
import React, { useState } from "react";
import { Button } from "../ui/button";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { NavMenu } from "./navigation-menu";
import { useAuth } from "@/hooks/use-auth";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const mobileLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Links", href: "/dashboard/links" },
  { label: "QR Codes", href: "/dashboard/qr-codes" },
  { label: "Analytics", href: "/dashboard/analytics" },
  { label: "Documentation", href: "/docs" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const Navbar = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="sticky top-0 w-full border-b bg-background/85 backdrop-blur-md z-30">
      <MaxWidthWrapper>
        <div className="w-full h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" aria-label="Shorten Home">
              <BrandLogo />
            </Link>
            <div className="hidden md:flex">
              <NavMenu />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {user ? (
              <Button size="sm" asChild>
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button size="sm" variant="ghost" asChild>
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/signup">Get started free</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader className="text-left pb-4 border-b">
                  <SheetTitle>
                    <BrandLogo size="sm" />
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 mt-4">
                  {mobileLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                {!user && (
                  <div className="mt-6 pt-4 border-t flex flex-col gap-2">
                    <Button variant="outline" asChild onClick={() => setOpen(false)}>
                      <Link href="/login">Sign in</Link>
                    </Button>
                    <Button asChild onClick={() => setOpen(false)}>
                      <Link href="/signup">Get started free</Link>
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </MaxWidthWrapper>
    </div>
  );
};

export default Navbar;
