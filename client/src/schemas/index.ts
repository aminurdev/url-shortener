import * as z from "zod";

// Keep the limits in sync with server/src/utils/links.js
export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 200;
export const TAGS_MAX = 5;
export const TAG_LENGTH_MAX = 24;
export const ICON_MAX_BYTES = 300 * 1024;
export const AVATAR_MAX_BYTES = 100 * 1024;

/** Accepts what the API accepts: a public http(s) URL, scheme optional. */
export function isDestinationUrl(value: string): boolean {
  const text = value.trim();
  if (!text || /\s/.test(text)) return false;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `http://${text}`);
    return /[^.]\.[^.]/.test(url.hostname) && !url.username;
  } catch {
    return false;
  }
}

const alias = z
  .string()
  .trim()
  .min(3, "Use at least 3 characters")
  .max(30, "Use at most 30 characters")
  .regex(/^[a-zA-Z0-9_-]+$/, "Only letters, numbers, hyphens and underscores");

export const isAlias = (value: string) => alias.safeParse(value).success;

export const linkFormSchema = z
  .object({
    link: z.string().refine(isDestinationUrl, "Enter a valid URL, like example.com/page"),
    title: z.string().max(TITLE_MAX, `Use at most ${TITLE_MAX} characters`),
    description: z
      .string()
      .max(DESCRIPTION_MAX, `Use at most ${DESCRIPTION_MAX} characters`),
    /** Data URL of a new icon, null to remove it, undefined to leave it. */
    icon: z.string().nullable().optional(),
    customAlias: z.union([z.literal(""), alias]),
    tags: z.array(z.string()).max(TAGS_MAX),
    expiry: z.enum(["keep", "7d", "1m", "3m", "1y", "never", "custom"]),
    /** Value of a datetime-local input; only used when expiry is "custom". */
    expiryDate: z.string(),
    isQrCode: z.boolean(),
  })
  .superRefine((values, context) => {
    if (values.expiry !== "custom") return;
    const date = new Date(values.expiryDate);
    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      context.addIssue({
        code: "custom",
        path: ["expiryDate"],
        message: "Choose a date and time in the future",
      });
    }
  });

export type LinkFormValues = z.infer<typeof linkFormSchema>;

const email = z
  .string()
  .trim()
  .min(1, "Enter your email")
  .email("Enter a valid email address");
const newPassword = z.string().min(6, "Use at least 6 characters");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Use at least 2 characters")
    .max(60, "Use at most 60 characters"),
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ password: newPassword });

export const profileSchema = signUpSchema.pick({ name: true, email: true });

export const passwordSchema = z
  .object({
    currentPassword: z.string(),
    newPassword,
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords don't match",
  });
