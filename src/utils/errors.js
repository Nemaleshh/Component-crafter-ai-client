import axios from 'axios';

// True for requests cancelled via AbortController or axios cancellation.
export function isAbortError(error) {
  if (!error) return false;
  return (
    axios.isCancel(error) ||
    error.code === 'ERR_CANCELED' ||
    error.name === 'CanceledError' ||
    error.name === 'AbortError'
  );
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  const data = error.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return typeof data.error === 'string' ? data.error : fallback;

  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Check your connection and try again.';
  }
  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.';
  }

  return error.message || fallback;
}

// AI endpoints must answer with a non-empty `result` string; anything else is a
// server-side failure that would otherwise surface as an unrelated TypeError.
export function requireResult(response, action) {
  const result = response?.data?.result;
  if (typeof result !== 'string' || !result.trim()) {
    throw new Error(`The server returned an empty response for "${action}".`);
  }
  return result;
}
