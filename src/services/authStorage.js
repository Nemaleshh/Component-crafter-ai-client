const USER_STORAGE_KEY = 'user';

const decodeBase64Url = (value) => {
  if (value.length % 4 === 1) {
    return null;
  }

  const normalizedValue = value.replace(/-/g, '+').replace(/_/g, '/');
  const paddedValue = normalizedValue.padEnd(
    normalizedValue.length + ((4 - normalizedValue.length % 4) % 4),
    '=',
  );

  const binaryValue = atob(paddedValue);
  const bytes = Uint8Array.from(binaryValue, (character) => character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

const decodeJwtPayload = (token) => {
  if (typeof token !== 'string') {
    return null;
  }

  const tokenParts = token.split('.');
  if (tokenParts.length !== 3 || tokenParts.some((part) => !part)) {
    return null;
  }

  try {
    const header = decodeBase64Url(tokenParts[0]);
    const payload = decodeBase64Url(tokenParts[1]);

    if (
      !header ||
      typeof header !== 'object' ||
      Array.isArray(header) ||
      !payload ||
      typeof payload !== 'object' ||
      Array.isArray(payload)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
};

const isValidToken = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload) {
    return false;
  }

  if (payload.exp !== undefined) {
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return false;
    }

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return false;
    }
  }

  return true;
};

export const clearStoredUser = () => {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors when clearing invalid authentication data.
  }
};

export const getStoredUser = () => {
  let storedUser;

  try {
    storedUser = localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!storedUser) {
    return null;
  }

  try {
    const user = JSON.parse(storedUser);
    if (
      !user ||
      typeof user !== 'object' ||
      Array.isArray(user) ||
      !isValidToken(user.token)
    ) {
      clearStoredUser();
      return null;
    }

    return user;
  } catch {
    clearStoredUser();
    return null;
  }
};

export const setStoredUser = (user) => {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
};
