import { useCallback, useEffect, useRef, useState } from "react";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";

/**
 * Loads `path` from the API. While reloading, the previous data stays
 * available, so pages can refresh in place instead of flashing a skeleton.
 * With `refreshMs`, data also refreshes on an interval while the tab is visible.
 */
export function useApi<T>(path: string | null, { refreshMs = 0 } = {}) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(path));
  const latest = useRef(0);

  const reload = useCallback(async () => {
    if (!path) return;
    const request = ++latest.current;
    setIsLoading(true);
    try {
      const response = await apiInstance.get<T>(path);
      if (request !== latest.current) return; // a newer request won
      setData(response.data);
      setError(null);
    } catch (cause) {
      if (request !== latest.current) return;
      setError(getErrorMessage(cause));
    } finally {
      if (request === latest.current) setIsLoading(false);
    }
  }, [path]);

  const ignorePending = useCallback(() => {
    latest.current++;
  }, []);

  useEffect(() => {
    reload();
    return ignorePending; // don't set state after the path changed or unmount
  }, [reload, ignorePending]);

  useEffect(() => {
    if (!refreshMs) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, refreshMs);
    return () => clearInterval(timer);
  }, [refreshMs, reload]);

  return { data, setData, error, isLoading, reload };
}
