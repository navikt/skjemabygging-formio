import { useCallback, useEffect, useState } from 'react';

type AsyncResourceOutcome<T> = { status: 'success'; data: T } | { status: 'error'; error: unknown };

type AsyncResource<T> = (
  { status: 'loading'; data?: T } | { status: 'success'; data: T } | { status: 'error'; error: unknown; data?: T }
) & { retry: () => void };

interface Settled<T> {
  load: () => Promise<T>;
  attempt: number;
  outcome: AsyncResourceOutcome<T>;
  lastData?: T;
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
        if (current) setSettled({ load, attempt, outcome: { status: 'success', data }, lastData: data });
      },
      (error: unknown) => {
        if (current) {
          setSettled((previous) => ({
            load,
            attempt,
            outcome: { status: 'error', error },
            lastData: previous?.lastData,
          }));
        }
      },
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  if (!settled || settled.attempt !== attempt || settled.load !== load) {
    return { status: 'loading', data: settled?.lastData, retry };
  }
  if (settled.outcome.status === 'error') {
    return { status: 'error', error: settled.outcome.error, data: settled.lastData, retry };
  }
  return { status: 'success', data: settled.outcome.data, retry };
};

export { useAsyncResource };
