"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { TAGS_MAX, TAG_LENGTH_MAX } from "@/schemas";

interface TagInputProps {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ id, value, onChange }: TagInputProps) {
  const [draft, setDraft] = useState("");
  const isFull = value.length >= TAGS_MAX;

  const add = (text: string) => {
    const tags = text
      .split(",")
      .map((tag) => tag.trim().toLowerCase().slice(0, TAG_LENGTH_MAX))
      .filter(Boolean);
    setDraft("");
    if (tags.length) onChange(Array.from(new Set([...value, ...tags])).slice(0, TAGS_MAX));
  };

  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25">
      {value.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1 pr-1">
          {tag}
          <button
            type="button"
            aria-label={`Remove tag ${tag}`}
            onClick={() => onChange(value.filter((item) => item !== tag))}
            className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      <input
        id={id}
        value={draft}
        disabled={isFull}
        placeholder={isFull ? `Up to ${TAGS_MAX} tags` : "Add a tag and press Enter"}
        className="min-w-[8rem] flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
        onChange={(event) => {
          const text = event.target.value;
          if (text.includes(",")) add(text);
          else setDraft(text);
        }}
        onBlur={() => add(draft)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault(); // don't submit the form
            add(draft);
          } else if (event.key === "Backspace" && !draft) {
            onChange(value.slice(0, -1));
          }
        }}
      />
    </div>
  );
}
