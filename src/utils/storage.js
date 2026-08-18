// localStorage throws when storage is disabled (private mode, blocked cookies)
// or full, and JSON.parse throws on corrupted values. These helpers keep such
// failures from taking down the whole app while still reporting them.

export function readJSON(key) {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch (err) {
    console.warn(`localStorage is unavailable, cannot read "${key}"`, err);
    return null;
  }

  if (raw === null) return null;

  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Removing corrupted localStorage entry "${key}"`, err);
    removeItem(key);
    return null;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`localStorage is unavailable, cannot persist "${key}"`, err);
    return false;
  }
}

export function readItem(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    console.warn(`localStorage is unavailable, cannot read "${key}"`, err);
    return null;
  }
}

export function writeItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.warn(`localStorage is unavailable, cannot persist "${key}"`, err);
    return false;
  }
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    console.warn(`localStorage is unavailable, cannot remove "${key}"`, err);
    return false;
  }
}
