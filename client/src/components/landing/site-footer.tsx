import Link from "next/link";

const LINKS = [
  { label: "Help", href: "/docs" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const SiteFooter = () => (
  <footer className="border-t bg-background">
    <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:px-6">
      <span>Shorten</span>
      <nav aria-label="Footer" className="flex items-center gap-5">
        {LINKS.map(({ label, href }) => (
          <Link key={href} href={href} className="hover:text-foreground">
            {label}
          </Link>
        ))}
      </nav>
    </div>
  </footer>
);
