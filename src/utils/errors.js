export function getErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function isAbortError(error) {
  return error?.name === 'CanceledError' || error?.name === 'AbortError';
}
