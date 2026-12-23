import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/hooks/use-toast";

async function writeText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API is blocked in some embedded browsers
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    // Inside an open dialog, so its focus trap doesn't steal the selection
    (document.querySelector('[role="dialog"]') || document.body).appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    if (!copied) throw new Error("copy failed");
  }
}

/** Copies text; `copied` stays true for a moment so buttons can confirm. */
export function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    try {
      await writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ variant: "destructive", description: "Couldn't copy. Select the text and copy it by hand." });
    }
  }, []);

  return { copied, copy };
}
