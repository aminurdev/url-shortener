import Link from "next/link";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "./newsletter-form";

const LINKS = [
  { label: "Create a link", href: "/dashboard/links/create" },
  { label: "QR codes", href: "/dashboard/qr-codes" },
  { label: "Analytics", href: "/dashboard/analytics" },
  { label: "Help", href: "/docs" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const SiteFooter = () => (
  <footer className="border-t bg-background">
    <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto_22rem] md:gap-16">
      <Logo className="self-start" />
      <ul className="grid grid-cols-2 gap-x-10 gap-y-2.5 text-sm text-muted-foreground">
        {LINKS.map(({ label, href }) => (
          <li key={href}>
            <Link href={href} className="hover:text-foreground">
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <NewsletterForm />
    </div>
  </footer>
);
