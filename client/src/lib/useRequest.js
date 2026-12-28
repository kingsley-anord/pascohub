import { useEffect, useEffectEvent, useState } from 'react';

/**
 * Loads data for a screen and tells it which state to show.
 *
 *   const { data, error, isLoading, retry } = useRequest(`paper:${id}`, () => getPaper(id));
 *
 * `key` names the request: a new key loads again, and null loads nothing.
 */
export function useRequest(key, load) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ id: null, data: null, error: null });
  const id = key === null ? null : `${key}#${attempt}`;
  const runLoad = useEffectEvent(() => load());

  useEffect(() => {
    if (id === null) return undefined;
    let isCurrent = true;
    runLoad().then(
      (data) => isCurrent && setResult({ id, data, error: null }),
      (error) => isCurrent && setResult({ id, data: null, error }),
    );
    return () => {
      isCurrent = false;
    };
  }, [id]);

  const isDone = id !== null && result.id === id;
  return {
    data: isDone ? result.data : null,
    error: isDone ? result.error : null,
    isLoading: id !== null && !isDone,
    retry: () => setAttempt((count) => count + 1),
  };
}
