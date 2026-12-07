import { useCallback, useEffect, useState } from 'react';

interface AsyncResource<T> {
  loading: boolean;
  data?: T;
  error?: unknown;
  retry: () => void;
}

interface Settled<T> {
  load: () => Promise<T>;
  attempt: number;
  data?: T;
  error?: unknown;
}

/**
 * Loads again when `load` changes or on retry, and ignores results from earlier loads. Pass a stable `load`, for
 * example from `useCallback`. `data` keeps the last successful result while a new load runs or after it fails.
 */
const useAsyncResource = <T>(load: () => Promise<T>): AsyncResource<T> => {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T>>();
  const retry = useCallback(() => setAttempt((previous) => previous + 1), []);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => {
        if (current) setSettled({ load, attempt, data });
      },
      (error: unknown) => {
        if (current) {
          setSettled((previous) => ({ load, attempt, data: previous?.data, error }));
        }
      },
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const loading = !settled || settled.attempt !== attempt || settled.load !== load;
  return { loading, data: settled?.data, error: loading ? undefined : settled.error, retry };
};

export { useAsyncResource };
