"use client";

import { Check, Copy } from "lucide-react";
import { Button, ButtonProps } from "@/components/ui/button";
import { useCopy } from "@/hooks/use-copy";

interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "value"> {
  value: string;
  /** Icon only, for tight rows. */
  iconOnly?: boolean;
}

export function CopyButton({ value, iconOnly, ...props }: CopyButtonProps) {
  const { copied, copy } = useCopy();
  return (
    <Button
      type="button"
      variant="outline"
      size={iconOnly ? "icon" : "sm"}
      {...props}
      aria-label={iconOnly ? "Copy short link" : undefined}
      onClick={() => copy(value)}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
      {!iconOnly && (copied ? "Copied" : "Copy")}
      {iconOnly && (
        <span className="sr-only" aria-live="polite">
          {copied ? "Copied" : ""}
        </span>
      )}
    </Button>
  );
}
