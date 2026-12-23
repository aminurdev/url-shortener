/**
 * Returns a same-site path to send the user to after signing in. Anything
 * that could leave the site ("//evil.com", "/\evil.com", absolute URLs)
 * falls back to the dashboard.
 */
export function safeNextPath(value) {
  const path = String(value || "");
  return /^\/(?![/\\])[^\s\\]*$/.test(path) ? path : "/dashboard";
}
