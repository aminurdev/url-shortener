import React from "react";
import { Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({
  className,
  iconOnly = false,
  size = "md",
}: BrandLogoProps) {
  const iconBox =
    size === "sm"
      ? "h-7 w-7 rounded-md"
      : size === "lg"
      ? "h-10 w-10 rounded-xl"
      : "h-8 w-8 rounded-lg";
  const iconSize =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const textSize =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-2xl"
      : "text-xl";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-sm",
          iconBox
        )}
      >
        <Link2 className={iconSize} strokeWidth={2.4} />
      </span>
      {!iconOnly && (
        <span className={cn("font-bold tracking-tight text-foreground", textSize)}>
          Shorten
        </span>
      )}
    </span>
  );
}
