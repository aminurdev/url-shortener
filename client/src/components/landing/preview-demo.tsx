/* eslint-disable @next/next/no-img-element -- inline SVG samples */
"use client";

import { useState } from "react";
import { ChatPreview } from "@/components/links/chat-preview";
import { Input } from "@/components/ui/input";
import { SAMPLES, slugify } from "./samples";

/** A chat the visitor can edit: the link card follows what they choose. */
export function PreviewDemo() {
  const [selected, setSelected] = useState(0);
  const [title, setTitle] = useState(SAMPLES[0].title);
  const sample = SAMPLES[selected];

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="space-y-2.5 bg-chat-wall px-4 py-6 sm:px-6">
        <p className="w-fit rounded-xl rounded-tl-sm bg-background px-3 py-2 text-sm shadow-sm">
          Can you send me the link?
        </p>
        <ChatPreview
          preview={{
            title: title.trim() || "Your title",
            description: sample.description,
            image: sample.icon,
            imageKind: "icon",
          }}
          shortURL={`https://your.link/${slugify(title) || "short"}`}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 border-t p-4 sm:grid-cols-[1fr_auto] sm:items-end sm:px-6">
        <div>
          <label htmlFor="demo-title" className="text-sm font-medium">
            Try your own title
          </label>
          <Input
            id="demo-title"
            value={title}
            maxLength={60}
            className="mt-1.5"
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Icon">
          {SAMPLES.map(({ name, icon, title: sampleTitle }, index) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-pressed={index === selected}
              onClick={() => {
                // Keep a title the visitor typed; swap an untouched sample
                if (SAMPLES.some((item) => item.title === title)) setTitle(sampleTitle);
                setSelected(index);
              }}
              className="h-10 w-10 overflow-hidden rounded-md ring-offset-2 ring-offset-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary"
            >
              <img src={icon} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
