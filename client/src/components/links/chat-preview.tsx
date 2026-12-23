/* eslint-disable @next/next/no-img-element -- sources are data URLs and arbitrary hosts */
"use client";

import { CheckCheck, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { displayUrl, hostOf } from "@/lib/format";
import { LinkPreview } from "@/lib/link-preview";
import { cn } from "@/lib/utils";

interface ChatPreviewProps {
  preview: LinkPreview;
  shortURL: string;
  /** Text typed before the link, as a person would in a chat. */
  message?: string;
  className?: string;
}

/** A sent chat message with the link card that WhatsApp builds for it. */
export function ChatPreview({ preview, shortURL, message, className }: ChatPreviewProps) {
  const { title, description, image, imageKind } = preview;
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [image]);

  const showImage = image && !imageFailed;
  const isBanner = showImage && imageKind === "banner";

  return (
    <div
      className={cn(
        "ml-auto w-full max-w-[21rem] rounded-xl rounded-tr-sm bg-chat-bubble p-1 text-chat-text shadow-sm",
        className
      )}
    >
      <div className="overflow-hidden rounded-lg bg-chat-card">
        {isBanner && (
          <img
            src={image}
            alt=""
            className="aspect-[1.91] w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        )}
        <div className="flex">
          {!isBanner && (
            <div className="flex w-[5.25rem] shrink-0 items-center justify-center self-stretch bg-chat-text/5">
              {showImage ? (
                <img
                  src={image}
                  alt=""
                  className="aspect-square h-full min-h-[5.25rem] w-full object-cover"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <Link2 className="h-6 w-6 text-chat-muted" />
              )}
            </div>
          )}
          <div className="min-w-0 flex-1 px-3 py-2.5">
            <p className="line-clamp-2 break-words text-sm font-semibold leading-snug">{title}</p>
            {description && (
              <p className="mt-0.5 line-clamp-2 break-words text-[0.8125rem] leading-snug text-chat-muted">
                {description}
              </p>
            )}
            <p className="mt-1 truncate text-xs text-chat-muted">{hostOf(shortURL)}</p>
          </div>
        </div>
      </div>
      <div className="px-2 pb-1 pt-1.5 text-sm">
        {message && <p>{message}</p>}
        <p className="break-all text-chat-link">{displayUrl(shortURL)}</p>
        <p className="flex items-center justify-end gap-1 text-[0.6875rem] text-chat-muted">
          10:24 <CheckCheck className="h-3.5 w-3.5 text-chat-link" />
        </p>
      </div>
    </div>
  );
}
