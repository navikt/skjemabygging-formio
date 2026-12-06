import { DependencyList, useCallback, useEffect, useState } from 'react';

type AsyncResourceOutcome<T> = { status: 'success'; data: T } | { status: 'error'; error: unknown };

type AsyncResource<T> = (
  { status: 'loading'; data?: T } | { status: 'success'; data: T } | { status: 'error'; error: unknown; data?: T }
) & { retry: () => void };

interface Settled<T> {
  deps: DependencyList;
  attempt: number;
  outcome: AsyncResourceOutcome<T>;
  lastData?: T;
}

const areDepsEqual = (a: DependencyList, b: DependencyList) =>
  a.length === b.length && a.every((value, index) => Object.is(value, b[index]));

/**
 * Loads again when a dependency changes or on retry, and ignores results from earlier loads.
 * `data` keeps the last successful result while a new load runs or after it fails.
 */
const useAsyncResource = <T>(load: () => Promise<T>, deps: DependencyList): AsyncResource<T> => {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T>>();
  const retry = useCallback(() => setAttempt((previous) => previous + 1), []);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => {
        if (current) setSettled({ deps, attempt, outcome: { status: 'success', data }, lastData: data });
      },
      (error: unknown) => {
        if (current) {
          setSettled((previous) => ({
            deps,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  if (!settled || settled.attempt !== attempt || !areDepsEqual(settled.deps, deps)) {
    return { status: 'loading', data: settled?.lastData, retry };
  }
  if (settled.outcome.status === 'error') {
    return { status: 'error', error: settled.outcome.error, data: settled.lastData, retry };
  }
  return { status: 'success', data: settled.outcome.data, retry };
};

export { useAsyncResource };
