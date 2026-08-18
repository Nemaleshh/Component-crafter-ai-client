import { useEffect, useRef } from 'react';

// Keeps a single in-flight AbortController: starting a new request aborts the
// previous one, and unmounting aborts whatever is still running.
export function useAbortController() {
  const controllerRef = useRef(null);

  const abort = () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
  };

  const restart = () => {
    abort();
    controllerRef.current = new AbortController();
    return controllerRef.current.signal;
  };

  useEffect(() => abort, []);

  return { restart, abort };
}
