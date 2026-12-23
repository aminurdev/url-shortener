export interface IconPreset {
  id: string;
  label: string;
  emoji: string;
  from: string;
  to: string;
}

export const ICON_PRESETS: IconPreset[] = [
  { id: "rocket", label: "Launch", emoji: "🚀", from: "#4f46e5", to: "#7c3aed" },
  { id: "spark", label: "Featured", emoji: "✨", from: "#2563eb", to: "#06b6d4" },
  { id: "shop", label: "Store", emoji: "🛍️", from: "#ec4899", to: "#f43f5e" },
  { id: "doc", label: "Docs", emoji: "📄", from: "#0f172a", to: "#334155" },
  { id: "video", label: "Video", emoji: "🎬", from: "#dc2626", to: "#ea580c" },
  { id: "gift", label: "Promo", emoji: "🎁", from: "#059669", to: "#10b981" },
  { id: "cal", label: "Event", emoji: "📅", from: "#7c3aed", to: "#db2777" },
  { id: "chat", label: "Community", emoji: "💬", from: "#16a34a", to: "#22c55e" },
  { id: "code", label: "Developer", emoji: "💻", from: "#1d4ed8", to: "#3b82f6" },
  { id: "chart", label: "Report", emoji: "📈", from: "#d97706", to: "#f59e0b" },
];

/**
 * Resolves the displayable `src` for a link's icon (customIcon takes precedence over logo).
 * Base64 data URIs are returned directly; external URLs go through our SSRF-hardened proxy.
 */
export function resolveDisplayIconSrc(
  customIcon?: string | null,
  logo?: string | null
): string | null {
  const source = (customIcon || logo || "").trim();
  if (!source) return null;
  if (source.startsWith("data:image/")) return source;
  if (/^https?:\/\//i.test(source)) {
    return `/api/proxyImage?imageUrl=${encodeURIComponent(source)}`;
  }
  return null;
}

/**
 * Returns a clean host prefix for custom alias previews (e.g. `sho.rt/` or `localhost:8000/`).
 */
export function getShortDomainDisplay(): string {
  const configured = process.env.NEXT_PUBLIC_SHORT_BASE_URL || "";
  if (configured) {
    return configured.replace(/^https?:\/\//, "").replace(/\/$/, "") + "/";
  }
  return "shorten.link/";
}

/**
 * Converts any uploaded image file (PNG, JPEG, WebP, GIF, SVG) into a crisp
 * square PNG data URL (default 512×512) that WhatsApp, Slack, Telegram, and
 * Discord can reliably render in `og:image` link previews.
 */
export function fileToOptimizedPngDataUrl(
  file: File,
  targetSize = 512
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose a valid image file (PNG, JPG, WebP, or SVG)."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("Please choose an image smaller than 5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new window.Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const size = Math.min(targetSize, Math.max(img.width, img.height, 256));
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas context unavailable."));
            return;
          }

          // Center-crop cover draw for sharp square icons
          const scale = Math.max(size / img.width, size / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const dx = (size - drawW) / 2;
          const dy = (size - drawH) / 2;

          ctx.clearRect(0, 0, size, size);
          ctx.drawImage(img, dx, dy, drawW, drawH);

          // Try PNG first; fall back to JPEG if PNG exceeds ~450 KB
          let output = canvas.toDataURL("image/png");
          if (output.length > 620000) {
            output = canvas.toDataURL("image/jpeg", 0.88);
          }
          resolve(output);
        } catch {
          reject(new Error("Failed to optimize uploaded image."));
        }
      };
      img.onerror = () => reject(new Error("Unsupported or corrupted image file."));
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Renders one of the curated gradient + emoji icon badges to a crisp 512×512 PNG
 * data URI so chat crawlers like WhatsApp show it cleanly as `og:image`.
 */
export function renderPresetIconToPng(preset: IconPreset, size = 512): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, preset.from);
  gradient.addColorStop(1, preset.to);

  // Rounded-square backdrop
  const radius = size * 0.18;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fill();

  // Subtle top highlight sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, size * 0.55);
  sheen.addColorStop(0, "rgba(255,255,255,0.22)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fill();

  // Centered emoji glyph
  ctx.font = `${Math.round(size * 0.48)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(preset.emoji, size / 2, size / 2 + size * 0.03);

  return canvas.toDataURL("image/png");
}

export interface PasswordStrengthResult {
  score: number; // 0-4
  label: string;
  colorClass: string;
  checks: {
    minLength: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^a-zA-Z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, label: "", colorClass: "bg-muted", checks };
  }

  let score = 0;
  if (checks.minLength) score++;
  if (checks.hasLower && checks.hasUpper) score++;
  if (checks.hasNumber) score++;
  if (checks.hasSpecial || password.length >= 12) score++;

  const levels = [
    { label: "Very weak", colorClass: "bg-red-500" },
    { label: "Weak", colorClass: "bg-orange-500" },
    { label: "Fair", colorClass: "bg-amber-500" },
    { label: "Good", colorClass: "bg-blue-500" },
    { label: "Strong", colorClass: "bg-emerald-500" },
  ];

  const level = levels[Math.min(score, 4)];
  return {
    score,
    label: level.label,
    colorClass: level.colorClass,
    checks,
  };
}
