import { useEffect, useState } from 'react';
import { api } from './api.js';

// Successful results by path, kept until the browser is refreshed. A page opened
// again (e.g. with Back) shows at once, so the browser can restore its scroll position.
const cache = new Map();

const NOT_LOADED = { path: null, data: null, error: null };

// Loads data from the API when a page opens, and again when the path changes.
// Only for public browse data: results are cached, so do not use it for login or saved spots.
// Usage: const { data, error, loading, reload } = useApi('/categories');
export function useApi(path) {
  const [result, setResult] = useState(NOT_LOADED);
  const [attempt, setAttempt] = useState(0); // goes up by 1 on each reload

  useEffect(() => {
    // An earlier request may have filled the cache after this page showed "Loading...",
    // so set the result to make sure the page updates.
    if (cache.has(path)) {
      setResult({ path, data: cache.get(path), error: null });
      return;
    }

    let ignore = false; // true once the user has moved on, so a late reply is dropped

    api(path)
      .then((data) => {
        // api() returns null when the response was not JSON
        if (data === null) throw new Error('The server sent an unexpected response.');
        cache.set(path, data);
        if (!ignore) setResult({ path, data, error: null });
      })
      .catch((error) => {
        if (!ignore) setResult({ path, data: null, error });
      });

    return () => {
      ignore = true;
    };
  }, [path, attempt]);

  // Tries again after an error. Clearing the result shows "Loading..." meanwhile.
  function reload() {
    setResult(NOT_LOADED);
    setAttempt((n) => n + 1);
  }

  if (cache.has(path)) return { data: cache.get(path), error: null, loading: false, reload };

  // A result for a different path is old data, so count it as still loading.
  if (result.path !== path) return { data: null, error: null, loading: true, reload };
  return { data: result.data, error: result.error, loading: false, reload };
}
