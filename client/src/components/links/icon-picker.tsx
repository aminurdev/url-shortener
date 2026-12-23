/* eslint-disable @next/next/no-img-element -- previews a data URL */
"use client";

import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageFit, toSquareImage } from "@/lib/image";
import { cn } from "@/lib/utils";
import { ICON_MAX_BYTES } from "@/schemas";

interface IconPickerProps {
  /** Image currently used: a data URL or the saved icon's URL. */
  value: string | null;
  onChange: (dataUrl: string | null) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fit, setFit] = useState<ImageFit>("cover");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = async (nextFile: File, nextFit: ImageFit) => {
    try {
      // 512px is sharp in every chat app and well under their size limits
      const icon = await toSquareImage(nextFile, {
        size: 512,
        maxBytes: ICON_MAX_BYTES,
        fit: nextFit,
      });
      setFile(nextFile);
      setFit(nextFit);
      setError(null);
      onChange(icon);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn't read this image.");
    }
  };

  const remove = () => {
    setFile(null);
    setError(null);
    onChange(null);
  };

  return (
    <div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            const dropped = event.dataTransfer.files[0];
            if (dropped) apply(dropped, fit);
          }}
          aria-label={value ? "Change icon" : "Upload icon"}
          className={cn(
            "flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background text-muted-foreground hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            !value && "border-dashed border-input",
            isDragging && "border-primary bg-primary/5 text-primary"
          )}
        >
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-5 w-5" />
          )}
        </button>

        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => input.current?.click()}
            >
              {value ? "Change icon" : "Upload icon"}
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" onClick={remove}>
                <X /> Remove
              </Button>
            )}
            {value && file && (
              <div className="flex rounded-md border p-0.5" role="group" aria-label="Icon fit">
                {(["cover", "contain"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={fit === option}
                    onClick={() => apply(file, option)}
                    className="rounded-sm px-2 py-1 text-xs font-medium text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-foreground"
                  >
                    {option === "cover" ? "Fill" : "Fit"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className={cn("text-[0.8rem]", error ? "text-destructive" : "text-muted-foreground")}>
            {error || "Any image works. It’s resized to a square for you."}
          </p>
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) apply(chosen, fit);
          event.target.value = ""; // allow choosing the same file again
        }}
      />
    </div>
  );
}
