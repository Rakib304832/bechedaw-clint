"use client";

import { useEffect, useState, type DependencyList } from "react";

export interface ApiResource<T> {
  data: T | null;
  loading: boolean;
  error: string;
  reload: () => void;
}

/** Fetch client-side API data with abort handling and a manual reload trigger. */
export function useApiResource<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: DependencyList = []
): ApiResource<T> {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState<{
    token: string;
    data: T | null;
    error: string;
  } | null>(null);

  const depKey = JSON.stringify(deps);
  const token = `${depKey}:${tick}`;

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ token, data, error: "" });
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            token,
            data: null,
            error: err instanceof Error ? err.message : "Unable to load data.",
          });
        }
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey, tick]);

  const current = result?.token === token ? result : null;
  return {
    data: current?.data ?? null,
    loading: !current,
    error: current?.error ?? "",
    reload: () => setTick((t) => t + 1),
  };
}
