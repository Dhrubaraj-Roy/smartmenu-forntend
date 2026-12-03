const ACCESS_TOKEN_KEY = "smartmenu.auth.access";
const REFRESH_TOKEN_KEY = "smartmenu.auth.refresh";

function readKey(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeKey(key, value) {
  try {
    if (value) {
      window.localStorage.setItem(key, value);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage write errors in restricted browser environments.
  }
}

export const tokenStorage = {
  getAccessToken() {
    return readKey(ACCESS_TOKEN_KEY);
  },

  getRefreshToken() {
    return readKey(REFRESH_TOKEN_KEY);
  },

  setTokens({ access, refresh }) {
    if (access !== undefined) {
      writeKey(ACCESS_TOKEN_KEY, access);
    }
    if (refresh !== undefined) {
      writeKey(REFRESH_TOKEN_KEY, refresh);
    }
  },

  clearTokens() {
    writeKey(ACCESS_TOKEN_KEY, null);
    writeKey(REFRESH_TOKEN_KEY, null);
  },
};
