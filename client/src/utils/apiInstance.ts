import axios from "axios";

/**
 * Requests go to this app's own /api, which proxies to the Express server
 * (see next.config.mjs), unless a direct API URL is configured.
 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

const apiInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default apiInstance;

/** Message to show for a failed request; prefers what the API said. */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Try again."
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    return error.response.data?.message || fallback;
  }
  return fallback;
}

/** The form field a 400 response is about, if the API named one. */
export function getErrorField(error: unknown): string | undefined {
  return axios.isAxiosError(error) ? error.response?.data?.field : undefined;
}
