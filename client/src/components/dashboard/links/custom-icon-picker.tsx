/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Link as LinkIcon, RotateCcw, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ICON_PRESETS,
  fileToOptimizedPngDataUrl,
  renderPresetIconToPng,
  resolveDisplayIconSrc,
} from "@/utils/iconHelpers";
import { useToast } from "@/hooks/use-toast";

interface CustomIconPickerProps {
  value?: string | null;
  fallbackLogo?: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

export function CustomIconPicker({
  value,
  fallbackLogo,
  onChange,
  disabled,
}: CustomIconPickerProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState(
    value && /^https?:\/\//i.test(value) ? value : ""
  );
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const activePreview = resolveDisplayIconSrc(value, fallbackLogo);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const dataUrl = await fileToOptimizedPngDataUrl(file, 512);
      setSelectedPreset("");
      setUrlInput("");
      onChange(dataUrl);
      toast({
        title: "Custom icon ready",
        description: "Optimized for WhatsApp & social chat link previews.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Image upload failed",
        description:
          err instanceof Error ? err.message : "Could not process this file.",
      });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      onChange(null);
      return;
    }
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "Please enter a full https:// image URL.",
      });
      return;
    }
    setSelectedPreset("");
    onChange(trimmed);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = ICON_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const pngDataUrl = renderPresetIconToPng(preset, 512);
    if (pngDataUrl) {
      setSelectedPreset(preset.id);
      setUrlInput("");
      onChange(pngDataUrl);
    }
  };

  const handleReset = () => {
    setSelectedPreset("");
    setUrlInput("");
    onChange(null);
  };

  return (
    <div className="rounded-xl border bg-muted/20 p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl border bg-background flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
            {activePreview ? (
              <img
                src={activePreview}
                alt="Link icon preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium">Custom Link Icon</p>
            <p className="text-xs text-muted-foreground">
              {value
                ? "Using your custom icon for chat previews & dashboard"
                : fallbackLogo
                ? "Using destination website icon (override below)"
                : "Upload an image, paste a URL, or pick a preset badge"}
            </p>
          </div>
        </div>

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={disabled}
            className="text-xs gap-1"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid grid-cols-3 h-9 w-full">
          <TabsTrigger value="upload" className="text-xs gap-1.5">
            <Upload className="h-3.5 w-3.5" />
            Upload
          </TabsTrigger>
          <TabsTrigger value="presets" className="text-xs gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Presets
          </TabsTrigger>
          <TabsTrigger value="url" className="text-xs gap-1.5">
            <LinkIcon className="h-3.5 w-3.5" />
            Image URL
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="pt-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            className="hidden"
            disabled={disabled || isProcessing}
            onChange={handleFileChange}
          />
          <button
            type="button"
            disabled={disabled || isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-lg border-2 border-dashed border-border hover:border-primary/60 hover:bg-primary/[0.03] transition-colors py-5 px-4 text-center flex flex-col items-center gap-1.5"
          >
            <Upload className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">
              {isProcessing
                ? "Optimizing image…"
                : "Click to upload custom icon or thumbnail"}
            </span>
            <span className="text-xs text-muted-foreground">
              PNG, JPG, WebP, GIF, or SVG (auto-converted to crisp PNG for WhatsApp)
            </span>
          </button>
        </TabsContent>

        <TabsContent value="presets" className="pt-3">
          <div className="grid grid-cols-5 gap-2">
            {ICON_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={disabled}
                onClick={() => handleSelectPreset(preset.id)}
                className={`group flex flex-col items-center gap-1 rounded-lg border p-2 transition-all hover:scale-[1.03] ${
                  selectedPreset === preset.id
                    ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                    : "bg-background hover:border-primary/40"
                }`}
                title={preset.label}
              >
                <span
                  className="h-9 w-9 rounded-lg flex items-center justify-center text-lg shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, ${preset.from}, ${preset.to})`,
                  }}
                >
                  {preset.emoji}
                </span>
                <span className="text-[10px] font-medium text-muted-foreground truncate max-w-full">
                  {preset.label}
                </span>
              </button>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="url" className="pt-3">
          <div className="flex gap-2">
            <Input
              type="url"
              value={urlInput}
              disabled={disabled}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/brand-icon.png"
              className="h-10"
            />
            <Button
              type="button"
              variant="secondary"
              disabled={disabled}
              onClick={handleApplyUrl}
              className="shrink-0"
            >
              Apply
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
