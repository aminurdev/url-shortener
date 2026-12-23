/**
 * A same-site path to return to after signing in, or the dashboard for
 * anything that could leave the site ("//evil.com", absolute URLs).
 */
export const safeNext = (value: string | null) =>
  value && /^\/(?![/\\])[^\s\\]*$/.test(value) ? value : "/dashboard";
