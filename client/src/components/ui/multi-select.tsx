"use client";

import type { KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useFormContext, useController } from "react-hook-form";

export interface Tag {
  id: number;
  text: string;
}

interface MultipleTagSelectorProps {
  name: string;
  placeholder?: string;
  maxTags?: number;
}

export function MultipleTagSelector({
  name,
  placeholder = "Add a tag...",
  maxTags = Number.POSITIVE_INFINITY,
  ...field
}: MultipleTagSelectorProps) {
  const { control } = useFormContext();
  const {
    field: { value, onChange },
  } = useController({
    name,
    control,
    defaultValue: [],
  });

  const tags = (Array.isArray(value) ? value : []) as Tag[];

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (
      (e.key === "Enter" || e.key === ",") &&
      e.currentTarget.value.trim() &&
      tags.length < maxTags
    ) {
      e.preventDefault();
      addTag(e.currentTarget.value.trim());
      e.currentTarget.value = "";
    }
  };

  const addTag = (tag: string) => {
    const cleaned = tag.replace(/^#/, "").trim().slice(0, 30);
    if (!cleaned) return;
    const newTag = { id: tags.length, text: cleaned };
    if (
      tags.length < maxTags &&
      !tags.some((t) => t.text.toLowerCase() === cleaned.toLowerCase())
    ) {
      onChange([...tags, newTag]);
    }
  };

  const removeTag = (id: number) => {
    const newTags = tags
      .filter((tag) => tag.id !== id)
      .map((tag, index) => ({
        ...tag,
        id: index,
      }));
    onChange(newTags);
  };

  return (
    <div className="w-full p-2 rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <Badge key={tag.id} variant="secondary" className="text-xs gap-1">
            #{tag.text}
            <button
              onClick={() => removeTag(tag.id)}
              className="ml-0.5 hover:text-destructive focus:outline-none"
              aria-label={`Remove ${tag.text} tag`}
              type="button"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
        <Input
          placeholder={tags.length >= maxTags ? "Tag limit reached" : placeholder}
          onKeyDown={handleKeyDown}
          className="flex-1 min-w-[160px] h-8 py-1 px-1.5 border-none outline-none focus-visible:ring-0 shadow-none text-sm"
          disabled={tags.length >= maxTags}
          {...field}
        />
      </div>
    </div>
  );
}
