import * as z from "zod";

const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password must be 128 characters or fewer.")
  .regex(/[a-z]/, "Include at least one lowercase letter.")
  .regex(/[A-Z]/, "Include at least one uppercase letter.")
  .regex(/\d/, "Include at least one number.");

export const createLinkSchema = z.object({
  link: z
    .string()
    .trim()
    .min(1, "Destination URL is required.")
    .regex(
      /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(:\d+)?(\/\S*)?$/i,
      "Please enter a valid destination URL (e.g., https://example.com)."
    ),
  title: z
    .string()
    .max(140, "Title must be 140 characters or fewer.")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .max(300, "Description must be 300 characters or fewer.")
    .optional()
    .or(z.literal("")),
  customIcon: z.string().optional().nullable(),
  tags: z
    .array(
      z.object({
        id: z.number(),
        text: z.string().min(1).max(30),
      })
    )
    .max(10, "Maximum 10 tags allowed.")
    .optional()
    .default([]),
  isQrCode: z.boolean().default(false),
  customAlias: z
    .union([
      z.literal(""),
      z
        .string()
        .min(3, "Custom alias must be at least 3 characters.")
        .max(32, "Custom alias must be at most 32 characters.")
        .regex(
          /^[a-zA-Z0-9-_]+$/,
          "Only letters, numbers, hyphens, and underscores are allowed."
        ),
    ])
    .optional(),
  expirationDate: z.string().optional().nullable(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required." })
    .email("Please enter a valid email address."),
  password: z.string().min(1, {
    message: "Password is required.",
  }),
  rememberMe: z.boolean().optional().default(false),
  code: z.optional(z.string()),
});

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "Name must be at least 2 characters." })
      .max(80, { message: "Name must be 80 characters or fewer." }),
    email: z
      .string()
      .trim()
      .min(1, { message: "Email is required." })
      .email("Please enter a valid email address."),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, { message: "Please confirm your password." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required." })
    .email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, { message: "Please confirm your password." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().optional(),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
