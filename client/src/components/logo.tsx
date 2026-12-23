import { cn } from "@/lib/utils";

/** A long line cut down to a short one. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} aria-hidden>
    <rect width="32" height="32" rx="8" className="fill-primary" />
    <path
      d="M8 11h16M8 16h10M8 21h4"
      className="stroke-primary-foreground"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const Logo = ({ className }: { className?: string }) => (
  <span className={cn("flex items-center gap-2.5", className)}>
    <LogoMark />
    <span className="text-xl font-semibold tracking-tight">Shorten</span>
  </span>
);
