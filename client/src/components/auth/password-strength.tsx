"use client";

import React from "react";
import { Check, Circle } from "lucide-react";
import { getPasswordStrength } from "@/utils/iconHelpers";
import { cn } from "@/lib/utils";

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { score, label, colorClass, checks } = getPasswordStrength(password);

  if (!password) return null;

  const requirements = [
    { met: checks.minLength, text: "8+ characters" },
    { met: checks.hasUpper, text: "Uppercase letter" },
    { met: checks.hasLower, text: "Lowercase letter" },
    { met: checks.hasNumber, text: "Number" },
  ];

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        <span className="font-medium text-foreground">{label}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              score >= segment ? colorClass : "bg-muted"
            )}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        {requirements.map((req) => (
          <div
            key={req.text}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              req.met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
            )}
          >
            {req.met ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 opacity-40" />
            )}
            <span>{req.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
