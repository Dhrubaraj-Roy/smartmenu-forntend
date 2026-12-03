import { apiURL } from "@/helpers/env";
import { ApiError, apiErrorHandler } from "@/helpers/errorHandlers";
import { tokenStorage } from "@/helpers/tokenStorage";

let refreshPromise = null;
let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedCallback = handler;
}

function notifyUnauthorized() {
  tokenStorage.clearTokens();
  if (typeof onUnauthorizedCallback === "function") {
    onUnauthorizedCallback();
  }
}

export function buildApiUrl(path, params) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${apiURL}${normalizedPath}`;

  if (!params) {
    return url;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `${url}?${query}` : url;
}

async function parseResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }

  const text = await response.text().catch(() => "");
  return text || null;
}

async function performFetch(url, { method = "GET", body, headers = {}, signal } = {}) {
  const finalHeaders = {
    Accept: "application/json",
    ...headers,
  };

  let serializedBody = body;
  if (body !== undefined && !(body instanceof FormData) && typeof body !== "string") {
    finalHeaders["Content-Type"] = "application/json";
    serializedBody = JSON.stringify(body);
  }

  try {
    return await fetch(url, {
      method,
      headers: finalHeaders,
      body: serializedBody,
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }
    throw new ApiError("Unable to reach the server. Please check your connection.", {
      status: 0,
    });
  }
}

async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    throw new ApiError("Your session has expired. Please sign in again.", { status: 401 });
  }

  refreshPromise = (async () => {
    const response = await performFetch(buildApiUrl("/api/auth/refresh/"), {
      method: "POST",
      body: { refresh: refreshToken },
    });

    const data = await parseResponseBody(response);
    if (!response.ok || !data?.access) {
      throw apiErrorHandler(response.status || 401, data);
    }

    tokenStorage.setTokens({
      access: data.access,
      refresh: data.refresh ?? refreshToken,
    });

    return data.access;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function publicRequest(path, { params, ...options } = {}) {
  const response = await performFetch(buildApiUrl(path, params), options);
  const data = await parseResponseBody(response);

  if (!response.ok) {
    throw apiErrorHandler(response.status, data);
  }

  return data;
}

export async function staffRequest(
  path,
  { params, headers = {}, _retried = false, ...options } = {}
) {
  let accessToken = tokenStorage.getAccessToken();

  if (!accessToken) {
    if (tokenStorage.getRefreshToken()) {
      try {
        accessToken = await refreshAccessToken();
      } catch (error) {
        notifyUnauthorized();
        throw error;
      }
    } else {
      notifyUnauthorized();
      throw new ApiError("Authentication credentials were not provided.", { status: 401 });
    }
  }

  const response = await performFetch(buildApiUrl(path, params), {
    ...options,
    headers: {
      ...headers,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401 && !_retried) {
    try {
      await refreshAccessToken();
      return staffRequest(path, { params, headers, _retried: true, ...options });
    } catch (error) {
      notifyUnauthorized();
      throw error;
    }
  }

  const data = await parseResponseBody(response);
  if (response.status === 401) {
    notifyUnauthorized();
  }

  if (!response.ok) {
    throw apiErrorHandler(response.status, data);
  }

  return data;
}
